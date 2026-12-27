import type { MetadataRoute } from "next";

// installable on phones: opens straight into the family's cases, in its own window
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Patch Up",
    short_name: "Patch Up",
    description: "Guided family conversations with a psychologist and, if you wish, a scholar of your faith.",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    background_color: "#fbf6ef",
    theme_color: "#c2603f",
    lang: "en",
    categories: ["lifestyle", "health"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
