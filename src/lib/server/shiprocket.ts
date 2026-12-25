const SHIPROCKET_BASE = "https://apiv2.shiprocket.in/v1/external";

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getShiprocketToken(): Promise<string | null> {
  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;
  if (!email || !password) return null;

  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  try {
    const res = await fetch(`${SHIPROCKET_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { token?: string };
    if (!data.token) return null;
    // Cache token for 9 days (Shiprocket tokens last ~10 days)
    cachedToken = {
      token: data.token,
      expiresAt: Date.now() + 9 * 24 * 60 * 60 * 1000,
    };
    return data.token;
  } catch {
    return null;
  }
}

export interface PinServiceabilityResult {
  ok: true;
  serviceable: boolean;
  source: "SHIPROCKET_LIVE" | "ESTIMATED";
  pinCode: string;
  hub: string;
  codAvailable: boolean;
  upiAvailable: boolean;
  etaDays: string;
  courierName?: string;
  message: string;
}

export async function checkShiprocketServiceability(
  pinCode: string
): Promise<PinServiceabilityResult> {
  const pickupPostcode = process.env.SHIPROCKET_PICKUP_PINCODE || "400050";
  const token = await getShiprocketToken();

  if (token) {
    try {
      const url = new URL(`${SHIPROCKET_BASE}/courier/serviceability/`);
      url.searchParams.set("pickup_postcode", pickupPostcode);
      url.searchParams.set("delivery_postcode", pinCode);
      url.searchParams.set("weight", "0.5");
      url.searchParams.set("cod", "1");

      const res = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const json = (await res.json()) as {
          data?: {
            available_courier_companies?: Array<{
              courier_name?: string;
              etd?: string;
              cod?: number;
              estimated_delivery_days?: string;
            }>;
          };
        };
        const companies = json.data?.available_courier_companies ?? [];
        if (companies.length > 0) {
          const fastest = companies[0];
          const codAvailable = companies.some((c) => Number(c.cod) === 1);
          const eta = fastest.estimated_delivery_days
            ? `${fastest.estimated_delivery_days} business days`
            : fastest.etd || "3–5 business days";
          return {
            ok: true,
            serviceable: true,
            source: "SHIPROCKET_LIVE",
            pinCode,
            hub: pickupPostcode === "560038" ? "Bengaluru Hub" : "Mumbai Hub",
            codAvailable,
            upiAvailable: true,
            etaDays: eta,
            courierName: fastest.courier_name,
            message: `Delivery in ${eta} via ${fastest.courier_name || "express courier"}. ${
              codAvailable ? "COD & UPI eligible." : "Prepaid UPI/Card only."
            }`,
          };
        }
        return {
          ok: true,
          serviceable: false,
          source: "SHIPROCKET_LIVE",
          pinCode,
          hub: "Mumbai Hub",
          codAvailable: false,
          upiAvailable: false,
          etaDays: "Unavailable",
          message: `Sorry, PIN ${pinCode} is currently outside our courier network.`,
        };
      }
    } catch {
      // fall through to estimator
    }
  }

  // Fallback India hub estimator when Shiprocket env credentials aren't configured yet
  const prefix = pinCode[0];
  const isMetro = ["1", "4", "5", "6"].includes(prefix);
  const hub = ["5", "6"].includes(prefix) ? "Bengaluru Hub" : "Mumbai Hub";
  const etaDays = isMetro ? "2–3 business days" : "4–6 business days";

  return {
    ok: true,
    serviceable: true,
    source: "ESTIMATED",
    pinCode,
    hub,
    codAvailable: true,
    upiAvailable: true,
    etaDays,
    message: `${isMetro ? "Express" : "Standard"} delivery in ${etaDays} from ${hub}. COD & UPI eligible.`,
  };
}
