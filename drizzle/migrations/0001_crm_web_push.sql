-- Additive Web Push schema. Existing CRM policies and WhatsApp flows are unchanged.
CREATE TABLE public.push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  device_id uuid NOT NULL,
  workspace_key text NOT NULL DEFAULT 'crm' CHECK (workspace_key = 'crm'),
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  show_preview boolean NOT NULL DEFAULT true,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, device_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.push_subscriptions TO authenticated;
GRANT ALL ON public.push_subscriptions TO service_role;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff own push devices" ON public.push_subscriptions FOR ALL TO authenticated
 USING (user_id = auth.uid() AND public.is_crm_staff(auth.uid()))
 WITH CHECK (user_id = auth.uid() AND public.is_crm_staff(auth.uid()));

CREATE TABLE public.push_reads (
 user_id uuid NOT NULL,
 contato_id uuid NOT NULL REFERENCES public.contatos(id) ON DELETE CASCADE,
 read_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id, contato_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.push_reads TO authenticated;
GRANT ALL ON public.push_reads TO service_role;
ALTER TABLE public.push_reads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff own push read marks" ON public.push_reads FOR ALL TO authenticated
 USING (user_id = auth.uid() AND public.is_crm_staff(auth.uid()))
 WITH CHECK (user_id = auth.uid() AND public.is_crm_staff(auth.uid()));

CREATE TABLE public.push_dispatch_config (
 singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
 endpoint text NOT NULL,
 dispatch_secret text NOT NULL,
 enabled boolean NOT NULL DEFAULT false
);
GRANT ALL ON public.push_dispatch_config TO service_role;
ALTER TABLE public.push_dispatch_config ENABLE ROW LEVEL SECURITY;
-- No browser policies: callback credentials are server-only.

CREATE TABLE public.push_deliveries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 message_id uuid NOT NULL REFERENCES public.mensagens(id) ON DELETE CASCADE,
 subscription_id uuid NOT NULL REFERENCES public.push_subscriptions(id) ON DELETE CASCADE,
 event_key text NOT NULL,
 state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','sending','accepted','failed','expired','skipped')),
 http_status integer,
 created_at timestamptz NOT NULL DEFAULT now(),
 finished_at timestamptz,
 UNIQUE(subscription_id, event_key)
);
GRANT ALL ON public.push_deliveries TO service_role;
ALTER TABLE public.push_deliveries ENABLE ROW LEVEL SECURITY;
CREATE INDEX push_deliveries_pending ON public.push_deliveries(message_id) WHERE state = 'pending';

CREATE OR REPLACE FUNCTION public.claim_push_delivery(_id uuid) RETURNS boolean
 LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
 WITH claimed AS (
   UPDATE public.push_deliveries SET state = 'sending' WHERE id = _id AND state = 'pending' RETURNING id
 ) SELECT EXISTS(SELECT 1 FROM claimed);
$$;
REVOKE ALL ON FUNCTION public.claim_push_delivery(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_push_delivery(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.push_unread_count(_user_id uuid, _since timestamptz) RETURNS bigint
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT count(*) FROM public.mensagens m
 LEFT JOIN public.push_reads r ON r.user_id = _user_id AND r.contato_id = m.contato_id
 WHERE m.direcao = 'entrada' AND m.timestamp > greatest(_since, coalesce(r.read_at, _since))
 AND public.is_crm_staff(_user_id);
$$;
REVOKE ALL ON FUNCTION public.push_unread_count(uuid,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.push_unread_count(uuid,timestamptz) TO service_role;

CREATE OR REPLACE FUNCTION public.enqueue_incoming_push() RETURNS trigger
 LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE cfg public.push_dispatch_config%ROWTYPE; inserted_count integer;
BEGIN
 IF NEW.direcao IS DISTINCT FROM 'entrada' THEN RETURN NEW; END IF;
 SELECT * INTO cfg FROM public.push_dispatch_config WHERE singleton AND enabled;
 IF NOT FOUND THEN RETURN NEW; END IF;
 INSERT INTO public.push_deliveries(message_id, subscription_id, event_key)
 SELECT NEW.id, s.id, coalesce(NEW.whatsapp_message_id, NEW.id::text)
 FROM public.push_subscriptions s
 WHERE s.enabled AND s.workspace_key = 'crm' AND public.is_crm_staff(s.user_id)
 ON CONFLICT(subscription_id,event_key) DO NOTHING;
 GET DIAGNOSTICS inserted_count = ROW_COUNT;
 IF inserted_count > 0 THEN
  PERFORM net.http_post(
    url := cfg.endpoint,
    headers := jsonb_build_object('Content-Type','application/json','x-push-dispatch-secret',cfg.dispatch_secret),
    body := jsonb_build_object('action','dispatch','message_id',NEW.id),
    timeout_milliseconds := 15000
  );
 END IF;
 RETURN NEW;
EXCEPTION WHEN OTHERS THEN
 -- A push failure must never roll back an incoming WhatsApp message.
 RAISE WARNING 'Push enqueue failed (SQLSTATE %)', SQLSTATE;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.enqueue_incoming_push() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.enqueue_incoming_push() TO service_role;
CREATE TRIGGER enqueue_incoming_push AFTER INSERT ON public.mensagens
 FOR EACH ROW EXECUTE FUNCTION public.enqueue_incoming_push();