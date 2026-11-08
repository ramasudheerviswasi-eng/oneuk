import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "OneUK - Hyperlocal Grocery & Pickup",
    short_name: "OneUK",
    description:
      "Discover local independent shops, compare product prices, and order click-and-collect across multiple nearby stores.",
    start_url: "/",
    display: "standalone",
    background_color: "#073B2E",
    theme_color: "#073B2E",
    icons: [
      {
        src: "/brand/pwa/icon-192.png?v=6",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/brand/pwa/icon-512.png?v=6",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/brand/pwa/icon-maskable-512.png?v=6",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/apple-touch-icon.png?v=6",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
