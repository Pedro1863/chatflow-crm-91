
- Template chat messages (vendedor = automação) get their Meta ID from logs_envio_template via a BEFORE INSERT trigger on mensagens, because n8n links the ID before the chat row exists.
- Keep browser and home-screen icons in the public root and derive their raster sizes from the same brand SVG so desktop and mobile resolve the same mark.
- Web Push uses a messaging-only worker (no fetch interception or offline caches) and an additive database-triggered dispatch queue, so n8n and incoming WhatsApp ingestion stay unchanged.
- Push devices and read marks belong to authenticated CRM staff; server-side role checks gate every push operation and notification deep link because the legacy browser password is not authorization.
- Derive VAPID P-256 keys only on the server from a secret-store-generated seed; expose only the public application-server key and never rotate the seed without resubscribing devices.
- Push delivery claims are atomic per device and WhatsApp message ID; never retry an ambiguous send automatically, because a second attempt can duplicate a phone notification.
- Always show a user-visible notification for an active-account push, including in the foreground on iOS; suppress the legacy toast on push-enabled devices to avoid duplicate notifications and Safari silent-push revocations.
- The app is gated by Supabase Auth email/password (AuthGate in App.tsx) with a persisted, auto-refreshed session; the old index.html prompt password was removed because it was public in the page source.
- Reconcile push subscriptions on authenticated app resume and reconnect only for previously enabled devices with granted permission; preserve local opt-in through transient failures so expired endpoints can recover without overriding an explicit opt-out.
