import { useState } from "react";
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

  // Hide details when changing contact + mark as read
  const handleSelect = (contatoId: string) => {
    setSelectedContatoId(contatoId);
    setShowDetails(false);
    markContatoAsRead(contatoId);
  };

  const showList = !isMobile || !selectedContatoId;
  const showChat = !isMobile || !!selectedContatoId;

  return (
    <div className="flex h-full overflow-hidden">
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
