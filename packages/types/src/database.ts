export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      workspaces: {
        Row: {
          id: string;
          host_id: string | null;
          name: string;
          invite_code: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          host_id?: string | null;
          name?: string;
          invite_code?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          host_id?: string | null;
          name?: string;
          invite_code?: string;
          created_at?: string;
        };
      };
      workspace_members: {
        Row: {
          id: string;
          workspace_id: string;
          user_id: string;
          role: 'owner' | 'member';
          joined_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          user_id: string;
          role?: 'owner' | 'member';
          joined_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          user_id?: string;
          role?: 'owner' | 'member';
          joined_at?: string;
        };
      };
      sticky_notes: {
        Row: {
          id: string;
          workspace_id: string;
          created_by: string | null;
          title: string;
          content: string;
          color: string;
          position_x: number;
          position_y: number;
          width: number;
          height: number;
          is_pinned: boolean;
          created_at: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          created_by?: string | null;
          title?: string;
          content?: string;
          color?: string;
          position_x?: number;
          position_y?: number;
          width?: number;
          height?: number;
          is_pinned?: boolean;
          created_at?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          created_by?: string | null;
          title?: string;
          content?: string;
          color?: string;
          position_x?: number;
          position_y?: number;
          width?: number;
          height?: number;
          is_pinned?: boolean;
          created_at?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
      };
      work_flow: {
        Row: {
          id: string;
          workspace_id: string;
          user_id: string;
          active_task: string;
          status: 'idle' | 'focusing' | 'break' | 'completed';
          adhd_lock_active: boolean;
          lock_mode: 'soft' | 'strict';
          allowed_apps: string[];
          session_start_time: string | null;
          last_heartbeat: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          user_id: string;
          active_task?: string;
          status?: 'idle' | 'focusing' | 'break' | 'completed';
          adhd_lock_active?: boolean;
          lock_mode?: 'soft' | 'strict';
          allowed_apps?: string[];
          session_start_time?: string | null;
          last_heartbeat?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          user_id?: string;
          active_task?: string;
          status?: 'idle' | 'focusing' | 'break' | 'completed';
          adhd_lock_active?: boolean;
          lock_mode?: 'soft' | 'strict';
          allowed_apps?: string[];
          session_start_time?: string | null;
          last_heartbeat?: string;
        };
      };
      reminders: {
        Row: {
          id: string;
          workspace_id: string;
          user_id: string;
          note_id: string | null;
          message: string;
          interval_minutes: number;
          next_trigger_at: string;
          status: 'active' | 'snoozed' | 'dismissed';
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          user_id: string;
          note_id?: string | null;
          message: string;
          interval_minutes?: number;
          next_trigger_at: string;
          status?: 'active' | 'snoozed' | 'dismissed';
          created_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          user_id?: string;
          note_id?: string | null;
          message?: string;
          interval_minutes?: number;
          next_trigger_at?: string;
          status?: 'active' | 'snoozed' | 'dismissed';
          created_at?: string;
        };
      };
    };
  };
}
