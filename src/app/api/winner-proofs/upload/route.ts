import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/authorization";
import { getSupabaseServerClient } from "@/lib/supabase-server";

const BUCKET = "winner-proofs";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase storage not configured." }, { status: 500 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file is required." }, { status: 400 });
  }

  const extension = file.name.includes(".") ? file.name.split(".").pop() : "png";
  const safeExt = (extension ?? "png").toLowerCase();
  const path = `${user.userId}/${Date.now()}-${crypto.randomUUID()}.${safeExt}`;

  const bytes = await file.arrayBuffer();
  const { error } = await supabase.storage.from(BUCKET).upload(path, bytes, {
    contentType: file.type || "application/octet-stream",
    upsert: false,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return NextResponse.json({ path, fileUrl: publicData.publicUrl }, { status: 200 });
}
