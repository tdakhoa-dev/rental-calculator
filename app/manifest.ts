import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tính tiền nhà trọ",
    short_name: "Tiền trọ",
    description: "Tính tiền phòng trọ và copy tin nhắn Zalo.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#059669",
    lang: "vi",
  };
}
