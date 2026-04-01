import { supabase } from "../lib/supabase";

const assetBucket = "assets";

export async function uploadAsset(
  userId: string,
  file: Blob,
  fileName: string,
): Promise<string | null> {
  if (!supabase) {
    return null;
  }

  const safeFileName = fileName.replace(/\s+/g, "-");
  const path = `${userId}/${Date.now()}-${safeFileName}`;

  const { data, error } = await supabase.storage
    .from(assetBucket)
    .upload(path, file, { upsert: false });

  if (error) {
    throw error;
  }

  return data?.path ?? null;
}

export async function getAssetUrl(path: string): Promise<string> {
  if (!supabase) {
    return "";
  }

  const { data } = supabase.storage.from(assetBucket).getPublicUrl(path);

  return data.publicUrl;
}

export async function deleteAssetFile(path: string): Promise<void> {
  if (!supabase) {
    return;
  }

  const { error } = await supabase.storage.from(assetBucket).remove([path]);

  if (error) {
    throw error;
  }
}
