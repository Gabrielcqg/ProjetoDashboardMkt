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
    PostgrestVersion: "12.2.12 (cd3cf9e)"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          activity_type: string
          client_id: string | null
          created_at: string
          description: string | null
          id: string
          metadata: Json | null
          title: string
          user_id: string
        }
        Insert: {
          activity_type: string
          client_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          title: string
          user_id: string
        }
        Update: {
          activity_type?: string
          client_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_assistant_messages: {
        Row: {
          created_at: string
          id: string
          message_text: string
          role: string
          session_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message_text: string
          role: string
          session_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message_text?: string
          role?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_messages_session"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "ai_assistant_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_assistant_sessions: {
        Row: {
          client_id: string | null
          created_at: string
          ended_at: string | null
          id: string
          language: string | null
          session_title: string | null
          started_at: string
          tone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          client_id?: string | null
          created_at?: string
          ended_at?: string | null
          id?: string
          language?: string | null
          session_title?: string | null
          started_at?: string
          tone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          ended_at?: string | null
          id?: string
          language?: string | null
          session_title?: string | null
          started_at?: string
          tone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_assistant_suggestions: {
        Row: {
          client_id: string | null
          content: string
          created_at: string
          generated_at: string
          id: string
          suggestion_type: string
        }
        Insert: {
          client_id?: string | null
          content: string
          created_at?: string
          generated_at?: string
          id?: string
          suggestion_type: string
        }
        Update: {
          client_id?: string | null
          content?: string
          created_at?: string
          generated_at?: string
          id?: string
          suggestion_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_assistant_suggestions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_chat_sessions: {
        Row: {
          client_id: string | null
          created_at: string
          id: string
          messages: Json
          session_title: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          client_id?: string | null
          created_at?: string
          id?: string
          messages?: Json
          session_title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          id?: string
          messages?: Json
          session_title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_chat_sessions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_chat_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ai_content_ideas: {
        Row: {
          category: string
          client_id: string | null
          created_at: string
          description: string | null
          engagement_level: string | null
          format_type: string | null
          generated_idea: string
          id: string
          platforms: string[] | null
        }
        Insert: {
          category: string
          client_id?: string | null
          created_at?: string
          description?: string | null
          engagement_level?: string | null
          format_type?: string | null
          generated_idea: string
          id?: string
          platforms?: string[] | null
        }
        Update: {
          category?: string
          client_id?: string | null
          created_at?: string
          description?: string | null
          engagement_level?: string | null
          format_type?: string | null
          generated_idea?: string
          id?: string
          platforms?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_content_ideas_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_content_opportunities: {
        Row: {
          category: string
          client_id: string | null
          created_at: string
          format_type: string | null
          id: string
          idea_description: string
          idea_title: string
          platform_recommendation: string | null
          target_audience: string | null
        }
        Insert: {
          category: string
          client_id?: string | null
          created_at?: string
          format_type?: string | null
          id?: string
          idea_description: string
          idea_title: string
          platform_recommendation?: string | null
          target_audience?: string | null
        }
        Update: {
          category?: string
          client_id?: string | null
          created_at?: string
          format_type?: string | null
          id?: string
          idea_description?: string
          idea_title?: string
          platform_recommendation?: string | null
          target_audience?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_content_opportunities_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_insights: {
        Row: {
          client_id: string | null
          content: string
          created_at: string
          id: string
          insight_type: string
          metadata: Json | null
          title: string
        }
        Insert: {
          client_id?: string | null
          content: string
          created_at?: string
          id?: string
          insight_type: string
          metadata?: Json | null
          title: string
        }
        Update: {
          client_id?: string | null
          content?: string
          created_at?: string
          id?: string
          insight_type?: string
          metadata?: Json | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_insights_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_quick_prompts: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          label: string
          prompt_template: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          label: string
          prompt_template: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          label?: string
          prompt_template?: string
        }
        Relationships: []
      }
      ai_saved_suggestions: {
        Row: {
          client_id: string | null
          content_text: string
          created_at: string
          id: string
          suggestion_type: string
          user_id: string
        }
        Insert: {
          client_id?: string | null
          content_text: string
          created_at?: string
          id?: string
          suggestion_type: string
          user_id: string
        }
        Update: {
          client_id?: string | null
          content_text?: string
          created_at?: string
          id?: string
          suggestion_type?: string
          user_id?: string
        }
        Relationships: []
      }
      benchmarks: {
        Row: {
          category: string
          created_at: string
          id: string
          mean: number
          metric: string
          period: string
          sample_size: number
          stddev: number
          updated_at: string
        }
        Insert: {
          category: string
          created_at?: string
          id?: string
          mean: number
          metric: string
          period: string
          sample_size?: number
          stddev?: number
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          mean?: number
          metric?: string
          period?: string
          sample_size?: number
          stddev?: number
          updated_at?: string
        }
        Relationships: []
      }
      client_goals: {
        Row: {
          client_id: string | null
          created_at: string
          engagement_rate_goal: number | null
          id: string
          period: string
          posts_goal: number | null
          reach_goal: number | null
          saved_goal: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          client_id?: string | null
          created_at?: string
          engagement_rate_goal?: number | null
          id?: string
          period: string
          posts_goal?: number | null
          reach_goal?: number | null
          saved_goal?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          engagement_rate_goal?: number | null
          id?: string
          period?: string
          posts_goal?: number | null
          reach_goal?: number | null
          saved_goal?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_goals_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          brand_colors: Json | null
          category: Database["public"]["Enums"]["client_category"]
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          custom_category: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
          website_url: string | null
        }
        Insert: {
          brand_colors?: Json | null
          category: Database["public"]["Enums"]["client_category"]
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          custom_category?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          brand_colors?: Json | null
          category?: Database["public"]["Enums"]["client_category"]
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          custom_category?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clients_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      content_proposals: {
        Row: {
          client_id: string
          content: string
          created_at: string
          created_by: string | null
          description: string | null
          hashtags: string[] | null
          id: string
          media_urls: string[] | null
          platform: Database["public"]["Enums"]["social_platform"]
          proposed_date: string | null
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at: string
        }
        Insert: {
          client_id: string
          content: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          hashtags?: string[] | null
          id?: string
          media_urls?: string[] | null
          platform: Database["public"]["Enums"]["social_platform"]
          proposed_date?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          title: string
          updated_at?: string
        }
        Update: {
          client_id?: string
          content?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          hashtags?: string[] | null
          id?: string
          media_urls?: string[] | null
          platform?: Database["public"]["Enums"]["social_platform"]
          proposed_date?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_proposals_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_proposals_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "content_proposals_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      daily_metrics: {
        Row: {
          campaigns_count: number | null
          clicks: number | null
          client_id: string
          created_at: string
          date: string
          engagement_rate: number | null
          id: string
          impressions: number | null
          posts_count: number | null
          reach: number | null
        }
        Insert: {
          campaigns_count?: number | null
          clicks?: number | null
          client_id: string
          created_at?: string
          date: string
          engagement_rate?: number | null
          id?: string
          impressions?: number | null
          posts_count?: number | null
          reach?: number | null
        }
        Update: {
          campaigns_count?: number | null
          clicks?: number | null
          client_id?: string
          created_at?: string
          date?: string
          engagement_rate?: number | null
          id?: string
          impressions?: number | null
          posts_count?: number | null
          reach?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_metrics_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      industry_insights: {
        Row: {
          category: string
          client_id: string | null
          created_at: string
          id: string
          impact_level: string | null
          insight_text: string
          recommended_action: string | null
        }
        Insert: {
          category: string
          client_id?: string | null
          created_at?: string
          id?: string
          impact_level?: string | null
          insight_text: string
          recommended_action?: string | null
        }
        Update: {
          category?: string
          client_id?: string | null
          created_at?: string
          id?: string
          impact_level?: string | null
          insight_text?: string
          recommended_action?: string | null
        }
        Relationships: []
      }
      instagram_connections: {
        Row: {
          access_token: string
          client_id: string | null
          created_at: string
          id: string
          ig_user_id: string
          token_expires_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          access_token: string
          client_id?: string | null
          created_at?: string
          id?: string
          ig_user_id: string
          token_expires_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string
          client_id?: string | null
          created_at?: string
          id?: string
          ig_user_id?: string
          token_expires_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "instagram_connections_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      instagram_media: {
        Row: {
          caption: string | null
          client_id: string
          content_type: string | null
          created_at: string | null
          id: string
          ig_user_id: string
          media_id: string
          media_product_type: string | null
          media_type: string | null
          permalink: string | null
          posted_at: string | null
          posted_day: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          caption?: string | null
          client_id: string
          content_type?: string | null
          created_at?: string | null
          id?: string
          ig_user_id: string
          media_id: string
          media_product_type?: string | null
          media_type?: string | null
          permalink?: string | null
          posted_at?: string | null
          posted_day?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          caption?: string | null
          client_id?: string
          content_type?: string | null
          created_at?: string | null
          id?: string
          ig_user_id?: string
          media_id?: string
          media_product_type?: string | null
          media_type?: string | null
          permalink?: string | null
          posted_at?: string | null
          posted_day?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      instagram_media_daily: {
        Row: {
          client_id: string
          comments: number | null
          created_at: string | null
          day: string
          engagement: number | null
          id: string
          impressions: number | null
          likes: number | null
          media_id: string
          raw: Json | null
          reach: number | null
          saved: number | null
          shares: number | null
          user_id: string
          video_views: number | null
          views: number | null
        }
        Insert: {
          client_id: string
          comments?: number | null
          created_at?: string | null
          day: string
          engagement?: number | null
          id?: string
          impressions?: number | null
          likes?: number | null
          media_id: string
          raw?: Json | null
          reach?: number | null
          saved?: number | null
          shares?: number | null
          user_id: string
          video_views?: number | null
          views?: number | null
        }
        Update: {
          client_id?: string
          comments?: number | null
          created_at?: string | null
          day?: string
          engagement?: number | null
          id?: string
          impressions?: number | null
          likes?: number | null
          media_id?: string
          raw?: Json | null
          reach?: number | null
          saved?: number | null
          shares?: number | null
          user_id?: string
          video_views?: number | null
          views?: number | null
        }
        Relationships: []
      }
      instagram_oauth_states: {
        Row: {
          client_id: string | null
          created_at: string
          expires_at: string
          return_to: string | null
          state: string
          user_id: string
        }
        Insert: {
          client_id?: string | null
          created_at?: string
          expires_at: string
          return_to?: string | null
          state: string
          user_id: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          expires_at?: string
          return_to?: string | null
          state?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "instagram_oauth_states_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      kpi_targets: {
        Row: {
          client_id: string
          created_at: string
          id: string
          metric: string
          period: string
          target_value: number
          updated_at: string
        }
        Insert: {
          client_id: string
          created_at?: string
          id?: string
          metric: string
          period: string
          target_value: number
          updated_at?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          id?: string
          metric?: string
          period?: string
          target_value?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "kpi_targets_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      monthly_summaries: {
        Row: {
          ai_insights: string | null
          avg_engagement_rate: number | null
          client_id: string
          created_at: string
          id: string
          month: number
          total_campaigns: number | null
          total_clicks: number | null
          total_impressions: number | null
          total_posts: number | null
          total_reach: number | null
          year: number
        }
        Insert: {
          ai_insights?: string | null
          avg_engagement_rate?: number | null
          client_id: string
          created_at?: string
          id?: string
          month: number
          total_campaigns?: number | null
          total_clicks?: number | null
          total_impressions?: number | null
          total_posts?: number | null
          total_reach?: number | null
          year: number
        }
        Update: {
          ai_insights?: string | null
          avg_engagement_rate?: number | null
          client_id?: string
          created_at?: string
          id?: string
          month?: number
          total_campaigns?: number | null
          total_clicks?: number | null
          total_impressions?: number | null
          total_posts?: number | null
          total_reach?: number | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "monthly_summaries_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      post_performance_ai_analysis: {
        Row: {
          client_id: string | null
          created_at: string
          id: string
          improvement_suggestion: string | null
          metrics_snapshot: Json | null
          platform: string
          post_id: string
          what_failed: string | null
          what_worked: string | null
        }
        Insert: {
          client_id?: string | null
          created_at?: string
          id?: string
          improvement_suggestion?: string | null
          metrics_snapshot?: Json | null
          platform: string
          post_id: string
          what_failed?: string | null
          what_worked?: string | null
        }
        Update: {
          client_id?: string | null
          created_at?: string
          id?: string
          improvement_suggestion?: string | null
          metrics_snapshot?: Json | null
          platform?: string
          post_id?: string
          what_failed?: string | null
          what_worked?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "post_performance_ai_analysis_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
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
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      proposal_briefs: {
        Row: {
          created_at: string
          cta: Json | null
          hashtags: Json | null
          hook: string | null
          id: string
          proposal_id: string
          reference_urls: Json | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          cta?: Json | null
          hashtags?: Json | null
          hook?: string | null
          id?: string
          proposal_id: string
          reference_urls?: Json | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          cta?: Json | null
          hashtags?: Json | null
          hook?: string | null
          id?: string
          proposal_id?: string
          reference_urls?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "proposal_briefs_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: true
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_comments: {
        Row: {
          author_id: string
          created_at: string
          id: string
          mentions: Json | null
          message: string
          proposal_id: string
        }
        Insert: {
          author_id: string
          created_at?: string
          id?: string
          mentions?: Json | null
          message: string
          proposal_id: string
        }
        Update: {
          author_id?: string
          created_at?: string
          id?: string
          mentions?: Json | null
          message?: string
          proposal_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "proposal_comments_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_history: {
        Row: {
          changed_by: string
          created_at: string
          id: string
          note: string | null
          proposal_id: string
          status_after: Database["public"]["Enums"]["proposal_status"]
          status_before: Database["public"]["Enums"]["proposal_status"] | null
        }
        Insert: {
          changed_by: string
          created_at?: string
          id?: string
          note?: string | null
          proposal_id: string
          status_after: Database["public"]["Enums"]["proposal_status"]
          status_before?: Database["public"]["Enums"]["proposal_status"] | null
        }
        Update: {
          changed_by?: string
          created_at?: string
          id?: string
          note?: string | null
          proposal_id?: string
          status_after?: Database["public"]["Enums"]["proposal_status"]
          status_before?: Database["public"]["Enums"]["proposal_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "proposal_history_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_schedule: {
        Row: {
          created_at: string
          format: string | null
          id: string
          platform: string
          proposal_id: string
          scheduled_date: string
          scheduled_time: string | null
          title: string | null
        }
        Insert: {
          created_at?: string
          format?: string | null
          id?: string
          platform: string
          proposal_id: string
          scheduled_date: string
          scheduled_time?: string | null
          title?: string | null
        }
        Update: {
          created_at?: string
          format?: string | null
          id?: string
          platform?: string
          proposal_id?: string
          scheduled_date?: string
          scheduled_time?: string | null
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proposal_schedule_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposals: {
        Row: {
          budget: number | null
          client_id: string
          created_at: string
          created_by: string | null
          id: string
          kpis: Json | null
          objective: string | null
          period_from: string | null
          period_to: string | null
          platforms: Json | null
          status: Database["public"]["Enums"]["proposal_status"]
          title: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          budget?: number | null
          client_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          kpis?: Json | null
          objective?: string | null
          period_from?: string | null
          period_to?: string | null
          platforms?: Json | null
          status?: Database["public"]["Enums"]["proposal_status"]
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          budget?: number | null
          client_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          kpis?: Json | null
          objective?: string | null
          period_from?: string | null
          period_to?: string | null
          platforms?: Json | null
          status?: Database["public"]["Enums"]["proposal_status"]
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      scheduled_posts: {
        Row: {
          client_id: string | null
          content: string
          created_at: string
          created_by: string | null
          hashtags: string[] | null
          id: string
          media_urls: string[] | null
          platform: Database["public"]["Enums"]["social_platform"]
          scheduled_date: string
          status: Database["public"]["Enums"]["content_status"]
          title: string | null
          updated_at: string
        }
        Insert: {
          client_id?: string | null
          content: string
          created_at?: string
          created_by?: string | null
          hashtags?: string[] | null
          id?: string
          media_urls?: string[] | null
          platform: Database["public"]["Enums"]["social_platform"]
          scheduled_date: string
          status?: Database["public"]["Enums"]["content_status"]
          title?: string | null
          updated_at?: string
        }
        Update: {
          client_id?: string | null
          content?: string
          created_at?: string
          created_by?: string | null
          hashtags?: string[] | null
          id?: string
          media_urls?: string[] | null
          platform?: Database["public"]["Enums"]["social_platform"]
          scheduled_date?: string
          status?: Database["public"]["Enums"]["content_status"]
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "scheduled_posts_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_posts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      tasks: {
        Row: {
          client_id: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_completed: boolean
          priority: string | null
          scheduled_date: string
          title: string
          updated_at: string
        }
        Insert: {
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_completed?: boolean
          priority?: string | null
          scheduled_date: string
          title: string
          updated_at?: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_completed?: boolean
          priority?: string | null
          scheduled_date?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      trending_hashtags: {
        Row: {
          created_at: string
          date_updated: string
          growth_percentage: number | null
          id: string
          name: string
          platform: string
          total_posts: number | null
        }
        Insert: {
          created_at?: string
          date_updated?: string
          growth_percentage?: number | null
          id?: string
          name: string
          platform: string
          total_posts?: number | null
        }
        Update: {
          created_at?: string
          date_updated?: string
          growth_percentage?: number | null
          id?: string
          name?: string
          platform?: string
          total_posts?: number | null
        }
        Relationships: []
      }
      trends: {
        Row: {
          created_at: string
          date: string
          engagement_score: number | null
          id: string
          platform: Database["public"]["Enums"]["social_platform"]
          trend_type: string
          trend_value: string
          weekly_growth_percent: number | null
        }
        Insert: {
          created_at?: string
          date?: string
          engagement_score?: number | null
          id?: string
          platform: Database["public"]["Enums"]["social_platform"]
          trend_type: string
          trend_value: string
          weekly_growth_percent?: number | null
        }
        Update: {
          created_at?: string
          date?: string
          engagement_score?: number | null
          id?: string
          platform?: Database["public"]["Enums"]["social_platform"]
          trend_type?: string
          trend_value?: string
          weekly_growth_percent?: number | null
        }
        Relationships: []
      }
      user_clients: {
        Row: {
          client_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          client_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          client_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_clients_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_clients_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      viral_sounds: {
        Row: {
          artist_or_source: string | null
          created_at: string
          date_updated: string
          duration_seconds: number | null
          growth_percentage: number | null
          id: string
          name: string
          total_uses: number | null
        }
        Insert: {
          artist_or_source?: string | null
          created_at?: string
          date_updated?: string
          duration_seconds?: number | null
          growth_percentage?: number | null
          id?: string
          name: string
          total_uses?: number | null
        }
        Update: {
          artist_or_source?: string | null
          created_at?: string
          date_updated?: string
          duration_seconds?: number | null
          growth_percentage?: number | null
          id?: string
          name?: string
          total_uses?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: { Args: { _uid?: string }; Returns: boolean }
      safe_delete_user: { Args: { p_user_id: string }; Returns: boolean }
    }
    Enums: {
      client_category:
        | "technology"
        | "fashion"
        | "beauty"
        | "food"
        | "fitness"
        | "lifestyle"
        | "business"
        | "education"
        | "entertainment"
      content_status:
        | "draft"
        | "pending_approval"
        | "approved"
        | "rejected"
        | "scheduled"
        | "published"
      proposal_status:
        | "draft"
        | "in_review"
        | "approved"
        | "rejected"
        | "scheduled"
      social_platform:
        | "instagram"
        | "tiktok"
        | "facebook"
        | "twitter"
        | "linkedin"
        | "youtube"
      user_role: "admin" | "client"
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
      client_category: [
        "technology",
        "fashion",
        "beauty",
        "food",
        "fitness",
        "lifestyle",
        "business",
        "education",
        "entertainment",
      ],
      content_status: [
        "draft",
        "pending_approval",
        "approved",
        "rejected",
        "scheduled",
        "published",
      ],
      proposal_status: [
        "draft",
        "in_review",
        "approved",
        "rejected",
        "scheduled",
      ],
      social_platform: [
        "instagram",
        "tiktok",
        "facebook",
        "twitter",
        "linkedin",
        "youtube",
      ],
      user_role: ["admin", "client"],
    },
  },
} as const
