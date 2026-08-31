-- ==============================================================================
-- Cross-Platform Virtual Sticky Notes & ADHD Flow Tracker - Database Schema v2
-- ==============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_cron";
CREATE EXTENSION IF NOT EXISTS "pg_net";

-- 0. Workspaces (the shared space itself)
CREATE TABLE IF NOT EXISTS workspaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    host_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT DEFAULT 'My Space',
    invite_code TEXT UNIQUE DEFAULT substring(md5(random()::text) from 1 for 8),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 0b. Membership (host + shared members, with roles)
CREATE TABLE IF NOT EXISTS workspace_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT DEFAULT 'member' CHECK (role IN ('owner', 'member')),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(workspace_id, user_id)
);

-- 1. Sticky Notes (scoped to a workspace)
CREATE TABLE IF NOT EXISTS sticky_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    title TEXT DEFAULT '',
    content TEXT DEFAULT '',
    color TEXT DEFAULT 'yellow',
    position_x INTEGER DEFAULT 100,
    position_y INTEGER DEFAULT 100,
    width INTEGER DEFAULT 240,
    height INTEGER DEFAULT 240,
    is_pinned BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- 2. Flow of Work & ADHD Focus State (per-member, within a workspace)
CREATE TABLE IF NOT EXISTS work_flow (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    active_task TEXT DEFAULT '',
    status TEXT DEFAULT 'idle' CHECK (status IN ('idle', 'focusing', 'break', 'completed')),
    adhd_lock_active BOOLEAN DEFAULT FALSE,
    lock_mode TEXT DEFAULT 'soft' CHECK (lock_mode IN ('soft', 'strict')),
    allowed_apps TEXT[] DEFAULT ARRAY['code.exe', 'teams.exe', 'outlook.exe'],
    session_start_time TIMESTAMP WITH TIME ZONE,
    last_heartbeat TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(workspace_id, user_id)
);

-- 3. Scheduled Reminders
CREATE TABLE IF NOT EXISTS reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    note_id UUID REFERENCES sticky_notes(id) ON DELETE SET NULL,
    message TEXT NOT NULL,
    interval_minutes INTEGER DEFAULT 30,
    next_trigger_at TIMESTAMP WITH TIME ZONE NOT NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'snoozed', 'dismissed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Realtime Publication
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;
END $$;

ALTER PUBLICATION supabase_realtime ADD TABLE sticky_notes;
ALTER PUBLICATION supabase_realtime ADD TABLE work_flow;
ALTER PUBLICATION supabase_realtime ADD TABLE reminders;
ALTER PUBLICATION supabase_realtime ADD TABLE workspace_members;

-- ==============================================================================
-- 3a. Row-Level Security (RLS) & Helper Functions
-- ==============================================================================

ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE sticky_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_flow ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;

-- Helper: is the requesting user a member of this workspace?
CREATE OR REPLACE FUNCTION is_workspace_member(ws_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM workspace_members
    WHERE workspace_id = ws_id AND user_id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Workspaces Policies
CREATE POLICY "members can view their workspaces" ON workspaces
  FOR SELECT USING (
    host_id = auth.uid() OR is_workspace_member(id)
  );

CREATE POLICY "hosts can create workspaces" ON workspaces
  FOR INSERT WITH CHECK (
    host_id = auth.uid()
  );

CREATE POLICY "hosts can update their workspaces" ON workspaces
  FOR UPDATE USING (
    host_id = auth.uid()
  );

CREATE POLICY "hosts can delete their workspaces" ON workspaces
  FOR DELETE USING (
    host_id = auth.uid()
  );

-- Workspace Members Policies
CREATE POLICY "members can view membership" ON workspace_members
  FOR SELECT USING (
    is_workspace_member(workspace_id)
  );

CREATE POLICY "host or member self-join manages membership" ON workspace_members
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM workspaces WHERE id = workspace_id AND host_id = auth.uid())
    OR user_id = auth.uid()
  );

CREATE POLICY "host can delete members" ON workspace_members
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM workspaces WHERE id = workspace_id AND host_id = auth.uid())
    OR user_id = auth.uid()
  );

-- Sticky Notes Policies
CREATE POLICY "members can read notes" ON sticky_notes
  FOR SELECT USING (is_workspace_member(workspace_id));

CREATE POLICY "members can insert notes" ON sticky_notes
  FOR INSERT WITH CHECK (is_workspace_member(workspace_id));

CREATE POLICY "members can update notes" ON sticky_notes
  FOR UPDATE USING (is_workspace_member(workspace_id));

CREATE POLICY "members can delete notes" ON sticky_notes
  FOR DELETE USING (is_workspace_member(workspace_id));

-- Work Flow Policies
CREATE POLICY "members can read workflow" ON work_flow
  FOR SELECT USING (is_workspace_member(workspace_id));

CREATE POLICY "members can insert workflow" ON work_flow
  FOR INSERT WITH CHECK (is_workspace_member(workspace_id));

CREATE POLICY "members can update their workflow" ON work_flow
  FOR UPDATE USING (is_workspace_member(workspace_id));

-- Reminders Policies
CREATE POLICY "members can read reminders" ON reminders
  FOR SELECT USING (is_workspace_member(workspace_id));

CREATE POLICY "members can insert reminders" ON reminders
  FOR INSERT WITH CHECK (is_workspace_member(workspace_id));

CREATE POLICY "members can update reminders" ON reminders
  FOR UPDATE USING (is_workspace_member(workspace_id));

CREATE POLICY "members can delete reminders" ON reminders
  FOR DELETE USING (is_workspace_member(workspace_id));

-- Auto-membership trigger: when a workspace is created, automatically insert host as owner
CREATE OR REPLACE FUNCTION handle_new_workspace()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO workspace_members (workspace_id, user_id, role)
  VALUES (NEW.id, NEW.host_id, 'owner')
  ON CONFLICT (workspace_id, user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_workspace_created ON workspaces;
CREATE TRIGGER on_workspace_created
  AFTER INSERT ON workspaces
  FOR EACH ROW EXECUTE FUNCTION handle_new_workspace();

-- Auto-update updated_at and updated_by on sticky_notes
CREATE OR REPLACE FUNCTION handle_sticky_note_update()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  NEW.updated_by = auth.uid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_sticky_note_updated ON sticky_notes;
CREATE TRIGGER on_sticky_note_updated
  BEFORE UPDATE ON sticky_notes
  FOR EACH ROW EXECUTE FUNCTION handle_sticky_note_update();
