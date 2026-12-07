export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      automation_settings: {
        Row: {
          enabled: boolean
          id: string
          updated_at: string
          zone: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          id?: string
          updated_at?: string
          zone: string
        }
        Update: {
          enabled?: boolean
          id?: string
          updated_at?: string
          zone?: string
        }
        Relationships: []
      }
      contacts: {
        Row: {
          conversion_probability:
            | Database["public"]["Enums"]["conversion_probability"]
            | null
          converted_at: string | null
          created_at: string
          first_contact_at: string
          id: string
          last_message_at: string | null
          name: string | null
          notes: string | null
          phone: string
          product_interest: string | null
          purchase_preference:
            | Database["public"]["Enums"]["purchase_preference"]
            | null
          sale_stage: Database["public"]["Enums"]["sale_stage"] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          conversion_probability?:
            | Database["public"]["Enums"]["conversion_probability"]
            | null
          converted_at?: string | null
          created_at?: string
          first_contact_at?: string
          id?: string
          last_message_at?: string | null
          name?: string | null
          notes?: string | null
          phone: string
          product_interest?: string | null
          purchase_preference?:
            | Database["public"]["Enums"]["purchase_preference"]
            | null
          sale_stage?: Database["public"]["Enums"]["sale_stage"] | null
          updated_at?: string
        }
        Update: {
          conversion_probability?:
            | Database["public"]["Enums"]["conversion_probability"]
            | null
          converted_at?: string | null
          created_at?: string
          first_contact_at?: string
          id?: string
          last_message_at?: string | null
          name?: string | null
          notes?: string | null
          phone?: string
          product_interest?: string | null
          purchase_preference?:
            | Database["public"]["Enums"]["purchase_preference"]
            | null
          sale_stage?: Database["public"]["Enums"]["sale_stage"] | null
          updated_at?: string
        }
        Relationships: []
      }
      contatos: {
        Row: {
          cidade: string | null
          data_criacao: string
          empresa: string | null
          foto_url: string | null
          id: string
          nome: string | null
          origem: string | null
          status_funil: string
          telefone: string
          ultima_interacao: string | null
          whatsapp_account_id: string | null
        }
        ComputedFields: never
        Insert: {
          cidade?: string | null
          data_criacao?: string
          empresa?: string | null
          foto_url?: string | null
          id?: string
          nome?: string | null
          origem?: string | null
          status_funil?: string
          telefone: string
          ultima_interacao?: string | null
          whatsapp_account_id?: string | null
        }
        Update: {
          cidade?: string | null
          data_criacao?: string
          empresa?: string | null
          foto_url?: string | null
          id?: string
          nome?: string | null
          origem?: string | null
          status_funil?: string
          telefone?: string
          ultima_interacao?: string | null
          whatsapp_account_id?: string | null
        }
        Relationships: []
      }
      conversations: {
        Row: {
          contact_id: string
          created_at: string
          id: string
          is_active: boolean | null
          last_message_preview: string | null
          unread_count: number | null
          updated_at: string
          whatsapp_chat_id: string | null
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          last_message_preview?: string | null
          unread_count?: number | null
          updated_at?: string
          whatsapp_chat_id?: string | null
        }
        Update: {
          contact_id?: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          last_message_preview?: string | null
          unread_count?: number | null
          updated_at?: string
          whatsapp_chat_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_zone_tracking: {
        Row: {
          created_at: string
          current_zone: string
          customer_id: string
          id: string
          template_sent: boolean
          template_sent_at: string | null
          updated_at: string
          zone_entered_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_zone?: string
          customer_id: string
          id?: string
          template_sent?: boolean
          template_sent_at?: string | null
          updated_at?: string
          zone_entered_at?: string
        }
        Update: {
          created_at?: string
          current_zone?: string
          customer_id?: string
          id?: string
          template_sent?: boolean
          template_sent_at?: string | null
          updated_at?: string
          zone_entered_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_zone_tracking_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: true
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          bling_id: string | null
          data_conversao: string | null
          data_primeiro_contato: string | null
          data_ultimo_pedido: string | null
          id: string
          nome: string | null
          origem_lead: string | null
          status_cliente: string | null
          telefone: string
          total_pedidos: number | null
          valor_total_comprado: number | null
        }
        ComputedFields: never
        Insert: {
          bling_id?: string | null
          data_conversao?: string | null
          data_primeiro_contato?: string | null
          data_ultimo_pedido?: string | null
          id?: string
          nome?: string | null
          origem_lead?: string | null
          status_cliente?: string | null
          telefone: string
          total_pedidos?: number | null
          valor_total_comprado?: number | null
        }
        Update: {
          bling_id?: string | null
          data_conversao?: string | null
          data_primeiro_contato?: string | null
          data_ultimo_pedido?: string | null
          id?: string
          nome?: string | null
          origem_lead?: string | null
          status_cliente?: string | null
          telefone?: string
          total_pedidos?: number | null
          valor_total_comprado?: number | null
        }
        Relationships: []
      }
      leads_pipeline: {
        Row: {
          convertido: boolean
          data_entrada: string | null
          data_interacao: string | null
          data_ultima_interacao: string | null
          etapa_pipeline: string | null
          id: string
          motivo_perda: string | null
          nome: string | null
          origem_tentativa: string
          popup_ciclo_data: string | null
          popup_exibido: boolean
          salvo_manualmente: boolean
          status: string | null
          telefone: string
        }
        ComputedFields: never
        Insert: {
          convertido?: boolean
          data_entrada?: string | null
          data_interacao?: string | null
          data_ultima_interacao?: string | null
          etapa_pipeline?: string | null
          id?: string
          motivo_perda?: string | null
          nome?: string | null
          origem_tentativa?: string
          popup_ciclo_data?: string | null
          popup_exibido?: boolean
          salvo_manualmente?: boolean
          status?: string | null
          telefone: string
        }
        Update: {
          convertido?: boolean
          data_entrada?: string | null
          data_interacao?: string | null
          data_ultima_interacao?: string | null
          etapa_pipeline?: string | null
          id?: string
          motivo_perda?: string | null
          nome?: string | null
          origem_tentativa?: string
          popup_ciclo_data?: string | null
          popup_exibido?: boolean
          salvo_manualmente?: boolean
          status?: string | null
          telefone?: string
        }
        Relationships: []
      }
      logs_envio_template: {
        Row: {
          created_at: string
          customer_id: string | null
          erro: string | null
          id: string
          status: string
          telefone: string
          template_name: string
          whatsapp_account_id: string | null
          whatsapp_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id?: string | null
          erro?: string | null
          id?: string
          status?: string
          telefone: string
          template_name: string
          whatsapp_account_id?: string | null
          whatsapp_message_id?: string | null
        }
        Update: {
          created_at?: string
          customer_id?: string | null
          erro?: string | null
          id?: string
          status?: string
          telefone?: string
          template_name?: string
          whatsapp_account_id?: string | null
          whatsapp_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "logs_envio_template_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      mensagens: {
        Row: {
          contato_id: string
          direcao: string
          file_name: string | null
          id: string
          media_id: string | null
          media_url: string | null
          mensagem: string
          mime_type: string | null
          reply_to_id: string | null
          reply_to_wamid: string | null
          status: string
          telefone: string | null
          timestamp: string
          type: string
          vendedor: string | null
          whatsapp_account_id: string | null
          whatsapp_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          contato_id: string
          direcao?: string
          file_name?: string | null
          id?: string
          media_id?: string | null
          media_url?: string | null
          mensagem: string
          mime_type?: string | null
          reply_to_id?: string | null
          reply_to_wamid?: string | null
          status?: string
          telefone?: string | null
          timestamp?: string
          type?: string
          vendedor?: string | null
          whatsapp_account_id?: string | null
          whatsapp_message_id?: string | null
        }
        Update: {
          contato_id?: string
          direcao?: string
          file_name?: string | null
          id?: string
          media_id?: string | null
          media_url?: string | null
          mensagem?: string
          mime_type?: string | null
          reply_to_id?: string | null
          reply_to_wamid?: string | null
          status?: string
          telefone?: string | null
          timestamp?: string
          type?: string
          vendedor?: string | null
          whatsapp_account_id?: string | null
          whatsapp_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mensagens_contato_id_fkey"
            columns: ["contato_id"]
            isOneToOne: false
            referencedRelation: "contatos"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          contact_id: string
          content: string
          conversation_id: string
          created_at: string
          direction: string
          id: string
          message_type: string | null
          status: string | null
          whatsapp_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          content: string
          conversation_id: string
          created_at?: string
          direction: string
          id?: string
          message_type?: string | null
          status?: string | null
          whatsapp_message_id?: string | null
        }
        Update: {
          contact_id?: string
          content?: string
          conversation_id?: string
          created_at?: string
          direction?: string
          id?: string
          message_type?: string | null
          status?: string | null
          whatsapp_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      n8n_processed_messages: {
        Row: {
          mensagem_id: string
          processed_at: string
          telefone: string | null
          template_name: string | null
        }
        ComputedFields: never
        Insert: {
          mensagem_id: string
          processed_at?: string
          telefone?: string | null
          template_name?: string | null
        }
        Update: {
          mensagem_id?: string
          processed_at?: string
          telefone?: string | null
          template_name?: string | null
        }
        Relationships: []
      }
      orders: {
        Row: {
          bling_id_pedido: string | null
          created_at: string
          customer_id: string
          data_pedido: string
          id: string
          id_pedido: string | null
          valor: number
        }
        ComputedFields: never
        Insert: {
          bling_id_pedido?: string | null
          created_at?: string
          customer_id: string
          data_pedido?: string
          id?: string
          id_pedido?: string | null
          valor?: number
        }
        Update: {
          bling_id_pedido?: string | null
          created_at?: string
          customer_id?: string
          data_pedido?: string
          id?: string
          id_pedido?: string | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      push_deliveries: {
        Row: {
          created_at: string
          event_key: string
          finished_at: string | null
          http_status: number | null
          id: string
          message_id: string
          state: string
          subscription_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_key: string
          finished_at?: string | null
          http_status?: number | null
          id?: string
          message_id: string
          state?: string
          subscription_id: string
        }
        Update: {
          created_at?: string
          event_key?: string
          finished_at?: string | null
          http_status?: number | null
          id?: string
          message_id?: string
          state?: string
          subscription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_deliveries_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "mensagens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "push_deliveries_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "push_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      push_dispatch_config: {
        Row: {
          dispatch_secret: string
          enabled: boolean
          endpoint: string
          singleton: boolean
        }
        ComputedFields: never
        Insert: {
          dispatch_secret: string
          enabled?: boolean
          endpoint: string
          singleton?: boolean
        }
        Update: {
          dispatch_secret?: string
          enabled?: boolean
          endpoint?: string
          singleton?: boolean
        }
        Relationships: []
      }
      push_reads: {
        Row: {
          contato_id: string
          read_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contato_id: string
          read_at?: string
          user_id: string
        }
        Update: {
          contato_id?: string
          read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_reads_contato_id_fkey"
            columns: ["contato_id"]
            isOneToOne: false
            referencedRelation: "contatos"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          device_id: string
          enabled: boolean
          endpoint: string
          id: string
          p256dh: string
          show_preview: boolean
          user_id: string
          workspace_key: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          device_id: string
          enabled?: boolean
          endpoint: string
          id?: string
          p256dh: string
          show_preview?: boolean
          user_id: string
          workspace_key?: string
        }
        Update: {
          auth?: string
          created_at?: string
          device_id?: string
          enabled?: boolean
          endpoint?: string
          id?: string
          p256dh?: string
          show_preview?: boolean
          user_id?: string
          workspace_key?: string
        }
        Relationships: []
      }
      sales_events: {
        Row: {
          changed_at: string
          contact_id: string
          from_stage: Database["public"]["Enums"]["sale_stage"] | null
          id: string
          to_stage: Database["public"]["Enums"]["sale_stage"]
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          contact_id: string
          from_stage?: Database["public"]["Enums"]["sale_stage"] | null
          id?: string
          to_stage: Database["public"]["Enums"]["sale_stage"]
        }
        Update: {
          changed_at?: string
          contact_id?: string
          from_stage?: Database["public"]["Enums"]["sale_stage"] | null
          id?: string
          to_stage?: Database["public"]["Enums"]["sale_stage"]
        }
        Relationships: [
          {
            foreignKeyName: "sales_events_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      system_settings: {
        Row: {
          id: string
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          key: string
          updated_at?: string
          value?: string
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      template_sends: {
        Row: {
          customer_id: string
          id: string
          sent_at: string
          sent_date: string
          telefone: string
          template_name: string
          whatsapp_account_id: string | null
        }
        ComputedFields: never
        Insert: {
          customer_id: string
          id?: string
          sent_at?: string
          sent_date?: string
          telefone: string
          template_name: string
          whatsapp_account_id?: string | null
        }
        Update: {
          customer_id?: string
          id?: string
          sent_at?: string
          sent_date?: string
          telefone?: string
          template_name?: string
          whatsapp_account_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "template_sends_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      whatsapp_accounts: {
        Row: {
          business_id: string | null
          created_at: string
          display_phone_number: string | null
          id: string
          is_active: boolean
          is_default: boolean
          label: string | null
          phone_number_id: string | null
          raw_payload: Json | null
          signup_code: string | null
          status: string
          updated_at: string
          waba_id: string | null
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          created_at?: string
          display_phone_number?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          label?: string | null
          phone_number_id?: string | null
          raw_payload?: Json | null
          signup_code?: string | null
          status?: string
          updated_at?: string
          waba_id?: string | null
        }
        Update: {
          business_id?: string | null
          created_at?: string
          display_phone_number?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          label?: string | null
          phone_number_id?: string | null
          raw_payload?: Json | null
          signup_code?: string | null
          status?: string
          updated_at?: string
          waba_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      churn_mensal: {
        Args: { meses_atras?: number }
        Returns: {
          mes: string
          taxa_churn_percentual: number
          total_clientes_ativos_inicio: number
          total_clientes_churnados_no_mes: number
        }[]
      }
      claim_push_delivery: { Args: { _id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_crm_staff: { Args: { _user_id: string }; Returns: boolean }
      metricas_aquisicao_mensal: {
        Args: { meses_atras?: number }
        Returns: {
          mes: string
          novos_clientes: number
          receita_novos: number
          receita_recorrentes: number
        }[]
      }
      normalize_brazil_phone_e164: {
        Args: { raw_phone: string }
        Returns: string
      }
      push_unread_count: {
        Args: { _since: string; _user_id: string }
        Returns: number
      }
      registrar_pedido: {
        Args: {
          _bling_id?: string
          _data_pedido?: string
          _id_pedido?: string
          _nome_cliente?: string
          _telefone?: string
          _valor_pedido?: number
        }
        Returns: {
          bling_id: string | null
          data_conversao: string | null
          data_primeiro_contato: string | null
          data_ultimo_pedido: string | null
          id: string
          nome: string | null
          origem_lead: string | null
          status_cliente: string | null
          telefone: string
          total_pedidos: number | null
          valor_total_comprado: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "customers"
          isOneToOne: false
          isSetofReturn: true
        }
      }
    }
    Enums: {
      app_role: "admin" | "staff" | "user"
      conversion_probability: "baixa" | "media" | "alta" | "muito_alta"
      purchase_preference:
        | "a_vista"
        | "parcelado"
        | "financiamento"
        | "indefinido"
      sale_stage:
        | "novo_lead"
        | "qualificacao"
        | "proposta"
        | "negociacao"
        | "fechamento"
        | "pos_venda"
        | "perdido"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "staff", "user"],
      conversion_probability: ["baixa", "media", "alta", "muito_alta"],
      purchase_preference: [
        "a_vista",
        "parcelado",
        "financiamento",
        "indefinido",
      ],
      sale_stage: [
        "novo_lead",
        "qualificacao",
        "proposta",
        "negociacao",
        "fechamento",
        "pos_venda",
        "perdido",
      ],
    },
  },
} as const
