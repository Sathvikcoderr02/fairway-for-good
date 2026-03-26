import { NextResponse } from "next/server";

import { isAdminUser } from "@/lib/authorization";
import { deleteAdminCharity, updateAdminCharity } from "@/lib/platform-data";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminUser())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = (await request.json()) as Partial<{
      name: string;
      slug: string;
      description: string;
      events: string;
      is_featured: boolean;
    }>;
    const charity = await updateAdminCharity(id, body);
    return NextResponse.json({ charity }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update charity.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminUser())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    await deleteAdminCharity(id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not delete charity.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
