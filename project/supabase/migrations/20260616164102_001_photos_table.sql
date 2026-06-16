-- Photos table for event photo sharing
CREATE TABLE IF NOT EXISTS photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now() NOT NULL,
  image_url text NOT NULL,
  approved boolean DEFAULT true NOT NULL
);

-- Enable RLS
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;

-- RLS Policies: All photos are publicly viewable (approved ones only)
CREATE POLICY "photos_select_public" ON photos FOR SELECT
  USING (approved = true);

-- Allow anyone to insert photos (guests uploading)
CREATE POLICY "photos_insert_public" ON photos FOR INSERT
  WITH CHECK (true);

-- Allow anyone to update photos (for moderation - in production you'd restrict this)
CREATE POLICY "photos_update_public" ON photos FOR UPDATE
  USING (true) WITH CHECK (true);

-- Allow anyone to delete photos (for moderation - in production you'd restrict this)
CREATE POLICY "photos_delete_public" ON photos FOR DELETE
  USING (true);

-- Index for sorting by created_at
CREATE INDEX photos_created_at_idx ON photos(created_at DESC);