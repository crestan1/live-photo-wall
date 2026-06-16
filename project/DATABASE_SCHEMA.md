# Database Schema Reference

Below is the complete SQL schema for the Event Photo Wall application. You can paste this directly into your Supabase SQL editor.

## Photos Table

```sql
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

-- Allow anyone to update photos (for moderation)
CREATE POLICY "photos_update_public" ON photos FOR UPDATE
  USING (true) WITH CHECK (true);

-- Allow anyone to delete photos (for moderation)
CREATE POLICY "photos_delete_public" ON photos FOR DELETE
  USING (true);

-- Index for sorting by created_at
CREATE INDEX photos_created_at_idx ON photos(created_at DESC);
```

## Storage Bucket Setup

```sql
-- Create the party-gallery storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES (gen_random_uuid(), 'party-gallery', true);

-- Allow anyone to upload files to party-gallery
CREATE POLICY "storage_upload_public" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'party-gallery');

-- Allow anyone to read files from party-gallery
CREATE POLICY "storage_read_public" ON storage.objects FOR SELECT
  USING (bucket_id = 'party-gallery');
```

## Enable Realtime

You also need to enable realtime for the `photos` table. Run this in Supabase:

```sql
-- Enable realtime for photos table
ALTER PUBLICATION supabase_realtime ADD TABLE photos;
```

## PUBLIC
-- Allow anyone to insert photos (guests uploading)
CREATE POLICY "photos_insert_public" ON photos 
FOR INSERT 
TO anon 
WITH CHECK (true);