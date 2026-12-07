REVOKE ALL ON TABLE public.push_subscriptions, public.push_reads, public.push_dispatch_config, public.push_deliveries FROM anon;
REVOKE ALL ON TABLE public.push_dispatch_config, public.push_deliveries FROM authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.push_subscriptions, public.push_reads TO authenticated;
GRANT ALL ON TABLE public.push_subscriptions, public.push_reads, public.push_dispatch_config, public.push_deliveries TO service_role;