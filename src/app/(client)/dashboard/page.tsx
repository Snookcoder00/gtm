"use client";

import React, { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "@apollo/client";
import {
  LogOut,
  Copy,
  Check,
  Layers,
  Smartphone,
  Upload,
  CreditCard,
  Bell,
  BellRing,
  MessageSquare,
  Send,
  ArrowDownToLine,
  TrendingUp,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Plus,
  History,
  FileSpreadsheet,
  Printer,
  Trash2,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useGtmRealtime } from "@/lib/supabase/realtime";
import { exportToExcelCSV, printReportPDF } from "@/lib/exportUtils";
import {
  GET_MY_DASHBOARD,
  SUBSCRIBE_TO_SAVINGS_PLAN,
  SUBMIT_NATCASH_DEPOSIT,
  REQUEST_WITHDRAWAL,
  REQUEST_CREDIT,
  SEND_MESSAGE,
  DELETE_MESSAGE,
  MARK_NOTIFICATION_READ,
} from "@/graphql/client/operations";

const OFFICIAL_NATCASH =
  process.env.NEXT_PUBLIC_NATCASH_OFFICIAL_NUMBER ?? "509-4000-0000";

export default function ClientDashboardPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useQuery(GET_MY_DASHBOARD, {
    fetchPolicy: "network-only",
    pollInterval: 5000,
  });

  const profile = data?.myDashboard?.profile;
  const subscriptions = data?.myDashboard?.subscriptions ?? [];
  const deposits = data?.myDashboard?.deposits ?? [];
  const withdrawals = data?.myDashboard?.withdrawals ?? [];
  const credits = data?.myDashboard?.credits ?? [];
  const notifications = data?.myDashboard?.notifications ?? [];
  const messages = data?.myDashboard?.messages ?? [];
  const hasSavingsPlan = Boolean(data?.myDashboard?.has_active_savings_plan);
  const savingsPlans = data?.savingsPlans ?? [];
  const creditPlans = data?.creditPlans ?? [];

  const handleRealtimeUpdate = useCallback(() => {
    refetch();
  }, [refetch]);

  useGtmRealtime({
    userId: profile?.id,
    onUpdate: handleRealtimeUpdate,
  });

  const [copiedAcc, setCopiedAcc] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "plans" | "deposit" | "credit" | "history" | "messages"
  >("plans");
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Dépôt NatCash
  const [depSubId, setDepSubId] = useState("");
  const [depAmount, setDepAmount] = useState("");
  const [depPhone, setDepPhone] = useState("");
  const [depRef, setDepRef] = useState("");
  const [depFile, setDepFile] = useState<File | null>(null);
  const [uploadingDeposit, setUploadingDeposit] = useState(false);

  // Retrait
  const [withdrawSubId, setWithdrawSubId] = useState<string | null>(null);
  const [withdrawMethod, setWithdrawMethod] = useState<"MONCASH" | "NATCASH">(
    "MONCASH"
  );
  const [withdrawPhone, setWithdrawPhone] = useState("");

  // Crédit
  const [creditMethod, setCreditMethod] = useState<"MONCASH" | "NATCASH">(
    "NATCASH"
  );
  const [creditPhone, setCreditPhone] = useState("");

  // Chat
  const [chatText, setChatText] = useState("");

  // Alarme / Rappel Quotidien
  const [notifPermission, setNotifPermission] = useState<string>("default");
  const [reminderTime, setReminderTime] = useState<string>("09:00");
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if ("Notification" in window) {
        setNotifPermission(Notification.permission);
      }
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
      }
      const savedTime = localStorage.getItem("gtm_reminder_time");
      const savedEnabled = localStorage.getItem("gtm_reminder_enabled");
      if (savedTime) setReminderTime(savedTime);
      if (savedEnabled === "true") setReminderEnabled(true);
    }
  }, []);

  const dailyDueToday = subscriptions
    .filter((s: { status: string }) => s.status === "ACTIVE")
    .reduce(
      (acc: number, s: { plan?: { daily_deposit_htg: number } }) =>
        acc + Number(s.plan?.daily_deposit_htg ?? 0),
      0
    );

  const totalDaysLate = subscriptions.reduce(
    (acc: number, s: { days_late?: number }) => acc + Number(s.days_late ?? 0),
    0
  );

  // Déclenchement automatique de l'alarme quotidienne à l'heure programmée
  useEffect(() => {
    if (!reminderEnabled || notifPermission !== "granted" || dailyDueToday <= 0)
      return;

    const interval = setInterval(() => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes()
      ).padStart(2, "0")}`;
      const todayKey = `gtm_reminded_${now.toISOString().slice(0, 10)}`;

      if (hhmm === reminderTime && !localStorage.getItem(todayKey)) {
        localStorage.setItem(todayKey, "1");
        triggerSystemReminder(
          "Rappel Quotidien GTM",
          `N'oubliez pas votre dépôt de ${dailyDueToday} goud aujourd'hui via NatCash.${
            totalDaysLate > 0
              ? ` Attention : ${totalDaysLate} jour(s) de retard à rattraper.`
              : ""
          }`
        );
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [reminderEnabled, notifPermission, reminderTime, dailyDueToday, totalDaysLate]);

  const triggerSystemReminder = async (title: string, body: string) => {
    if (typeof window === "undefined") return;
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg.active) {
        reg.active.postMessage({ type: "SHOW_REMINDER", title, body });
        return;
      }
    }
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body, icon: "/images/gtm-logo.png" });
    }
  };

  const handleEnableAlarm = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setFeedback({
        type: "err",
        text: "Votre navigateur ne supporte pas les notifications système.",
      });
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === "granted") {
      setReminderEnabled(true);
      localStorage.setItem("gtm_reminder_enabled", "true");
      localStorage.setItem("gtm_reminder_time", reminderTime);
      await triggerSystemReminder(
        "Alarme GTM Activée",
        `Rappel quotidien programmé à ${reminderTime} pour vos ${dailyDueToday} goud/jour.`
      );
      setFeedback({
        type: "ok",
        text: `Alarme quotidienne activée pour ${reminderTime} (visible sur votre écran même hors du site).`,
      });
    } else {
      setFeedback({
        type: "err",
        text: "Permission refusée. Autorisez les notifications dans les réglages de votre navigateur.",
      });
    }
  };

  // Mutations Apollo
  const [subscribePlan, { loading: subLoading }] = useMutation(
    SUBSCRIBE_TO_SAVINGS_PLAN
  );
  const [submitDeposit] = useMutation(SUBMIT_NATCASH_DEPOSIT);
  const [requestWithdrawal, { loading: withdrawLoading }] =
    useMutation(REQUEST_WITHDRAWAL);
  const [requestCredit, { loading: creditLoading }] =
    useMutation(REQUEST_CREDIT);
  const [sendMessage, { loading: msgLoading }] = useMutation(SEND_MESSAGE);
  const [deleteMessage] = useMutation(DELETE_MESSAGE);
  const [markNotifRead] = useMutation(MARK_NOTIFICATION_READ);

  const handleLogout = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const copyAccountNumber = () => {
    if (!profile?.account_number) return;
    navigator.clipboard.writeText(profile.account_number);
    setCopiedAcc(true);
    setTimeout(() => setCopiedAcc(false), 2000);
  };

  const handleSubscribe = async (planId: number) => {
    setFeedback(null);
    try {
      await subscribePlan({ variables: { planId } });
      await refetch();
      setFeedback({
        type: "ok",
        text: "Nouveau plan activé avec succès dans votre espace.",
      });
    } catch (e: unknown) {
      setFeedback({
        type: "err",
        text: e instanceof Error ? e.message : "Erreur lors de la souscription.",
      });
    }
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!depSubId) {
      setFeedback({
        type: "err",
        text: "Veuillez sélectionner le plan d'épargne concerné.",
      });
      return;
    }
    if (!depFile) {
      setFeedback({
        type: "err",
        text: "Veuillez joindre la capture/preuve de paiement NatCash.",
      });
      return;
    }

    setUploadingDeposit(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const ext = depFile.name.split(".").pop() || "jpg";
      const filePath = `${profile.id}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("payment-proofs")
        .upload(filePath, depFile, { upsert: false });

      if (uploadError) {
        throw new Error(
          "Échec du téléversement de la preuve de paiement : " +
            uploadError.message
        );
      }

      await submitDeposit({
        variables: {
          subscriptionId: depSubId,
          amountHtg: parseFloat(depAmount),
          senderNatcashPhone: depPhone,
          transactionRef: depRef,
          proofImagePath: filePath,
        },
      });

      setDepAmount("");
      setDepRef("");
      setDepFile(null);
      await refetch();
      setFeedback({
        type: "ok",
        text: "Dépôt NatCash envoyé ! En attente de validation par l'administration.",
      });
    } catch (e: unknown) {
      setFeedback({
        type: "err",
        text: e instanceof Error ? e.message : "Erreur lors de l'envoi du dépôt.",
      });
    } finally {
      setUploadingDeposit(false);
    }
  };

  const handleWithdrawalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!withdrawSubId) return;
    setFeedback(null);
    try {
      await requestWithdrawal({
        variables: {
          subscriptionId: withdrawSubId,
          method: withdrawMethod,
          recipientPhone: withdrawPhone || profile?.phone,
        },
      });
      setWithdrawSubId(null);
      setWithdrawPhone("");
      await refetch();
      setFeedback({
        type: "ok",
        text: "Votre demande de retrait a été transmise à l'administration.",
      });
    } catch (e: unknown) {
      setFeedback({
        type: "err",
        text: e instanceof Error ? e.message : "Erreur lors de la demande.",
      });
    }
  };

  const handleCreditRequest = async (creditPlanId: number) => {
    setFeedback(null);
    const phoneToUse = creditPhone.trim() || profile?.phone;
    if (!phoneToUse) {
      setFeedback({
        type: "err",
        text: "Veuillez renseigner votre numéro MonCash ou NatCash de réception.",
      });
      return;
    }
    try {
      await requestCredit({
        variables: {
          creditPlanId,
          payoutMethod: creditMethod,
          recipientPhone: phoneToUse,
        },
      });
      await refetch();
      setFeedback({
        type: "ok",
        text: "Demande de crédit GTM envoyée avec succès.",
      });
    } catch (e: unknown) {
      setFeedback({
        type: "err",
        text: e instanceof Error ? e.message : "Erreur lors de la demande.",
      });
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim() || !profile?.id) return;
    setFeedback(null);
    try {
      await sendMessage({
        variables: { clientId: profile.id, content: chatText },
      });
      setChatText("");
      await refetch();
    } catch (e: unknown) {
      setFeedback({
        type: "err",
        text:
          e instanceof Error
            ? e.message
            : "Impossible d'envoyer le message.",
      });
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    setFeedback(null);
    try {
      await deleteMessage({ variables: { messageId } });
      await refetch();
    } catch (e: unknown) {
      setFeedback({
        type: "err",
        text:
          e instanceof Error
            ? e.message
            : "Impossible de supprimer le message.",
      });
    }
  };

  const openMessagesSection = () => {
    setActiveTab("messages");
    setTimeout(() => {
      document
        .getElementById("messages-section")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 80);
  };

  const handleExportClientExcel = () => {
    if (!profile) return;
    const headers = [
      "Type",
      "Date",
      "Compte",
      "Montant (goud)",
      "Référence / Canal",
      "Statut",
    ];
    const rows: (string | number)[][] = [
      ...deposits.map(
        (d: {
          created_at: string;
          amount_htg: number;
          transaction_ref: string;
          status: string;
        }) => [
          "Dépôt NatCash",
          new Date(d.created_at).toLocaleDateString("fr-FR"),
          profile.account_number,
          d.amount_htg,
          d.transaction_ref,
          d.status,
        ]
      ),
      ...withdrawals.map(
        (w: {
          created_at: string;
          amount_htg: number;
          method: string;
          outgoing_tx_ref?: string;
          status: string;
        }) => [
          "Retrait",
          new Date(w.created_at).toLocaleDateString("fr-FR"),
          profile.account_number,
          w.amount_htg,
          `${w.method} ${w.outgoing_tx_ref ?? ""}`.trim(),
          w.status,
        ]
      ),
      ...credits.map(
        (c: {
          created_at: string;
          credit_amount_htg: number;
          payout_method: string;
          status: string;
        }) => [
          "Crédit GTM",
          new Date(c.created_at).toLocaleDateString("fr-FR"),
          profile.account_number,
          c.credit_amount_htg,
          c.payout_method,
          c.status,
        ]
      ),
    ];
    exportToExcelCSV(`bilan-gtm-${profile.account_number}.csv`, headers, rows);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#051122] text-white">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#EAB308] border-t-transparent" />
          <p className="mt-4 text-sm text-slate-300">
            Chargement de votre espace GTM...
          </p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#051122] px-4 text-center text-white">
        <AlertCircle className="h-10 w-10 text-amber-400" />
        <h1 className="mt-4 font-display text-xl font-bold">
          {error?.message || "Session expirée ou accès non autorisé"}
        </h1>
        <button
          onClick={() => router.push("/login")}
          className="mt-6 rounded-full bg-[#EAB308] px-6 py-3 text-sm font-bold text-[#051122]"
        >
          Se connecter
        </button>
      </div>
    );
  }

  const totalDeposited = subscriptions.reduce(
    (acc: number, s: { total_deposited_htg: number }) =>
      acc + Number(s.total_deposited_htg || 0),
    0
  );
  const totalWithdrawn = withdrawals
    .filter((w: { status: string }) => w.status === "PAID")
    .reduce(
      (acc: number, w: { amount_htg: number }) =>
        acc + Number(w.amount_htg || 0),
      0
    );
  const activePlansCount = subscriptions.filter(
    (s: { status: string }) => s.status === "ACTIVE"
  ).length;
  const unreadNotifs = notifications.filter(
    (n: { is_read: boolean }) => !n.is_read
  ).length;

  const approvedDeposits = deposits.filter(
    (d: { status: string }) => d.status === "APPROVED"
  );
  const maxDepositChart = Math.max(
    1,
    ...approvedDeposits.map((d: { amount_htg: number }) =>
      Number(d.amount_htg || 0)
    )
  );

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-slate-900">
      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-[#051122] text-white print:hidden">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <div className="relative h-10 w-16 overflow-hidden rounded-lg bg-white p-0.5">
              <Image
                src="/images/gtm-logo.png"
                alt="Logo GTM"
                fill
                sizes="64px"
                className="object-contain"
              />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-white">
                {profile.full_name}
              </p>
              <button
                type="button"
                onClick={copyAccountNumber}
                className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#FDE68A] hover:underline"
              >
                <span>Compte : {profile.account_number}</span>
                {copiedAcc ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 opacity-80" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openMessagesSection}
              className="relative inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15"
            >
              <Bell className="h-4 w-4 text-[#EAB308]" />
              <span>Notifications</span>
              {unreadNotifs > 0 && (
                <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {unreadNotifs}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {feedback && (
          <div
            className={`mb-6 flex items-center gap-2.5 rounded-2xl border px-5 py-3.5 text-sm font-medium print:hidden ${
              feedback.type === "ok"
                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                : "border-rose-300 bg-rose-50 text-rose-900"
            }`}
          >
            {feedback.type === "ok" ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* BANDEAU ALARME QUOTIDIENNE & GESTION DES RETARDS */}
        {activePlansCount > 0 && (
          <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-12 print:hidden">
            {/* Alerte Retard / Dépôt du jour */}
            <div
              className={`flex flex-col justify-between gap-3 rounded-2xl border p-5 lg:col-span-7 sm:flex-row sm:items-center ${
                totalDaysLate > 0
                  ? "border-rose-300 bg-rose-50 text-rose-950"
                  : "border-emerald-300 bg-emerald-50 text-emerald-950"
              }`}
            >
              <div className="flex items-start gap-3">
                {totalDaysLate > 0 ? (
                  <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
                )}
                <div>
                  <p className="font-display text-sm font-bold">
                    {totalDaysLate > 0
                      ? `Retard détecté : ${totalDaysLate} jour(s) à régulariser`
                      : "Vous êtes à jour sur vos dépôts quotidiens"}
                  </p>
                  <p className="mt-0.5 text-xs">
                    Somme totale à déposer chaque jour selon vos plans actifs :{" "}
                    <strong>{dailyDueToday} goud / jour</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("deposit")}
                className="shrink-0 rounded-full bg-[#051122] px-4 py-2 text-xs font-bold text-[#FDE68A]"
              >
                Déposer maintenant
              </button>
            </div>

            {/* Configuration Alarme Écran d'accueil / Hors site */}
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#D4A017]/40 bg-[#051122] p-5 text-white lg:col-span-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <BellRing className="h-6 w-6 shrink-0 text-[#EAB308]" />
                <div>
                  <p className="text-xs font-bold text-[#FDE68A]">
                    Alarme Rappel Quotidien
                  </p>
                  <p className="text-[11px] text-slate-300">
                    Notification sur votre écran même hors du site
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => {
                    setReminderTime(e.target.value);
                    localStorage.setItem("gtm_reminder_time", e.target.value);
                  }}
                  className="rounded-lg border border-white/20 bg-[#0A1D37] px-2 py-1.5 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={handleEnableAlarm}
                  className="rounded-full bg-[#EAB308] px-3.5 py-2 text-xs font-bold text-[#051122] hover:brightness-105"
                >
                  {reminderEnabled ? "Actif ✓" : "Activer"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* KPIs RÉELS DU CLIENT */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Numéro de Compte Unique
            </span>
            <p className="mt-1.5 font-mono text-2xl font-extrabold text-[#051122]">
              {profile.account_number}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Plans Actifs / Retards
            </span>
            <p className="mt-1.5 font-display text-2xl font-extrabold text-[#051122] tabular-nums">
              {activePlansCount} / 5{" "}
              {totalDaysLate > 0 && (
                <span className="text-sm font-bold text-rose-600">
                  ({totalDaysLate}j retard)
                </span>
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Déposé Validé
            </span>
            <p className="mt-1.5 font-display text-2xl font-extrabold text-[#051122] tabular-nums">
              {totalDeposited.toLocaleString("fr-HT")} goud
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#051122] p-5 text-white shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
              Retraits Reçus / Crédit
            </span>
            <p className="mt-1.5 font-display text-xl font-extrabold tabular-nums">
              {totalWithdrawn.toLocaleString("fr-HT")} goud
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Crédit GTM : {hasSavingsPlan ? "Débloqué" : "Verrouillé"}
            </p>
          </div>
        </div>

        {/* NAVIGATION PAR ONGLETS */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3 print:hidden">
          {[
            { id: "plans", label: "Mes 5 Plans & Retraits", icon: Layers },
            { id: "deposit", label: "Déposer (NatCash)", icon: Smartphone },
            { id: "credit", label: "Crédit GTM (30j)", icon: CreditCard },
            {
              id: "history",
              label: "Historique, Graphique & Bilan",
              icon: History,
            },
            {
              id: "messages",
              label: `Messages & Notifications (${unreadNotifs})`,
              icon: MessageSquare,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  setActiveTab(
                    tab.id as
                      | "plans"
                      | "deposit"
                      | "credit"
                      | "history"
                      | "messages"
                  )
                }
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-all ${
                  active
                    ? "bg-[#051122] text-[#FDE68A] shadow-sm"
                    : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ONGLET 1 : MES PLANS D'ÉPARGNE & DEMANDE DE RETRAIT */}
        {activeTab === "plans" && (
          <div className="mt-6 space-y-8">
            <div>
              <h2 className="font-display text-lg font-bold text-[#051122]">
                Vos Plans Souscrits
              </h2>
              {subscriptions.length === 0 ? (
                <div className="mt-3 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                  Vous n&apos;avez pas encore activé de plan d&apos;épargne.
                  Choisissez l&apos;un des 5 plans ci-dessous pour démarrer.
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {subscriptions.map(
                    (sub: {
                      id: string;
                      status: string;
                      days_completed: number;
                      days_late: number;
                      total_deposited_htg: number;
                      can_withdraw: boolean;
                      plan?: {
                        name: string;
                        daily_deposit_htg: number;
                        payout_amount_htg: number;
                        annual_bonus_htg: number;
                      };
                    }) => (
                      <div
                        key={sub.id}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="rounded-full bg-[#051122] px-3 py-1 text-xs font-bold text-[#FDE68A]">
                              {sub.plan?.name}
                            </span>
                            <div className="flex items-center gap-2">
                              {sub.days_late > 0 && (
                                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                                  {sub.days_late}j retard
                                </span>
                              )}
                              <span className="text-xs font-bold text-slate-500">
                                {sub.status}
                              </span>
                            </div>
                          </div>
                          <div className="mt-4 grid grid-cols-2 gap-3 text-xs tabular-nums">
                            <div className="rounded-xl bg-slate-50 p-3">
                              <span className="text-slate-500">
                                Dépôt / jour
                              </span>
                              <p className="mt-0.5 font-bold text-[#051122]">
                                {sub.plan?.daily_deposit_htg} goud
                              </p>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-3">
                              <span className="text-slate-500">
                                Jours validés
                              </span>
                              <p className="mt-0.5 font-bold text-[#051122]">
                                {sub.days_completed} / 30 jou
                              </p>
                            </div>
                            <div className="rounded-xl bg-emerald-50 p-3">
                              <span className="text-emerald-800">
                                Wap resevwa
                              </span>
                              <p className="mt-0.5 font-bold text-emerald-700">
                                {sub.plan?.payout_amount_htg} goud
                              </p>
                            </div>
                            <div className="rounded-xl bg-[#FEF6D8] p-3">
                              <span className="text-[#B8860B]">
                                Bonis ane a
                              </span>
                              <p className="mt-0.5 font-bold text-[#B8860B]">
                                + {sub.plan?.annual_bonus_htg} goud
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setDepSubId(sub.id);
                              setDepAmount(
                                String(sub.plan?.daily_deposit_htg ?? "")
                              );
                              setActiveTab("deposit");
                            }}
                            className="flex-1 rounded-full bg-[#051122] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0A1D37]"
                          >
                            Déposer (NatCash)
                          </button>

                          <button
                            type="button"
                            disabled={!sub.can_withdraw}
                            onClick={() => setWithdrawSubId(sub.id)}
                            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold transition-all ${
                              sub.can_withdraw
                                ? "bg-[#EAB308] text-[#051122] hover:brightness-105"
                                : "cursor-not-allowed bg-slate-100 text-slate-400"
                            }`}
                          >
                            <ArrowDownToLine className="h-3.5 w-3.5" />
                            <span>Demander un retrait</span>
                          </button>
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>

            <div>
              <h2 className="font-display text-lg font-bold text-[#051122]">
                Ajouter un Plan d&apos;Épargne (5 Plan - 5 Opsyon)
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {savingsPlans.map(
                  (p: {
                    id: number;
                    name: string;
                    daily_deposit_htg: number;
                    payout_amount_htg: number;
                    annual_bonus_htg: number;
                  }) => (
                    <div
                      key={p.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div>
                        <span className="text-xs font-bold uppercase text-[#D4A017]">
                          {p.name}
                        </span>
                        <p className="mt-1 font-display text-2xl font-extrabold text-[#051122] tabular-nums">
                          {p.daily_deposit_htg} goud/j
                        </p>
                        <p className="mt-2 text-xs text-slate-600 tabular-nums">
                          30j : <strong>{p.payout_amount_htg} goud</strong>
                        </p>
                        <p className="text-xs text-[#B8860B] tabular-nums">
                          Bonis ane a : <strong>+{p.annual_bonus_htg}</strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={subLoading}
                        onClick={() => handleSubscribe(p.id)}
                        className="mt-4 inline-flex w-full items-center justify-center gap-1 rounded-full bg-[#051122] py-2.5 text-xs font-bold text-[#FDE68A] hover:bg-[#0A1D37] disabled:opacity-60"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Activer</span>
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}

        {/* ONGLET 2 : DÉPÔT NATCASH */}
        {activeTab === "deposit" && (
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
              <h2 className="font-display text-lg font-bold text-[#051122]">
                Envoyer un Dépôt NatCash
              </h2>
              <div className="mt-3 rounded-xl bg-[#051122] p-4 text-xs text-white">
                <p className="text-slate-300">
                  Numéro NatCash officiel GTM à créditer :
                </p>
                <p className="mt-1 font-mono text-lg font-extrabold text-[#FDE68A]">
                  {OFFICIAL_NATCASH}
                </p>
                <p className="mt-2 text-slate-300">
                  Votre numéro de compte :{" "}
                  <strong className="font-mono text-white">
                    {profile.account_number}
                  </strong>
                </p>
              </div>

              <form onSubmit={handleDepositSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">
                    Plan concerné
                  </label>
                  <select
                    required
                    value={depSubId}
                    onChange={(e) => setDepSubId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="">-- Sélectionnez un plan --</option>
                    {subscriptions.map(
                      (s: {
                        id: string;
                        plan?: { name: string; daily_deposit_htg: number };
                      }) => (
                        <option key={s.id} value={s.id}>
                          {s.plan?.name} ({s.plan?.daily_deposit_htg} goud/j)
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">
                    Montant envoyé (goud)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={depAmount}
                    onChange={(e) => setDepAmount(e.target.value)}
                    placeholder="Ex: 150"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">
                    Votre numéro NatCash expéditeur
                  </label>
                  <input
                    type="tel"
                    required
                    value={depPhone}
                    onChange={(e) => setDepPhone(e.target.value)}
                    placeholder={profile.phone || "509-XXXX-XXXX"}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">
                    ID / Référence de transaction NatCash
                  </label>
                  <input
                    type="text"
                    required
                    value={depRef}
                    onChange={(e) => setDepRef(e.target.value)}
                    placeholder="Ex: NC-98273645"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">
                    Preuve de paiement (Capture d&apos;écran)
                  </label>
                  <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Upload className="h-4 w-4 text-[#D4A017]" />
                    <span>
                      {depFile
                        ? depFile.name
                        : "Cliquez pour choisir une image ou PDF"}
                    </span>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      className="hidden"
                      onChange={(e) =>
                        setDepFile(e.target.files?.[0] ?? null)
                      }
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={uploadingDeposit}
                  className="w-full rounded-full bg-[#051122] py-3.5 text-sm font-bold text-[#FDE68A] hover:bg-[#0A1D37] disabled:opacity-60"
                >
                  {uploadingDeposit
                    ? "Envoi en cours..."
                    : "Soumettre le dépôt NatCash"}
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
              <h2 className="font-display text-lg font-bold text-[#051122]">
                Derniers Dépôts NatCash
              </h2>
              {deposits.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  Aucun dépôt soumis pour le moment.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead className="bg-slate-50 font-bold uppercase text-slate-600">
                      <tr>
                        <th className="px-3 py-2.5">Date</th>
                        <th className="px-3 py-2.5">Montant</th>
                        <th className="px-3 py-2.5">Référence</th>
                        <th className="px-3 py-2.5">Statut</th>
                        <th className="px-3 py-2.5">Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {deposits.map(
                        (d: {
                          id: string;
                          created_at: string;
                          amount_htg: number;
                          transaction_ref: string;
                          status: string;
                          admin_note?: string;
                        }) => (
                          <tr key={d.id}>
                            <td className="px-3 py-2.5 text-slate-500">
                              {new Date(d.created_at).toLocaleDateString("fr-FR")}
                            </td>
                            <td className="px-3 py-2.5 font-bold">
                              {d.amount_htg} goud
                            </td>
                            <td className="px-3 py-2.5 font-mono">
                              {d.transaction_ref}
                            </td>
                            <td className="px-3 py-2.5">
                              <span
                                className={`rounded-full px-2.5 py-0.5 font-bold ${
                                  d.status === "APPROVED"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : d.status === "REJECTED"
                                    ? "bg-rose-100 text-rose-800"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {d.status}
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-slate-600">
                              {d.admin_note ?? "—"}
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ONGLET 3 : CRÉDIT GTM */}
        {activeTab === "credit" && (
          <div className="mt-6 space-y-6">
            {!hasSavingsPlan ? (
              <div className="flex items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-6 text-sm font-semibold text-amber-950">
                <Lock className="h-6 w-6 shrink-0 text-amber-600" />
                <span>
                  Pou gen aksè avèk kredi a fòk ou gen youn nan plan sa yo.
                  Veuillez d&apos;abord activer un plan d&apos;épargne.
                </span>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-slate-200 bg-white p-5">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600">
                      Mode de réception du crédit
                    </label>
                    <select
                      value={creditMethod}
                      onChange={(e) =>
                        setCreditMethod(
                          e.target.value as "MONCASH" | "NATCASH"
                        )
                      }
                      className="mt-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    >
                      <option value="NATCASH">NatCash</option>
                      <option value="MONCASH">MonCash</option>
                    </select>
                  </div>
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-xs font-bold uppercase text-slate-600">
                      Numéro de téléphone bénéficiaire
                    </label>
                    <input
                      type="tel"
                      value={creditPhone}
                      onChange={(e) => setCreditPhone(e.target.value)}
                      placeholder={profile.phone || "509-XXXX-XXXX"}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  {creditPlans.map(
                    (cp: {
                      id: number;
                      name: string;
                      credit_amount_htg: number;
                      repayment_amount_htg: number;
                    }) => (
                      <div
                        key={cp.id}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                      >
                        <div>
                          <span className="text-xs font-bold uppercase text-[#D4A017]">
                            {cp.name}
                          </span>
                          <p className="mt-1 font-display text-xl font-extrabold text-[#051122] tabular-nums">
                            Kredi {cp.credit_amount_htg} goud
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Durée : 30 jou
                          </p>
                          <p className="mt-2 text-xs font-bold text-[#0B6E4F] tabular-nums">
                            Wap vèse : {cp.repayment_amount_htg} goud
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={creditLoading}
                          onClick={() => handleCreditRequest(cp.id)}
                          className="mt-4 w-full rounded-full bg-[#051122] py-2.5 text-xs font-bold text-[#FDE68A] hover:bg-[#0A1D37] disabled:opacity-60"
                        >
                          Demander
                        </button>
                      </div>
                    )
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* ONGLET 4 : HISTORIQUE, GRAPHIQUE & BILAN IMPRIMABLE (PDF / EXCEL) */}
        {activeTab === "history" && (
          <div className="mt-6 space-y-6">
            {/* Section Bilan & Export PDF / Excel */}
            <div className="rounded-2xl border border-[#D4A017]/40 bg-white p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[#051122]">
                    Bilan Financier Personnel — {profile.full_name} (
                    {profile.account_number})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Généré le {new Date().toLocaleDateString("fr-FR")}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={printReportPDF}
                    className="inline-flex items-center gap-2 rounded-full bg-[#051122] px-5 py-2.5 text-xs font-bold text-[#FDE68A] hover:bg-[#0A1D37]"
                  >
                    <Printer className="h-4 w-4" />
                    <span>Imprimer / PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportClientExcel}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0B6E4F] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#08523A]"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    <span>Exporter Excel (.csv)</span>
                  </button>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4 tabular-nums">
                <div className="rounded-xl bg-slate-50 p-4">
                  <span className="text-xs text-slate-500">Total Déposé</span>
                  <p className="mt-1 font-display text-lg font-extrabold text-[#051122]">
                    {totalDeposited} goud
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <span className="text-xs text-slate-500">Total Retiré</span>
                  <p className="mt-1 font-display text-lg font-extrabold text-[#0B6E4F]">
                    {totalWithdrawn} goud
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <span className="text-xs text-slate-500">Plans Actifs</span>
                  <p className="mt-1 font-display text-lg font-extrabold text-[#051122]">
                    {activePlansCount}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <span className="text-xs text-slate-500">Jours de Retard</span>
                  <p className="mt-1 font-display text-lg font-extrabold text-rose-600">
                    {totalDaysLate} jour(s)
                  </p>
                </div>
              </div>
            </div>

            {/* Graphique réel des dépôts approuvés */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#051122]">
                <TrendingUp className="h-5 w-5 text-[#D4A017]" />
                Graphique des Dépôts Validés (NatCash)
              </h3>
              {approvedDeposits.length === 0 ? (
                <p className="mt-4 text-xs text-slate-500">
                  Aucun dépôt validé à afficher sur le graphique pour
                  l&apos;instant.
                </p>
              ) : (
                <div className="mt-5 flex h-44 items-end gap-3 overflow-x-auto border-b border-slate-200 pb-2 pt-4">
                  {approvedDeposits
                    .slice(0, 14)
                    .reverse()
                    .map(
                      (d: {
                        id: string;
                        amount_htg: number;
                        created_at: string;
                      }) => {
                        const heightPct = Math.max(
                          12,
                          Math.round(
                            (Number(d.amount_htg) / maxDepositChart) * 100
                          )
                        );
                        return (
                          <div
                            key={d.id}
                            className="flex min-w-[44px] flex-1 flex-col items-center gap-1.5"
                          >
                            <span className="text-[10px] font-bold text-[#051122] tabular-nums">
                              {d.amount_htg}
                            </span>
                            <div
                              className="w-full max-w-[36px] rounded-t-lg bg-gradient-to-t from-[#051122] to-[#EAB308]"
                              style={{ height: `${heightPct}%` }}
                            />
                            <span className="text-[10px] text-slate-500">
                              {new Date(d.created_at).toLocaleDateString(
                                "fr-FR",
                                { day: "2-digit", month: "2-digit" }
                              )}
                            </span>
                          </div>
                        );
                      }
                    )}
                </div>
              )}
            </div>

            {/* Tableau Historique Complet */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-display text-base font-bold text-[#051122]">
                Historique Complet des Opérations
              </h3>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="bg-slate-50 font-bold uppercase text-slate-600">
                    <tr>
                      <th className="px-3 py-2.5">Opération</th>
                      <th className="px-3 py-2.5">Date</th>
                      <th className="px-3 py-2.5">Montant</th>
                      <th className="px-3 py-2.5">Référence / Canal</th>
                      <th className="px-3 py-2.5">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {deposits.map(
                      (d: {
                        id: string;
                        created_at: string;
                        amount_htg: number;
                        transaction_ref: string;
                        status: string;
                      }) => (
                        <tr key={`dep-${d.id}`}>
                          <td className="px-3 py-2.5 font-bold">
                            Dépôt NatCash
                          </td>
                          <td className="px-3 py-2.5">
                            {new Date(d.created_at).toLocaleDateString("fr-FR")}
                          </td>
                          <td className="px-3 py-2.5 font-bold">
                            {d.amount_htg} goud
                          </td>
                          <td className="px-3 py-2.5 font-mono">
                            {d.transaction_ref}
                          </td>
                          <td className="px-3 py-2.5 font-bold">{d.status}</td>
                        </tr>
                      )
                    )}
                    {withdrawals.map(
                      (w: {
                        id: string;
                        created_at: string;
                        amount_htg: number;
                        method: string;
                        outgoing_tx_ref?: string;
                        status: string;
                      }) => (
                        <tr key={`wit-${w.id}`}>
                          <td className="px-3 py-2.5 font-bold text-[#0B6E4F]">
                            Retrait
                          </td>
                          <td className="px-3 py-2.5">
                            {new Date(w.created_at).toLocaleDateString("fr-FR")}
                          </td>
                          <td className="px-3 py-2.5 font-bold">
                            {w.amount_htg} goud
                          </td>
                          <td className="px-3 py-2.5">
                            {w.method} {w.outgoing_tx_ref ?? ""}
                          </td>
                          <td className="px-3 py-2.5 font-bold">{w.status}</td>
                        </tr>
                      )
                    )}
                    {credits.map(
                      (c: {
                        id: string;
                        created_at: string;
                        credit_amount_htg: number;
                        payout_method: string;
                        status: string;
                      }) => (
                        <tr key={`crd-${c.id}`}>
                          <td className="px-3 py-2.5 font-bold text-[#B8860B]">
                            Crédit GTM
                          </td>
                          <td className="px-3 py-2.5">
                            {new Date(c.created_at).toLocaleDateString("fr-FR")}
                          </td>
                          <td className="px-3 py-2.5 font-bold">
                            {c.credit_amount_htg} goud
                          </td>
                          <td className="px-3 py-2.5">{c.payout_method}</td>
                          <td className="px-3 py-2.5 font-bold">{c.status}</td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ONGLET 5 : MESSAGES & NOTIFICATIONS */}
        {activeTab === "messages" && (
          <div
            id="messages-section"
            className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12"
          >
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#051122]">
                <Bell className="h-5 w-5 text-[#D4A017]" />
                Notifications Officielles
              </h2>
              {notifications.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  Aucune notification reçue.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {notifications.map(
                    (n: {
                      id: string;
                      title: string;
                      body: string;
                      is_read: boolean;
                      created_at: string;
                    }) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          if (!n.is_read) {
                            markNotifRead({
                              variables: { notificationId: n.id },
                            }).then(() => refetch());
                          }
                        }}
                        className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                          n.is_read
                            ? "border-slate-200 bg-slate-50"
                            : "border-[#D4A017] bg-[#FEF6D8]/50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold text-[#051122]">
                            {n.title}
                          </h3>
                          {!n.is_read && (
                            <span className="rounded-full bg-[#D4A017] px-2 py-0.5 text-[10px] font-bold text-[#051122]">
                              Nouveau
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-slate-700">{n.body}</p>
                        <p className="mt-2 text-[10px] text-slate-400">
                          {new Date(n.created_at).toLocaleString("fr-FR")}
                        </p>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#051122]">
                  <MessageSquare className="h-5 w-5 text-[#0B6E4F]" />
                  Messagerie Directe avec l&apos;Administration
                </h2>

                <div className="mt-4 max-h-[360px] space-y-3 overflow-y-auto rounded-xl bg-slate-50 p-4">
                  {messages.length === 0 ? (
                    <p className="text-center text-xs text-slate-400">
                      Aucun message pour l&apos;instant.
                    </p>
                  ) : (
                    messages.map(
                      (m: {
                        id: string;
                        sender_role: string;
                        content: string;
                      }) => {
                        const isMe = m.sender_role === "CLIENT";
                        return (
                          <div
                            key={m.id}
                            className={`flex flex-col ${
                              isMe ? "items-end" : "items-start"
                            }`}
                          >
                            <div
                              className={`group relative max-w-[85%] rounded-2xl px-4 py-2.5 text-xs ${
                                isMe
                                  ? "bg-[#051122] text-white"
                                  : "bg-white text-slate-800 ring-1 ring-slate-200"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-3">
                                <p className="font-bold text-[10px] opacity-75">
                                  {isMe ? "Vous" : "Administration GTM"}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMessage(m.id)}
                                  className="opacity-60 hover:text-rose-400 hover:opacity-100"
                                  title="Supprimer ce message"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              <p className="mt-0.5">{m.content}</p>
                            </div>
                          </div>
                        );
                      }
                    )
                  )}
                </div>
              </div>

              <form
                onSubmit={handleSendMessage}
                className="mt-4 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder="Écrire un message à l'administration..."
                  className="flex-1 rounded-full border border-slate-300 px-4 py-2.5 text-sm focus:border-[#051122] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={msgLoading}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#051122] px-5 py-2.5 text-xs font-bold text-[#FDE68A] hover:bg-[#0A1D37]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Envoyer</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* MODAL DEMANDE DE RETRAIT */}
      {withdrawSubId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 print:hidden">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-[#051122]">
              Demander un retrait (Échéance 30 jours)
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Choisissez votre canal de réception (MonCash ou NatCash).
            </p>
            <form onSubmit={handleWithdrawalSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600">
                  Canal de réception
                </label>
                <select
                  value={withdrawMethod}
                  onChange={(e) =>
                    setWithdrawMethod(e.target.value as "MONCASH" | "NATCASH")
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                >
                  <option value="MONCASH">MonCash</option>
                  <option value="NATCASH">NatCash</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600">
                  Numéro de téléphone bénéficiaire
                </label>
                <input
                  type="tel"
                  required
                  value={withdrawPhone}
                  onChange={(e) => setWithdrawPhone(e.target.value)}
                  placeholder={profile.phone || "509-XXXX-XXXX"}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setWithdrawSubId(null)}
                  className="flex-1 rounded-full border border-slate-300 py-2.5 text-xs font-bold text-slate-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={withdrawLoading}
                  className="flex-1 rounded-full bg-[#EAB308] py-2.5 text-xs font-bold text-[#051122]"
                >
                  {withdrawLoading ? "Envoi..." : "Confirmer le retrait"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
