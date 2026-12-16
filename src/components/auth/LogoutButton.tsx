import { useState } from "react";
import { Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

type LogoutButtonProps = {
  /** Show the word "Sair" next to the icon. */
  withLabel?: boolean;
  className?: string;
};

export function LogoutButton({ withLabel = true, className }: LogoutButtonProps) {
  const [busy, setBusy] = useState(false);

  const signOut = async () => {
    setBusy(true);
    try {
      await supabase.auth.signOut();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size={withLabel ? "sm" : "icon"}
      onClick={() => void signOut()}
      disabled={busy}
      title="Sair do CRM"
      aria-label="Sair do CRM"
      className={className}
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
      {withLabel && <span className="ml-2">Sair</span>}
    </Button>
  );
}
