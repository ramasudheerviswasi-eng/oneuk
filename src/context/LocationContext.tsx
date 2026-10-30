"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { geocodeUkPostcode } from "@/lib/geo";

export interface UserLocation {
  lat: number;
  lng: number;
  label: string;
  postcode?: string;
  isGps: boolean;
}

interface LocationContextType {
  location: UserLocation | null;
  radiusMiles: number;
  isLoading: boolean;
  error: string | null;
  setRadiusMiles: (radius: number) => void;
  requestGpsLocation: () => Promise<boolean>;
  setManualPostcode: (postcode: string) => Promise<boolean>;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

// Default fallback location: Central London (Westminster)
const DEFAULT_LOCATION: UserLocation = {
  lat: 51.50101,
  lng: -0.141563,
  label: "Westminster, London (SW1A)",
  postcode: "SW1A 1AA",
  isGps: false,
};

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [radiusMiles, setRadiusMilesState] = useState<number>(3.0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Restore saved location from localStorage on initial load
  useEffect(() => {
    const savedLoc = localStorage.getItem("oneuk_user_location");
    const savedRad = localStorage.getItem("oneuk_radius");

    if (savedRad) {
      setRadiusMilesState(parseFloat(savedRad) || 3.0);
    }

    if (savedLoc) {
      try {
        setLocation(JSON.parse(savedLoc));
        setIsLoading(false);
        return;
      } catch {
        // Fall through
      }
    }

    // Default to fallback initially
    setLocation(DEFAULT_LOCATION);
    setIsLoading(false);
  }, []);

  const saveLocation = (loc: UserLocation) => {
    setLocation(loc);
    localStorage.setItem("oneuk_user_location", JSON.stringify(loc));
  };

  const setRadiusMiles = (radius: number) => {
    setRadiusMilesState(radius);
    localStorage.setItem("oneuk_radius", radius.toString());
  };

  // Request native HTML5 browser GPS
  const requestGpsLocation = async (): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setIsLoading(false);
      return false;
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          // Reverse geocode via postcodes.io
          let label = "Current Device Location";
          let postcode: string | undefined = undefined;
          try {
            const res = await fetch(
              `https://api.postcodes.io/postcodes?lon=${lng}&lat=${lat}&limit=1`
            );
            const data = await res.json();
            if (data.status === 200 && data.result && data.result.length > 0) {
              const p = data.result[0];
              label = `${p.admin_district || p.parish || "Nearby"}, ${p.postcode}`;
              postcode = p.postcode;
            }
          } catch {
            // Label fallback
          }

          const newLoc: UserLocation = {
            lat,
            lng,
            label,
            postcode,
            isGps: true,
          };

          saveLocation(newLoc);
          setIsLoading(false);
          resolve(true);
        },
        (err) => {
          console.warn("GPS access denied or timed out:", err.message);
          setError("Location permission denied. You can enter a UK postcode instead.");
          setIsLoading(false);
          resolve(false);
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
      );
    });
  };

  // Set manual UK postcode fallback
  const setManualPostcode = async (postcode: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    const geo = await geocodeUkPostcode(postcode);
    if (!geo) {
      setError("Invalid UK postcode. Please check and try again.");
      setIsLoading(false);
      return false;
    }

    const newLoc: UserLocation = {
      lat: geo.lat,
      lng: geo.lng,
      label: `${geo.city} (${geo.postcode})`,
      postcode: geo.postcode,
      isGps: false,
    };

    saveLocation(newLoc);

    // Sync saved customer profile postcode if profile exists
    try {
      const storedProfile = localStorage.getItem("oneuk_customer_profile");
      if (storedProfile) {
        const p = JSON.parse(storedProfile);
        p.postcode = geo.postcode;
        localStorage.setItem("oneuk_customer_profile", JSON.stringify(p));
      }
    } catch {
      // Safe ignore
    }

    setIsLoading(false);
    return true;
  };

  return (
    <LocationContext.Provider
      value={{
        location,
        radiusMiles,
        isLoading,
        error,
        setRadiusMiles,
        requestGpsLocation,
        setManualPostcode,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error("useLocation must be used within a LocationProvider");
  }
  return context;
}
