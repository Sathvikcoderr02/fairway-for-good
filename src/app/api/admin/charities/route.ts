import { NextResponse } from "next/server";

import { isAdminUser } from "@/lib/authorization";
import { createAdminCharity, listAdminCharities } from "@/lib/platform-data";

export async function GET() {
  if (!(await isAdminUser())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const charities = await listAdminCharities();
  return NextResponse.json({ charities }, { status: 200 });
}

export async function POST(request: Request) {
  if (!(await isAdminUser())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      slug?: string;
      description?: string;
      events?: string;
      is_featured?: boolean;
    };
    if (!body.name || !body.slug) {
      return NextResponse.json({ error: "name and slug are required." }, { status: 400 });
    }

    const charity = await createAdminCharity(body as { name: string; slug: string; description?: string; events?: string; is_featured?: boolean });
    return NextResponse.json({ charity }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create charity.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
