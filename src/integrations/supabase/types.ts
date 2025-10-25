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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      affiliate_clicks: {
        Row: {
          affiliate_link_id: string | null
          clicked_at: string | null
          id: string
          ip_address: unknown | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          affiliate_link_id?: string | null
          clicked_at?: string | null
          id?: string
          ip_address?: unknown | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          affiliate_link_id?: string | null
          clicked_at?: string | null
          id?: string
          ip_address?: unknown | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_clicks_affiliate_link_id_fkey"
            columns: ["affiliate_link_id"]
            isOneToOne: false
            referencedRelation: "affiliate_links"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_conversions: {
        Row: {
          affiliate_click_id: string | null
          commission_earned: number | null
          conversion_value: number | null
          converted_at: string | null
          id: string
        }
        Insert: {
          affiliate_click_id?: string | null
          commission_earned?: number | null
          conversion_value?: number | null
          converted_at?: string | null
          id?: string
        }
        Update: {
          affiliate_click_id?: string | null
          commission_earned?: number | null
          conversion_value?: number | null
          converted_at?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_conversions_affiliate_click_id_fkey"
            columns: ["affiliate_click_id"]
            isOneToOne: false
            referencedRelation: "affiliate_clicks"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_links: {
        Row: {
          affiliate_url: string
          alternative_to: string
          category: string | null
          commission_rate: number | null
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          service_name: string
          updated_at: string | null
        }
        Insert: {
          affiliate_url: string
          alternative_to: string
          category?: string | null
          commission_rate?: number | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          service_name: string
          updated_at?: string | null
        }
        Update: {
          affiliate_url?: string
          alternative_to?: string
          category?: string | null
          commission_rate?: number | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          service_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      bank_links: {
        Row: {
          account_ids: Json | null
          created_at: string
          id: string
          institution_id: string
          institution_name: string
          is_active: boolean
          is_token_encrypted: boolean | null
          last_transaction_sync: string | null
          plaid_access_token: string
          plaid_item_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          account_ids?: Json | null
          created_at?: string
          id?: string
          institution_id: string
          institution_name: string
          is_active?: boolean
          is_token_encrypted?: boolean | null
          last_transaction_sync?: string | null
          plaid_access_token: string
          plaid_item_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_ids?: Json | null
          created_at?: string
          id?: string
          institution_id?: string
          institution_name?: string
          is_active?: boolean
          is_token_encrypted?: boolean | null
          last_transaction_sync?: string | null
          plaid_access_token?: string
          plaid_item_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cancellation_attempts: {
        Row: {
          attempted_at: string | null
          completed_at: string | null
          created_at: string | null
          id: string
          method: string
          notes: string | null
          status: string | null
          subscription_id: string | null
          user_id: string | null
        }
        Insert: {
          attempted_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          method: string
          notes?: string | null
          status?: string | null
          subscription_id?: string | null
          user_id?: string | null
        }
        Update: {
          attempted_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          method?: string
          notes?: string | null
          status?: string | null
          subscription_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cancellation_attempts_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_categories: {
        Row: {
          created_at: string | null
          description: string | null
          display_order: number | null
          icon: string | null
          id: string
          name: string
          slug: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      forum_replies: {
        Row: {
          content: string
          created_at: string | null
          downvote_count: number | null
          flagged_reason: string | null
          id: string
          is_flagged: boolean | null
          thread_id: string
          updated_at: string | null
          upvote_count: number | null
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          downvote_count?: number | null
          flagged_reason?: string | null
          id?: string
          is_flagged?: boolean | null
          thread_id: string
          updated_at?: string | null
          upvote_count?: number | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          downvote_count?: number | null
          flagged_reason?: string | null
          id?: string
          is_flagged?: boolean | null
          thread_id?: string
          updated_at?: string | null
          upvote_count?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_replies_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "forum_threads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_replies_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      forum_reply_votes: {
        Row: {
          created_at: string | null
          id: string
          reply_id: string
          updated_at: string | null
          user_id: string
          vote_type: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          reply_id: string
          updated_at?: string | null
          user_id: string
          vote_type: string
        }
        Update: {
          created_at?: string | null
          id?: string
          reply_id?: string
          updated_at?: string | null
          user_id?: string
          vote_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_reply_votes_reply_id_fkey"
            columns: ["reply_id"]
            isOneToOne: false
            referencedRelation: "forum_replies"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_thread_votes: {
        Row: {
          created_at: string | null
          id: string
          thread_id: string
          updated_at: string | null
          user_id: string
          vote_type: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          thread_id: string
          updated_at?: string | null
          user_id: string
          vote_type: string
        }
        Update: {
          created_at?: string | null
          id?: string
          thread_id?: string
          updated_at?: string | null
          user_id?: string
          vote_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_thread_votes_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "forum_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_threads: {
        Row: {
          category_id: string
          content: string
          created_at: string | null
          downvote_count: number | null
          id: string
          is_locked: boolean | null
          is_pinned: boolean | null
          last_reply_at: string | null
          reply_count: number | null
          title: string
          updated_at: string | null
          upvote_count: number | null
          user_id: string
          view_count: number | null
        }
        Insert: {
          category_id: string
          content: string
          created_at?: string | null
          downvote_count?: number | null
          id?: string
          is_locked?: boolean | null
          is_pinned?: boolean | null
          last_reply_at?: string | null
          reply_count?: number | null
          title: string
          updated_at?: string | null
          upvote_count?: number | null
          user_id: string
          view_count?: number | null
        }
        Update: {
          category_id?: string
          content?: string
          created_at?: string | null
          downvote_count?: number | null
          id?: string
          is_locked?: boolean | null
          is_pinned?: boolean | null
          last_reply_at?: string | null
          reply_count?: number | null
          title?: string
          updated_at?: string | null
          upvote_count?: number | null
          user_id?: string
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "forum_threads_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "forum_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_threads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          onboarding_completed: boolean | null
          stripe_customer_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          onboarding_completed?: boolean | null
          stripe_customer_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          onboarding_completed?: boolean | null
          stripe_customer_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      renewal_notifications: {
        Row: {
          created_at: string
          email_address: string | null
          error_message: string | null
          id: string
          notification_channel: string
          notification_type: string
          sent_at: string
          status: string
          subscription_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email_address?: string | null
          error_message?: string | null
          id?: string
          notification_channel: string
          notification_type: string
          sent_at?: string
          status?: string
          subscription_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          email_address?: string | null
          error_message?: string | null
          id?: string
          notification_channel?: string
          notification_type?: string
          sent_at?: string
          status?: string
          subscription_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "renewal_notifications_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string | null
          filters: Json | null
          id: string
          last_generated_at: string | null
          name: string
          schedule: string | null
          team_id: string | null
          type: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          filters?: Json | null
          id?: string
          last_generated_at?: string | null
          name: string
          schedule?: string | null
          team_id?: string | null
          type: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          filters?: Json | null
          id?: string
          last_generated_at?: string | null
          name?: string
          schedule?: string | null
          team_id?: string | null
          type?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reports_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      security_audit_log: {
        Row: {
          created_at: string | null
          event_details: Json | null
          event_type: string
          id: string
          ip_address: unknown | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          event_details?: Json | null
          event_type: string
          id?: string
          ip_address?: unknown | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          event_details?: Json | null
          event_type?: string
          id?: string
          ip_address?: unknown | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          assigned_to: string | null
          category: string
          cost: number
          created_at: string
          currency: string | null
          description: string | null
          id: string
          metadata: Json | null
          name: string
          owner: string | null
          payment_method: string | null
          renewal_date: string
          source: string | null
          status: string | null
          stripe_charge_id: string | null
          stripe_subscription_id: string | null
          team_id: string | null
          updated_at: string
          user_id: string
          vendor: string
        }
        Insert: {
          assigned_to?: string | null
          category: string
          cost: number
          created_at?: string
          currency?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          name: string
          owner?: string | null
          payment_method?: string | null
          renewal_date: string
          source?: string | null
          status?: string | null
          stripe_charge_id?: string | null
          stripe_subscription_id?: string | null
          team_id?: string | null
          updated_at?: string
          user_id: string
          vendor: string
        }
        Update: {
          assigned_to?: string | null
          category?: string
          cost?: number
          created_at?: string
          currency?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          name?: string
          owner?: string | null
          payment_method?: string | null
          renewal_date?: string
          source?: string | null
          status?: string | null
          stripe_charge_id?: string | null
          stripe_subscription_id?: string | null
          team_id?: string | null
          updated_at?: string
          user_id?: string
          vendor?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      support_chat_messages: {
        Row: {
          chat_id: string
          content: string
          created_at: string
          feedback: string | null
          feedback_at: string | null
          feedback_comment: string | null
          id: string
          message_type: string | null
          metadata: Json | null
          role: string
        }
        Insert: {
          chat_id: string
          content: string
          created_at?: string
          feedback?: string | null
          feedback_at?: string | null
          feedback_comment?: string | null
          id?: string
          message_type?: string | null
          metadata?: Json | null
          role: string
        }
        Update: {
          chat_id?: string
          content?: string
          created_at?: string
          feedback?: string | null
          feedback_at?: string | null
          feedback_comment?: string | null
          id?: string
          message_type?: string | null
          metadata?: Json | null
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_chat_messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "support_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      support_chats: {
        Row: {
          created_at: string
          id: string
          language: string | null
          metadata: Json | null
          status: string
          title: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          language?: string | null
          metadata?: Json | null
          status?: string
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          language?: string | null
          metadata?: Json | null
          status?: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          category: string
          closed_at: string | null
          created_at: string
          description: string
          id: string
          priority: string
          resolution_notes: string | null
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        Insert: {
          assigned_to?: string | null
          category: string
          closed_at?: string | null
          created_at?: string
          description: string
          id?: string
          priority?: string
          resolution_notes?: string | null
          status?: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          assigned_to?: string | null
          category?: string
          closed_at?: string | null
          created_at?: string
          description?: string
          id?: string
          priority?: string
          resolution_notes?: string | null
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      team_invitations: {
        Row: {
          created_at: string | null
          email: string
          expires_at: string | null
          id: string
          invited_by: string | null
          status: string | null
          team_id: string | null
          token: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          expires_at?: string | null
          id?: string
          invited_by?: string | null
          status?: string | null
          team_id?: string | null
          token?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          expires_at?: string | null
          id?: string
          invited_by?: string | null
          status?: string | null
          team_id?: string | null
          token?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "team_invitations_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          created_at: string | null
          id: string
          joined_at: string | null
          role: string | null
          team_id: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          joined_at?: string | null
          role?: string | null
          team_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          joined_at?: string | null
          role?: string | null
          team_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string | null
          id: string
          member_limit: number | null
          name: string
          owner_id: string | null
          plan_type: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          member_limit?: number | null
          name: string
          owner_id?: string | null
          plan_type?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          member_limit?: number | null
          name?: string
          owner_id?: string | null
          plan_type?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      ticket_responses: {
        Row: {
          admin_id: string | null
          created_at: string
          id: string
          is_internal_note: boolean
          message: string
          ticket_id: string
          user_id: string | null
        }
        Insert: {
          admin_id?: string | null
          created_at?: string
          id?: string
          is_internal_note?: boolean
          message: string
          ticket_id: string
          user_id?: string | null
        }
        Update: {
          admin_id?: string | null
          created_at?: string
          id?: string
          is_internal_note?: boolean
          message?: string
          ticket_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ticket_responses_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      user_integrations: {
        Row: {
          access_token: string | null
          created_at: string
          id: string
          integration_type: string
          is_active: boolean
          is_token_encrypted: boolean | null
          last_sync_at: string | null
          refresh_token: string | null
          scope: string | null
          token_expires_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          access_token?: string | null
          created_at?: string
          id?: string
          integration_type: string
          is_active?: boolean
          is_token_encrypted?: boolean | null
          last_sync_at?: string | null
          refresh_token?: string | null
          scope?: string | null
          token_expires_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string | null
          created_at?: string
          id?: string
          integration_type?: string
          is_active?: boolean
          is_token_encrypted?: boolean | null
          last_sync_at?: string | null
          refresh_token?: string | null
          scope?: string | null
          token_expires_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_notification_settings: {
        Row: {
          created_at: string
          email_24_hours_enabled: boolean
          email_7_days_enabled: boolean
          email_address_override: string | null
          id: string
          in_app_24_hours_enabled: boolean
          in_app_7_days_enabled: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email_24_hours_enabled?: boolean
          email_7_days_enabled?: boolean
          email_address_override?: string | null
          id?: string
          in_app_24_hours_enabled?: boolean
          in_app_7_days_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email_24_hours_enabled?: boolean
          email_7_days_enabled?: boolean
          email_address_override?: string | null
          id?: string
          in_app_24_hours_enabled?: boolean
          in_app_7_days_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_privacy_settings: {
        Row: {
          activity_sharing_enabled: boolean
          analytics_cookies_enabled: boolean
          analytics_enabled: boolean
          analytics_partners_enabled: boolean
          auto_delete_inactive_data: boolean
          crash_reporting_enabled: boolean
          created_at: string
          data_retention_months: number
          essential_cookies_enabled: boolean
          functional_cookies_enabled: boolean
          id: string
          last_privacy_update: string
          marketing_cookies_enabled: boolean
          marketing_emails_enabled: boolean
          performance_monitoring_enabled: boolean
          privacy_policy_accepted_at: string | null
          product_updates_enabled: boolean
          profile_visibility: string
          security_alerts_enabled: boolean
          service_providers_enabled: boolean
          surveys_enabled: boolean
          terms_accepted_at: string | null
          third_party_integrations_enabled: boolean
          updated_at: string
          usage_statistics_enabled: boolean
          user_id: string
        }
        Insert: {
          activity_sharing_enabled?: boolean
          analytics_cookies_enabled?: boolean
          analytics_enabled?: boolean
          analytics_partners_enabled?: boolean
          auto_delete_inactive_data?: boolean
          crash_reporting_enabled?: boolean
          created_at?: string
          data_retention_months?: number
          essential_cookies_enabled?: boolean
          functional_cookies_enabled?: boolean
          id?: string
          last_privacy_update?: string
          marketing_cookies_enabled?: boolean
          marketing_emails_enabled?: boolean
          performance_monitoring_enabled?: boolean
          privacy_policy_accepted_at?: string | null
          product_updates_enabled?: boolean
          profile_visibility?: string
          security_alerts_enabled?: boolean
          service_providers_enabled?: boolean
          surveys_enabled?: boolean
          terms_accepted_at?: string | null
          third_party_integrations_enabled?: boolean
          updated_at?: string
          usage_statistics_enabled?: boolean
          user_id: string
        }
        Update: {
          activity_sharing_enabled?: boolean
          analytics_cookies_enabled?: boolean
          analytics_enabled?: boolean
          analytics_partners_enabled?: boolean
          auto_delete_inactive_data?: boolean
          crash_reporting_enabled?: boolean
          created_at?: string
          data_retention_months?: number
          essential_cookies_enabled?: boolean
          functional_cookies_enabled?: boolean
          id?: string
          last_privacy_update?: string
          marketing_cookies_enabled?: boolean
          marketing_emails_enabled?: boolean
          performance_monitoring_enabled?: boolean
          privacy_policy_accepted_at?: string | null
          product_updates_enabled?: boolean
          profile_visibility?: string
          security_alerts_enabled?: boolean
          service_providers_enabled?: boolean
          surveys_enabled?: boolean
          terms_accepted_at?: string | null
          third_party_integrations_enabled?: boolean
          updated_at?: string
          usage_statistics_enabled?: boolean
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      vendor_contacts: {
        Row: {
          average_time_days: number | null
          cancellation_email: string | null
          cancellation_method: string | null
          cancellation_phone: string | null
          cancellation_url: string | null
          created_at: string | null
          difficulty_rating: number | null
          id: string
          notes: string | null
          updated_at: string | null
          vendor_name: string
        }
        Insert: {
          average_time_days?: number | null
          cancellation_email?: string | null
          cancellation_method?: string | null
          cancellation_phone?: string | null
          cancellation_url?: string | null
          created_at?: string | null
          difficulty_rating?: number | null
          id?: string
          notes?: string | null
          updated_at?: string | null
          vendor_name: string
        }
        Update: {
          average_time_days?: number | null
          cancellation_email?: string | null
          cancellation_method?: string | null
          cancellation_phone?: string | null
          cancellation_url?: string | null
          created_at?: string | null
          difficulty_rating?: number | null
          id?: string
          notes?: string | null
          updated_at?: string | null
          vendor_name?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cleanup_old_audit_logs: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_team_member: {
        Args: { _team_id: string; _user_id: string }
        Returns: boolean
      }
      is_team_owner: {
        Args: { _team_id: string; _user_id: string }
        Returns: boolean
      }
      log_security_event: {
        Args: { _event_details?: Json; _event_type: string }
        Returns: string
      }
    }
    Enums: {
      app_role: "freelancer" | "team_owner" | "admin" | "team_member"
      forum_status: "active" | "locked" | "archived"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["freelancer", "team_owner", "admin", "team_member"],
      forum_status: ["active", "locked", "archived"],
    },
  },
} as const
