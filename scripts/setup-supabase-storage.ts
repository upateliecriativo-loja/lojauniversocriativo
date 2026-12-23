import "dotenv/config";
import { getSupabaseAdmin, UPLOADS_BUCKET } from "../src/lib/supabase-admin";

async function main() {
  const supabase = getSupabaseAdmin();

  const { data: buckets, error: listError } = await supabase.storage.listBuckets();
  if (listError) throw listError;

  if (buckets.some((b) => b.name === UPLOADS_BUCKET)) {
    console.log(`Bucket "${UPLOADS_BUCKET}" já existe.`);
    return;
  }

  const { error } = await supabase.storage.createBucket(UPLOADS_BUCKET, {
    public: true,
    fileSizeLimit: "20MB",
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
  });
  if (error) throw error;

  console.log(`Bucket "${UPLOADS_BUCKET}" criado com sucesso.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
