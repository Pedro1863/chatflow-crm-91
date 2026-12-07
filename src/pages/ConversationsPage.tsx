import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { pushRequest, syncPushRead } from "@/lib/web-push";
import { toast } from "sonner";
import { ConversationList } from "@/components/conversations/ConversationList";
import { ChatPanel } from "@/components/conversations/ChatPanel";
import { ClientDetailPanel } from "@/components/conversations/ClientDetailPanel";
import { InactivityPopup } from "@/components/conversations/InactivityPopup";
import { markContatoAsRead } from "@/hooks/use-unread-messages";
import { useIsMobile } from "@/hooks/use-mobile";

const ConversationsPage = () => {
  const isMobile = useIsMobile();
  const [selectedContatoId, setSelectedContatoId] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const pushContact = params.get("push") === "1" ? params.get("conversa") : null;
  useEffect(() => {
    if (!pushContact) return;
    let live = true;
    void (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        sessionStorage.setItem("safira:push-pending-conversation", pushContact);
        navigate("/settings?tab=notifications", { replace: true });
        return;
      }
      try {
        await pushRequest({ action: "authorize-conversation", contato_id: pushContact });
        if (!live) return;
        setSelectedContatoId(pushContact);
        setShowDetails(false);
        markContatoAsRead(pushContact);
        void syncPushRead(pushContact).catch(() => {});
      } catch (error) {
        if (live) toast.error(error instanceof Error ? error.message : "Conversa não disponível.");
      }
    })();
    return () => { live = false; };
  }, [pushContact, navigate]);

  // Hide details when changing contact + mark as read
  const handleSelect = (contatoId: string) => {
    setSelectedContatoId(contatoId);
    setShowDetails(false);
    markContatoAsRead(contatoId);
    void syncPushRead(contatoId).catch(() => {});
  };

  const showList = !isMobile || !selectedContatoId;
  const showChat = !isMobile || !!selectedContatoId;

  return (
    <div className="flex h-full overflow-hidden" data-active-conversation={selectedContatoId || undefined}>
      {showList && (
        <ConversationList selectedId={selectedContatoId} onSelect={handleSelect} />
      )}
      {showChat && (
        <ChatPanel
          contatoId={selectedContatoId}
          onToggleDetails={() => setShowDetails((v) => !v)}
          onBack={isMobile ? () => setSelectedContatoId(null) : undefined}
        />
      )}
      {selectedContatoId && showDetails && (
        <ClientDetailPanel
          contatoId={selectedContatoId}
          onClose={() => setShowDetails(false)}
        />
      )}
      <InactivityPopup />
    </div>
  );
};

export default ConversationsPage;
