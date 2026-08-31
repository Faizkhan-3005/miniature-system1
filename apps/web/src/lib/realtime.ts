import { supabase } from './supabase';
import { Database } from '../../../../packages/types/src/database';

export type StickyNote = Database['public']['Tables']['sticky_notes']['Row'];
export type WorkFlow = Database['public']['Tables']['work_flow']['Row'];
export type Reminder = Database['public']['Tables']['reminders']['Row'];
export type WorkspaceMember = Database['public']['Tables']['workspace_members']['Row'];

/**
 * Subscribes to real-time sticky note changes for a specific workspace.
 */
export function subscribeToWorkspaceNotes(
  workspaceId: string,
  onInsert: (note: StickyNote) => void,
  onUpdate: (note: StickyNote) => void,
  onDelete: (oldId: string) => void
) {
  const channel = supabase
    .channel(`workspace-notes:${workspaceId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'sticky_notes',
        filter: `workspace_id=eq.${workspaceId}`,
      },
      (payload) => onInsert(payload.new as StickyNote)
    )
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'sticky_notes',
        filter: `workspace_id=eq.${workspaceId}`,
      },
      (payload) => onUpdate(payload.new as StickyNote)
    )
    .on(
      'postgres_changes',
      {
        event: 'DELETE',
        schema: 'public',
        table: 'sticky_notes',
        filter: `workspace_id=eq.${workspaceId}`,
      },
      (payload) => onDelete((payload.old as { id: string }).id)
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Subscribes to real-time workflow / ADHD focus state changes for team members.
 */
export function subscribeToWorkspaceFlow(
  workspaceId: string,
  onFlowChange: (flow: WorkFlow) => void
) {
  const channel = supabase
    .channel(`workspace-flow:${workspaceId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'work_flow',
        filter: `workspace_id=eq.${workspaceId}`,
      },
      (payload) => onFlowChange(payload.new as WorkFlow)
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
