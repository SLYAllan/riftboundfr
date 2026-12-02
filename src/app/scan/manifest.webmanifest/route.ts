// La page de scan s'installe sur l'écran d'accueil du téléphone, à part du site.
export function GET() {
  return Response.json(
    {
      name: "Scan du stock",
      short_name: "Scan stock",
      start_url: "/scan",
      scope: "/scan",
      display: "standalone",
      orientation: "portrait",
      background_color: "#1c1c1e",
      theme_color: "#1c1c1e",
      icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }],
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
