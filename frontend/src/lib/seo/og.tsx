import { ImageResponse } from "next/og";
import { siteConfig } from "@agency/shared/config/site";

export const ogSize = { width: 1200, height: 630 };

/** Branded Open Graph card: ink background, tile mark, title and eyebrow. */
export function renderOgImage({ title, eyebrow }: { title: string; eyebrow?: string }) {
  const tile = (fill: string, opacity = 1) => (
    <div style={{ width: 26, height: 26, borderRadius: 5, background: fill, opacity }} />
  );
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0B1120",
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          color: "#fff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", gap: 6 }}>
              {tile("#fff")}
              {tile("#fff")}
              {tile("#3B82F6")}
            </div>
            <div style={{ display: "flex", gap: 6, paddingLeft: 32 }}>{tile("#fff")}</div>
            <div style={{ display: "flex", gap: 6, paddingLeft: 32 }}>{tile("#fff", 0.55)}</div>
          </div>
          <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: -1 }}>{siteConfig.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {eyebrow && <div style={{ fontSize: 24, letterSpacing: 4, textTransform: "uppercase", color: "#93B4FF" }}>{eyebrow}</div>}
          <div style={{ fontSize: title.length > 60 ? 58 : 70, lineHeight: 1.05, letterSpacing: -2, fontWeight: 600, maxWidth: 1000 }}>{title}</div>
        </div>
        <div style={{ fontSize: 24, color: "rgba(255,255,255,0.55)" }}>{siteConfig.url.replace(/^https?:\/\//, "")}</div>
      </div>
    ),
    ogSize,
  );
}
