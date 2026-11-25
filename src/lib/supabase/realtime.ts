"use client";

import { useEffect } from "react";
import { createSupabaseBrowserClient } from "./client";

interface UseGtmRealtimeOptions {
  userId?: string;
  isAdmin?: boolean;
  onUpdate: () => void;
}

/**
 * Abonnement Supabase Realtime pour rafraîchir instantanément le client Apollo
 * dès qu'un dépôt, retrait, souscription, crédit, message ou notification change.
 */
export function useGtmRealtime({
  userId,
  isAdmin = false,
  onUpdate,
}: UseGtmRealtimeOptions) {
  useEffect(() => {
    if (!userId && !isAdmin) return;

    const supabase = createSupabaseBrowserClient();
    const channelName = isAdmin
      ? "gtm-admin-realtime"
      : `gtm-client-${userId}`;

    const filterClause = isAdmin ? undefined : `client_id=eq.${userId}`;

    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "natcash_deposits",
          filter: filterClause,
        },
        () => onUpdate()
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "withdrawal_requests",
          filter: filterClause,
        },
        () => onUpdate()
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "client_savings_subscriptions",
          filter: filterClause,
        },
        () => onUpdate()
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "client_credits",
          filter: filterClause,
        },
        () => onUpdate()
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "messages",
          filter: filterClause,
        },
        () => onUpdate()
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: filterClause,
        },
        () => onUpdate()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, isAdmin, onUpdate]);
}
