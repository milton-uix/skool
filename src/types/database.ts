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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      academic_years: {
        Row: {
          created_at: string
          end_date: string
          id: string
          is_current: boolean
          label: string
          school_id: string
          start_date: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          is_current?: boolean
          label: string
          school_id: string
          start_date: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          is_current?: boolean
          label?: string
          school_id?: string
          start_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "academic_years_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      board_calendar_entries: {
        Row: {
          academic_year_id: string
          created_at: string
          end_date: string | null
          entry_date: string
          entry_type: string
          id: string
          is_verified: boolean
          label: string
          source_url: string
          verified_at: string | null
        }
        Insert: {
          academic_year_id: string
          created_at?: string
          end_date?: string | null
          entry_date: string
          entry_type: string
          id?: string
          is_verified?: boolean
          label: string
          source_url: string
          verified_at?: string | null
        }
        Update: {
          academic_year_id?: string
          created_at?: string
          end_date?: string | null
          entry_date?: string
          entry_type?: string
          id?: string
          is_verified?: boolean
          label?: string
          source_url?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "board_calendar_entries_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      children: {
        Row: {
          created_at: string | null
          id: string
          name: string
          school_name: string | null
          student_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
          school_name?: string | null
          student_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
          school_name?: string | null
          student_id?: string
        }
        Relationships: []
      }
      emergency_alert_acknowledgements: {
        Row: {
          acknowledged_at: string
          alert_id: string
          created_at: string
          id: string
          occurrence_date: string
          parent_id: string
        }
        Insert: {
          acknowledged_at?: string
          alert_id: string
          created_at?: string
          id?: string
          occurrence_date: string
          parent_id: string
        }
        Update: {
          acknowledged_at?: string
          alert_id?: string
          created_at?: string
          id?: string
          occurrence_date?: string
          parent_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "emergency_alert_acknowledgements_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "emergency_alerts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_alert_acknowledgements_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parent_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_alert_acknowledgements_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parent_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      emergency_alerts: {
        Row: {
          alert_label: string
          alert_type: string
          closes_facility: boolean
          created_at: string
          ends_at: string | null
          expires_at: string | null
          id: string
          is_demo: boolean
          message: string
          recurrence: string
          school_id: string
          source_name: string | null
          source_reference: string | null
          source_type: string
          starts_at: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          alert_label: string
          alert_type: string
          closes_facility?: boolean
          created_at?: string
          ends_at?: string | null
          expires_at?: string | null
          id?: string
          is_demo?: boolean
          message: string
          recurrence?: string
          school_id: string
          source_name?: string | null
          source_reference?: string | null
          source_type?: string
          starts_at?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Update: {
          alert_label?: string
          alert_type?: string
          closes_facility?: boolean
          created_at?: string
          ends_at?: string | null
          expires_at?: string | null
          id?: string
          is_demo?: boolean
          message?: string
          recurrence?: string
          school_id?: string
          source_name?: string | null
          source_reference?: string | null
          source_type?: string
          starts_at?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "emergency_alerts_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      event_acknowledgements: {
        Row: {
          acknowledged: boolean | null
          acknowledged_at: string | null
          event_id: string
          id: string
          parent_id: string
        }
        Insert: {
          acknowledged?: boolean | null
          acknowledged_at?: string | null
          event_id: string
          id?: string
          parent_id: string
        }
        Update: {
          acknowledged?: boolean | null
          acknowledged_at?: string | null
          event_id?: string
          id?: string
          parent_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_acknowledgements_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_acknowledgements_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parents"
            referencedColumns: ["id"]
          },
        ]
      }
      event_completions: {
        Row: {
          completed_at: string | null
          completed_by_parent_id: string | null
          completed_by_parent_name: string | null
          event_id: string
          id: string
          is_completed: boolean | null
        }
        Insert: {
          completed_at?: string | null
          completed_by_parent_id?: string | null
          completed_by_parent_name?: string | null
          event_id: string
          id?: string
          is_completed?: boolean | null
        }
        Update: {
          completed_at?: string | null
          completed_by_parent_id?: string | null
          completed_by_parent_name?: string | null
          event_id?: string
          id?: string
          is_completed?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "event_completions_completed_by_parent_id_fkey"
            columns: ["completed_by_parent_id"]
            isOneToOne: false
            referencedRelation: "parents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_completions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_decisions: {
        Row: {
          decided_at: string | null
          event_id: string
          id: string
          parent_id: string
          response: string | null
        }
        Insert: {
          decided_at?: string | null
          event_id: string
          id?: string
          parent_id: string
          response?: string | null
        }
        Update: {
          decided_at?: string | null
          event_id?: string
          id?: string
          parent_id?: string
          response?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_decisions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_decisions_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parents"
            referencedColumns: ["id"]
          },
        ]
      }
      event_payments: {
        Row: {
          amount: number
          event_id: string
          id: string
          paid: boolean | null
          paid_at: string | null
          paid_by_parent_id: string | null
          paid_by_parent_name: string | null
        }
        Insert: {
          amount: number
          event_id: string
          id?: string
          paid?: boolean | null
          paid_at?: string | null
          paid_by_parent_id?: string | null
          paid_by_parent_name?: string | null
        }
        Update: {
          amount?: number
          event_id?: string
          id?: string
          paid?: boolean | null
          paid_at?: string | null
          paid_by_parent_id?: string | null
          paid_by_parent_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_payments_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_payments_paid_by_parent_id_fkey"
            columns: ["paid_by_parent_id"]
            isOneToOne: false
            referencedRelation: "parents"
            referencedColumns: ["id"]
          },
        ]
      }
      event_tasks: {
        Row: {
          checked_at: string | null
          checked_by_parent_id: string | null
          checked_by_parent_name: string | null
          completed: boolean | null
          event_id: string
          id: string
          text: string
        }
        Insert: {
          checked_at?: string | null
          checked_by_parent_id?: string | null
          checked_by_parent_name?: string | null
          completed?: boolean | null
          event_id: string
          id?: string
          text: string
        }
        Update: {
          checked_at?: string | null
          checked_by_parent_id?: string | null
          checked_by_parent_name?: string | null
          completed?: boolean | null
          event_id?: string
          id?: string
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_tasks_checked_by_parent_id_fkey"
            columns: ["checked_by_parent_id"]
            isOneToOne: false
            referencedRelation: "parents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_tasks_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_template_tasks: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_required: boolean
          sort_order: number
          template_id: string
          title: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_required?: boolean
          sort_order: number
          template_id: string
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_required?: boolean
          sort_order?: number
          template_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_template_tasks_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "event_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      event_templates: {
        Row: {
          category: string
          created_at: string
          date_rule: Json | null
          deadline_rule: Json | null
          default_author_role: string | null
          default_duration: string | null
          default_end_time: string | null
          default_location: string | null
          default_payment_cents: number | null
          default_start_time: string | null
          default_status: string
          default_tasks: Json | null
          description: string | null
          event_type: string
          id: string
          is_active: boolean
          is_demo: boolean
          recurrence_rule: Json | null
          recurrence_type: string
          requires_acknowledgement: boolean
          requires_parent_decision: boolean
          requires_payment: boolean
          school_id: string
          source_reference: string | null
          source_type: string
          template_code: string
          title: string
          updated_at: string
        }
        Insert: {
          category: string
          created_at?: string
          date_rule?: Json | null
          deadline_rule?: Json | null
          default_author_role?: string | null
          default_duration?: string | null
          default_end_time?: string | null
          default_location?: string | null
          default_payment_cents?: number | null
          default_start_time?: string | null
          default_status?: string
          default_tasks?: Json | null
          description?: string | null
          event_type: string
          id?: string
          is_active?: boolean
          is_demo?: boolean
          recurrence_rule?: Json | null
          recurrence_type: string
          requires_acknowledgement?: boolean
          requires_parent_decision?: boolean
          requires_payment?: boolean
          school_id: string
          source_reference?: string | null
          source_type: string
          template_code: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          date_rule?: Json | null
          deadline_rule?: Json | null
          default_author_role?: string | null
          default_duration?: string | null
          default_end_time?: string | null
          default_location?: string | null
          default_payment_cents?: number | null
          default_start_time?: string | null
          default_status?: string
          default_tasks?: Json | null
          description?: string | null
          event_type?: string
          id?: string
          is_active?: boolean
          is_demo?: boolean
          recurrence_rule?: Json | null
          recurrence_type?: string
          requires_acknowledgement?: boolean
          requires_parent_decision?: boolean
          requires_payment?: boolean
          school_id?: string
          source_reference?: string | null
          source_type?: string
          template_code?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_templates_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          author_avatar: string | null
          author_name: string
          author_role: string
          category: string
          created_at: string | null
          date: string
          description: string
          id: string
          is_cancelled: boolean | null
          location: string | null
          payment_amount: number | null
          payment_deadline: string | null
          phase: string
          progress_percentage: number | null
          published_at: string | null
          requires_acknowledgement: boolean | null
          requires_decision: boolean | null
          requires_payment: boolean | null
          requires_tasks: boolean | null
          response_deadline: string
          status: string
          student_id: string
          summary: string | null
          time: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          author_avatar?: string | null
          author_name: string
          author_role: string
          category: string
          created_at?: string | null
          date: string
          description: string
          id?: string
          is_cancelled?: boolean | null
          location?: string | null
          payment_amount?: number | null
          payment_deadline?: string | null
          phase?: string
          progress_percentage?: number | null
          published_at?: string | null
          requires_acknowledgement?: boolean | null
          requires_decision?: boolean | null
          requires_payment?: boolean | null
          requires_tasks?: boolean | null
          response_deadline: string
          status?: string
          student_id: string
          summary?: string | null
          time?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          author_avatar?: string | null
          author_name?: string
          author_role?: string
          category?: string
          created_at?: string | null
          date?: string
          description?: string
          id?: string
          is_cancelled?: boolean | null
          location?: string | null
          payment_amount?: number | null
          payment_deadline?: string | null
          phase?: string
          progress_percentage?: number | null
          published_at?: string | null
          requires_acknowledgement?: boolean | null
          requires_decision?: boolean | null
          requires_payment?: boolean | null
          requires_tasks?: boolean | null
          response_deadline?: string
          status?: string
          student_id?: string
          summary?: string | null
          time?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["student_id"]
          },
        ]
      }
      login_attempts: {
        Row: {
          attempted_at: string
          id: string
          student_identifier: string
          succeeded: boolean
        }
        Insert: {
          attempted_at?: string
          id?: string
          student_identifier: string
          succeeded: boolean
        }
        Update: {
          attempted_at?: string
          id?: string
          student_identifier?: string
          succeeded?: boolean
        }
        Relationships: []
      }
      login_credentials: {
        Row: {
          created_at: string
          id: string
          parent_id: string
          password_hash: string
          student_identifier: string
        }
        Insert: {
          created_at?: string
          id?: string
          parent_id: string
          password_hash: string
          student_identifier: string
        }
        Update: {
          created_at?: string
          id?: string
          parent_id?: string
          password_hash?: string
          student_identifier?: string
        }
        Relationships: [
          {
            foreignKeyName: "login_credentials_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parent_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "login_credentials_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parent_profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      parent_profiles: {
        Row: {
          auth_user_id: string | null
          created_at: string
          display_name: string
          first_name: string
          id: string
          last_name: string | null
          role: string
          updated_at: string
        }
        Insert: {
          auth_user_id?: string | null
          created_at?: string
          display_name: string
          first_name: string
          id?: string
          last_name?: string | null
          role: string
          updated_at?: string
        }
        Update: {
          auth_user_id?: string | null
          created_at?: string
          display_name?: string
          first_name?: string
          id?: string
          last_name?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      parents: {
        Row: {
          created_at: string | null
          display_name: string
          id: string
          name: string
          password: string
          role: string
          student_id: string
        }
        Insert: {
          created_at?: string | null
          display_name: string
          id: string
          name: string
          password?: string
          role: string
          student_id: string
        }
        Update: {
          created_at?: string | null
          display_name?: string
          id?: string
          name?: string
          password?: string
          role?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "parents_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["student_id"]
          },
        ]
      }
      participation_responses: {
        Row: {
          decision: string
          id: string
          parent_id: string
          submitted_at: string
          update_id: string
          updated_at: string
        }
        Insert: {
          decision: string
          id?: string
          parent_id: string
          submitted_at?: string
          update_id: string
          updated_at?: string
        }
        Update: {
          decision?: string
          id?: string
          parent_id?: string
          submitted_at?: string
          update_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "participation_responses_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parent_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "participation_responses_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parent_profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "participation_responses_update_id_fkey"
            columns: ["update_id"]
            isOneToOne: false
            referencedRelation: "school_updates"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_confirmations: {
        Row: {
          amount_cents: number
          confirmed_at: string
          confirmed_by_parent_id: string
          created_at: string
          id: string
          status: string
          update_id: string
        }
        Insert: {
          amount_cents: number
          confirmed_at?: string
          confirmed_by_parent_id: string
          created_at?: string
          id?: string
          status?: string
          update_id: string
        }
        Update: {
          amount_cents?: number
          confirmed_at?: string
          confirmed_by_parent_id?: string
          created_at?: string
          id?: string
          status?: string
          update_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_confirmations_confirmed_by_parent_id_fkey"
            columns: ["confirmed_by_parent_id"]
            isOneToOne: false
            referencedRelation: "parent_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_confirmations_confirmed_by_parent_id_fkey"
            columns: ["confirmed_by_parent_id"]
            isOneToOne: false
            referencedRelation: "parent_profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_confirmations_update_id_fkey"
            columns: ["update_id"]
            isOneToOne: true
            referencedRelation: "school_updates"
            referencedColumns: ["id"]
          },
        ]
      }
      school_alert_acknowledgements: {
        Row: {
          acknowledged: boolean | null
          acknowledged_at: string | null
          alert_id: string
          id: string
          parent_id: string
        }
        Insert: {
          acknowledged?: boolean | null
          acknowledged_at?: string | null
          alert_id: string
          id?: string
          parent_id: string
        }
        Update: {
          acknowledged?: boolean | null
          acknowledged_at?: string | null
          alert_id?: string
          id?: string
          parent_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "school_alert_acknowledgements_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "school_alerts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_alert_acknowledgements_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parents"
            referencedColumns: ["id"]
          },
        ]
      }
      school_alerts: {
        Row: {
          body: string
          created_at: string | null
          date: string
          id: string
          subtitle: string
          title: string
        }
        Insert: {
          body: string
          created_at?: string | null
          date: string
          id?: string
          subtitle: string
          title: string
        }
        Update: {
          body?: string
          created_at?: string | null
          date?: string
          id?: string
          subtitle?: string
          title?: string
        }
        Relationships: []
      }
      school_updates: {
        Row: {
          academic_year_id: string
          author_id: string | null
          category: string
          closure_reason: string | null
          created_at: string
          deadline_date: string | null
          deadline_time: string | null
          description: string
          end_time: string | null
          event_date: string
          event_type: string
          id: string
          is_demo: boolean
          is_facility_closed: boolean
          location: string | null
          payment_amount_cents: number | null
          payment_currency: string
          requires_acknowledgement: boolean
          requires_parent_decision: boolean
          requires_payment: boolean
          school_id: string
          seed_key: string
          source_reference: string | null
          source_type: string
          start_time: string | null
          status: string
          student_id: string
          template_id: string | null
          title: string
          updated_at: string
        }
        Insert: {
          academic_year_id: string
          author_id?: string | null
          category: string
          closure_reason?: string | null
          created_at?: string
          deadline_date?: string | null
          deadline_time?: string | null
          description: string
          end_time?: string | null
          event_date: string
          event_type: string
          id?: string
          is_demo?: boolean
          is_facility_closed?: boolean
          location?: string | null
          payment_amount_cents?: number | null
          payment_currency?: string
          requires_acknowledgement?: boolean
          requires_parent_decision?: boolean
          requires_payment?: boolean
          school_id: string
          seed_key: string
          source_reference?: string | null
          source_type: string
          start_time?: string | null
          status?: string
          student_id: string
          template_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          academic_year_id?: string
          author_id?: string | null
          category?: string
          closure_reason?: string | null
          created_at?: string
          deadline_date?: string | null
          deadline_time?: string | null
          description?: string
          end_time?: string | null
          event_date?: string
          event_type?: string
          id?: string
          is_demo?: boolean
          is_facility_closed?: boolean
          location?: string | null
          payment_amount_cents?: number | null
          payment_currency?: string
          requires_acknowledgement?: boolean
          requires_parent_decision?: boolean
          requires_payment?: boolean
          school_id?: string
          seed_key?: string
          source_reference?: string | null
          source_type?: string
          start_time?: string | null
          status?: string
          student_id?: string
          template_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "school_updates_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_updates_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "staff_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_updates_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_updates_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_updates_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "event_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      schools: {
        Row: {
          address: string | null
          city: string | null
          country: string | null
          created_at: string
          id: string
          name: string
          postal_code: string | null
          province: string | null
          timezone: string
          updated_at: string
        }
        Insert: {
          address?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          id?: string
          name: string
          postal_code?: string | null
          province?: string | null
          timezone?: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          id?: string
          name?: string
          postal_code?: string | null
          province?: string | null
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      staff_members: {
        Row: {
          created_at: string
          display_name: string
          id: string
          initials: string
          role_title: string
          school_id: string
        }
        Insert: {
          created_at?: string
          display_name: string
          id?: string
          initials: string
          role_title: string
          school_id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          initials?: string
          role_title?: string
          school_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_members_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      student_parent_relationships: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          parent_id: string
          relationship: string
          student_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          parent_id: string
          relationship: string
          student_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          parent_id?: string
          relationship?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_parent_relationships_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parent_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_parent_relationships_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parent_profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_parent_relationships_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          created_at: string
          first_name: string | null
          grade: number
          id: string
          last_name: string | null
          school_id: string
          student_identifier: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          first_name?: string | null
          grade: number
          id?: string
          last_name?: string | null
          school_id: string
          student_identifier: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          first_name?: string | null
          grade?: number
          id?: string
          last_name?: string | null
          school_id?: string
          student_identifier?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "students_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      task_completions: {
        Row: {
          completed_at: string
          completed_by_parent_id: string
          id: string
          task_id: string
          updated_at: string
        }
        Insert: {
          completed_at?: string
          completed_by_parent_id: string
          id?: string
          task_id: string
          updated_at?: string
        }
        Update: {
          completed_at?: string
          completed_by_parent_id?: string
          id?: string
          task_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_completions_completed_by_parent_id_fkey"
            columns: ["completed_by_parent_id"]
            isOneToOne: false
            referencedRelation: "parent_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_completions_completed_by_parent_id_fkey"
            columns: ["completed_by_parent_id"]
            isOneToOne: false
            referencedRelation: "parent_profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_completions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: true
            referencedRelation: "update_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      test_dummy: {
        Row: {
          id: number | null
        }
        Insert: {
          id?: number | null
        }
        Update: {
          id?: number | null
        }
        Relationships: []
      }
      update_acknowledgements: {
        Row: {
          acknowledged_at: string
          created_at: string
          id: string
          parent_id: string
          update_id: string
        }
        Insert: {
          acknowledged_at?: string
          created_at?: string
          id?: string
          parent_id: string
          update_id: string
        }
        Update: {
          acknowledged_at?: string
          created_at?: string
          id?: string
          parent_id?: string
          update_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "update_acknowledgements_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parent_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "update_acknowledgements_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parent_profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "update_acknowledgements_update_id_fkey"
            columns: ["update_id"]
            isOneToOne: false
            referencedRelation: "school_updates"
            referencedColumns: ["id"]
          },
        ]
      }
      update_completions: {
        Row: {
          completed_at: string
          completed_by_parent_id: string
          created_at: string
          id: string
          update_id: string
        }
        Insert: {
          completed_at?: string
          completed_by_parent_id: string
          created_at?: string
          id?: string
          update_id: string
        }
        Update: {
          completed_at?: string
          completed_by_parent_id?: string
          created_at?: string
          id?: string
          update_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "update_completions_completed_by_parent_id_fkey"
            columns: ["completed_by_parent_id"]
            isOneToOne: false
            referencedRelation: "parent_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "update_completions_completed_by_parent_id_fkey"
            columns: ["completed_by_parent_id"]
            isOneToOne: false
            referencedRelation: "parent_profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "update_completions_update_id_fkey"
            columns: ["update_id"]
            isOneToOne: true
            referencedRelation: "school_updates"
            referencedColumns: ["id"]
          },
        ]
      }
      update_tasks: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_required: boolean
          sort_order: number
          title: string
          update_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_required?: boolean
          sort_order: number
          title: string
          update_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_required?: boolean
          sort_order?: number
          title?: string
          update_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "update_tasks_update_id_fkey"
            columns: ["update_id"]
            isOneToOne: false
            referencedRelation: "school_updates"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      parent_profiles_public: {
        Row: {
          created_at: string | null
          display_name: string | null
          first_name: string | null
          id: string | null
          last_name: string | null
          role: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          display_name?: string | null
          first_name?: string | null
          id?: string | null
          last_name?: string | null
          role?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          display_name?: string | null
          first_name?: string | null
          id?: string | null
          last_name?: string | null
          role?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      acknowledge_alert: {
        Args: { p_alert_id: string; p_tz: string }
        Returns: Json
      }
      acknowledge_update: {
        Args: { p_tz: string; p_update_id: string }
        Returns: Json
      }
      complete_update: {
        Args: { p_tz: string; p_update_id: string }
        Returns: Json
      }
      confirm_payment: {
        Args: { p_tz: string; p_update_id: string }
        Returns: Json
      }
      create_next_academic_year: {
        Args: {
          p_end: string
          p_label: string
          p_school_id: string
          p_start: string
        }
        Returns: string
      }
      generate_academic_year_events: {
        Args: { p_academic_year_id: string; p_student_id?: string }
        Returns: Json
      }
      get_active_alert: { Args: { p_tz: string }; Returns: Json }
      get_app_context: { Args: { p_tz: string }; Returns: Json }
      get_calendar_markers: {
        Args: { p_from: string; p_to: string; p_tz: string }
        Returns: {
          categories: string[]
          event_date: string
        }[]
      }
      get_current_parent_id: { Args: never; Returns: string }
      get_filter_counts: {
        Args: { p_search?: string; p_tz: string }
        Returns: Json
      }
      get_gate_state: { Args: { p_tz: string }; Returns: Json }
      get_update_detail: {
        Args: { p_tz: string; p_update_id: string }
        Returns: Json
      }
      get_updates: {
        Args: {
          p_filter?: string
          p_from?: string
          p_search?: string
          p_to?: string
          p_tz: string
        }
        Returns: {
          academic_year_id: string
          author_id: string
          category: string
          closure_reason: string
          completed: boolean
          deadline_date: string
          deadline_time: string
          description: string
          end_time: string
          event_date: string
          event_type: string
          expired: boolean
          facility_closed: boolean
          has_deadline: boolean
          id: string
          is_facility_closed: boolean
          location: string
          my_acked: boolean
          other_acked: boolean
          payment_amount_cents: number
          payment_currency: string
          progress_percent: number
          requires_acknowledgement: boolean
          requires_parent_decision: boolean
          requires_payment: boolean
          school_id: string
          seed_key: string
          start_time: string
          status_label: string
          status_variant: string
          student_id: string
          template_id: string
          title: string
        }[]
      }
      nth_weekday: {
        Args: { iso_dow: number; month: number; n: number; year: number }
        Returns: string
      }
      set_participation: {
        Args: { p_decision: string; p_tz: string; p_update_id: string }
        Returns: Json
      }
      set_task_checked: {
        Args: { p_checked: boolean; p_task_id: string; p_tz: string }
        Returns: Json
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      update_state: {
        Args: { p_parent_id: string; p_tz: string; p_update_id: string }
        Returns: Database["public"]["CompositeTypes"]["update_state_type"]
        SetofOptions: {
          from: "*"
          to: "update_state_type"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      victoria_day: { Args: { year: number }; Returns: string }
      western_easter: { Args: { year: number }; Returns: string }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      update_state_type: {
        expired: boolean | null
        is_past: boolean | null
        my_acked: boolean | null
        other_acked: boolean | null
        all_acked: boolean | null
        ack_count: number | null
        my_decision: string | null
        other_decision: string | null
        both_answered: boolean | null
        agree: boolean | null
        agreed_yes: boolean | null
        agreed_no: boolean | null
        conflict_visible: boolean | null
        final_conflict: boolean | null
        waived: boolean | null
        todo_applicable: boolean | null
        todo_done: boolean | null
        pay_applicable: boolean | null
        paid: boolean | null
        completed: boolean | null
        can_ack: boolean | null
        can_respond: boolean | null
        can_toggle_tasks: boolean | null
        can_pay: boolean | null
        can_complete: boolean | null
        progress_percent: number | null
        status_label: string | null
        status_variant: string | null
        stepper_variant: string | null
        layout: string | null
      }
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
    Enums: {},
  },
} as const
