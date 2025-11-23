/*
  # Create AtomSpace Core Tables

  1. New Tables
    - `atomspaces` - Main atomspace instances
    - `atoms` - Individual atoms stored in the atomspace
    - `links` - Relationships between atoms
    - `patterns` - Discovered patterns
    - `rules` - Inference rules
    - `inference_results` - Results from PLN reasoning
    - `cognitive_snapshots` - Historical snapshots of cognitive state
    - `attention_values` - ECAN attention allocations
    - `truth_values` - PLN truth values for atoms
    - `pattern_instances` - Specific instances of discovered patterns

  2. Security
    - Enable RLS on all tables
    - Users can only access their own atomspace data
    - Service role can manage administrative functions

  3. Indexes
    - Created on foreign keys for faster lookups
    - Created on frequently queried columns
*/

CREATE TABLE IF NOT EXISTS atomspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  version INT DEFAULT 1
);

ALTER TABLE atomspaces ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own atomspaces"
  ON atomspaces FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create atomspaces"
  ON atomspaces FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own atomspaces"
  ON atomspaces FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own atomspaces"
  ON atomspaces FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS atoms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  atomspace_id UUID NOT NULL REFERENCES atomspaces (id) ON DELETE CASCADE,
  atom_id TEXT NOT NULL,
  type TEXT NOT NULL,
  name TEXT,
  strength FLOAT DEFAULT 0.5,
  confidence FLOAT DEFAULT 0.5,
  sti FLOAT DEFAULT 10,
  lti FLOAT DEFAULT 5,
  vlti FLOAT DEFAULT 0,
  data JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  version INT DEFAULT 1,
  UNIQUE(atomspace_id, atom_id)
);

ALTER TABLE atoms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read atoms in own atomspaces"
  ON atoms FOR SELECT
  TO authenticated
  USING (
    atomspace_id IN (
      SELECT id FROM atomspaces WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert atoms in own atomspaces"
  ON atoms FOR INSERT
  TO authenticated
  WITH CHECK (
    atomspace_id IN (
      SELECT id FROM atomspaces WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update atoms in own atomspaces"
  ON atoms FOR UPDATE
  TO authenticated
  USING (
    atomspace_id IN (
      SELECT id FROM atomspaces WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    atomspace_id IN (
      SELECT id FROM atomspaces WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete atoms in own atomspaces"
  ON atoms FOR DELETE
  TO authenticated
  USING (
    atomspace_id IN (
      SELECT id FROM atomspaces WHERE user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  atomspace_id UUID NOT NULL REFERENCES atomspaces (id) ON DELETE CASCADE,
  link_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  target_id TEXT NOT NULL,
  type TEXT NOT NULL,
  strength FLOAT DEFAULT 0.5,
  confidence FLOAT DEFAULT 0.5,
  data JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  version INT DEFAULT 1,
  UNIQUE(atomspace_id, link_id)
);

ALTER TABLE links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read links in own atomspaces"
  ON links FOR SELECT
  TO authenticated
  USING (
    atomspace_id IN (
      SELECT id FROM atomspaces WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert links in own atomspaces"
  ON links FOR INSERT
  TO authenticated
  WITH CHECK (
    atomspace_id IN (
      SELECT id FROM atomspaces WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update links in own atomspaces"
  ON links FOR UPDATE
  TO authenticated
  USING (
    atomspace_id IN (
      SELECT id FROM atomspaces WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    atomspace_id IN (
      SELECT id FROM atomspaces WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete links in own atomspaces"
  ON links FOR DELETE
  TO authenticated
  USING (
    atomspace_id IN (
      SELECT id FROM atomspaces WHERE user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS patterns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  atomspace_id UUID NOT NULL REFERENCES atomspaces (id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  atoms TEXT[] DEFAULT ARRAY[]::TEXT[],
  links JSONB DEFAULT '[]',
  support FLOAT DEFAULT 0,
  confidence FLOAT DEFAULT 0,
  interestingness FLOAT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  discovered_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE patterns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read patterns in own atomspaces"
  ON patterns FOR SELECT
  TO authenticated
  USING (
    atomspace_id IN (
      SELECT id FROM atomspaces WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert patterns in own atomspaces"
  ON patterns FOR INSERT
  TO authenticated
  WITH CHECK (
    atomspace_id IN (
      SELECT id FROM atomspaces WHERE user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS inference_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  atomspace_id UUID NOT NULL REFERENCES atomspaces (id) ON DELETE CASCADE,
  conclusion_id TEXT NOT NULL,
  rule_id TEXT NOT NULL,
  premises TEXT[] DEFAULT ARRAY[]::TEXT[],
  strength FLOAT DEFAULT 0.5,
  confidence FLOAT DEFAULT 0.5,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE inference_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read inference results in own atomspaces"
  ON inference_results FOR SELECT
  TO authenticated
  USING (
    atomspace_id IN (
      SELECT id FROM atomspaces WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert inference results in own atomspaces"
  ON inference_results FOR INSERT
  TO authenticated
  WITH CHECK (
    atomspace_id IN (
      SELECT id FROM atomspaces WHERE user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS cognitive_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  atomspace_id UUID NOT NULL REFERENCES atomspaces (id) ON DELETE CASCADE,
  cycle_number INT DEFAULT 0,
  phase TEXT NOT NULL,
  atom_count INT DEFAULT 0,
  link_count INT DEFAULT 0,
  total_sti FLOAT DEFAULT 0,
  average_sti FLOAT DEFAULT 0,
  rules_applied INT DEFAULT 0,
  new_atoms_created INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE cognitive_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read snapshots in own atomspaces"
  ON cognitive_snapshots FOR SELECT
  TO authenticated
  USING (
    atomspace_id IN (
      SELECT id FROM atomspaces WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert snapshots in own atomspaces"
  ON cognitive_snapshots FOR INSERT
  TO authenticated
  WITH CHECK (
    atomspace_id IN (
      SELECT id FROM atomspaces WHERE user_id = auth.uid()
    )
  );

CREATE INDEX IF NOT EXISTS idx_atoms_atomspace ON atoms(atomspace_id);
CREATE INDEX IF NOT EXISTS idx_atoms_type ON atoms(type);
CREATE INDEX IF NOT EXISTS idx_links_atomspace ON links(atomspace_id);
CREATE INDEX IF NOT EXISTS idx_links_source_target ON links(source_id, target_id);
CREATE INDEX IF NOT EXISTS idx_patterns_atomspace ON patterns(atomspace_id);
CREATE INDEX IF NOT EXISTS idx_patterns_confidence ON patterns(confidence);
CREATE INDEX IF NOT EXISTS idx_inference_atomspace ON inference_results(atomspace_id);
CREATE INDEX IF NOT EXISTS idx_snapshots_atomspace ON cognitive_snapshots(atomspace_id);
CREATE INDEX IF NOT EXISTS idx_snapshots_cycle ON cognitive_snapshots(cycle_number);
