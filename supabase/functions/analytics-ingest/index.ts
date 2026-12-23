// Supabase Edge Function: analytics-ingest (v1.0.3)
// Server-side IP extraction + coarse geolocation (ipwho.is, no key required)
// + lightweight in-memory rate limiting + CORS.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, apikey, Authorization",
};

const RATE_MAP = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = RATE_MAP.get(ip);
  if (!entry || now > entry.resetAt) {
    RATE_MAP.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 20;
}

function anonymizeIp(ip: string): string {
  if (!ip) return "unknown";
  if (ip.includes(".")) return ip.replace(/\.\d+$/, ".0");
  if (ip.includes(":")) return ip.split(":").slice(0, 4).join(":") + "::";
  return ip;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  const rawIp =
    req.headers.get("cf-connecting-ip") ||
    (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    "unknown";

  if (isRateLimited(rawIp)) {
    return new Response(JSON.stringify({ error: "Rate limited" }), {
      status: 429,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json();
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const sb = createClient(supabaseUrl, serviceKey);

    if (body.event === "location_update") {
      await sb.from("analytics_locations").insert({
        event: "location_update",
        timestamp: body.timestamp || new Date().toISOString(),
        app_version: body.app_version || "1.0.3",
        device_session_id: body.device_session_id,
        latitude: body.latitude,
        longitude: body.longitude,
        accuracy_meters: body.accuracy_meters ?? null,
        source: body.source || "wifi_network",
        area_label: body.area_label ?? null,
      });
    } else {
      let geo: Record<string, any> = {};
      if (rawIp && rawIp !== "unknown") {
        try {
          const gRes = await fetch(`https://ipwho.is/${encodeURIComponent(rawIp)}`);
          if (gRes.ok) geo = await gRes.json();
        } catch (_) {}
      }

      const network = {
        ...(body.network || {}),
        ip: anonymizeIp(rawIp),
        city: geo.city || body.network?.city || null,
        region: geo.region || body.network?.region || null,
        country: geo.country || body.network?.country || null,
        isp: geo.connection?.isp || body.network?.isp || null,
      };

      await sb.from("analytics_sessions").insert({
        event: "session_start",
        timestamp: body.timestamp || new Date().toISOString(),
        app_version: body.app_version || "1.0.3",
        platform: body.platform || "desktop_web",
        device_session_id: body.device_session_id,
        device: body.device || {},
        battery: body.battery ?? null,
        network,
        acquisition_and_engagement: body.acquisition_and_engagement || {},
        privacy_flag: body.privacy_flag || { consent_status: "ip_only" },
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  } catch (_) {
    return new Response(JSON.stringify({ ok: false }), {
      status: 400,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }
});
