import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "مَجمَع — مجتمع عربي للمشاريع",
    short_name: "مَجمَع",
    description: "اعرض مشروعك، قول محتاج إيه، ولاقي فريقك.",
    start_url: "/",
    display: "standalone",
    background_color: "#f2efe8",
    theme_color: "#0c0c0c",
    lang: "ar",
    dir: "rtl",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
