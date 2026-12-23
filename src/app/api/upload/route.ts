import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getSupabaseAdmin, UPLOADS_BUCKET } from "@/lib/supabase-admin";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SIZE_BYTES = 20 * 1024 * 1024; // 20MB — fotos em boa qualidade

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Formato inválido. Envie uma imagem JPG, PNG ou WEBP." },
      { status: 400 },
    );
  }

  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json(
      { error: "Imagem muito grande. O limite é 20MB." },
      { status: 400 },
    );
  }

  const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const fileName = `${crypto.randomUUID()}.${extension}`;

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage
    .from(UPLOADS_BUCKET)
    .upload(fileName, file, { contentType: file.type, upsert: false });

  if (error) {
    return NextResponse.json({ error: "Falha ao enviar a imagem." }, { status: 500 });
  }

  const { data } = supabase.storage.from(UPLOADS_BUCKET).getPublicUrl(fileName);

  return NextResponse.json({ url: data.publicUrl });
}
