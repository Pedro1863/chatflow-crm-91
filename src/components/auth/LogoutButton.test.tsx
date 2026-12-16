import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { AppSidebar } from "@/components/AppSidebar";
import { AppLayout } from "@/components/AppLayout";
import { SidebarProvider } from "@/components/ui/sidebar";

const signOut = vi.fn().mockResolvedValue({ error: null });
const screenSize = vi.hoisted(() => ({ mobile: false }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { signOut: (...args: unknown[]) => signOut(...args) } },
}));

vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => screenSize.mobile }));

beforeEach(() => {
  signOut.mockClear();
  screenSize.mobile = false;
});

describe("sair do CRM", () => {
  it("desconecta a conta ao tocar em Sair", async () => {
    render(<LogoutButton />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Sair do CRM" }));
    });
    expect(signOut).toHaveBeenCalledTimes(1);
  });

  it("mostra o botao Sair na barra lateral do computador", () => {
    screenSize.mobile = false;
    render(
      <MemoryRouter>
        <SidebarProvider>
          <AppSidebar />
        </SidebarProvider>
      </MemoryRouter>,
    );
    expect(screen.getByRole("button", { name: "Sair do CRM" })).toBeInTheDocument();
  });

  it("mostra o botao Sair no topo quando a tela e de celular", () => {
    screenSize.mobile = true;
    render(
      <MemoryRouter>
        <AppLayout>
          <div />
        </AppLayout>
      </MemoryRouter>,
    );
    expect(screen.getByRole("button", { name: "Sair do CRM" })).toBeInTheDocument();
  });
});
