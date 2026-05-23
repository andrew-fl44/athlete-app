export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; username: string | null; avatar_url: string | null; created_at: string };
        Insert: { id: string; username?: string | null; avatar_url?: string | null; created_at?: string };
        Update: { username?: string | null; avatar_url?: string | null };
        Relationships: [];
      };
      training_sessions: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          notes: string | null;
          tags: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          notes?: string | null;
          tags?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: { date?: string; notes?: string | null; tags?: string[]; updated_at?: string };
        Relationships: [];
      };
      exercises: {
        Row: {
          id: string;
          session_id: string;
          name: string;
          order_index: number;
          metric_types: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          name: string;
          order_index: number;
          metric_types?: string[];
          created_at?: string;
        };
        Update: { name?: string; order_index?: number; metric_types?: string[] };
        Relationships: [];
      };
      sets: {
        Row: { id: string; exercise_id: string; set_number: number; created_at: string };
        Insert: { id?: string; exercise_id: string; set_number: number; created_at?: string };
        Update: { set_number?: number };
        Relationships: [];
      };
      set_metrics: {
        Row: {
          id: string;
          set_id: string;
          metric_type: string;
          value_number: number | null;
          value_text: string | null;
          unit: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          set_id: string;
          metric_type: string;
          value_number?: number | null;
          value_text?: string | null;
          unit?: string | null;
          created_at?: string;
        };
        Update: { metric_type?: string; value_number?: number | null; value_text?: string | null; unit?: string | null };
        Relationships: [];
      };
      exercise_library: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          usage_count: number;
          last_used_at: string | null;
          default_metric_types: string[];
          default_set_count: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          usage_count?: number;
          last_used_at?: string | null;
          default_metric_types?: string[];
          default_set_count?: number;
          created_at?: string;
        };
        Update: {
          name?: string;
          usage_count?: number;
          last_used_at?: string | null;
          default_metric_types?: string[];
          default_set_count?: number;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
