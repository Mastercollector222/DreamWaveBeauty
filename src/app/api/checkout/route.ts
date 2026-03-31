import { headers } from "next/headers";
import Stripe from "stripe";

type CheckoutItem = {
  slug: string;
  name: string;
  price: number;
  quantity: number;
};

type CheckoutRequestBody = {
  userId?: string;
  email?: string | null;
  items?: CheckoutItem[];
};

const getBaseUrl = async () => {
  const headerStore = await headers();
  const origin = headerStore.get("origin");

  if (origin) {
    return origin;
  }

  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") ?? "https";

  if (host) {
    return `${proto}://${host}`;
  }

  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
};

export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    return Response.json({ error: "Stripe is not configured." }, { status: 500 });
  }

  const body = (await request.json()) as CheckoutRequestBody;
  const userId = body.userId?.trim();
  const email = body.email ?? undefined;
  const items = Array.isArray(body.items) ? body.items : [];

  if (!userId || items.length === 0) {
    return Response.json({ error: "Missing checkout details." }, { status: 400 });
  }

  const lineItems = items
    .filter((item) => item.quantity > 0 && item.price > 0)
    .map((item) => ({
      quantity: item.quantity,
      price_data: {
        currency: "usd",
        product_data: {
          name: item.name,
          metadata: {
            slug: item.slug,
          },
        },
        unit_amount: Math.round(item.price * 100),
      },
    }));

  if (lineItems.length === 0) {
    return Response.json({ error: "No valid items found." }, { status: 400 });
  }

  const stripe = new Stripe(secretKey);
  const baseUrl = await getBaseUrl();

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: email,
    client_reference_id: userId,
    metadata: {
      userId,
    },
    line_items: lineItems,
    success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/cart?checkout=cancelled`,
  });

  return Response.json({
    url: session.url,
    sessionId: session.id,
  });
}
