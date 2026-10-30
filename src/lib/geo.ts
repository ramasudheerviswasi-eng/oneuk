export interface GeocodeResult {
  postcode: string;
  lat: number;
  lng: number;
  city: string;
  region?: string;
}

/**
 * Checks if a string matches standard UK postcode or outcode format
 * e.g. "SW1A 1AA", "SW1A", "SW1", "E1", "E1 6AN", "M1", "CR0", "EC1A 1BB"
 */
export function isUkPostcodePattern(text: string): boolean {
  if (!text) return false;
  const clean = text.trim().replace(/\s+/g, "").toUpperCase();
  const ukPostcodeRegex = /^[A-Z]{1,2}[0-9][A-Z0-9]?([0-9][A-Z]{2})?$/;
  return ukPostcodeRegex.test(clean);
}

/**
 * Automatically formats a UK postcode with standard space separation (e.g. "SW1A1AA" -> "SW1A 1AA")
 */
export function formatUkPostcode(raw: string): string {
  if (!raw) return "";
  const clean = raw.trim().replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  if (clean.length > 7) {
    return formatUkPostcode(clean.slice(0, 7));
  }
  // Full UK postcode pattern without space (5-7 chars)
  if (clean.length >= 5 && /^[A-Z]{1,2}[0-9][A-Z0-9]?[0-9][A-Z]{2}$/.test(clean)) {
    const outward = clean.slice(0, -3);
    const inward = clean.slice(-3);
    return `${outward} ${inward}`;
  }
  return clean;
}

/**
 * Geocodes a UK postcode or area outcode using the free, official open API (api.postcodes.io).
 * Employs a 3-tier fallback:
 * 1. Exact full postcode match (/postcodes/{code})
 * 2. Postal outcode / district match (/outcodes/{code})
 * 3. Partial autocomplete search (/postcodes?q={code}&limit=1)
 */
export async function geocodeUkPostcode(postcode: string): Promise<GeocodeResult | null> {
  const cleanPostcode = postcode.trim().replace(/\s+/g, "").toUpperCase();
  if (!cleanPostcode || cleanPostcode.length < 2 || !isUkPostcodePattern(cleanPostcode)) {
    return null;
  }

  try {
    // 1. Try exact full postcode endpoint
    const fullRes = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(cleanPostcode)}`, {
      method: "GET",
      headers: { Accept: "application/json" },
    });

    const fullData = await fullRes.json();
    if (fullRes.ok && fullData.status === 200 && fullData.result) {
      return {
        postcode: fullData.result.postcode,
        lat: fullData.result.latitude,
        lng: fullData.result.longitude,
        city: fullData.result.parish || fullData.result.admin_district || fullData.result.region || "UK",
        region: fullData.result.region,
      };
    }

    // Check terminated postcode fallback (postcodes.io returns 404 with terminated object)
    if (fullData?.terminated) {
      return {
        postcode: fullData.terminated.postcode,
        lat: fullData.terminated.latitude,
        lng: fullData.terminated.longitude,
        city: "UK",
      };
    }

    // 2. Try direct outcode (area / district) endpoint
    const outcodeRes = await fetch(`https://api.postcodes.io/outcodes/${encodeURIComponent(cleanPostcode)}`, {
      method: "GET",
      headers: { Accept: "application/json" },
    });

    if (outcodeRes.ok) {
      const outData = await outcodeRes.json();
      if (outData.status === 200 && outData.result) {
        const district = Array.isArray(outData.result.admin_district)
          ? outData.result.admin_district[0]
          : outData.result.admin_district;
        return {
          postcode: outData.result.outcode,
          lat: outData.result.latitude,
          lng: outData.result.longitude,
          city: district || outData.result.country?.[0] || "UK",
          region: outData.result.country?.[0],
        };
      }
    }

    // 3. Extracted outcode (for full postcodes where only district centroid is known, e.g. B11AA -> B1)
    if (cleanPostcode.length > 4) {
      const extractedOutcode = cleanPostcode.slice(0, -3);
      const extRes = await fetch(`https://api.postcodes.io/outcodes/${encodeURIComponent(extractedOutcode)}`, {
        method: "GET",
        headers: { Accept: "application/json" },
      });

      if (extRes.ok) {
        const extData = await extRes.json();
        if (extData.status === 200 && extData.result) {
          const district = Array.isArray(extData.result.admin_district)
            ? extData.result.admin_district[0]
            : extData.result.admin_district;
          return {
            postcode: cleanPostcode,
            lat: extData.result.latitude,
            lng: extData.result.longitude,
            city: district || extData.result.country?.[0] || "UK",
            region: extData.result.country?.[0],
          };
        }
      }
    }

    // 4. Fallback: Query autocomplete endpoint (e.g. SW1, EC1, etc.)
    const queryRes = await fetch(`https://api.postcodes.io/postcodes?q=${encodeURIComponent(cleanPostcode)}&limit=1`, {
      method: "GET",
      headers: { Accept: "application/json" },
    });

    if (queryRes.ok) {
      const qData = await queryRes.json();
      if (qData.status === 200 && qData.result && qData.result.length > 0) {
        const r = qData.result[0];
        return {
          postcode: r.postcode,
          lat: r.latitude,
          lng: r.longitude,
          city: r.parish || r.admin_district || r.region || "UK",
          region: r.region,
        };
      }
    }

    return null;
  } catch (error) {
    console.error("Geocoding failed for postcode:", postcode, error);
    return null;
  }
}
