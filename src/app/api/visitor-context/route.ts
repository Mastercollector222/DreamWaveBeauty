import { headers } from "next/headers";

const clean = (value: string | null) => {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const getIpAddress = (forwardedFor: string | null, realIp: string | null) => {
  const forwarded = clean(forwardedFor);
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? null;
  }

  return clean(realIp);
};

export async function GET() {
  const headerStore = await headers();
  const country = clean(headerStore.get("x-vercel-ip-country") ?? headerStore.get("cf-ipcountry"));
  const region = clean(headerStore.get("x-vercel-ip-country-region"));
  const city = clean(headerStore.get("x-vercel-ip-city"));
  const ipAddress = getIpAddress(
    headerStore.get("x-forwarded-for"),
    headerStore.get("x-real-ip"),
  );

  return Response.json({
    country,
    region,
    city,
    ipAddress,
  });
}
