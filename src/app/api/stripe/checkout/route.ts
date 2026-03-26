import { NextResponse } from "next/server";
import Stripe from "stripe";

import { getSessionUser } from "@/lib/authorization";
import { env, hasStripeEnv } from "@/lib/env";

function getStripeClient() {
  if (!hasStripeEnv()) return null;
  return new Stripe(env.stripeSecretKey);
}

export async function POST(request: Request) {
  const stripe = getStripeClient();
  if (!stripe) {
    return NextResponse.json({ error: "Stripe is not configured." }, { status: 500 });
  }

  const body = (await request.json()) as { plan?: "monthly" | "yearly"; email?: string };
  if (!body.plan || !body.email) {
    return NextResponse.json({ error: "plan and email are required." }, { status: 400 });
  }

  const user = await getSessionUser();
  if (!user.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const unitAmount = body.plan === "yearly" ? 49900 : 4900;
  const interval = body.plan === "yearly" ? "year" : "month";
  const origin = request.headers.get("origin") ?? "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer_email: body.email,
    line_items: [
      {
        price_data: {
          currency: "usd",
          unit_amount: unitAmount,
          recurring: { interval },
          product_data: {
            name: `Golf Charity ${body.plan} plan`,
          },
        },
        quantity: 1,
      },
    ],
    metadata: {
      user_id: user.userId,
      plan: body.plan,
    },
    success_url: `${origin}/dashboard?checkout=success`,
    cancel_url: `${origin}/signup?checkout=cancelled`,
  });

  return NextResponse.json({ url: session.url }, { status: 200 });
}
