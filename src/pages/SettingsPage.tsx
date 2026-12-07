import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageSquare, BarChart3, BookOpen, Bell } from "lucide-react";
import PushNotificationSettings from "@/components/settings/PushNotificationSettings";
import { useSearchParams } from "react-router-dom";
import CrmIntegrationTab from "@/components/settings/CrmIntegrationTab";
import MetricsIntegrationTab from "@/components/settings/MetricsIntegrationTab";
import SystemDocumentationTab from "@/components/settings/SystemDocumentationTab";

const SettingsPage = () => {
  const [params] = useSearchParams();
  return (
    <div className="h-full p-4 md:p-6 overflow-y-auto scrollbar-thin max-w-3xl">
      <h1 className="text-xl font-bold text-foreground mb-6">Configurações</h1>

      <Tabs defaultValue={params.get("tab") === "notifications" ? "notifications" : "crm"} className="w-full">
        <TabsList className="mb-6 w-full h-auto flex-wrap gap-1">
          <TabsTrigger value="crm" className="flex-1 gap-2 whitespace-normal text-xs md:text-sm">
            <MessageSquare className="h-4 w-4" />
            CRM & WhatsApp
          </TabsTrigger>
          <TabsTrigger value="metrics" className="flex-1 gap-2 whitespace-normal text-xs md:text-sm">
            <BarChart3 className="h-4 w-4" />
            Métricas de Vendas
          </TabsTrigger>
          <TabsTrigger value="docs" className="flex-1 gap-2 whitespace-normal text-xs md:text-sm">
            <BookOpen className="h-4 w-4" />
            Documentação
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex-1 gap-2 whitespace-normal text-xs md:text-sm">
            <Bell className="h-4 w-4" />
            Notificações
          </TabsTrigger>
        </TabsList>

        <TabsContent value="crm">
          <CrmIntegrationTab />
        </TabsContent>

        <TabsContent value="metrics">
          <MetricsIntegrationTab />
        </TabsContent>

        <TabsContent value="docs">
          <SystemDocumentationTab />
        </TabsContent>
        <TabsContent value="notifications">
          <PushNotificationSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SettingsPage;
