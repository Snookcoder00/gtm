import { GraphQLError } from "graphql";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export interface GraphQLContext {
  userId: string | null;
  userRole: "CLIENT" | "ADMIN" | null;
  accountNumber: string | null;
  isBlocked: boolean;
}

function requireAuth(ctx: GraphQLContext): string {
  if (!ctx.userId) {
    throw new GraphQLError("Authentification requise.", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  }
  if (ctx.isBlocked) {
    throw new GraphQLError(
      "Votre compte est temporairement bloqué. Contactez l'administration.",
      { extensions: { code: "FORBIDDEN" } }
    );
  }
  return ctx.userId;
}

function requireAdmin(ctx: GraphQLContext): string {
  const userId = requireAuth(ctx);
  if (ctx.userRole !== "ADMIN") {
    throw new GraphQLError("Accès réservé à l'administrateur GTM.", {
      extensions: { code: "FORBIDDEN" },
    });
  }
  return userId;
}

function enrichSubscription(sub: {
  started_at: string;
  maturity_date: string;
  days_completed: number;
  status: string;
  [key: string]: unknown;
}) {
  const msPerDay = 24 * 60 * 60 * 1000;
  const elapsedRaw = Math.floor(
    (Date.now() - new Date(sub.started_at).getTime()) / msPerDay
  );
  const days_elapsed = Math.max(0, Math.min(30, elapsedRaw));
  const days_late =
    sub.status === "ACTIVE"
      ? Math.max(0, days_elapsed - (sub.days_completed ?? 0))
      : 0;
  const can_withdraw =
    sub.status !== "WITHDRAWN" &&
    (sub.days_completed >= 30 ||
      new Date(sub.maturity_date).getTime() <= Date.now());

  return {
    ...sub,
    days_elapsed,
    days_late,
    can_withdraw,
  };
}

export const resolvers = {
  Profile: {
    is_blocked: (parent: { is_blocked?: boolean | null }) =>
      Boolean(parent.is_blocked),
  },
  Query: {
    savingsPlans: async () => {
      const admin = createSupabaseAdminClient();
      const { data, error } = await admin
        .from("savings_plans")
        .select("*")
        .eq("is_active", true)
        .order("id", { ascending: true });
      if (error) throw new GraphQLError(error.message);
      return data ?? [];
    },

    creditPlans: async () => {
      const admin = createSupabaseAdminClient();
      const { data, error } = await admin
        .from("credit_plans")
        .select("*")
        .eq("is_active", true)
        .order("id", { ascending: true });
      if (error) throw new GraphQLError(error.message);
      return data ?? [];
    },

    myDashboard: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      const userId = requireAuth(ctx);
      const admin = createSupabaseAdminClient();

      const [
        profileRes,
        subsRes,
        depositsRes,
        withdrawalsRes,
        creditsRes,
        notifsRes,
        msgsRes,
      ] = await Promise.all([
        admin.from("profiles").select("*").eq("id", userId).single(),
        admin
          .from("client_savings_subscriptions")
          .select("*, plan:savings_plans(*)")
          .eq("client_id", userId)
          .order("created_at", { ascending: false }),
        admin
          .from("natcash_deposits")
          .select("*")
          .eq("client_id", userId)
          .order("created_at", { ascending: false }),
        admin
          .from("withdrawal_requests")
          .select("*")
          .eq("client_id", userId)
          .order("created_at", { ascending: false }),
        admin
          .from("client_credits")
          .select("*, credit_plan:credit_plans(*)")
          .eq("client_id", userId)
          .order("created_at", { ascending: false }),
        admin
          .from("notifications")
          .select("*")
          .eq("client_id", userId)
          .order("created_at", { ascending: false }),
        admin
          .from("messages")
          .select("*")
          .eq("client_id", userId)
          .order("created_at", { ascending: true }),
      ]);

      if (profileRes.error) throw new GraphQLError(profileRes.error.message);

      const subscriptions = (subsRes.data ?? []).map(enrichSubscription);

      return {
        profile: profileRes.data,
        subscriptions,
        deposits: depositsRes.data ?? [],
        withdrawals: withdrawalsRes.data ?? [],
        credits: creditsRes.data ?? [],
        notifications: notifsRes.data ?? [],
        messages: msgsRes.data ?? [],
        has_active_savings_plan: subscriptions.length > 0,
      };
    },

    adminDashboard: async (_: unknown, __: unknown, ctx: GraphQLContext) => {
      requireAdmin(ctx);
      const admin = createSupabaseAdminClient();

      const [
        clientsRes,
        depositsRes,
        withdrawalsRes,
        creditsRes,
        subsRes,
        msgsRes,
      ] = await Promise.all([
        admin
          .from("profiles")
          .select("*")
          .eq("role", "CLIENT")
          .order("created_at", { ascending: false }),
        admin
          .from("natcash_deposits")
          .select("*, client:profiles!natcash_deposits_client_id_fkey(*)")
          .order("created_at", { ascending: false }),
        admin
          .from("withdrawal_requests")
          .select("*, client:profiles!withdrawal_requests_client_id_fkey(*)")
          .order("created_at", { ascending: false }),
        admin
          .from("client_credits")
          .select(
            "*, client:profiles!client_credits_client_id_fkey(*), credit_plan:credit_plans(*)"
          )
          .order("created_at", { ascending: false }),
        admin
          .from("client_savings_subscriptions")
          .select("*, plan:savings_plans(*)")
          .order("created_at", { ascending: false }),
        admin
          .from("messages")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(50),
      ]);

      if (clientsRes.error) throw new GraphQLError(clientsRes.error.message);
      if (depositsRes.error) throw new GraphQLError(depositsRes.error.message);
      if (withdrawalsRes.error)
        throw new GraphQLError(withdrawalsRes.error.message);
      if (creditsRes.error) throw new GraphQLError(creditsRes.error.message);
      if (subsRes.error) throw new GraphQLError(subsRes.error.message);

      const allDeposits = await Promise.all(
        (depositsRes.data ?? []).map(async (dep) => {
          let proof_signed_url: string | null = null;
          if (dep.proof_image_path) {
            const { data: signed } = await admin.storage
              .from("payment-proofs")
              .createSignedUrl(dep.proof_image_path, 300);
            proof_signed_url = signed?.signedUrl ?? null;
          }
          return { ...dep, proof_signed_url };
        })
      );

      const allSubscriptions = (subsRes.data ?? []).map(enrichSubscription);
      const pendingDeposits = allDeposits.filter((d) => d.status === "PENDING");
      const allWithdrawals = withdrawalsRes.data ?? [];
      const pendingWithdrawals = allWithdrawals.filter(
        (w) => w.status === "PENDING"
      );
      const allCredits = creditsRes.data ?? [];
      const pendingCredits = allCredits.filter((c) => c.status === "PENDING");
      const maturedSubscriptions = allSubscriptions.filter(
        (s) => s.status === "COMPLETED" || s.days_completed >= 30
      );

      return {
        total_clients: (clientsRes.data ?? []).length,
        clients: clientsRes.data ?? [],
        pending_deposits: pendingDeposits,
        all_deposits: allDeposits,
        pending_withdrawals: pendingWithdrawals,
        all_withdrawals: allWithdrawals,
        pending_credits: pendingCredits,
        all_credits: allCredits,
        matured_subscriptions: maturedSubscriptions,
        all_subscriptions: allSubscriptions,
        recent_messages: msgsRes.data ?? [],
      };
    },

    clientMessages: async (
      _: unknown,
      { clientId }: { clientId: string },
      ctx: GraphQLContext
    ) => {
      const userId = requireAuth(ctx);
      if (ctx.userRole !== "ADMIN" && userId !== clientId) {
        throw new GraphQLError("Accès refusé.", {
          extensions: { code: "FORBIDDEN" },
        });
      }
      const admin = createSupabaseAdminClient();
      const { data, error } = await admin
        .from("messages")
        .select("*")
        .eq("client_id", clientId)
        .order("created_at", { ascending: true });
      if (error) throw new GraphQLError(error.message);
      return data ?? [];
    },
  },

  Mutation: {
    subscribeToSavingsPlan: async (
      _: unknown,
      { planId }: { planId: number },
      ctx: GraphQLContext
    ) => {
      const userId = requireAuth(ctx);
      const admin = createSupabaseAdminClient();

      const { data: plan, error: planError } = await admin
        .from("savings_plans")
        .select("*")
        .eq("id", planId)
        .eq("is_active", true)
        .single();

      if (planError || !plan) {
        throw new GraphQLError("Plan d'épargne introuvable.");
      }

      const { data: existing } = await admin
        .from("client_savings_subscriptions")
        .select("id")
        .eq("client_id", userId)
        .eq("plan_id", planId)
        .eq("status", "ACTIVE")
        .maybeSingle();

      if (existing) {
        throw new GraphQLError(
          "Vous avez déjà une souscription active pour ce plan. Vous pouvez cependant cumuler les autres plans en même temps."
        );
      }

      const now = new Date();
      const maturityDate = new Date(
        now.getTime() + plan.duration_days * 24 * 60 * 60 * 1000
      );

      const { data: sub, error: insertError } = await admin
        .from("client_savings_subscriptions")
        .insert({
          client_id: userId,
          plan_id: planId,
          status: "ACTIVE",
          days_completed: 0,
          total_deposited_htg: 0,
          started_at: now.toISOString(),
          maturity_date: maturityDate.toISOString(),
        })
        .select("*, plan:savings_plans(*)")
        .single();

      if (insertError) throw new GraphQLError(insertError.message);
      return enrichSubscription(sub);
    },

    submitNatcashDeposit: async (
      _: unknown,
      args: {
        subscriptionId: string;
        amountHtg: number;
        senderNatcashPhone: string;
        transactionRef: string;
        proofImagePath: string;
      },
      ctx: GraphQLContext
    ) => {
      const userId = requireAuth(ctx);
      const admin = createSupabaseAdminClient();

      if (args.amountHtg <= 0) {
        throw new GraphQLError("Le montant du dépôt doit être positif.");
      }

      const { data: sub, error: subErr } = await admin
        .from("client_savings_subscriptions")
        .select("id, client_id, status")
        .eq("id", args.subscriptionId)
        .eq("client_id", userId)
        .single();

      if (subErr || !sub) {
        throw new GraphQLError("Souscription introuvable.");
      }

      const { data: profile } = await admin
        .from("profiles")
        .select("account_number")
        .eq("id", userId)
        .single();

      const { data: deposit, error } = await admin
        .from("natcash_deposits")
        .insert({
          client_id: userId,
          account_number: profile?.account_number ?? ctx.accountNumber ?? "",
          subscription_id: args.subscriptionId,
          amount_htg: args.amountHtg,
          sender_natcash_phone: args.senderNatcashPhone.trim(),
          transaction_ref: args.transactionRef.trim(),
          proof_image_path: args.proofImagePath,
          status: "PENDING",
        })
        .select("*")
        .single();

      if (error) {
        if (error.code === "23505") {
          throw new GraphQLError(
            "Cette référence de transaction NatCash a déjà été soumise."
          );
        }
        throw new GraphQLError(error.message);
      }
      return deposit;
    },

    requestWithdrawal: async (
      _: unknown,
      args: {
        subscriptionId: string;
        method: "MONCASH" | "NATCASH";
        recipientPhone: string;
      },
      ctx: GraphQLContext
    ) => {
      const userId = requireAuth(ctx);
      const admin = createSupabaseAdminClient();

      const { data: sub, error: subErr } = await admin
        .from("client_savings_subscriptions")
        .select("*, plan:savings_plans(*)")
        .eq("id", args.subscriptionId)
        .eq("client_id", userId)
        .single();

      if (subErr || !sub) {
        throw new GraphQLError("Plan introuvable.");
      }

      const isMatured =
        sub.days_completed >= 30 ||
        new Date(sub.maturity_date).getTime() <= Date.now();

      if (!isMatured) {
        throw new GraphQLError(
          "Le bouton de retrait est activé uniquement lorsque le plan arrive à sa limite de 30 jours."
        );
      }

      if (sub.status === "WITHDRAWN") {
        throw new GraphQLError("Ce plan a déjà fait l'objet d'un retrait.");
      }

      const { data: existingPending } = await admin
        .from("withdrawal_requests")
        .select("id")
        .eq("subscription_id", args.subscriptionId)
        .eq("status", "PENDING")
        .maybeSingle();

      if (existingPending) {
        throw new GraphQLError(
          "Une demande de retrait est déjà en attente pour ce plan."
        );
      }

      const payoutAmount = sub.plan?.payout_amount_htg ?? sub.total_deposited_htg;

      const { data: withdrawal, error } = await admin
        .from("withdrawal_requests")
        .insert({
          client_id: userId,
          subscription_id: args.subscriptionId,
          method: args.method,
          recipient_phone: args.recipientPhone.trim(),
          amount_htg: payoutAmount,
          status: "PENDING",
        })
        .select("*")
        .single();

      if (error) throw new GraphQLError(error.message);
      return withdrawal;
    },

    requestCredit: async (
      _: unknown,
      args: {
        creditPlanId: number;
        payoutMethod: "MONCASH" | "NATCASH";
        recipientPhone: string;
      },
      ctx: GraphQLContext
    ) => {
      const userId = requireAuth(ctx);
      const admin = createSupabaseAdminClient();

      const { count } = await admin
        .from("client_savings_subscriptions")
        .select("id", { count: "exact", head: true })
        .eq("client_id", userId);

      if (!count || count === 0) {
        throw new GraphQLError(
          "Pou gen aksè avèk kredi a fòk ou gen youn nan plan epay GTM yo anvan."
        );
      }

      const { data: creditPlan, error: cpErr } = await admin
        .from("credit_plans")
        .select("*")
        .eq("id", args.creditPlanId)
        .eq("is_active", true)
        .single();

      if (cpErr || !creditPlan) {
        throw new GraphQLError("Plan de crédit introuvable.");
      }

      const { data: credit, error } = await admin
        .from("client_credits")
        .insert({
          client_id: userId,
          credit_plan_id: args.creditPlanId,
          credit_amount_htg: creditPlan.credit_amount_htg,
          repayment_amount_htg: creditPlan.repayment_amount_htg,
          payout_method: args.payoutMethod,
          recipient_phone: args.recipientPhone.trim(),
          status: "PENDING",
        })
        .select("*, credit_plan:credit_plans(*)")
        .single();

      if (error) throw new GraphQLError(error.message);
      return credit;
    },

    sendMessage: async (
      _: unknown,
      { clientId, content }: { clientId: string; content: string },
      ctx: GraphQLContext
    ) => {
      const userId = requireAuth(ctx);
      if (ctx.userRole !== "ADMIN" && userId !== clientId) {
        throw new GraphQLError("Accès refusé.");
      }
      const trimmed = content.trim();
      if (!trimmed) {
        throw new GraphQLError("Le message ne peut pas être vide.");
      }

      const admin = createSupabaseAdminClient();
      const { data, error } = await admin
        .from("messages")
        .insert({
          client_id: clientId,
          sender_id: userId,
          sender_role: ctx.userRole ?? "CLIENT",
          content: trimmed,
        })
        .select("*")
        .single();

      if (error) throw new GraphQLError(error.message);

      // Si l'Admin répond, notifier le client automatiquement
      if (ctx.userRole === "ADMIN") {
        await admin.from("notifications").insert({
          client_id: clientId,
          title: "Nouveau message de l'administration",
          body: trimmed.slice(0, 120),
          sent_by: userId,
        });
      }

      return data;
    },

    deleteMessage: async (
      _: unknown,
      { messageId }: { messageId: string },
      ctx: GraphQLContext
    ) => {
      const userId = requireAuth(ctx);
      const admin = createSupabaseAdminClient();

      const { data: msg, error: findErr } = await admin
        .from("messages")
        .select("id, client_id")
        .eq("id", messageId)
        .single();

      if (findErr || !msg) {
        throw new GraphQLError("Message introuvable.");
      }

      if (ctx.userRole !== "ADMIN" && msg.client_id !== userId) {
        throw new GraphQLError("Vous ne pouvez pas supprimer ce message.", {
          extensions: { code: "FORBIDDEN" },
        });
      }

      const { error } = await admin
        .from("messages")
        .delete()
        .eq("id", messageId);

      if (error) throw new GraphQLError(error.message);
      return true;
    },

    markNotificationRead: async (
      _: unknown,
      { notificationId }: { notificationId: string },
      ctx: GraphQLContext
    ) => {
      const userId = requireAuth(ctx);
      const admin = createSupabaseAdminClient();

      const { data, error } = await admin
        .from("notifications")
        .update({ is_read: true })
        .eq("id", notificationId)
        .eq("client_id", userId)
        .select("*")
        .single();

      if (error) throw new GraphQLError(error.message);
      return data;
    },

    validateNatcashDeposit: async (
      _: unknown,
      args: { depositId: string; approve: boolean; adminNote?: string },
      ctx: GraphQLContext
    ) => {
      const adminId = requireAdmin(ctx);
      const admin = createSupabaseAdminClient();

      const { data: dep, error: depErr } = await admin
        .from("natcash_deposits")
        .select("*, subscription:client_savings_subscriptions(*)")
        .eq("id", args.depositId)
        .single();

      if (depErr || !dep) throw new GraphQLError("Dépôt introuvable.");
      if (dep.status !== "PENDING") {
        throw new GraphQLError("Ce dépôt a déjà été traité.");
      }

      const newStatus = args.approve ? "APPROVED" : "REJECTED";
      const nowIso = new Date().toISOString();

      const { data: updatedDep, error: updateErr } = await admin
        .from("natcash_deposits")
        .update({
          status: newStatus,
          admin_note: args.adminNote ?? null,
          validated_by: adminId,
          validated_at: nowIso,
        })
        .eq("id", args.depositId)
        .select("*")
        .single();

      if (updateErr) throw new GraphQLError(updateErr.message);

      if (args.approve && dep.subscription) {
        const sub = dep.subscription;
        const newDays = Math.min(30, (sub.days_completed ?? 0) + 1);
        const newTotal =
          Number(sub.total_deposited_htg ?? 0) + Number(dep.amount_htg);
        const newSubStatus = newDays >= 30 ? "COMPLETED" : sub.status;

        await admin
          .from("client_savings_subscriptions")
          .update({
            days_completed: newDays,
            total_deposited_htg: newTotal,
            status: newSubStatus,
            completed_at: newDays >= 30 ? nowIso : null,
          })
          .eq("id", sub.id);
      }

      await admin.from("notifications").insert({
        client_id: dep.client_id,
        title: args.approve ? "Dépôt NatCash validé" : "Dépôt NatCash rejeté",
        body: args.approve
          ? `Votre dépôt de ${dep.amount_htg} goud (Réf: ${dep.transaction_ref}) a été approuvé.`
          : `Votre dépôt de ${dep.amount_htg} goud a été rejeté. Motif : ${
              args.adminNote || "Vérifiez votre preuve de paiement."
            }`,
        sent_by: adminId,
      });

      return updatedDep;
    },

    processWithdrawal: async (
      _: unknown,
      args: {
        withdrawalId: string;
        approve: boolean;
        outgoingTxRef?: string;
        adminNote?: string;
      },
      ctx: GraphQLContext
    ) => {
      const adminId = requireAdmin(ctx);
      const admin = createSupabaseAdminClient();

      const { data: w, error: wErr } = await admin
        .from("withdrawal_requests")
        .select("*")
        .eq("id", args.withdrawalId)
        .single();

      if (wErr || !w) throw new GraphQLError("Demande de retrait introuvable.");
      if (w.status !== "PENDING") {
        throw new GraphQLError("Cette demande a déjà été traitée.");
      }

      if (args.approve && !args.outgoingTxRef?.trim()) {
        throw new GraphQLError(
          "La référence de transaction sortante (MonCash ou NatCash) est obligatoire pour confirmer le paiement."
        );
      }

      const nowIso = new Date().toISOString();
      const { data: updatedW, error: updateErr } = await admin
        .from("withdrawal_requests")
        .update({
          status: args.approve ? "PAID" : "REJECTED",
          outgoing_tx_ref: args.approve ? args.outgoingTxRef?.trim() : null,
          admin_note: args.adminNote ?? null,
          processed_by: adminId,
          processed_at: nowIso,
        })
        .eq("id", args.withdrawalId)
        .select("*")
        .single();

      if (updateErr) throw new GraphQLError(updateErr.message);

      if (args.approve) {
        await admin
          .from("client_savings_subscriptions")
          .update({ status: "WITHDRAWN" })
          .eq("id", w.subscription_id);
      }

      await admin.from("notifications").insert({
        client_id: w.client_id,
        title: args.approve ? "Retrait envoyé" : "Demande de retrait rejetée",
        body: args.approve
          ? `Votre retrait de ${w.amount_htg} goud via ${w.method} a été envoyé (Réf: ${args.outgoingTxRef}).`
          : `Votre demande de retrait de ${w.amount_htg} goud a été rejetée.`,
        sent_by: adminId,
      });

      return updatedW;
    },

    processCreditRequest: async (
      _: unknown,
      args: { creditId: string; approve: boolean; outgoingTxRef?: string },
      ctx: GraphQLContext
    ) => {
      const adminId = requireAdmin(ctx);
      const admin = createSupabaseAdminClient();

      const now = new Date();
      const dueDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

      const { data, error } = await admin
        .from("client_credits")
        .update({
          status: args.approve ? "APPROVED" : "REJECTED",
          outgoing_tx_ref: args.approve ? args.outgoingTxRef ?? null : null,
          due_date: args.approve ? dueDate.toISOString() : null,
          processed_by: adminId,
          processed_at: now.toISOString(),
        })
        .eq("id", args.creditId)
        .select("*, credit_plan:credit_plans(*)")
        .single();

      if (error) throw new GraphQLError(error.message);

      await admin.from("notifications").insert({
        client_id: data.client_id,
        title: args.approve ? "Crédit GTM approuvé" : "Demande de crédit rejetée",
        body: args.approve
          ? `Votre crédit de ${data.credit_amount_htg} goud via ${data.payout_method} a été approuvé.`
          : `Votre demande de crédit de ${data.credit_amount_htg} goud a été rejetée.`,
        sent_by: adminId,
      });

      return data;
    },

    sendClientNotification: async (
      _: unknown,
      args: { clientId: string; title: string; body: string },
      ctx: GraphQLContext
    ) => {
      const adminId = requireAdmin(ctx);
      const admin = createSupabaseAdminClient();

      const { data, error } = await admin
        .from("notifications")
        .insert({
          client_id: args.clientId,
          title: args.title.trim(),
          body: args.body.trim(),
          sent_by: adminId,
        })
        .select("*")
        .single();

      if (error) throw new GraphQLError(error.message);
      return data;
    },

    toggleBlockUser: async (
      _: unknown,
      args: { userId: string; block: boolean; reason?: string },
      ctx: GraphQLContext
    ) => {
      const adminId = requireAdmin(ctx);
      if (args.userId === adminId) {
        throw new GraphQLError("Vous ne pouvez pas vous bloquer vous-même.");
      }

      const admin = createSupabaseAdminClient();
      const { data, error } = await admin
        .from("profiles")
        .update({
          is_blocked: args.block,
          blocked_reason: args.block
            ? args.reason?.trim() || "Compte suspendu par l'administration"
            : null,
        })
        .eq("id", args.userId)
        .select("*")
        .single();

      if (error) throw new GraphQLError(error.message);
      return data;
    },

    deleteUser: async (
      _: unknown,
      args: { userId: string },
      ctx: GraphQLContext
    ) => {
      const adminId = requireAdmin(ctx);
      if (args.userId === adminId) {
        throw new GraphQLError("Vous ne pouvez pas supprimer votre propre compte.");
      }

      const admin = createSupabaseAdminClient();
      const { error } = await admin.auth.admin.deleteUser(args.userId);
      if (error) throw new GraphQLError(error.message);
      return true;
    },
  },
};
