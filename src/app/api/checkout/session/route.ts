import Stripe from "stripe";

type SessionLineItem = {
  slug: string;
  name: string;
  price: number;
  quantity: number;
  lineTotal: number;
};

export async function GET(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    return Response.json({ error: "Stripe is not configured." }, { status: 500 });
  }

  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session_id");

  if (!sessionId) {
    return Response.json({ error: "Missing session_id." }, { status: 400 });
  }

  const stripe = new Stripe(secretKey);
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["line_items"],
  });

  if (session.payment_status !== "paid") {
    return Response.json(
      {
        error: "Payment is not completed.",
        paymentStatus: session.payment_status,
      },
      { status: 400 },
    );
  }

  const resolveSlug = (item: Stripe.LineItem) => {
    const product = item.price?.product;
    if (product && typeof product !== "string" && "metadata" in product) {
      return product.metadata?.slug ?? item.description ?? "item";
    }

    return item.description ?? "item";
  };

  const lineItems = (session.line_items?.data ?? []).map((item): SessionLineItem => ({
    slug: resolveSlug(item),
    name: item.description ?? "Item",
    price: (item.price?.unit_amount ?? 0) / 100,
    quantity: item.quantity ?? 1,
    lineTotal: (item.amount_total ?? 0) / 100,
  }));

  return Response.json({
    sessionId: session.id,
    paymentStatus: session.payment_status,
    amountSubtotal: (session.amount_subtotal ?? 0) / 100,
    amountTotal: (session.amount_total ?? 0) / 100,
    customerEmail: session.customer_details?.email ?? session.customer_email ?? null,
    userId: session.client_reference_id ?? session.metadata?.userId ?? null,
    items: lineItems,
  });
}
