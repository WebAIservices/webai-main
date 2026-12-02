import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { urlFor } from "@/lib/sanity/image";
import type { PortableTextBlock } from "@/lib/content/markdown";

function isSafeHref(href: string | undefined): href is string {
  if (!href) return false;
  return /^(https?:\/\/|\/|#|mailto:)/i.test(href);
}

export function PortableBody({ value, headingIds }: { value: PortableTextBlock[]; headingIds: Record<string, string> }) {
  const components: PortableTextComponents = {
    block: {
      h2: ({ children, value: block }) => <h2 id={headingIds[block._key ?? ""]}>{children}</h2>,
      h3: ({ children, value: block }) => <h3 id={headingIds[block._key ?? ""]}>{children}</h3>,
      blockquote: ({ children }) => <blockquote>{children}</blockquote>,
      normal: ({ children }) => <p>{children}</p>,
    },
    marks: {
      link: ({ children, value: mark }) => {
        const href = (mark as { href?: string } | undefined)?.href;
        if (!isSafeHref(href)) return <>{children}</>;
        const external = /^https?:\/\//.test(href);
        return (
          <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {children}
          </a>
        );
      },
      code: ({ children }) => <code>{children}</code>,
    },
    types: {
      codeBlock: ({ value: block }) => {
        const { language, code } = block as { language?: string; code?: string };
        return (
          <figure className="not-prose">
            <pre>
              {language && language !== "text" && (
                <span className="mb-3 block font-mono text-[0.7rem] tracking-wider text-white/40 uppercase">{language}</span>
              )}
              <code>{code}</code>
            </pre>
          </figure>
        );
      },
      image: ({ value: image }) => {
        const img = image as { alt?: string; caption?: string };
        try {
          const src = urlFor(image).width(1400).fit("max").auto("format").url();
          return (
            <figure>
              {/* Sanity CDN images are already resized; next/image would need dimensions we do not have here. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={img.alt ?? ""} loading="lazy" className="w-full rounded-xl border border-border" />
              {img.caption && <figcaption className="mt-2 text-[0.85rem] text-muted-foreground">{img.caption}</figcaption>}
            </figure>
          );
        } catch {
          return null;
        }
      },
    },
  };
  return <PortableText value={value as never} components={components} />;
}
