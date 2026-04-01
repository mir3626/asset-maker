import { supabase } from "../lib/supabase";

interface SaveAssetRecordInput {
  prompt: string;
  storagePath: string;
  width?: number;
  height?: number;
}

interface UserAssetRecord {
  id: string;
  prompt: string;
  storagePath: string;
  createdAt: string;
}

export async function saveAssetRecord(
  userId: string,
  data: SaveAssetRecordInput,
): Promise<string | null> {
  if (!supabase) {
    return null;
  }

  const { data: record, error } = await supabase
    .from("assets")
    .insert({
      user_id: userId,
      prompt: data.prompt,
      storage_path: data.storagePath,
    } as any)
    .select("id")
    .single();

  if (error) {
    throw error;
  }

  return (record as { id: string } | null)?.id ?? null;
}

export async function getUserAssets(userId: string): Promise<UserAssetRecord[]> {
  if (!supabase) {
    return [];
  }

  const { data, error } = (await supabase
    .from("assets")
    .select("id, prompt, storage_path, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })) as any;

  if (error) {
    throw error;
  }

  return ((data ?? []) as Array<{
    id: string;
    prompt: string;
    storage_path: string;
    created_at: string;
  }>).map((item) => ({
    id: item.id,
    prompt: item.prompt,
    storagePath: item.storage_path,
    createdAt: item.created_at,
  }));
}

export async function deleteAssetRecord(id: string): Promise<void> {
  if (!supabase) {
    return;
  }

  const { error } = await supabase.from("assets").delete().eq("id", id);

  if (error) {
    throw error;
  }
}
