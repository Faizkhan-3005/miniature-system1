import { supabase } from './supabase';
import { Database } from '../../../../packages/types/src/database';

export type StickyNote = Database['public']['Tables']['sticky_notes']['Row'];

export interface ConflictResolutionResult {
  winner: StickyNote;
  wasConflict: boolean;
  overwrittenBy?: string;
}

/**
 * Reconciles local and incoming remote sticky note states using Last-Write-Wins (LWW)
 * based on server timestamps (updated_at).
 */
export function resolveNoteConflict(
  localNote: StickyNote,
  incomingNote: StickyNote
): ConflictResolutionResult {
  const localTime = new Date(localNote.updated_at).getTime();
  const remoteTime = new Date(incomingNote.updated_at).getTime();

  if (remoteTime > localTime) {
    return {
      winner: incomingNote,
      wasConflict: true,
      overwrittenBy: incomingNote.updated_by || 'Remote Collaborator',
    };
  }

  return {
    winner: localNote,
    wasConflict: false,
  };
}

/**
 * Optimistically saves note updates and handles remote conflict responses.
 */
export async function updateNoteWithLWW(
  noteId: string,
  updates: Partial<StickyNote>
): Promise<StickyNote> {
  const { data, error } = await supabase
    .from('sticky_notes')
    .update(updates)
    .eq('id', noteId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update note: ${error.message}`);
  }

  return data as StickyNote;
}
