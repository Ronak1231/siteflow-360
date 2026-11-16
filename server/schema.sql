CREATE TABLE IF NOT EXISTS demo_workspaces (
  id uuid PRIMARY KEY,
  project jsonb,
  users jsonb,
  last_activity timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS demo_workspaces_last_activity_idx
  ON demo_workspaces (last_activity);
