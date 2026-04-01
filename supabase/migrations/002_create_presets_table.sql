-- Preset system: reusable generation configurations per user
CREATE TABLE IF NOT EXISTS public.presets (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text DEFAULT '',
  category text DEFAULT 'general',

  -- Grid settings
  grid_width int NOT NULL DEFAULT 32,
  grid_height int NOT NULL DEFAULT 32,
  output_width int NOT NULL DEFAULT 256,
  output_height int NOT NULL DEFAULT 256,

  -- Prompt template
  prompt_prefix text DEFAULT '',
  prompt_suffix text DEFAULT '',
  negative_prompt text DEFAULT '',

  -- Post-processing
  color_count int DEFAULT 16,
  palette text[] DEFAULT '{}',
  auto_remove_bg boolean DEFAULT false,

  -- Metadata
  tags text[] DEFAULT '{}',
  is_default boolean DEFAULT false,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Row Level Security
ALTER TABLE public.presets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own presets"
  ON public.presets FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own presets"
  ON public.presets FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own presets"
  ON public.presets FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own presets"
  ON public.presets FOR DELETE
  USING (auth.uid() = user_id);

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER presets_updated_at
  BEFORE UPDATE ON public.presets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
