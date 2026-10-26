export interface GeocodeResult {
  postcode: string;
  lat: number;
  lng: number;
  city: string;
  region?: string;
}

/**
 * Geocodes a UK postcode using the free, official open API (api.postcodes.io).
 * Zero API keys or external billing required.
 */
export async function geocodeUkPostcode(postcode: string): Promise<GeocodeResult | null> {
  const cleanPostcode = postcode.trim().replace(/\s+/g, "").toUpperCase();
  if (!cleanPostcode || cleanPostcode.length < 5) {
    return null;
  }

  try {
    const res = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(cleanPostcode)}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      next: { revalidate: 86400 }, // Cache coordinates for 24 hours
    });

    if (!res.ok) {
      return null;
    }

    const data = await res.json();
    if (data.status === 200 && data.result) {
      return {
        postcode: data.result.postcode,
        lat: data.result.latitude,
        lng: data.result.longitude,
        city: data.result.parish || data.result.admin_district || data.result.region || "UK",
        region: data.result.region,
      };
    }

    return null;
  } catch (error) {
    console.error("Geocoding failed for postcode:", postcode, error);
    return null;
  }
}
