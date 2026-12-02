import { siteConfig } from "@agency/shared/config/site";
import { ogSize, renderOgImage } from "@/lib/seo/og";

export const alt = siteConfig.seo.defaultTitle;
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgImage({ title: "We build digital experiences that drive business growth.", eyebrow: "Software development studio" });
}
