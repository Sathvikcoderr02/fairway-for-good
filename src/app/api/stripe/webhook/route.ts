import { NextResponse } from "next/server";
import Stripe from "stripe";

import { env, hasStripeEnv } from "@/lib/env";
import { queueEmailNotification } from "@/lib/notifications";
import { getSupabaseServerClient } from "@/lib/supabase-server";

function getStripeClient() {
  if (!hasStripeEnv()) return null;
  return new Stripe(env.stripeSecretKey);
}

export async function POST(request: Request) {
  const stripe = getStripeClient();
  if (!stripe || !env.stripeWebhookSecret) {
    return NextResponse.json(
      { error: "Stripe is not configured. Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET." },
      { status: 500 },
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe signature." }, { status: 400 });
  }

  const body = await request.text();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, env.stripeWebhookSecret);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid webhook signature.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data: existing } = await supabase.from("webhook_events").select("id").eq("event_id", event.id).maybeSingle();
    if (existing) {
      return NextResponse.json({ received: true, duplicate: true }, { status: 200 });
    }
    await supabase.from("webhook_events").insert({
      provider: "stripe",
      event_id: event.id,
      event_type: event.type,
      payload: event as unknown as Record<string, unknown>,
    });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.user_id;
      const plan = session.metadata?.plan;
      const subscriptionId = typeof session.subscription === "string" ? session.subscription : null;
      const customerId = typeof session.customer === "string" ? session.customer : null;
      if (supabase && userId && plan && subscriptionId) {
        await supabase.from("subscriptions").upsert(
          {
            user_id: userId,
            plan,
            status: "active",
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
          },
          { onConflict: "user_id" },
        );
        await queueEmailNotification(userId, "subscription_started", { plan });
      }
      break;
    }
    case "customer.subscription.updated": {
      const subscription = event.data.object as Stripe.Subscription;
      const periodEnd = subscription.items.data[0]?.current_period_end ?? null;
      if (supabase) {
        await supabase
          .from("subscriptions")
          .update({
            status: subscription.status === "active" ? "active" : subscription.status === "past_due" ? "past_due" : "inactive",
            renewal_date: periodEnd ? new Date(periodEnd * 1000).toISOString().slice(0, 10) : null,
          })
          .eq("stripe_subscription_id", subscription.id);
      }
      break;
    }
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      if (supabase) {
        await supabase.from("subscriptions").update({ status: "canceled" }).eq("stripe_subscription_id", subscription.id);
      }
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true }, { status: 200 });
}
