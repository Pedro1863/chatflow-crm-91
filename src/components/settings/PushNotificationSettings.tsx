import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, BellOff, Send, Loader2, LogIn, LogOut, Link } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { usePushSession } from '@/hooks/use-push-session';
import { supabase } from '@/integrations/supabase/client';
import { deviceId, disableDevicePush, enableDevicePush, pushRegistration, pushRequest, pushSupportMessage, setPushPreview, type PushStatus } from '@/lib/web-push';
import { toast } from 'sonner';
import { conversationPath } from '@/lib/push-rules';

export default function PushNotificationSettings() {
 const { user, loading } = usePushSession();
 const navigate = useNavigate();
 const [status, setStatus] = useState<PushStatus | null>(null);
 const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('Notification' in window ? Notification.permission : 'unsupported');
 const [preview, setPreview] = useState(true);
 const [busy, setBusy] = useState(false);
 const [error, setError] = useState('');
 const [email, setEmail] = useState('');
 const [password, setPassword] = useState('');
 const support = pushSupportMessage();
 const refresh = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) { setStatus(null); return; }
  const next = await pushRequest<PushStatus>({ action: 'status', device_id: deviceId() });
  const registration = await pushRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  next.enabled = next.enabled && !!subscription;
  setStatus(next); setPreview(next.show_preview); setPushPreview(next.show_preview);
 };
 useEffect(() => { setError(''); void refresh().catch(e => setError(e.message)); }, [user?.id]);
 const action = async (fn: () => Promise<unknown>) => {
  setBusy(true); setError('');
  try { await fn(); await refresh(); } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível concluir.'); }
  finally { setBusy(false); if ('Notification' in window) setPermission(Notification.permission); }
 };
 const enable = () => {
  if (!user || support) return;
  // Permission request starts synchronously in the click, before any network await (iOS).
  const requested = Notification.permission === 'granted' ? Promise.resolve('granted' as NotificationPermission) : Notification.requestPermission();
  void action(async () => { await enableDevicePush(user.id, preview, requested); toast.success('Notificações ativadas neste dispositivo.'); });
 };
 const signIn = async (event: React.FormEvent) => {
  event.preventDefault();
  await action(async () => {
   const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
   if (loginError) throw new Error('Não foi possível entrar. Confira seu e-mail e senha da conta do CRM.');
   setPassword('');
   const pending = sessionStorage.getItem('safira:push-pending-conversation');
   if (pending) {
    await pushRequest({ action: 'authorize-conversation', contato_id: pending });
    sessionStorage.removeItem('safira:push-pending-conversation');
    navigate(conversationPath(pending));
   }
  });
 };
 return (
  <section className="space-y-6 py-2">
   <div className="flex items-center gap-2"><Bell className="h-5 w-5 text-primary" /><h2 className="text-base font-bold">Notificações</h2></div>
   {support && <p className="text-sm text-muted-foreground" role="status">{support}</p>}
   {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-label="Carregando conta" /> : !user ? (
    <form onSubmit={signIn} className="space-y-4 max-w-sm">
     <p className="text-sm text-muted-foreground">Entre com sua conta autorizada do CRM para receber notificações.</p>
     <div className="space-y-2"><Label htmlFor="push-email">E-mail</Label><Input id="push-email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></div>
     <div className="space-y-2"><Label htmlFor="push-password">Senha da conta</Label><Input id="push-password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></div>
     <Button type="submit" disabled={busy}><LogIn className="h-4 w-4" />Entrar</Button>
    </form>
   ) : (
    <>
     <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
      <span className="text-sm break-all">{user.email}</span>
      <Button variant="ghost" size="sm" disabled={busy} onClick={() => void action(async () => { if (status?.enabled) await disableDevicePush(); await supabase.auth.signOut(); setStatus(null); })}><LogOut className="h-4 w-4" />Sair</Button>
     </div>
     <dl className="space-y-2 text-sm">
      <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Permissão</dt><dd>{({ granted: 'Permitida', denied: 'Bloqueada', default: 'Não solicitada', unsupported: 'Indisponível' })[permission]}</dd></div>
      <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Este dispositivo</dt><dd>{status?.enabled ? 'Ativado' : 'Desativado'}</dd></div>
      <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Recebimento automático</dt><dd>{status?.configured ? 'Conectado' : 'Não conectado'}</dd></div>
     </dl>
     {status?.is_admin && !status.configured && <Button variant="outline" disabled={busy} onClick={() => void action(async () => { await pushRequest({ action: 'configure' }); toast.success('Recebimento de novas mensagens conectado.'); })}><Link className="h-4 w-4" />Conectar recebimento</Button>}
     <div className="flex items-center justify-between gap-4 border-y border-border py-4">
      <Label htmlFor="push-preview" className="text-sm">Mostrar nome e prévia da mensagem</Label>
      <Switch id="push-preview" checked={preview} disabled={busy} onCheckedChange={value => {
       if (!status?.enabled) { setPreview(value); setPushPreview(value); return; }
       void action(async () => { await pushRequest({ action: 'privacy', device_id: deviceId(), show_preview: value }); setPreview(value); setPushPreview(value); });
      }} />
     </div>
     <div className="flex flex-wrap gap-2">
      {status?.enabled ? <Button variant="outline" disabled={busy} onClick={() => void action(disableDevicePush)}><BellOff className="h-4 w-4" />Desativar neste dispositivo</Button> : <Button disabled={busy || !!support || !status || permission === 'denied'} onClick={enable}><Bell className="h-4 w-4" />Ativar neste dispositivo</Button>}
      <Button variant="outline" disabled={busy || !status?.enabled} onClick={() => void action(async () => { await pushRequest({ action: 'test', device_id: deviceId() }); toast.success('Teste aceito pelo serviço de notificações. Confira este dispositivo.'); })}><Send className="h-4 w-4" />Enviar teste</Button>
     </div>
     {permission === 'denied' && <p className="text-sm text-muted-foreground">Libere as notificações do CRM nos ajustes do navegador ou do iPhone e abra o aplicativo novamente.</p>}
    </>
   )}
   {busy && <Loader2 className="h-4 w-4 animate-spin" aria-label="Salvando" />}
   {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
  </section>
 );
}
