-- ========================================================================================
-- GTM — PLATEFORME D'INVESTISSEMENT (SCHEMA COMPLET SUPABASE + RLS + STORAGE + REALTIME)
-- ========================================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. TYPES ÉNUMÉRÉS (ENUMS)
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('CLIENT', 'ADMIN');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE deposit_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE withdrawal_status AS ENUM ('PENDING', 'PAID', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE withdrawal_method AS ENUM ('MONCASH', 'NATCASH');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE subscription_status AS ENUM ('ACTIVE', 'COMPLETED', 'WITHDRAWN');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE credit_status AS ENUM ('PENDING', 'APPROVED', 'REPAID', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- 3. SÉQUENCE POUR NUMÉRO DE COMPTE CLIENT UNIQUE AUTOMATIQUE
CREATE SEQUENCE IF NOT EXISTS public.account_number_seq START 100001 INCREMENT 1;

-- ========================================================================================
-- 4. TABLES PRINCIPALES
-- ========================================================================================

-- TABLE: profiles (Clients & Admins - l'inscription crée uniquement CLIENT; ADMIN attribué manuellement)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    account_number TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    role user_role DEFAULT 'CLIENT'::user_role NOT NULL,
    is_blocked BOOLEAN DEFAULT FALSE NOT NULL,
    blocked_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN DEFAULT FALSE NOT NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS blocked_reason TEXT;

-- TABLE: savings_plans (Les 5 plans d'épargne exacts — 30 jours, cumulables)
CREATE TABLE IF NOT EXISTS public.savings_plans (
    id INTEGER PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    daily_deposit_htg NUMERIC(14, 2) NOT NULL CHECK (daily_deposit_htg > 0),
    duration_days INTEGER DEFAULT 30 NOT NULL CHECK (duration_days = 30),
    payout_amount_htg NUMERIC(14, 2) NOT NULL CHECK (payout_amount_htg > 0),
    annual_bonus_htg NUMERIC(14, 2) NOT NULL CHECK (annual_bonus_htg >= 0),
    description_ht TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL
);

-- TABLE: credit_plans (Les 5 plans de crédit exacts — 30 jours)
CREATE TABLE IF NOT EXISTS public.credit_plans (
    id INTEGER PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    credit_amount_htg NUMERIC(14, 2) NOT NULL CHECK (credit_amount_htg > 0),
    duration_days INTEGER DEFAULT 30 NOT NULL CHECK (duration_days = 30),
    repayment_amount_htg NUMERIC(14, 2) NOT NULL CHECK (repayment_amount_htg > credit_amount_htg),
    description_ht TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL
);

-- TABLE: client_savings_subscriptions (Un client peut cumuler les 5 plans en même temps)
CREATE TABLE IF NOT EXISTS public.client_savings_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    plan_id INTEGER NOT NULL REFERENCES public.savings_plans(id),
    status subscription_status DEFAULT 'ACTIVE'::subscription_status NOT NULL,
    days_completed INTEGER DEFAULT 0 NOT NULL CHECK (days_completed >= 0 AND days_completed <= 30),
    total_deposited_htg NUMERIC(14, 2) DEFAULT 0.00 NOT NULL CHECK (total_deposited_htg >= 0),
    started_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    maturity_date TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- TABLE: natcash_deposits (Dépôts NatCash du client avec preuve de paiement et numéro de compte)
CREATE TABLE IF NOT EXISTS public.natcash_deposits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    account_number TEXT NOT NULL,
    subscription_id UUID NOT NULL REFERENCES public.client_savings_subscriptions(id) ON DELETE CASCADE,
    amount_htg NUMERIC(14, 2) NOT NULL CHECK (amount_htg > 0),
    sender_natcash_phone TEXT NOT NULL,
    transaction_ref TEXT UNIQUE NOT NULL,
    proof_image_path TEXT NOT NULL,
    status deposit_status DEFAULT 'PENDING'::deposit_status NOT NULL,
    admin_note TEXT,
    validated_by UUID REFERENCES public.profiles(id),
    validated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- TABLE: withdrawal_requests (Demandes de retrait activées à 30 jours, payées en MonCash ou NatCash)
CREATE TABLE IF NOT EXISTS public.withdrawal_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subscription_id UUID NOT NULL REFERENCES public.client_savings_subscriptions(id),
    method withdrawal_method NOT NULL,
    recipient_phone TEXT NOT NULL,
    amount_htg NUMERIC(14, 2) NOT NULL CHECK (amount_htg > 0),
    status withdrawal_status DEFAULT 'PENDING'::withdrawal_status NOT NULL,
    outgoing_tx_ref TEXT UNIQUE,
    admin_note TEXT,
    processed_by UUID REFERENCES public.profiles(id),
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- TABLE: client_credits (Accessible uniquement si le client possède au moins 1 plan d'épargne)
CREATE TABLE IF NOT EXISTS public.client_credits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    credit_plan_id INTEGER NOT NULL REFERENCES public.credit_plans(id),
    credit_amount_htg NUMERIC(14, 2) NOT NULL CHECK (credit_amount_htg > 0),
    repayment_amount_htg NUMERIC(14, 2) NOT NULL CHECK (repayment_amount_htg > credit_amount_htg),
    payout_method withdrawal_method NOT NULL,
    recipient_phone TEXT NOT NULL,
    status credit_status DEFAULT 'PENDING'::credit_status NOT NULL,
    due_date TIMESTAMPTZ,
    outgoing_tx_ref TEXT,
    processed_by UUID REFERENCES public.profiles(id),
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- TABLE: messages (Messagerie temps réel Client <-> Admin)
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    sender_role user_role NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- TABLE: notifications (Notifications ciblées envoyées par l'Admin à un client précis)
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE NOT NULL,
    sent_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ========================================================================================
-- 5. INDEX DE PERFORMANCE
-- ========================================================================================
CREATE INDEX IF NOT EXISTS idx_profiles_account_number ON public.profiles(account_number);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_subs_client_status ON public.client_savings_subscriptions(client_id, status);
CREATE INDEX IF NOT EXISTS idx_deposits_client_status ON public.natcash_deposits(client_id, status);
CREATE INDEX IF NOT EXISTS idx_deposits_account_number ON public.natcash_deposits(account_number);
CREATE INDEX IF NOT EXISTS idx_withdrawals_client_status ON public.withdrawal_requests(client_id, status);
CREATE INDEX IF NOT EXISTS idx_credits_client_status ON public.client_credits(client_id, status);
CREATE INDEX IF NOT EXISTS idx_messages_client_created ON public.messages(client_id, created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_client_read ON public.notifications(client_id, is_read);

-- ========================================================================================
-- 6. FONCTIONS & TRIGGERS AUTOMATIQUES
-- ========================================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Génération automatique du profil CLIENT et du numéro de compte unique GTM-XXXXXX à l'inscription
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    v_account_num TEXT;
    v_full_name TEXT;
    v_phone TEXT;
BEGIN
    v_account_num := 'GTM-' || LPAD(nextval('public.account_number_seq')::TEXT, 6, '0');
    v_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', 'Client GTM');
    v_phone := COALESCE(NEW.raw_user_meta_data->>'phone', '');

    INSERT INTO public.profiles (
        id,
        account_number,
        email,
        full_name,
        phone,
        role
    ) VALUES (
        NEW.id,
        v_account_num,
        NEW.email,
        v_full_name,
        v_phone,
        'CLIENT'::public.user_role
    );

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

GRANT USAGE, SELECT ON SEQUENCE public.account_number_seq TO supabase_auth_admin, postgres, authenticated, service_role;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Helper RLS pour vérifier si l'utilisateur connecté est ADMIN
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid()
        AND role = 'ADMIN'::public.user_role
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = public;

-- ========================================================================================
-- 7. POLITIQUES DE SÉCURITÉ ROW LEVEL SECURITY (RLS)
-- ========================================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_savings_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.natcash_deposits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- profiles
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
    FOR SELECT USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin" ON public.profiles
    FOR UPDATE USING (auth.uid() = id OR public.is_admin());

-- savings_plans & credit_plans (lecture publique)
DROP POLICY IF EXISTS "savings_plans_public_read" ON public.savings_plans;
CREATE POLICY "savings_plans_public_read" ON public.savings_plans
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "credit_plans_public_read" ON public.credit_plans;
CREATE POLICY "credit_plans_public_read" ON public.credit_plans
    FOR SELECT USING (true);

-- client_savings_subscriptions
DROP POLICY IF EXISTS "subs_select_own_or_admin" ON public.client_savings_subscriptions;
CREATE POLICY "subs_select_own_or_admin" ON public.client_savings_subscriptions
    FOR SELECT USING (auth.uid() = client_id OR public.is_admin());

DROP POLICY IF EXISTS "subs_insert_own" ON public.client_savings_subscriptions;
CREATE POLICY "subs_insert_own" ON public.client_savings_subscriptions
    FOR INSERT WITH CHECK (auth.uid() = client_id);

DROP POLICY IF EXISTS "subs_update_admin_only" ON public.client_savings_subscriptions;
CREATE POLICY "subs_update_admin_only" ON public.client_savings_subscriptions
    FOR UPDATE USING (public.is_admin());

-- natcash_deposits
DROP POLICY IF EXISTS "deposits_select_own_or_admin" ON public.natcash_deposits;
CREATE POLICY "deposits_select_own_or_admin" ON public.natcash_deposits
    FOR SELECT USING (auth.uid() = client_id OR public.is_admin());

DROP POLICY IF EXISTS "deposits_insert_own" ON public.natcash_deposits;
CREATE POLICY "deposits_insert_own" ON public.natcash_deposits
    FOR INSERT WITH CHECK (auth.uid() = client_id);

DROP POLICY IF EXISTS "deposits_update_admin_only" ON public.natcash_deposits;
CREATE POLICY "deposits_update_admin_only" ON public.natcash_deposits
    FOR UPDATE USING (public.is_admin());

-- withdrawal_requests
DROP POLICY IF EXISTS "withdrawals_select_own_or_admin" ON public.withdrawal_requests;
CREATE POLICY "withdrawals_select_own_or_admin" ON public.withdrawal_requests
    FOR SELECT USING (auth.uid() = client_id OR public.is_admin());

DROP POLICY IF EXISTS "withdrawals_insert_own" ON public.withdrawal_requests;
CREATE POLICY "withdrawals_insert_own" ON public.withdrawal_requests
    FOR INSERT WITH CHECK (auth.uid() = client_id);

DROP POLICY IF EXISTS "withdrawals_update_admin_only" ON public.withdrawal_requests;
CREATE POLICY "withdrawals_update_admin_only" ON public.withdrawal_requests
    FOR UPDATE USING (public.is_admin());

-- client_credits
DROP POLICY IF EXISTS "credits_select_own_or_admin" ON public.client_credits;
CREATE POLICY "credits_select_own_or_admin" ON public.client_credits
    FOR SELECT USING (auth.uid() = client_id OR public.is_admin());

DROP POLICY IF EXISTS "credits_insert_own" ON public.client_credits;
CREATE POLICY "credits_insert_own" ON public.client_credits
    FOR INSERT WITH CHECK (auth.uid() = client_id);

DROP POLICY IF EXISTS "credits_update_admin_only" ON public.client_credits;
CREATE POLICY "credits_update_admin_only" ON public.client_credits
    FOR UPDATE USING (public.is_admin());

-- messages
DROP POLICY IF EXISTS "messages_select_own_or_admin" ON public.messages;
CREATE POLICY "messages_select_own_or_admin" ON public.messages
    FOR SELECT USING (auth.uid() = client_id OR public.is_admin());

DROP POLICY IF EXISTS "messages_insert_own_or_admin" ON public.messages;
CREATE POLICY "messages_insert_own_or_admin" ON public.messages
    FOR INSERT WITH CHECK (auth.uid() = sender_id AND (auth.uid() = client_id OR public.is_admin()));

DROP POLICY IF EXISTS "messages_update_read" ON public.messages;
CREATE POLICY "messages_update_read" ON public.messages
    FOR UPDATE USING (auth.uid() = client_id OR public.is_admin());

-- notifications
DROP POLICY IF EXISTS "notifications_select_own_or_admin" ON public.notifications;
CREATE POLICY "notifications_select_own_or_admin" ON public.notifications
    FOR SELECT USING (auth.uid() = client_id OR public.is_admin());

DROP POLICY IF EXISTS "notifications_insert_admin_only" ON public.notifications;
CREATE POLICY "notifications_insert_admin_only" ON public.notifications
    FOR INSERT WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "notifications_update_own" ON public.notifications;
CREATE POLICY "notifications_update_own" ON public.notifications
    FOR UPDATE USING (auth.uid() = client_id);

-- ========================================================================================
-- 8. BUCKET SUPABASE STORAGE PRIVÉ POUR LES PREUVES DE PAIEMENT NATCASH
-- ========================================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'payment-proofs',
    'payment-proofs',
    FALSE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
    public = FALSE,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

DROP POLICY IF EXISTS "proofs_client_upload" ON storage.objects;
CREATE POLICY "proofs_client_upload" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'payment-proofs'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

DROP POLICY IF EXISTS "proofs_owner_or_admin_read" ON storage.objects;
CREATE POLICY "proofs_owner_or_admin_read" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'payment-proofs'
        AND (auth.uid()::text = (storage.foldername(name))[1] OR public.is_admin())
    );

-- ========================================================================================
-- 9. SUPABASE REALTIME (MISES À JOUR INSTANTANÉES - IDEMPOTENT)
-- ========================================================================================
DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'client_savings_subscriptions',
        'natcash_deposits',
        'withdrawal_requests',
        'client_credits',
        'messages',
        'notifications'
    ]
    LOOP
        IF NOT EXISTS (
            SELECT 1 FROM pg_publication_tables
            WHERE pubname = 'supabase_realtime'
              AND schemaname = 'public'
              AND tablename = tbl
        ) THEN
            EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
        END IF;
    END LOOP;
END $$;

-- ========================================================================================
-- 10. SEED EXACT DES 5 PLANS D'ÉPARGNE & 5 PLANS DE CRÉDIT (CHIFFRES ET LIBELLÉS FIDÈLES)
-- ========================================================================================

INSERT INTO public.savings_plans (
    id, code, name, daily_deposit_htg, duration_days, payout_amount_htg, annual_bonus_htg, description_ht, is_active
) VALUES
(1, 'SAVINGS_PLAN_1', 'Plan 1', 50.00,  30, 1000.00, 3000.00, 'Depoze 50 goud chak jou pou rive 30 jou | Wap resevwa 1000 goud | Plis yon bonis ane a ki se 3000 goud', TRUE),
(2, 'SAVINGS_PLAN_2', 'Plan 2', 100.00, 30, 2250.00, 4000.00, 'Depoze 100 goud chak jou pou rive 30 jou | Wap resevwa 2250 goud | Plis yon bonis ane a ki se 4000 goud', TRUE),
(3, 'SAVINGS_PLAN_3', 'Plan 3', 150.00, 30, 3500.00, 6000.00, 'Depoze 150 goud chak jou pou rive 30 jou | Wap resevwa 3500 goud | Plis yon bonis ane a ki se 6000 goud', TRUE),
(4, 'SAVINGS_PLAN_4', 'Plan 4', 200.00, 30, 5000.00, 6500.00, 'Depoze 200 goud chak jou pou rive 30 jou | Wap resevwa 5000 goud | Plis yon bonis ane a ki se 6500 goud', TRUE),
(5, 'SAVINGS_PLAN_5', 'Plan 5', 250.00, 30, 6000.00, 9000.00, 'Depoze 250 goud chak jou pou rive 30 jou | Wap resevwa 6000 goud | Plis yon bonis ane a ki se 9000 goud', TRUE)
ON CONFLICT (id) DO UPDATE SET
    code = EXCLUDED.code,
    name = EXCLUDED.name,
    daily_deposit_htg = EXCLUDED.daily_deposit_htg,
    duration_days = EXCLUDED.duration_days,
    payout_amount_htg = EXCLUDED.payout_amount_htg,
    annual_bonus_htg = EXCLUDED.annual_bonus_htg,
    description_ht = EXCLUDED.description_ht,
    is_active = EXCLUDED.is_active;

INSERT INTO public.credit_plans (
    id, code, name, credit_amount_htg, duration_days, repayment_amount_htg, description_ht, is_active
) VALUES
(1, 'CREDIT_PLAN_1', 'Plan 1', 2000.00, 30, 2500.00, 'GTM ap bay kredi 2000 goud pou 30 jou | Wap vèse 2500 goud', TRUE),
(2, 'CREDIT_PLAN_2', 'Plan 2', 2500.00, 30, 3125.00, 'GTM ap bay kredi 2500 goud pou 30 jou | Wap vèse 3125 goud', TRUE),
(3, 'CREDIT_PLAN_3', 'Plan 3', 3000.00, 30, 3750.00, 'GTM ap bay kredi 3000 goud pou 30 jou | Wap vèse 3750 goud', TRUE),
(4, 'CREDIT_PLAN_4', 'Plan 4', 3500.00, 30, 4375.00, 'GTM ap bay kredi 3500 goud pou 30 jou | Wap vèse 4375 goud', TRUE),
(5, 'CREDIT_PLAN_5', 'Plan 5', 4000.00, 30, 5000.00, 'GTM ap bay kredi 4000 goud pou 30 jou | Wap vèse 5000 goud', TRUE)
ON CONFLICT (id) DO UPDATE SET
    code = EXCLUDED.code,
    name = EXCLUDED.name,
    credit_amount_htg = EXCLUDED.credit_amount_htg,
    duration_days = EXCLUDED.duration_days,
    repayment_amount_htg = EXCLUDED.repayment_amount_htg,
    description_ht = EXCLUDED.description_ht,
    is_active = EXCLUDED.is_active;
