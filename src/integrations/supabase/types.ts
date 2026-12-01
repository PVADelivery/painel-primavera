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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      addresses: {
        Row: {
          city: string
          complement: string | null
          created_at: string
          customer_id: string
          id: string
          is_default: boolean
          label: string | null
          latitude: number | null
          longitude: number | null
          neighborhood: string | null
          number: string | null
          region_id: string | null
          state: string
          street: string
          user_id: string | null
          zip_code: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string
          complement?: string | null
          created_at?: string
          customer_id: string
          id?: string
          is_default?: boolean
          label?: string | null
          latitude?: number | null
          longitude?: number | null
          neighborhood?: string | null
          number?: string | null
          region_id?: string | null
          state?: string
          street: string
          user_id?: string | null
          zip_code?: string | null
        }
        Update: {
          city?: string
          complement?: string | null
          created_at?: string
          customer_id?: string
          id?: string
          is_default?: boolean
          label?: string | null
          latitude?: number | null
          longitude?: number | null
          neighborhood?: string | null
          number?: string | null
          region_id?: string | null
          state?: string
          street?: string
          user_id?: string | null
          zip_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "addresses_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "addresses_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      app_settings: {
        Row: {
          created_at: string | null
          description: string | null
          key: string
          updated_at: string | null
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          key: string
          updated_at?: string | null
          value: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          key?: string
          updated_at?: string | null
          value?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          context: Json | null
          created_at: string | null
          error_code: string | null
          error_message: string | null
          event: string
          http_status: number | null
          id: string
          payload: Json | null
          request_id: string
          source: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          context?: Json | null
          created_at?: string | null
          error_code?: string | null
          error_message?: string | null
          event: string
          http_status?: number | null
          id?: string
          payload?: Json | null
          request_id: string
          source?: string | null
          user_id?: string | null
        }
        Update: {
          context?: Json | null
          created_at?: string | null
          error_code?: string | null
          error_message?: string | null
          event?: string
          http_status?: number | null
          id?: string
          payload?: Json | null
          request_id?: string
          source?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      blocked_ips_log: {
        Row: {
          email_tentativa: string | null
          id: number
          ip_address: string | null
          tentado_em: string | null
        }
        ComputedFields: never
        Insert: {
          email_tentativa?: string | null
          id?: number
          ip_address?: string | null
          tentado_em?: string | null
        }
        Update: {
          email_tentativa?: string | null
          id?: number
          ip_address?: string | null
          tentado_em?: string | null
        }
        Relationships: []
      }
      business_directory: {
        Row: {
          address: string | null
          card_image_url: string | null
          card_style: string | null
          category: string
          created_at: string
          featured: boolean
          hours: string | null
          id: string
          name: string
          phone: string | null
          rating: number | null
          updated_at: string
          website: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          card_image_url?: string | null
          card_style?: string | null
          category?: string
          created_at?: string
          featured?: boolean
          hours?: string | null
          id?: string
          name: string
          phone?: string | null
          rating?: number | null
          updated_at?: string
          website?: string | null
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          card_image_url?: string | null
          card_style?: string | null
          category?: string
          created_at?: string
          featured?: boolean
          hours?: string | null
          id?: string
          name?: string
          phone?: string | null
          rating?: number | null
          updated_at?: string
          website?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          created_at: string
          delivery_id: string | null
          id: string
          read_at: string | null
          receiver_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          delivery_id?: string | null
          id?: string
          read_at?: string | null
          receiver_id: string
          sender_id: string
        }
        Update: {
          content?: string
          created_at?: string
          delivery_id?: string | null
          id?: string
          read_at?: string | null
          receiver_id?: string
          sender_id?: string
        }
        Relationships: []
      }
      chat_sessions: {
        Row: {
          company_id: string
          created_at: string | null
          customer_id: string | null
          id: string
          status: string | null
          topic: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string | null
          customer_id?: string | null
          id?: string
          status?: string | null
          topic: string
          updated_at?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string | null
          customer_id?: string | null
          id?: string
          status?: string | null
          topic?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      cities: {
        Row: {
          active: boolean | null
          created_at: string | null
          id: string
          latitude: number | null
          longitude: number | null
          name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          created_at?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          name: string
        }
        Update: {
          active?: boolean | null
          created_at?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          name?: string
        }
        Relationships: []
      }
      companies: {
        Row: {
          active: boolean | null
          address: string | null
          banner_url: string | null
          business_hours: Json | null
          category: string | null
          city: string | null
          city_id: string | null
          commission_percentage: number | null
          cover_url: string | null
          created_at: string
          created_by_admin_id: string | null
          delivery_fee: number | null
          delivery_mode: string | null
          delivery_regions_pricing: Json | null
          description: string | null
          document: string | null
          email: string | null
          fcm_token: string | null
          gallery: Json | null
          id: string
          is_active: boolean
          is_open: boolean | null
          latitude: number | null
          logo_url: string | null
          longitude: number | null
          name: string
          opening_hours: Json | null
          phone: string | null
          prep_time: number | null
          prep_time_max: number | null
          prep_time_min: number | null
          pricing_table_id: string | null
          rating: number | null
          region_id: string | null
          show_in_marketplace: boolean | null
          state: string | null
          updated_at: string
          user_id: string
          zip_code: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          address?: string | null
          banner_url?: string | null
          business_hours?: Json | null
          category?: string | null
          city?: string | null
          city_id?: string | null
          commission_percentage?: number | null
          cover_url?: string | null
          created_at?: string
          created_by_admin_id?: string | null
          delivery_fee?: number | null
          delivery_mode?: string | null
          delivery_regions_pricing?: Json | null
          description?: string | null
          document?: string | null
          email?: string | null
          fcm_token?: string | null
          gallery?: Json | null
          id?: string
          is_active?: boolean
          is_open?: boolean | null
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          name: string
          opening_hours?: Json | null
          phone?: string | null
          prep_time?: number | null
          prep_time_max?: number | null
          prep_time_min?: number | null
          pricing_table_id?: string | null
          rating?: number | null
          region_id?: string | null
          show_in_marketplace?: boolean | null
          state?: string | null
          updated_at?: string
          user_id: string
          zip_code?: string | null
        }
        Update: {
          active?: boolean | null
          address?: string | null
          banner_url?: string | null
          business_hours?: Json | null
          category?: string | null
          city?: string | null
          city_id?: string | null
          commission_percentage?: number | null
          cover_url?: string | null
          created_at?: string
          created_by_admin_id?: string | null
          delivery_fee?: number | null
          delivery_mode?: string | null
          delivery_regions_pricing?: Json | null
          description?: string | null
          document?: string | null
          email?: string | null
          fcm_token?: string | null
          gallery?: Json | null
          id?: string
          is_active?: boolean
          is_open?: boolean | null
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          name?: string
          opening_hours?: Json | null
          phone?: string | null
          prep_time?: number | null
          prep_time_max?: number | null
          prep_time_min?: number | null
          pricing_table_id?: string | null
          rating?: number | null
          region_id?: string | null
          show_in_marketplace?: boolean | null
          state?: string | null
          updated_at?: string
          user_id?: string
          zip_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "companies_pricing_table_id_fkey"
            columns: ["pricing_table_id"]
            isOneToOne: false
            referencedRelation: "pricing_tables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "companies_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      company_cash_flow: {
        Row: {
          amount: number
          category: string
          company_id: string
          created_at: string
          date: string
          description: string
          id: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          category?: string
          company_id: string
          created_at?: string
          date?: string
          description: string
          id?: string
          type: string
          updated_at?: string
        }
        Update: {
          amount?: number
          category?: string
          company_id?: string
          created_at?: string
          date?: string
          description?: string
          id?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_cash_flow_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_cash_flow_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["company_id"]
          },
        ]
      }
      company_credit_transactions: {
        Row: {
          amount: number
          balance_after: number | null
          company_id: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          payment_method: string | null
          reference_id: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance_after?: number | null
          company_id: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          payment_method?: string | null
          reference_id?: string | null
          type?: string
        }
        Update: {
          amount?: number
          balance_after?: number | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          payment_method?: string | null
          reference_id?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_credit_transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_credit_transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["company_id"]
          },
        ]
      }
      company_credits: {
        Row: {
          balance: number
          company_id: string
          created_at: string
          id: string
          low_balance_threshold: number
          total_consumed: number
          total_purchased: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          company_id: string
          created_at?: string
          id?: string
          low_balance_threshold?: number
          total_consumed?: number
          total_purchased?: number
          updated_at?: string
        }
        Update: {
          balance?: number
          company_id?: string
          created_at?: string
          id?: string
          low_balance_threshold?: number
          total_consumed?: number
          total_purchased?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_credits_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_credits_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "view_financial_summary"
            referencedColumns: ["company_id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          order_id: string | null
          participants: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_id?: string | null
          participants?: string[]
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string | null
          participants?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      coupon_companies: {
        Row: {
          company_id: string
          coupon_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          coupon_id: string
          created_at?: string
        }
        Update: {
          company_id?: string
          coupon_id?: string
          created_at?: string
        }
        Relationships: []
      }
      coupon_products: {
        Row: {
          coupon_id: string
          created_at: string | null
          product_id: string
        }
        ComputedFields: never
        Insert: {
          coupon_id: string
          created_at?: string | null
          product_id: string
        }
        Update: {
          coupon_id?: string
          created_at?: string | null
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupon_products_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          active: boolean | null
          code: string
          company_id: string | null
          created_at: string | null
          description: string | null
          discount_type: string | null
          discount_value: number | null
          expiration_date: string | null
          expires_at: string | null
          id: string
          max_discount: number | null
          max_discount_value: number | null
          min_order_value: number | null
          min_purchase: number | null
          scope: string | null
          type: string
          usage_limit: number | null
          used_count: number | null
          value: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          code: string
          company_id?: string | null
          created_at?: string | null
          description?: string | null
          discount_type?: string | null
          discount_value?: number | null
          expiration_date?: string | null
          expires_at?: string | null
          id?: string
          max_discount?: number | null
          max_discount_value?: number | null
          min_order_value?: number | null
          min_purchase?: number | null
          scope?: string | null
          type?: string
          usage_limit?: number | null
          used_count?: number | null
          value: number
        }
        Update: {
          active?: boolean | null
          code?: string
          company_id?: string | null
          created_at?: string | null
          description?: string | null
          discount_type?: string | null
          discount_value?: number | null
          expiration_date?: string | null
          expires_at?: string | null
          id?: string
          max_discount?: number | null
          max_discount_value?: number | null
          min_order_value?: number | null
          min_purchase?: number | null
          scope?: string | null
          type?: string
          usage_limit?: number | null
          used_count?: number | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "coupons_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupons_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["company_id"]
          },
        ]
      }
      credit_purchase_requests: {
        Row: {
          amount: number
          company_id: string
          created_at: string
          id: string
          notes: string | null
          requested_by: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          company_id: string
          created_at?: string
          id?: string
          notes?: string | null
          requested_by?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          company_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          requested_by?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_purchase_requests_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_purchase_requests_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["company_id"]
          },
        ]
      }
      credit_transactions: {
        Row: {
          amount: number
          balance_after: number
          company_id: string
          created_at: string
          created_by: string | null
          delivery_id: string | null
          description: string | null
          id: string
          type: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance_after: number
          company_id: string
          created_at?: string
          created_by?: string | null
          delivery_id?: string | null
          description?: string | null
          id?: string
          type: string
        }
        Update: {
          amount?: number
          balance_after?: number
          company_id?: string
          created_at?: string
          created_by?: string | null
          delivery_id?: string | null
          description?: string | null
          id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["company_id"]
          },
          {
            foreignKeyName: "credit_transactions_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "deliveries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_transactions_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_credit_transactions: {
        Row: {
          amount: number
          bonus_amount: number | null
          created_at: string
          created_by: string | null
          customer_id: string | null
          customer_name: string | null
          customer_phone: string | null
          description: string
          id: string
          paid_amount: number | null
          reference_id: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          bonus_amount?: number | null
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          description: string
          id?: string
          paid_amount?: number | null
          reference_id?: string | null
          type: string
        }
        Update: {
          amount?: number
          bonus_amount?: number | null
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          description?: string
          id?: string
          paid_amount?: number | null
          reference_id?: string | null
          type?: string
        }
        Relationships: []
      }
      customer_credits: {
        Row: {
          balance: number
          created_at: string
          customer_id: string | null
          customer_name: string | null
          customer_phone: string | null
          id: string
          total_bonus: number
          total_recharged: number
          total_spent: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          created_at?: string
          customer_id?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          total_bonus?: number
          total_recharged?: number
          total_spent?: number
          updated_at?: string
        }
        Update: {
          balance?: number
          created_at?: string
          customer_id?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          total_bonus?: number
          total_recharged?: number
          total_spent?: number
          updated_at?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          cpf: string | null
          created_at: string
          fcm_token: string | null
          id: string
          name: string
          phone: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cpf?: string | null
          created_at?: string
          fcm_token?: string | null
          id?: string
          name: string
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          cpf?: string | null
          created_at?: string
          fcm_token?: string | null
          id?: string
          name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      deliveries: {
        Row: {
          accepted_at: string | null
          address: string
          assignment_type: string | null
          batch_id: string | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          cancelled_by_name: string | null
          change_for: number | null
          city_id: string | null
          collected_at: string | null
          commission: number
          company_id: string | null
          company_name: string | null
          completed_at: string | null
          created_at: string
          customer_address_complement: string | null
          customer_address_number: string | null
          customer_cpf: string | null
          customer_id: string | null
          customer_name: string
          customer_neighborhood: string | null
          customer_phone: string | null
          delivered_at: string | null
          delivery_address: string | null
          delivery_fee: number | null
          delivery_latitude: number | null
          delivery_longitude: number | null
          delivery_type: string | null
          difficulty: string | null
          distance_km: number | null
          driver_id: string | null
          dropoff_address: string | null
          estimated_time_minutes: number | null
          estimated_value: number | null
          id: string
          is_customer_errand: boolean | null
          latitude: number | null
          longitude: number | null
          notes: string | null
          order_id: string | null
          order_value: number | null
          payment_method: string | null
          pickup_address: string | null
          pickup_latitude: number | null
          pickup_longitude: number | null
          proof_photo_url: string | null
          region_id: string | null
          region_name: string | null
          short_id: string | null
          signature_url: string | null
          status: Database["public"]["Enums"]["delivery_status"]
          updated_at: string
          value: number
          vehicle_type: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          address: string
          assignment_type?: string | null
          batch_id?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          cancelled_by_name?: string | null
          change_for?: number | null
          city_id?: string | null
          collected_at?: string | null
          commission?: number
          company_id?: string | null
          company_name?: string | null
          completed_at?: string | null
          created_at?: string
          customer_address_complement?: string | null
          customer_address_number?: string | null
          customer_cpf?: string | null
          customer_id?: string | null
          customer_name: string
          customer_neighborhood?: string | null
          customer_phone?: string | null
          delivered_at?: string | null
          delivery_address?: string | null
          delivery_fee?: number | null
          delivery_latitude?: number | null
          delivery_longitude?: number | null
          delivery_type?: string | null
          difficulty?: string | null
          distance_km?: number | null
          driver_id?: string | null
          dropoff_address?: string | null
          estimated_time_minutes?: number | null
          estimated_value?: number | null
          id?: string
          is_customer_errand?: boolean | null
          latitude?: number | null
          longitude?: number | null
          notes?: string | null
          order_id?: string | null
          order_value?: number | null
          payment_method?: string | null
          pickup_address?: string | null
          pickup_latitude?: number | null
          pickup_longitude?: number | null
          proof_photo_url?: string | null
          region_id?: string | null
          region_name?: string | null
          short_id?: string | null
          signature_url?: string | null
          status?: Database["public"]["Enums"]["delivery_status"]
          updated_at?: string
          value?: number
          vehicle_type?: string | null
        }
        Update: {
          accepted_at?: string | null
          address?: string
          assignment_type?: string | null
          batch_id?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          cancelled_by_name?: string | null
          change_for?: number | null
          city_id?: string | null
          collected_at?: string | null
          commission?: number
          company_id?: string | null
          company_name?: string | null
          completed_at?: string | null
          created_at?: string
          customer_address_complement?: string | null
          customer_address_number?: string | null
          customer_cpf?: string | null
          customer_id?: string | null
          customer_name?: string
          customer_neighborhood?: string | null
          customer_phone?: string | null
          delivered_at?: string | null
          delivery_address?: string | null
          delivery_fee?: number | null
          delivery_latitude?: number | null
          delivery_longitude?: number | null
          delivery_type?: string | null
          difficulty?: string | null
          distance_km?: number | null
          driver_id?: string | null
          dropoff_address?: string | null
          estimated_time_minutes?: number | null
          estimated_value?: number | null
          id?: string
          is_customer_errand?: boolean | null
          latitude?: number | null
          longitude?: number | null
          notes?: string | null
          order_id?: string | null
          order_value?: number | null
          payment_method?: string | null
          pickup_address?: string | null
          pickup_latitude?: number | null
          pickup_longitude?: number | null
          proof_photo_url?: string | null
          region_id?: string | null
          region_name?: string | null
          short_id?: string | null
          signature_url?: string | null
          status?: Database["public"]["Enums"]["delivery_status"]
          updated_at?: string
          value?: number
          vehicle_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "deliveries_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["company_id"]
          },
          {
            foreignKeyName: "deliveries_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "delivery_drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["driver_id"]
          },
          {
            foreignKeyName: "deliveries_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_drivers: {
        Row: {
          city_id: string | null
          commission_rate: number
          cpf: string | null
          created_at: string
          created_by_admin_id: string | null
          current_latitude: number | null
          current_longitude: number | null
          delivery_fee_tax: number | null
          document: string | null
          fcm_token: string | null
          full_name: string | null
          id: string
          is_active: boolean | null
          is_online: boolean
          latitude: number | null
          license_plate: string | null
          longitude: number | null
          online: boolean | null
          phone: string | null
          plate: string | null
          rating: number
          service_types: string[] | null
          status: string | null
          updated_at: string
          user_id: string
          vehicle: string
          vehicle_plate: string | null
          vehicle_type: string | null
        }
        ComputedFields: never
        Insert: {
          city_id?: string | null
          commission_rate?: number
          cpf?: string | null
          created_at?: string
          created_by_admin_id?: string | null
          current_latitude?: number | null
          current_longitude?: number | null
          delivery_fee_tax?: number | null
          document?: string | null
          fcm_token?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          is_online?: boolean
          latitude?: number | null
          license_plate?: string | null
          longitude?: number | null
          online?: boolean | null
          phone?: string | null
          plate?: string | null
          rating?: number
          service_types?: string[] | null
          status?: string | null
          updated_at?: string
          user_id: string
          vehicle?: string
          vehicle_plate?: string | null
          vehicle_type?: string | null
        }
        Update: {
          city_id?: string | null
          commission_rate?: number
          cpf?: string | null
          created_at?: string
          created_by_admin_id?: string | null
          current_latitude?: number | null
          current_longitude?: number | null
          delivery_fee_tax?: number | null
          document?: string | null
          fcm_token?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          is_online?: boolean
          latitude?: number | null
          license_plate?: string | null
          longitude?: number | null
          online?: boolean | null
          phone?: string | null
          plate?: string | null
          rating?: number
          service_types?: string[] | null
          status?: string | null
          updated_at?: string
          user_id?: string
          vehicle?: string
          vehicle_plate?: string | null
          vehicle_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_drivers_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_occurrences: {
        Row: {
          created_at: string | null
          delivery_id: string
          description: string
          driver_id: string
          id: string
          photo_url: string | null
          resolved: boolean | null
          resolved_at: string | null
          resolved_by: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          delivery_id: string
          description: string
          driver_id: string
          id?: string
          photo_url?: string | null
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          type?: string | null
        }
        Update: {
          created_at?: string | null
          delivery_id?: string
          description?: string
          driver_id?: string
          id?: string
          photo_url?: string | null
          resolved?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          type?: string | null
        }
        Relationships: []
      }
      delivery_ratings: {
        Row: {
          comment: string | null
          created_at: string | null
          delivery_id: string
          driver_id: string
          id: string
          rating: number
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string | null
          delivery_id: string
          driver_id: string
          id?: string
          rating: number
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          delivery_id?: string
          driver_id?: string
          id?: string
          rating?: number
        }
        Relationships: []
      }
      device_tokens: {
        Row: {
          created_at: string | null
          customer_id: string | null
          id: string
          phone: string | null
          platform: string | null
          token: string
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          customer_id?: string | null
          id?: string
          phone?: string | null
          platform?: string | null
          token: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          customer_id?: string | null
          id?: string
          phone?: string | null
          platform?: string | null
          token?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      driver_earnings: {
        Row: {
          amount: number
          created_at: string | null
          delivery_id: string
          description: string | null
          driver_id: string
          id: string
          paid: boolean | null
          paid_at: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string | null
          delivery_id: string
          description?: string | null
          driver_id: string
          id?: string
          paid?: boolean | null
          paid_at?: string | null
          type?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          delivery_id?: string
          description?: string | null
          driver_id?: string
          id?: string
          paid?: boolean | null
          paid_at?: string | null
          type?: string | null
        }
        Relationships: []
      }
      driver_location_history: {
        Row: {
          created_at: string | null
          delivery_id: string
          driver_id: string
          heading: number | null
          id: string
          latitude: number
          longitude: number
          recorded_at: string | null
          speed: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          delivery_id: string
          driver_id: string
          heading?: number | null
          id?: string
          latitude: number
          longitude: number
          recorded_at?: string | null
          speed?: number | null
        }
        Update: {
          created_at?: string | null
          delivery_id?: string
          driver_id?: string
          heading?: number | null
          id?: string
          latitude?: number
          longitude?: number
          recorded_at?: string | null
          speed?: number | null
        }
        Relationships: []
      }
      failed_login_attempts: {
        Row: {
          app_name: string
          created_at: string
          email: string
          id: string
          ip_address: string | null
        }
        ComputedFields: never
        Insert: {
          app_name: string
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
        }
        Update: {
          app_name?: string
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
        }
        Relationships: []
      }
      financial_transactions: {
        Row: {
          amount: number
          created_at: string
          description: string | null
          id: string
          related_id: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          description?: string | null
          id?: string
          related_id?: string | null
          type: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string | null
          id?: string
          related_id?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      ifood_connections: {
        Row: {
          access_token: string
          company_id: string
          connected_at: string
          id: string
          last_sync_at: string | null
          last_sync_error: string | null
          last_sync_status: string | null
          merchant_id: string
          merchant_name: string | null
          refresh_token: string | null
          status: string
          token_expires_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          company_id: string
          connected_at?: string
          id?: string
          last_sync_at?: string | null
          last_sync_error?: string | null
          last_sync_status?: string | null
          merchant_id: string
          merchant_name?: string | null
          refresh_token?: string | null
          status?: string
          token_expires_at: string
          updated_at?: string
        }
        Update: {
          access_token?: string
          company_id?: string
          connected_at?: string
          id?: string
          last_sync_at?: string | null
          last_sync_error?: string | null
          last_sync_status?: string | null
          merchant_id?: string
          merchant_name?: string | null
          refresh_token?: string | null
          status?: string
          token_expires_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ifood_connections_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ifood_connections_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "view_financial_summary"
            referencedColumns: ["company_id"]
          },
        ]
      }
      ifood_import_logs: {
        Row: {
          categories_count: number | null
          company_id: string
          created_at: string
          error_message: string | null
          errors_count: number | null
          id: string
          merchant_id: string
          operation: string
          options_count: number | null
          products_created: number | null
          products_found: number | null
          products_updated: number | null
          status: string
        }
        ComputedFields: never
        Insert: {
          categories_count?: number | null
          company_id: string
          created_at?: string
          error_message?: string | null
          errors_count?: number | null
          id?: string
          merchant_id: string
          operation: string
          options_count?: number | null
          products_created?: number | null
          products_found?: number | null
          products_updated?: number | null
          status: string
        }
        Update: {
          categories_count?: number | null
          company_id?: string
          created_at?: string
          error_message?: string | null
          errors_count?: number | null
          id?: string
          merchant_id?: string
          operation?: string
          options_count?: number | null
          products_created?: number | null
          products_found?: number | null
          products_updated?: number | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "ifood_import_logs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ifood_import_logs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["company_id"]
          },
        ]
      }
      invitations: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          role: Database["public"]["Enums"]["app_role"]
          status: Database["public"]["Enums"]["invitation_status"]
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by: string
          role: Database["public"]["Enums"]["app_role"]
          status?: Database["public"]["Enums"]["invitation_status"]
          token?: string
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          role?: Database["public"]["Enums"]["app_role"]
          status?: Database["public"]["Enums"]["invitation_status"]
          token?: string
        }
        Relationships: []
      }
      merchant_credit_payouts: {
        Row: {
          amount: number
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          order_ids: Json | null
          paid_at: string
          pix_key: string | null
          receipt_url: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          company_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          order_ids?: Json | null
          paid_at?: string
          pix_key?: string | null
          receipt_url?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          order_ids?: Json | null
          paid_at?: string
          pix_key?: string | null
          receipt_url?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "merchant_credit_payouts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "merchant_credit_payouts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["company_id"]
          },
        ]
      }
      merchant_invoices: {
        Row: {
          company_id: string
          created_at: string | null
          deliveries_amount: number | null
          id: string
          notes: string | null
          reference_month: string
          status: string | null
          subscription_amount: number | null
          total_amount: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string | null
          deliveries_amount?: number | null
          id?: string
          notes?: string | null
          reference_month: string
          status?: string | null
          subscription_amount?: number | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string | null
          deliveries_amount?: number | null
          id?: string
          notes?: string | null
          reference_month?: string
          status?: string | null
          subscription_amount?: number | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "merchant_invoices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "merchant_invoices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["company_id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string | null
          data: Json | null
          id: string
          read: boolean | null
          title: string
          type: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string | null
          data?: Json | null
          id?: string
          read?: boolean | null
          title: string
          type?: string | null
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string | null
          data?: Json | null
          id?: string
          read?: boolean | null
          title?: string
          type?: string | null
          user_id?: string
        }
        Relationships: []
      }
      occurrences: {
        Row: {
          created_at: string
          delivery_id: string | null
          description: string
          driver_id: string
          id: string
          status: string
          type: Database["public"]["Enums"]["occurrence_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivery_id?: string | null
          description: string
          driver_id: string
          id?: string
          status?: string
          type: Database["public"]["Enums"]["occurrence_type"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          delivery_id?: string | null
          description?: string
          driver_id?: string
          id?: string
          status?: string
          type?: Database["public"]["Enums"]["occurrence_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "occurrences_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "deliveries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "occurrences_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "occurrences_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "delivery_drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "occurrences_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["driver_id"]
          },
        ]
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          price: number
          product_id: string
          product_name: string | null
          quantity: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          order_id: string
          price: number
          product_id: string
          product_name?: string | null
          quantity?: number
        }
        Update: {
          id?: string
          order_id?: string
          price?: number
          product_id?: string
          product_name?: string | null
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          company_id: string
          created_at: string
          customer_id: string | null
          customer_name: string | null
          delivery_address: string | null
          delivery_fee: number
          delivery_id: string | null
          id: string
          idempotency_key: string | null
          notes: string | null
          payment_method: string | null
          payout_at: string | null
          payout_id: string | null
          payout_status: string | null
          status: Database["public"]["Enums"]["order_status"]
          total: number
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          customer_id?: string | null
          customer_name?: string | null
          delivery_address?: string | null
          delivery_fee?: number
          delivery_id?: string | null
          id?: string
          idempotency_key?: string | null
          notes?: string | null
          payment_method?: string | null
          payout_at?: string | null
          payout_id?: string | null
          payout_status?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          total?: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          customer_id?: string | null
          customer_name?: string | null
          delivery_address?: string | null
          delivery_fee?: number
          delivery_id?: string | null
          id?: string
          idempotency_key?: string | null
          notes?: string | null
          payment_method?: string | null
          payout_at?: string | null
          payout_id?: string | null
          payout_status?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          total?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["company_id"]
          },
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "deliveries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_payout_id_fkey"
            columns: ["payout_id"]
            isOneToOne: false
            referencedRelation: "merchant_credit_payouts"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          created_at: string | null
          id: string
          order_id: string
          paid_at: string | null
          payment_method: string
          status: string
          total_amount: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          order_id: string
          paid_at?: string | null
          payment_method: string
          status: string
          total_amount: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          order_id?: string
          paid_at?: string | null
          payment_method?: string
          status?: string
          total_amount?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      platform_cash_flow: {
        Row: {
          amount: number
          category: string
          created_at: string
          date: string
          description: string
          id: string
          origin: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string
          date: string
          description: string
          id?: string
          origin?: string | null
          type: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          date?: string
          description?: string
          id?: string
          origin?: string | null
          type?: string
        }
        Relationships: []
      }
      platform_settings: {
        Row: {
          id: string
          key: string
          updated_at: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id?: string
          key: string
          updated_at?: string | null
          value: NonNullable<Json>
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      pricing_rules: {
        Row: {
          base_value: number
          car_base_value: number | null
          created_at: string
          destination_region_id: string
          id: string
          origin_region_id: string
          pricing_table_id: string
          return_value: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          base_value?: number
          car_base_value?: number | null
          created_at?: string
          destination_region_id: string
          id?: string
          origin_region_id: string
          pricing_table_id: string
          return_value?: number
          updated_at?: string
        }
        Update: {
          base_value?: number
          car_base_value?: number | null
          created_at?: string
          destination_region_id?: string
          id?: string
          origin_region_id?: string
          pricing_table_id?: string
          return_value?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pricing_rules_destination_region_id_fkey"
            columns: ["destination_region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pricing_rules_origin_region_id_fkey"
            columns: ["origin_region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pricing_rules_pricing_table_id_fkey"
            columns: ["pricing_table_id"]
            isOneToOne: false
            referencedRelation: "pricing_tables"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_tables: {
        Row: {
          created_at: string
          id: string
          is_default: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_default?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_default?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      product_option_groups: {
        Row: {
          created_at: string
          external_id: string | null
          external_source: string | null
          id: string
          max_options: number
          min_options: number
          name: string
          product_id: string
          required: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          external_id?: string | null
          external_source?: string | null
          id?: string
          max_options: number
          min_options: number
          name: string
          product_id: string
          required: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          external_id?: string | null
          external_source?: string | null
          id?: string
          max_options?: number
          min_options?: number
          name?: string
          product_id?: string
          required?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      product_options: {
        Row: {
          created_at: string
          external_id: string | null
          external_source: string | null
          group_id: string
          id: string
          is_active: boolean
          name: string
          price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          external_id?: string | null
          external_source?: string | null
          group_id: string
          id?: string
          is_active: boolean
          name: string
          price: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          external_id?: string | null
          external_source?: string | null
          group_id?: string
          id?: string
          is_active?: boolean
          name?: string
          price?: number
          updated_at?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          category: string
          company_id: string
          created_at: string
          description: string | null
          external_category_id: string | null
          external_id: string | null
          external_source: string | null
          id: string
          image_url: string | null
          is_active: boolean
          last_synced_at: string | null
          name: string
          price: number
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          company_id: string
          created_at?: string
          description?: string | null
          external_category_id?: string | null
          external_id?: string | null
          external_source?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          last_synced_at?: string | null
          name: string
          price: number
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category?: string
          company_id?: string
          created_at?: string
          description?: string | null
          external_category_id?: string | null
          external_id?: string | null
          external_source?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          last_synced_at?: string | null
          name?: string
          price?: number
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["company_id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          cpf: string | null
          created_at: string
          document: string | null
          fcm_token: string | null
          full_name: string
          id: string
          phone: string | null
          role: string | null
          status: Database["public"]["Enums"]["profile_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          cpf?: string | null
          created_at?: string
          document?: string | null
          fcm_token?: string | null
          full_name?: string
          id?: string
          phone?: string | null
          role?: string | null
          status?: Database["public"]["Enums"]["profile_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          cpf?: string | null
          created_at?: string
          document?: string | null
          fcm_token?: string | null
          full_name?: string
          id?: string
          phone?: string | null
          role?: string | null
          status?: Database["public"]["Enums"]["profile_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      properties: {
        Row: {
          agency_name: string | null
          bathrooms: number | null
          bedrooms: number | null
          built_area: number | null
          city: string | null
          contact_phone: string | null
          created_at: string
          deal_type: Database["public"]["Enums"]["property_deal"]
          description: string | null
          id: string
          images: string[] | null
          is_active: boolean
          neighborhood: string | null
          owner_id: string | null
          parking: number | null
          price: number | null
          property_type: Database["public"]["Enums"]["property_type"]
          state: string | null
          total_area: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agency_name?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          built_area?: number | null
          city?: string | null
          contact_phone?: string | null
          created_at?: string
          deal_type?: Database["public"]["Enums"]["property_deal"]
          description?: string | null
          id?: string
          images?: string[] | null
          is_active?: boolean
          neighborhood?: string | null
          owner_id?: string | null
          parking?: number | null
          price?: number | null
          property_type: Database["public"]["Enums"]["property_type"]
          state?: string | null
          total_area?: number | null
          updated_at?: string
        }
        Update: {
          agency_name?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          built_area?: number | null
          city?: string | null
          contact_phone?: string | null
          created_at?: string
          deal_type?: Database["public"]["Enums"]["property_deal"]
          description?: string | null
          id?: string
          images?: string[] | null
          is_active?: boolean
          neighborhood?: string | null
          owner_id?: string | null
          parking?: number | null
          price?: number | null
          property_type?: Database["public"]["Enums"]["property_type"]
          state?: string | null
          total_area?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      region_neighborhoods: {
        Row: {
          created_at: string
          id: string
          name: string
          region_id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          region_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          region_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "region_neighborhoods_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      regions: {
        Row: {
          car_price: number | null
          color: string
          created_at: string
          delivery_fee: number | null
          geometry: Json | null
          id: string
          is_active: boolean
          mototaxi_rate_per_km: number | null
          name: string
          price: number
          sort_order: number
          taxi_rate_per_km: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          car_price?: number | null
          color?: string
          created_at?: string
          delivery_fee?: number | null
          geometry?: Json | null
          id?: string
          is_active?: boolean
          mototaxi_rate_per_km?: number | null
          name: string
          price?: number
          sort_order?: number
          taxi_rate_per_km?: number | null
          updated_at?: string
        }
        Update: {
          car_price?: number | null
          color?: string
          created_at?: string
          delivery_fee?: number | null
          geometry?: Json | null
          id?: string
          is_active?: boolean
          mototaxi_rate_per_km?: number | null
          name?: string
          price?: number
          sort_order?: number
          taxi_rate_per_km?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string | null
          company_id: string
          created_at: string
          delivery_id: string
          driver_id: string
          id: string
          rating: number
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          company_id: string
          created_at?: string
          delivery_id: string
          driver_id: string
          id?: string
          rating: number
        }
        Update: {
          comment?: string | null
          company_id?: string
          created_at?: string
          delivery_id?: string
          driver_id?: string
          id?: string
          rating?: number
        }
        Relationships: [
          {
            foreignKeyName: "reviews_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["company_id"]
          },
          {
            foreignKeyName: "reviews_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "deliveries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "delivery_drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["driver_id"]
          },
        ]
      }
      ride_requests: {
        Row: {
          created_at: string | null
          customer_name: string | null
          customer_phone: string | null
          distance_km: number | null
          driver_id: string | null
          dropoff_address: string
          dropoff_latitude: number | null
          dropoff_longitude: number | null
          id: string
          notes: string | null
          pickup_address: string
          pickup_latitude: number | null
          pickup_longitude: number | null
          price: number | null
          status: string
          updated_at: string | null
          user_id: string | null
          vehicle_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          distance_km?: number | null
          driver_id?: string | null
          dropoff_address: string
          dropoff_latitude?: number | null
          dropoff_longitude?: number | null
          id?: string
          notes?: string | null
          pickup_address: string
          pickup_latitude?: number | null
          pickup_longitude?: number | null
          price?: number | null
          status?: string
          updated_at?: string | null
          user_id?: string | null
          vehicle_type: string
        }
        Update: {
          created_at?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          distance_km?: number | null
          driver_id?: string | null
          dropoff_address?: string
          dropoff_latitude?: number | null
          dropoff_longitude?: number | null
          id?: string
          notes?: string | null
          pickup_address?: string
          pickup_latitude?: number | null
          pickup_longitude?: number | null
          price?: number | null
          status?: string
          updated_at?: string | null
          user_id?: string | null
          vehicle_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "ride_requests_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "delivery_drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ride_requests_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "view_financial_summary"
            referencedColumns: ["driver_id"]
          },
        ]
      }
      social_posts: {
        Row: {
          body: string | null
          category: Database["public"]["Enums"]["social_category"]
          contact: string | null
          created_at: string
          id: string
          images: string[] | null
          is_active: boolean
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          category: Database["public"]["Enums"]["social_category"]
          contact?: string | null
          created_at?: string
          id?: string
          images?: string[] | null
          is_active?: boolean
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          category?: Database["public"]["Enums"]["social_category"]
          contact?: string | null
          created_at?: string
          id?: string
          images?: string[] | null
          is_active?: boolean
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      system_error_logs: {
        Row: {
          created_at: string | null
          error_message: string
          id: string
          origin_app: string | null
          stack_trace: string | null
          url: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          error_message: string
          id?: string
          origin_app?: string | null
          stack_trace?: string | null
          url?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          error_message?: string
          id?: string
          origin_app?: string | null
          stack_trace?: string | null
          url?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      system_invitations: {
        Row: {
          created_at: string | null
          email: string
          expires_at: string
          id: string
          invited_by: string | null
          role: string
          status: string | null
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email: string
          expires_at: string
          id?: string
          invited_by?: string | null
          role: string
          status?: string | null
          token: string
        }
        Update: {
          created_at?: string | null
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          role?: string
          status?: string | null
          token?: string
        }
        Relationships: []
      }
      system_logs: {
        Row: {
          action: string
          created_at: string | null
          id: string
          level: string
          message: string
          metadata: Json | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string | null
          id?: string
          level: string
          message: string
          metadata?: Json | null
        }
        Update: {
          action?: string
          created_at?: string | null
          id?: string
          level?: string
          message?: string
          metadata?: Json | null
        }
        Relationships: []
      }
      user_coupons: {
        Row: {
          coupon_id: string
          created_at: string | null
          id: string
          order_id: string | null
          used_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          coupon_id: string
          created_at?: string | null
          id?: string
          order_id?: string | null
          used_at?: string | null
          user_id?: string | null
        }
        Update: {
          coupon_id?: string
          created_at?: string | null
          id?: string
          order_id?: string | null
          used_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vehicles: {
        Row: {
          brand: string | null
          city: string | null
          color: string | null
          contact_phone: string | null
          created_at: string
          description: string | null
          fuel: string | null
          id: string
          images: string[] | null
          is_active: boolean
          km: number | null
          model: string
          owner_id: string | null
          price: number | null
          seller_name: string | null
          state: string | null
          transmission: string | null
          updated_at: string
          vehicle_type: Database["public"]["Enums"]["vehicle_type"]
          year: number | null
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          city?: string | null
          color?: string | null
          contact_phone?: string | null
          created_at?: string
          description?: string | null
          fuel?: string | null
          id?: string
          images?: string[] | null
          is_active?: boolean
          km?: number | null
          model: string
          owner_id?: string | null
          price?: number | null
          seller_name?: string | null
          state?: string | null
          transmission?: string | null
          updated_at?: string
          vehicle_type?: Database["public"]["Enums"]["vehicle_type"]
          year?: number | null
        }
        Update: {
          brand?: string | null
          city?: string | null
          color?: string | null
          contact_phone?: string | null
          created_at?: string
          description?: string | null
          fuel?: string | null
          id?: string
          images?: string[] | null
          is_active?: boolean
          km?: number | null
          model?: string
          owner_id?: string | null
          price?: number | null
          seller_name?: string | null
          state?: string | null
          transmission?: string | null
          updated_at?: string
          vehicle_type?: Database["public"]["Enums"]["vehicle_type"]
          year?: number | null
        }
        Relationships: []
      }
      wallets: {
        Row: {
          balance: number
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      withdrawals: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          notes: string | null
          pix_key: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          notes?: string | null
          pix_key?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          notes?: string | null
          pix_key?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      view_financial_summary: {
        Row: {
          company_id: string | null
          company_name: string | null
          created_at: string | null
          delivery_value: number | null
          driver_id: string | null
          driver_name: string | null
          id: string | null
          payment_method: string | null
          platform_commission: number | null
          status: Database["public"]["Enums"]["delivery_status"] | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      accept_delivery: { Args: { p_delivery_id: string }; Returns: Json }
      accept_delivery_batch: {
        Args: { p_batch_id: string; p_driver_id: string }
        Returns: Json
      }
      add_company_credits: {
        Args: {
          _amount: number
          _company_id: string
          _description?: string
          _payment_method?: string
          _type?: string
        }
        Returns: Json
      }
      admin_add_credits: {
        Args: { _amount: number; _company_id: string; _description?: string }
        Returns: Json
      }
      admin_delete_driver_user:
        | { Args: { p_user_id: string }; Returns: undefined }
        | {
            Args: { p_driver_id?: string; p_user_id: string }
            Returns: undefined
          }
      batch_create_delivery_requests: {
        Args: { p_company_id: string; p_deliveries: Json }
        Returns: Json
      }
      calculate_delivery_fee_for_company: {
        Args: {
          p_address: string
          p_company_id: string
          p_region_id?: string
          p_vehicle_type?: string
        }
        Returns: number
      }
      cancel_delivery_and_refund: {
        Args: {
          p_cancelled_by?: string
          p_cancelled_by_name?: string
          p_delivery_id: string
        }
        Returns: Json
      }
      cancel_delivery_safe: {
        Args: {
          p_cancelled_by?: string
          p_cancelled_by_name?: string
          p_delivery_id: string
        }
        Returns: Json
      }
      create_admin_user:
        | {
            Args: {
              address?: string
              commission_rate?: number
              company_name?: string
              document: string
              email: string
              full_name: string
              latitude?: number
              license_plate?: string
              longitude?: number
              password: string
              phone: string
              region_id?: string
              role: string
              vehicle?: string
            }
            Returns: Json
          }
        | {
            Args: {
              address: string
              company_name: string
              document: string
              email: string
              full_name: string
              latitude: number
              longitude: number
              password: string
              phone: string
              region_id: string
              role: string
            }
            Returns: Json
          }
        | { Args: { payload: Json }; Returns: Json }
      create_customer_errand: { Args: { p_delivery: Json }; Returns: Json }
      create_delivery_with_credits: { Args: { p_payload: Json }; Returns: Json }
      create_invitation: {
        Args: {
          _email: string
          _expires_at: string
          _invited_by: string
          _role: string
          _token: string
        }
        Returns: undefined
      }
      create_order_v3: {
        Args: {
          p_address_id: string
          p_change_for?: number
          p_company_id: string
          p_coupon_code?: string
          p_delivery_fee?: number
          p_idempotency_key?: string
          p_items: Json
          p_needs_change?: boolean
          p_notes?: string
          p_payment_method: string
        }
        Returns: Json
      }
      delete_company_cascade: { Args: { p_company_id: string }; Returns: Json }
      driver_can_read_company:
        | { Args: { _company_id: string }; Returns: boolean }
        | { Args: { _company_id: string; _user_id: string }; Returns: boolean }
      get_business_directory_contacts: {
        Args: Record<PropertyKey, never>
        Returns: {
          address: string
          id: string
          phone: string
          whatsapp: string
        }[]
      }
      get_company_pricing_rules: {
        Args: { p_company_id: string }
        Returns: {
          base_value: number
          destination_region_id: string
          origin_region_id: string
          pricing_table_id: string
        }[]
      }
      get_delivery_company_info: {
        Args: { _company_id: string }
        Returns: {
          address: string
          id: string
          latitude: number
          logo_url: string
          longitude: number
          name: string
          phone: string
        }[]
      }
      get_driver_id: { Args: { _user_id: string }; Returns: string }
      get_invitation_by_token: { Args: { _token: string }; Returns: Json }
      get_my_roles: {
        Args: Record<PropertyKey, never>
        Returns: {
          role: string
        }[]
      }
      get_or_create_customer: {
        Args: { p_name?: string; p_phone?: string }
        Returns: string
      }
      get_public_companies: {
        Args: Record<PropertyKey, never>
        Returns: {
          banner_url: string
          business_hours: Json
          category: string
          city: string
          city_id: string
          cover_url: string
          delivery_fee: number
          description: string
          id: string
          is_open: boolean
          logo_url: string
          name: string
          opening_hours: Json
          prep_time: number
          prep_time_max: number
          prep_time_min: number
          rating: number
          region_id: string
          state: string
        }[]
      }
      get_user_company_ids: { Args: { uid: string }; Returns: string[] }
      has_profile_role: {
        Args: { _role: string; _user_id: string }
        Returns: boolean
      }
      has_role:
        | {
            Args: {
              _role: Database["public"]["Enums"]["app_role"]
              _user_id: string
            }
            Returns: boolean
          }
        | { Args: { _role: string; _user_id: string }; Returns: boolean }
      is_admin_safe: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_company_safe: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_driver: { Args: { _user_id: string }; Returns: boolean }
      process_merchant_credit_payout: {
        Args: {
          p_amount: number
          p_company_id: string
          p_notes?: string
          p_order_ids: string[]
          p_pix_key?: string
          p_receipt_url?: string
        }
        Returns: Json
      }
      refund_delivery_credit: { Args: { p_delivery_id: string }; Returns: Json }
      request_wallet_withdrawal: { Args: { _amount: number }; Returns: Json }
      rpc_add_customer_credits: {
        Args: {
          p_admin_identifier: string
          p_bonus_amount: number
          p_customer_id: string
          p_customer_name: string
          p_customer_phone: string
          p_description: string
          p_paid_amount: number
        }
        Returns: Json
      }
      rpc_deduct_customer_credits: {
        Args: {
          p_amount: number
          p_customer_id: string
          p_description: string
          p_reference_id: string
          p_type: string
        }
        Returns: Json
      }
      set_company_pricing_table: {
        Args: { p_company_id: string; p_pricing_table_id: string }
        Returns: Json
      }
      unassign_delivery_driver: {
        Args: { p_delivery_id: string }
        Returns: Json
      }
      unassign_ride_driver: { Args: { p_ride_id: string }; Returns: Json }
      update_delivery_status_safe:
        | { Args: { p_delivery_id: string; p_status: string }; Returns: Json }
        | {
            Args: {
              p_delivery_id: string
              p_driver_id?: string
              p_status: string
            }
            Returns: Json
          }
      update_delivery_with_credits: {
        Args: { p_delivery_id: string; p_payload: Json }
        Returns: Json
      }
      user_owns_company:
        | { Args: { _company_id: string }; Returns: boolean }
        | { Args: { _company_id: string; _user_id: string }; Returns: boolean }
      validate_coupon: {
        Args: { p_code: string; p_company_id: string; p_subtotal: number }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "company" | "driver" | "customer"
      delivery_status:
        | "pending"
        | "broadcasted"
        | "accepted"
        | "collecting"
        | "in_route"
        | "completed"
        | "cancelled"
        | "in_transit"
        | "delivered"
        | "returned"
      invitation_status: "pending" | "accepted" | "expired"
      occurrence_type: "motorcycle_issue" | "accident" | "robbery" | "other"
      order_status:
        | "pending"
        | "preparing"
        | "ready"
        | "in_route"
        | "delivered"
        | "cancelled"
      profile_status: "pending" | "active" | "rejected"
      property_deal: "locacao" | "venda"
      property_type: "casa" | "apartamento" | "sala" | "kitnet" | "terreno"
      social_category: "vagas" | "achados" | "doacoes" | "servicos"
      user_status: "pending" | "active" | "suspended" | "rejected"
      vehicle_type: "carro" | "moto" | "caminhao" | "utilitario" | "outro"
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
      app_role: ["admin", "company", "driver", "customer"],
      delivery_status: [
        "pending",
        "broadcasted",
        "accepted",
        "collecting",
        "in_route",
        "completed",
        "cancelled",
        "in_transit",
        "delivered",
        "returned",
      ],
      invitation_status: ["pending", "accepted", "expired"],
      occurrence_type: ["motorcycle_issue", "accident", "robbery", "other"],
      order_status: [
        "pending",
        "preparing",
        "ready",
        "in_route",
        "delivered",
        "cancelled",
      ],
      profile_status: ["pending", "active", "rejected"],
      property_deal: ["locacao", "venda"],
      property_type: ["casa", "apartamento", "sala", "kitnet", "terreno"],
      social_category: ["vagas", "achados", "doacoes", "servicos"],
      user_status: ["pending", "active", "suspended", "rejected"],
      vehicle_type: ["carro", "moto", "caminhao", "utilitario", "outro"],
    },
  },
} as const
