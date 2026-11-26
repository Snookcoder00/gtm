"use client";

import React, { useState, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "@apollo/client";
import {
  Users,
  CheckCircle2,
  XCircle,
  LogOut,
  ExternalLink,
  ArrowDownToLine,
  CreditCard,
  Bell,
  MessageSquare,
  Send,
  AlertCircle,
  Search,
  History,
  TrendingUp,
  Printer,
  FileSpreadsheet,
  Ban,
  Unlock,
  Trash2,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useGtmRealtime } from "@/lib/supabase/realtime";
import { exportToExcelCSV, printReportPDF } from "@/lib/exportUtils";
import {
  GET_ADMIN_DASHBOARD,
  GET_CLIENT_MESSAGES,
  VALIDATE_NATCASH_DEPOSIT,
  PROCESS_WITHDRAWAL,
  PROCESS_CREDIT_REQUEST,
  SEND_CLIENT_NOTIFICATION,
  SEND_MESSAGE,
  DELETE_MESSAGE,
  TOGGLE_BLOCK_USER,
  DELETE_USER,
} from "@/graphql/client/operations";

export default function AdminDashboardPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useQuery(GET_ADMIN_DASHBOARD, {
    fetchPolicy: "network-only",
    pollInterval: 5000,
  });

  const adminData = data?.adminDashboard;
  const totalClients = adminData?.total_clients ?? 0;
  const clients = adminData?.clients ?? [];
  const pendingDeposits = adminData?.pending_deposits ?? [];
  const allDeposits = adminData?.all_deposits ?? [];
  const pendingWithdrawals = adminData?.pending_withdrawals ?? [];
  const allWithdrawals = adminData?.all_withdrawals ?? [];
  const pendingCredits = adminData?.pending_credits ?? [];
  const allCredits = adminData?.all_credits ?? [];
  const allSubscriptions = adminData?.all_subscriptions ?? [];
  const recentMessages = adminData?.recent_messages ?? [];

  const [activeTab, setActiveTab] = useState<
    "deposits" | "withdrawals" | "credits" | "clients" | "history"
  >("deposits");
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [txRefMap, setTxRefMap] = useState<Record<string, string>>({});
  const [notifTitle, setNotifTitle] = useState("");
  const [notifBody, setNotifBody] = useState("");
  const [chatText, setChatText] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const { data: msgData, refetch: refetchMessages } = useQuery(
    GET_CLIENT_MESSAGES,
    {
      variables: { clientId: selectedClientId },
      skip: !selectedClientId,
      fetchPolicy: "no-cache",
      pollInterval: 4000,
    }
  );

  const handleRealtimeUpdate = useCallback(() => {
    refetch();
    if (selectedClientId) {
      refetchMessages();
    }
  }, [refetch, selectedClientId, refetchMessages]);

  useGtmRealtime({
    isAdmin: true,
    onUpdate: handleRealtimeUpdate,
  });

  const [validateDeposit] = useMutation(VALIDATE_NATCASH_DEPOSIT);
  const [processWithdrawal] = useMutation(PROCESS_WITHDRAWAL);
  const [processCredit] = useMutation(PROCESS_CREDIT_REQUEST);
  const [sendNotif] = useMutation(SEND_CLIENT_NOTIFICATION);
  const [sendMessage] = useMutation(SEND_MESSAGE);
  const [deleteMessage] = useMutation(DELETE_MESSAGE);
  const [toggleBlockUser] = useMutation(TOGGLE_BLOCK_USER);
  const [deleteUser] = useMutation(DELETE_USER);

  const handleLogout = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const handleValidateDeposit = async (
    depositId: string,
    approve: boolean
  ) => {
    setFeedback(null);
    const note = approve
      ? "Dépôt NatCash vérifié et validé"
      : window.prompt("Motif du rejet :") || "Preuve ou référence invalide";
    try {
      await validateDeposit({
        variables: { depositId, approve, adminNote: note },
      });
      await refetch();
      setFeedback({
        type: "ok",
        text: approve ? "Dépôt approuvé et crédité." : "Dépôt rejeté.",
      });
    } catch (e: unknown) {
      setFeedback({
        type: "err",
        text: e instanceof Error ? e.message : "Erreur de validation.",
      });
    }
  };

  const handleProcessWithdrawal = async (
    withdrawalId: string,
    approve: boolean
  ) => {
    setFeedback(null);
    const outgoingTxRef = txRefMap[withdrawalId] ?? "";
    if (approve && !outgoingTxRef.trim()) {
      setFeedback({
        type: "err",
        text: "Veuillez saisir la référence de transaction sortante (MonCash ou NatCash) avant de confirmer le paiement.",
      });
      return;
    }
    try {
      await processWithdrawal({
        variables: { withdrawalId, approve, outgoingTxRef },
      });
      await refetch();
      setFeedback({
        type: "ok",
        text: approve ? "Retrait marqué comme payé." : "Retrait rejeté.",
      });
    } catch (e: unknown) {
      setFeedback({
        type: "err",
        text: e instanceof Error ? e.message : "Erreur lors du traitement.",
      });
    }
  };

  const handleProcessCredit = async (creditId: string, approve: boolean) => {
    setFeedback(null);
    const outgoingTxRef = txRefMap[creditId] ?? "";
    try {
      await processCredit({
        variables: { creditId, approve, outgoingTxRef },
      });
      await refetch();
      setFeedback({
        type: "ok",
        text: approve ? "Crédit approuvé." : "Crédit rejeté.",
      });
    } catch (e: unknown) {
      setFeedback({
        type: "err",
        text: e instanceof Error ? e.message : "Erreur lors du traitement.",
      });
    }
  };

  const handleToggleBlock = async (
    userId: string,
    currentlyBlocked: boolean
  ) => {
    setFeedback(null);
    const reason = !currentlyBlocked
      ? window.prompt("Motif du blocage :") ||
        "Suspension administrative"
      : undefined;
    try {
      await toggleBlockUser({
        variables: { userId, block: !currentlyBlocked, reason },
      });
      await refetch();
      setFeedback({
        type: "ok",
        text: !currentlyBlocked
          ? "Utilisateur bloqué avec succès."
          : "Utilisateur débloqué avec succès.",
      });
    } catch (e: unknown) {
      setFeedback({
        type: "err",
        text: e instanceof Error ? e.message : "Erreur lors de l'action.",
      });
    }
  };

  const handleDeleteUser = async (userId: string, name: string) => {
    if (
      !window.confirm(
        `Confirmez-vous la suppression définitive du compte de ${name} ? Cette action est irréversible.`
      )
    ) {
      return;
    }
    setFeedback(null);
    try {
      await deleteUser({ variables: { userId } });
      if (selectedClientId === userId) setSelectedClientId("");
      await refetch();
      setFeedback({
        type: "ok",
        text: `Compte de ${name} supprimé définitivement.`,
      });
    } catch (e: unknown) {
      setFeedback({
        type: "err",
        text: e instanceof Error ? e.message : "Erreur lors de la suppression.",
      });
    }
  };

  const handleSelectClient = (clientId: string) => {
    setSelectedClientId(clientId);
  };

  const clientMessagesCount = recentMessages.filter(
    (m: { sender_role: string }) => m.sender_role === "CLIENT"
  ).length;

  const openAdminMessages = () => {
    setActiveTab("clients");
    const latestClientMsg = recentMessages.find(
      (m: { sender_role: string }) => m.sender_role === "CLIENT"
    );
    if (latestClientMsg?.client_id) {
      setSelectedClientId(latestClientMsg.client_id);
    } else if (!selectedClientId && clients[0]?.id) {
      setSelectedClientId(clients[0].id);
    }
    setTimeout(() => {
      document
        .getElementById("admin-messages-section")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleDeleteAdminMessage = async (messageId: string) => {
    setFeedback(null);
    try {
      await deleteMessage({ variables: { messageId } });
      await refetchMessages();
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

  const handleSendNotif = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId) return;
    setFeedback(null);
    try {
      await sendNotif({
        variables: {
          clientId: selectedClientId,
          title: notifTitle,
          body: notifBody,
        },
      });
      setNotifTitle("");
      setNotifBody("");
      setFeedback({
        type: "ok",
        text: "Notification envoyée au client en temps réel.",
      });
    } catch (e: unknown) {
      setFeedback({
        type: "err",
        text: e instanceof Error ? e.message : "Erreur d'envoi.",
      });
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId || !chatText.trim()) return;
    setFeedback(null);
    try {
      await sendMessage({
        variables: { clientId: selectedClientId, content: chatText },
      });
      setChatText("");
      await refetchMessages();
      await refetch();
    } catch (e: unknown) {
      setFeedback({
        type: "err",
        text:
          e instanceof Error
            ? e.message
            : "Impossible d'envoyer la réponse.",
      });
    }
  };

  const handleExportAdminExcel = () => {
    const headers = [
      "Type",
      "Date",
      "Client",
      "Numéro Compte",
      "Montant (goud)",
      "Référence / Canal",
      "Statut",
    ];
    const rows: (string | number)[][] = [
      ...allDeposits.map(
        (d: {
          created_at: string;
          amount_htg: number;
          transaction_ref: string;
          status: string;
          account_number: string;
          client?: { full_name: string };
        }) => [
          "Dépôt NatCash",
          new Date(d.created_at).toLocaleDateString("fr-FR"),
          d.client?.full_name ?? "Client",
          d.account_number,
          d.amount_htg,
          d.transaction_ref,
          d.status,
        ]
      ),
      ...allWithdrawals.map(
        (w: {
          created_at: string;
          amount_htg: number;
          method: string;
          outgoing_tx_ref?: string;
          status: string;
          client?: { full_name: string; account_number: string };
        }) => [
          "Retrait",
          new Date(w.created_at).toLocaleDateString("fr-FR"),
          w.client?.full_name ?? "Client",
          w.client?.account_number ?? "",
          w.amount_htg,
          `${w.method} ${w.outgoing_tx_ref ?? ""}`.trim(),
          w.status,
        ]
      ),
      ...allCredits.map(
        (c: {
          created_at: string;
          credit_amount_htg: number;
          payout_method: string;
          status: string;
          client?: { full_name: string; account_number: string };
        }) => [
          "Crédit GTM",
          new Date(c.created_at).toLocaleDateString("fr-FR"),
          c.client?.full_name ?? "Client",
          c.client?.account_number ?? "",
          c.credit_amount_htg,
          c.payout_method,
          c.status,
        ]
      ),
    ];
    exportToExcelCSV(
      `bilan-global-gtm-${new Date().toISOString().slice(0, 10)}.csv`,
      headers,
      rows
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#051122] text-white">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#EAB308] border-t-transparent" />
          <p className="mt-4 text-sm text-slate-300">
            Chargement de l&apos;administration GTM...
          </p>
        </div>
      </div>
    );
  }

  if (error || !adminData) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#051122] px-4 text-center text-white">
        <AlertCircle className="h-10 w-10 text-rose-400" />
        <h1 className="mt-4 font-display text-xl font-bold">
          Accès réservé à l&apos;administrateur GTM
        </h1>
        <button
          onClick={() => router.push("/login")}
          className="mt-6 rounded-full bg-[#EAB308] px-6 py-3 text-sm font-bold text-[#051122]"
        >
          Connexion Administrateur
        </button>
      </div>
    );
  }

  const totalCollectedHtg = allDeposits
    .filter((d: { status: string }) => d.status === "APPROVED")
    .reduce(
      (acc: number, d: { amount_htg: number }) =>
        acc + Number(d.amount_htg || 0),
      0
    );
  const totalPaidWithdrawalsHtg = allWithdrawals
    .filter((w: { status: string }) => w.status === "PAID")
    .reduce(
      (acc: number, w: { amount_htg: number }) =>
        acc + Number(w.amount_htg || 0),
      0
    );
  const totalApprovedCreditsHtg = allCredits
    .filter((c: { status: string }) => c.status === "APPROVED")
    .reduce(
      (acc: number, c: { credit_amount_htg: number }) =>
        acc + Number(c.credit_amount_htg || 0),
      0
    );
  const lateSubscriptionsCount = allSubscriptions.filter(
    (s: { days_late: number }) => s.days_late > 0
  ).length;

  const maxBar = Math.max(
    1,
    totalCollectedHtg,
    totalPaidWithdrawalsHtg,
    totalApprovedCreditsHtg
  );

  const filteredClients = clients.filter(
    (c: { full_name: string; account_number: string; email: string }) =>
      `${c.full_name} ${c.account_number} ${c.email}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
  );

  const selectedClient = clients.find(
    (c: { id: string }) => c.id === selectedClientId
  );

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-slate-900">
      {/* HEADER ADMIN */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#051122] text-white print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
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
              <span className="rounded-full bg-[#EAB308] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#051122]">
                Administration GTM
              </span>
              <p className="mt-0.5 text-xs text-slate-300">
                Gestion des dépôts NatCash, retraits MonCash/NatCash & Clients
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openAdminMessages}
              className="relative inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15"
            >
              <Bell className="h-4 w-4 text-[#EAB308]" />
              <span>Messages</span>
              {clientMessagesCount > 0 && (
                <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {clientMessagesCount}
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

        {/* KPIs ADMIN RÉELS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-[#051122] p-5 text-white shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
                Nombre Total de Clients
              </span>
              <Users className="h-5 w-5 text-[#EAB308]" />
            </div>
            <p className="mt-2 font-display text-3xl font-extrabold tabular-nums">
              {totalClients}
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Plans en retard : {lateSubscriptionsCount}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Dépôts NatCash en Attente
            </span>
            <p className="mt-2 font-display text-3xl font-extrabold text-amber-600 tabular-nums">
              {pendingDeposits.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Retraits à Envoyer
            </span>
            <p className="mt-2 font-display text-3xl font-extrabold text-[#051122] tabular-nums">
              {pendingWithdrawals.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Demandes de Crédit
            </span>
            <p className="mt-2 font-display text-3xl font-extrabold text-[#0B6E4F] tabular-nums">
              {pendingCredits.length}
            </p>
          </div>
        </div>

        {/* ONGLETS ADMIN */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3 print:hidden">
          {[
            {
              id: "deposits",
              label: `Dépôts NatCash (${pendingDeposits.length})`,
              icon: CheckCircle2,
            },
            {
              id: "withdrawals",
              label: `Envois & Retraits (${pendingWithdrawals.length})`,
              icon: ArrowDownToLine,
            },
            {
              id: "credits",
              label: `Crédits GTM (${pendingCredits.length})`,
              icon: CreditCard,
            },
            {
              id: "clients",
              label: `Clients, Blocage & Chat (${totalClients})`,
              icon: Users,
            },
            {
              id: "history",
              label: "Historique, Graphique & Bilan",
              icon: History,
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
                      | "deposits"
                      | "withdrawals"
                      | "credits"
                      | "clients"
                      | "history"
                  )
                }
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-all ${
                  active
                    ? "bg-[#051122] text-[#FDE68A]"
                    : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ONGLET 1 : VALIDATION DÉPÔTS NATCASH */}
        {activeTab === "deposits" && (
          <div className="mt-6 space-y-4">
            {pendingDeposits.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                Aucun dépôt NatCash en attente de validation.
              </div>
            ) : (
              pendingDeposits.map(
                (d: {
                  id: string;
                  account_number: string;
                  amount_htg: number;
                  sender_natcash_phone: string;
                  transaction_ref: string;
                  proof_signed_url?: string;
                  client?: { full_name: string };
                }) => (
                  <div
                    key={d.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:flex-row lg:items-center"
                  >
                    <div className="space-y-1.5 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold text-[#051122]">
                          {d.client?.full_name}
                        </span>
                        <span className="rounded-full bg-[#051122] px-2.5 py-0.5 font-mono font-bold text-[#FDE68A]">
                          {d.account_number}
                        </span>
                      </div>
                      <p className="text-slate-600 tabular-nums">
                        Montant :{" "}
                        <strong className="text-[#051122]">
                          {d.amount_htg} goud
                        </strong>{" "}
                        | Tél expéditeur :{" "}
                        <strong>{d.sender_natcash_phone}</strong> | Réf :{" "}
                        <strong className="font-mono">{d.transaction_ref}</strong>
                      </p>
                      {d.proof_signed_url && (
                        <a
                          href={d.proof_signed_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-[#0B6E4F] hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Ouvrir la preuve de paiement NatCash</span>
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleValidateDeposit(d.id, true)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0B6E4F] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#08523A]"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Valider le dépôt</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleValidateDeposit(d.id, false)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-rose-700"
                      >
                        <XCircle className="h-4 w-4" />
                        <span>Rejeter</span>
                      </button>
                    </div>
                  </div>
                )
              )
            )}
          </div>
        )}

        {/* ONGLET 2 : RETRAITS & ENVOIS MONCASH / NATCASH */}
        {activeTab === "withdrawals" && (
          <div className="mt-6 space-y-4">
            {pendingWithdrawals.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                Aucune demande de retrait en attente.
              </div>
            ) : (
              pendingWithdrawals.map(
                (w: {
                  id: string;
                  method: string;
                  recipient_phone: string;
                  amount_htg: number;
                  client?: { full_name: string; account_number: string };
                }) => (
                  <div
                    key={w.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:flex-row lg:items-center"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-base font-bold text-[#051122]">
                          {w.client?.full_name}
                        </span>
                        <span className="rounded-full bg-[#051122] px-2.5 py-0.5 font-mono font-bold text-[#FDE68A]">
                          {w.client?.account_number}
                        </span>
                      </div>
                      <p className="text-slate-600 tabular-nums">
                        Envoyer{" "}
                        <strong className="text-[#051122]">
                          {w.amount_htg} goud
                        </strong>{" "}
                        via <strong>{w.method}</strong> au{" "}
                        <strong>{w.recipient_phone}</strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        placeholder="Réf. transaction sortante"
                        value={txRefMap[w.id] ?? ""}
                        onChange={(e) =>
                          setTxRefMap((prev) => ({
                            ...prev,
                            [w.id]: e.target.value,
                          }))
                        }
                        className="rounded-full border border-slate-300 px-4 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleProcessWithdrawal(w.id, true)}
                        className="rounded-full bg-[#0B6E4F] px-5 py-2.5 text-xs font-bold text-white"
                      >
                        Marquer Payé
                      </button>
                      <button
                        type="button"
                        onClick={() => handleProcessWithdrawal(w.id, false)}
                        className="rounded-full bg-rose-600 px-4 py-2.5 text-xs font-bold text-white"
                      >
                        Rejeter
                      </button>
                    </div>
                  </div>
                )
              )
            )}
          </div>
        )}

        {/* ONGLET 3 : CRÉDITS GTM */}
        {activeTab === "credits" && (
          <div className="mt-6 space-y-4">
            {pendingCredits.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                Aucune demande de crédit en attente.
              </div>
            ) : (
              pendingCredits.map(
                (c: {
                  id: string;
                  credit_amount_htg: number;
                  repayment_amount_htg: number;
                  payout_method: string;
                  recipient_phone: string;
                  credit_plan?: { name: string };
                  client?: { full_name: string; account_number: string };
                }) => (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:flex-row lg:items-center"
                  >
                    <div className="space-y-1 text-xs">
                      <p className="font-display text-base font-bold text-[#051122]">
                        {c.client?.full_name} ({c.client?.account_number}) —{" "}
                        {c.credit_plan?.name}
                      </p>
                      <p className="text-slate-600 tabular-nums">
                        Crédit : <strong>{c.credit_amount_htg} goud</strong>{" "}
                        (Remboursement 30j :{" "}
                        <strong>{c.repayment_amount_htg} goud</strong>) via{" "}
                        <strong>{c.payout_method}</strong> au{" "}
                        <strong>{c.recipient_phone}</strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        placeholder="Réf. envoi crédit"
                        value={txRefMap[c.id] ?? ""}
                        onChange={(e) =>
                          setTxRefMap((prev) => ({
                            ...prev,
                            [c.id]: e.target.value,
                          }))
                        }
                        className="rounded-full border border-slate-300 px-4 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleProcessCredit(c.id, true)}
                        className="rounded-full bg-[#0B6E4F] px-5 py-2.5 text-xs font-bold text-white"
                      >
                        Approuver
                      </button>
                      <button
                        type="button"
                        onClick={() => handleProcessCredit(c.id, false)}
                        className="rounded-full bg-rose-600 px-4 py-2.5 text-xs font-bold text-white"
                      >
                        Rejeter
                      </button>
                    </div>
                  </div>
                )
              )
            )}
          </div>
        )}

        {/* ONGLET 4 : CLIENTS, BLOQUER/DÉBLOQUER, SUPPRIMER, NOTIFS & CHAT */}
        {activeTab === "clients" && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher par nom ou GTM-..."
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-xs"
                />
              </div>

              <div className="mt-4 max-h-[500px] space-y-2.5 overflow-y-auto">
                {filteredClients.map(
                  (c: {
                    id: string;
                    full_name: string;
                    account_number: string;
                    phone: string;
                    is_blocked: boolean;
                  }) => {
                    const clientLateDays = allSubscriptions
                      .filter(
                        (s: { client_id: string }) => s.client_id === c.id
                      )
                      .reduce(
                        (acc: number, s: { days_late: number }) =>
                          acc + (s.days_late ?? 0),
                        0
                      );

                    const hasClientMsg = recentMessages.some(
                      (m: { client_id: string; sender_role: string }) =>
                        m.client_id === c.id && m.sender_role === "CLIENT"
                    );

                    return (
                      <div
                        key={c.id}
                        className={`rounded-xl border p-3.5 text-xs transition-all ${
                          selectedClientId === c.id
                            ? "border-[#051122] bg-[#051122] text-white"
                            : "border-slate-200 bg-slate-50"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectClient(c.id)}
                          className="flex w-full items-center justify-between text-left"
                        >
                          <div>
                            <p className="font-bold">
                              {c.full_name}{" "}
                              {hasClientMsg && (
                                <span className="ml-1 rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] text-white">
                                  MSG
                                </span>
                              )}
                              {c.is_blocked && (
                                <span className="ml-1 rounded bg-rose-500 px-1.5 py-0.5 text-[10px] text-white">
                                  BLOQUÉ
                                </span>
                              )}
                            </p>
                            <p
                              className={
                                selectedClientId === c.id
                                  ? "text-slate-300"
                                  : "text-slate-500"
                              }
                            >
                              {c.phone}{" "}
                              {clientLateDays > 0 && (
                                <span className="font-bold text-rose-500">
                                  • {clientLateDays}j retard
                                </span>
                              )}
                            </p>
                          </div>
                          <span className="font-mono font-bold text-[#D4A017]">
                            {c.account_number}
                          </span>
                        </button>

                        <div className="mt-2.5 flex items-center gap-2 border-t border-current/10 pt-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleBlock(c.id, c.is_blocked)
                            }
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${
                              c.is_blocked
                                ? "bg-emerald-600 text-white"
                                : "bg-amber-500 text-[#051122]"
                            }`}
                          >
                            {c.is_blocked ? (
                              <>
                                <Unlock className="h-3 w-3" />
                                <span>Débloquer</span>
                              </>
                            ) : (
                              <>
                                <Ban className="h-3 w-3" />
                                <span>Bloquer</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(c.id, c.full_name)}
                            className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-rose-700"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Supprimer</span>
                          </button>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>

            <div className="space-y-6 lg:col-span-7">
              {!selectedClient ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
                  Sélectionnez un client à gauche pour lui envoyer une
                  notification ou répondre à ses messages en temps réel.
                </div>
              ) : (
                <>
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#051122]">
                      <Bell className="h-4 w-4 text-[#D4A017]" />
                      Notification pour {selectedClient.full_name} (
                      {selectedClient.account_number})
                    </h3>
                    <form onSubmit={handleSendNotif} className="mt-4 space-y-3">
                      <input
                        type="text"
                        required
                        value={notifTitle}
                        onChange={(e) => setNotifTitle(e.target.value)}
                        placeholder="Titre de la notification"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs"
                      />
                      <textarea
                        required
                        rows={2}
                        value={notifBody}
                        onChange={(e) => setNotifBody(e.target.value)}
                        placeholder="Message de la notification..."
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs"
                      />
                      <button
                        type="submit"
                        className="rounded-full bg-[#EAB308] px-5 py-2 text-xs font-bold text-[#051122]"
                      >
                        Envoyer la notification
                      </button>
                    </form>
                  </div>

                  <div
                    id="admin-messages-section"
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#051122]">
                      <MessageSquare className="h-4 w-4 text-[#0B6E4F]" />
                      Messages avec {selectedClient.full_name}
                    </h3>

                    <div className="mt-3 max-h-[260px] space-y-2.5 overflow-y-auto rounded-xl bg-slate-50 p-4">
                      {(msgData?.clientMessages ?? []).length === 0 ? (
                        <p className="text-center text-xs text-slate-400">
                          Aucun message dans cette conversation.
                        </p>
                      ) : (
                        (msgData?.clientMessages ?? []).map(
                          (m: {
                            id: string;
                            sender_role: string;
                            content: string;
                          }) => {
                            const isAdminMsg = m.sender_role === "ADMIN";
                            return (
                              <div
                                key={m.id}
                                className={`flex ${
                                  isAdminMsg ? "justify-end" : "justify-start"
                                }`}
                              >
                                <div
                                  className={`max-w-[85%] rounded-2xl px-4 py-2 text-xs ${
                                    isAdminMsg
                                      ? "bg-[#051122] text-white"
                                      : "bg-white text-slate-800 ring-1 ring-slate-200"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-3">
                                    <p className="font-bold text-[10px] opacity-75">
                                      {isAdminMsg
                                        ? "Admin GTM"
                                        : selectedClient.full_name}
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleDeleteAdminMessage(m.id)
                                      }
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

                    <form
                      onSubmit={handleSendChat}
                      className="mt-3 flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={chatText}
                        onChange={(e) => setChatText(e.target.value)}
                        placeholder="Répondre au client..."
                        className="flex-1 rounded-full border border-slate-300 px-4 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-full bg-[#051122] px-4 py-2 text-xs font-bold text-[#FDE68A]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Répondre</span>
                      </button>
                    </form>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ONGLET 5 : HISTORIQUE GLOBAL, GRAPHIQUE & BILAN IMPRIMABLE */}
        {activeTab === "history" && (
          <div className="mt-6 space-y-6">
            {/* Bilan Financier Global */}
            <div className="rounded-2xl border border-[#D4A017]/40 bg-white p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[#051122]">
                    Bilan Global GTM — Administration
                  </h2>
                  <p className="text-xs text-slate-500">
                    Situation au {new Date().toLocaleDateString("fr-FR")}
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
                    onClick={handleExportAdminExcel}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0B6E4F] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#08523A]"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    <span>Exporter Excel (.csv)</span>
                  </button>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-4 tabular-nums">
                <div className="rounded-xl bg-slate-50 p-4">
                  <span className="text-xs text-slate-500">
                    Total Encaissé (NatCash)
                  </span>
                  <p className="mt-1 font-display text-lg font-extrabold text-[#051122]">
                    {totalCollectedHtg.toLocaleString("fr-HT")} goud
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <span className="text-xs text-slate-500">
                    Total Retraits Payés
                  </span>
                  <p className="mt-1 font-display text-lg font-extrabold text-[#0B6E4F]">
                    {totalPaidWithdrawalsHtg.toLocaleString("fr-HT")} goud
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <span className="text-xs text-slate-500">
                    Crédits Approuvés
                  </span>
                  <p className="mt-1 font-display text-lg font-extrabold text-[#B8860B]">
                    {totalApprovedCreditsHtg.toLocaleString("fr-HT")} goud
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <span className="text-xs text-slate-500">
                    Souscriptions en Retard
                  </span>
                  <p className="mt-1 font-display text-lg font-extrabold text-rose-600">
                    {lateSubscriptionsCount}
                  </p>
                </div>
              </div>
            </div>

            {/* Graphique Comparatif Réel */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#051122]">
                <TrendingUp className="h-5 w-5 text-[#D4A017]" />
                Graphique Financier Global (Encaissements vs Décaissements)
              </h3>
              <div className="mt-5 space-y-4 text-xs tabular-nums">
                <div>
                  <div className="flex justify-between font-bold">
                    <span>Dépôts NatCash Validés</span>
                    <span>{totalCollectedHtg.toLocaleString("fr-HT")} goud</span>
                  </div>
                  <div className="mt-1.5 h-4 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#051122]"
                      style={{
                        width: `${Math.round(
                          (totalCollectedHtg / maxBar) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold text-[#0B6E4F]">
                    <span>Retraits Payés (MonCash / NatCash)</span>
                    <span>
                      {totalPaidWithdrawalsHtg.toLocaleString("fr-HT")} goud
                    </span>
                  </div>
                  <div className="mt-1.5 h-4 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#0B6E4F]"
                      style={{
                        width: `${Math.round(
                          (totalPaidWithdrawalsHtg / maxBar) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold text-[#B8860B]">
                    <span>Crédits GTM Approuvés</span>
                    <span>
                      {totalApprovedCreditsHtg.toLocaleString("fr-HT")} goud
                    </span>
                  </div>
                  <div className="mt-1.5 h-4 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#EAB308]"
                      style={{
                        width: `${Math.round(
                          (totalApprovedCreditsHtg / maxBar) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Historique Global Complet */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-display text-base font-bold text-[#051122]">
                Historique Global des Transactions
              </h3>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="bg-slate-50 font-bold uppercase text-slate-600">
                    <tr>
                      <th className="px-3 py-2.5">Type</th>
                      <th className="px-3 py-2.5">Date</th>
                      <th className="px-3 py-2.5">Client</th>
                      <th className="px-3 py-2.5">Compte</th>
                      <th className="px-3 py-2.5">Montant</th>
                      <th className="px-3 py-2.5">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {allDeposits.map(
                      (d: {
                        id: string;
                        created_at: string;
                        amount_htg: number;
                        status: string;
                        account_number: string;
                        client?: { full_name: string };
                      }) => (
                        <tr key={`ad-${d.id}`}>
                          <td className="px-3 py-2.5 font-bold">
                            Dépôt NatCash
                          </td>
                          <td className="px-3 py-2.5">
                            {new Date(d.created_at).toLocaleDateString("fr-FR")}
                          </td>
                          <td className="px-3 py-2.5">
                            {d.client?.full_name ?? "Client"}
                          </td>
                          <td className="px-3 py-2.5 font-mono">
                            {d.account_number}
                          </td>
                          <td className="px-3 py-2.5 font-bold">
                            {d.amount_htg} goud
                          </td>
                          <td className="px-3 py-2.5 font-bold">{d.status}</td>
                        </tr>
                      )
                    )}
                    {allWithdrawals.map(
                      (w: {
                        id: string;
                        created_at: string;
                        amount_htg: number;
                        status: string;
                        client?: { full_name: string; account_number: string };
                      }) => (
                        <tr key={`aw-${w.id}`}>
                          <td className="px-3 py-2.5 font-bold text-[#0B6E4F]">
                            Retrait
                          </td>
                          <td className="px-3 py-2.5">
                            {new Date(w.created_at).toLocaleDateString("fr-FR")}
                          </td>
                          <td className="px-3 py-2.5">
                            {w.client?.full_name ?? "Client"}
                          </td>
                          <td className="px-3 py-2.5 font-mono">
                            {w.client?.account_number}
                          </td>
                          <td className="px-3 py-2.5 font-bold">
                            {w.amount_htg} goud
                          </td>
                          <td className="px-3 py-2.5 font-bold">{w.status}</td>
                        </tr>
                      )
                    )}
                    {allCredits.map(
                      (c: {
                        id: string;
                        created_at: string;
                        credit_amount_htg: number;
                        status: string;
                        client?: { full_name: string; account_number: string };
                      }) => (
                        <tr key={`ac-${c.id}`}>
                          <td className="px-3 py-2.5 font-bold text-[#B8860B]">
                            Crédit GTM
                          </td>
                          <td className="px-3 py-2.5">
                            {new Date(c.created_at).toLocaleDateString("fr-FR")}
                          </td>
                          <td className="px-3 py-2.5">
                            {c.client?.full_name ?? "Client"}
                          </td>
                          <td className="px-3 py-2.5 font-mono">
                            {c.client?.account_number}
                          </td>
                          <td className="px-3 py-2.5 font-bold">
                            {c.credit_amount_htg} goud
                          </td>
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
      </main>
    </div>
  );
}
