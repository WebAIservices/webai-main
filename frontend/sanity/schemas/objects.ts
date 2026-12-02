import { defineArrayMember, defineField, defineType } from "sanity";

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  description: "What search engines and social previews show. Keep each page's title and description unique.",
  options: { collapsible: true, collapsed: false },
  fields: [
    defineField({
      name: "title",
      title: "Search title",
      type: "string",
      description: "Up to 60 characters. The brand name is added automatically.",
      validation: (r) => r.required().max(60),
    }),
    defineField({
      name: "description",
      title: "Search description",
      type: "text",
      rows: 3,
      description: "140–160 characters summarising the page for Google results.",
      validation: (r) => r.required().max(160),
    }),
  ],
});

export const point = defineType({
  name: "point",
  title: "Point",
  type: "object",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "description", type: "text", rows: 3, validation: (r) => r.required() }),
  ],
  preview: { select: { title: "title", subtitle: "description" } },
});

export const faqItem = defineType({
  name: "faqItem",
  title: "Question",
  type: "object",
  fields: [
    defineField({ name: "question", type: "string", validation: (r) => r.required() }),
    defineField({ name: "answer", type: "text", rows: 4, validation: (r) => r.required() }),
  ],
  preview: { select: { title: "question", subtitle: "answer" } },
});

export const stackGroup = defineType({
  name: "stackGroup",
  title: "Stack group",
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", description: "e.g. Frontend, Backend", validation: (r) => r.required() }),
    defineField({ name: "items", type: "array", of: [defineArrayMember({ type: "string" })], options: { layout: "tags" } }),
  ],
  preview: { select: { title: "label" } },
});

export const heroBlock = defineType({
  name: "heroBlock",
  title: "Hero",
  type: "object",
  fields: [
    defineField({ name: "headline", type: "string", description: "The page's main heading (H1).", validation: (r) => r.required() }),
    defineField({ name: "intro", type: "text", rows: 3, description: "One or two sentences under the heading.", validation: (r) => r.required() }),
  ],
});

export const codeBlock = defineType({
  name: "codeBlock",
  title: "Code block",
  type: "object",
  fields: [
    defineField({
      name: "language",
      type: "string",
      options: { list: ["typescript", "javascript", "tsx", "python", "bash", "json", "sql", "html", "css", "text"] },
      initialValue: "typescript",
    }),
    defineField({ name: "filename", type: "string", description: "Optional file name shown above the code." }),
    defineField({ name: "code", type: "text", rows: 10, validation: (r) => r.required() }),
  ],
  preview: { select: { title: "filename", subtitle: "language" } },
});

export const portableText = defineType({
  name: "portableText",
  title: "Rich text",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Normal", value: "normal" },
        { title: "Heading 2", value: "h2" },
        { title: "Heading 3", value: "h3" },
        { title: "Quote", value: "blockquote" },
      ],
      marks: {
        decorators: [
          { title: "Bold", value: "strong" },
          { title: "Italic", value: "em" },
          { title: "Code", value: "code" },
        ],
        annotations: [
          {
            name: "link",
            type: "object",
            title: "Link",
            fields: [{ name: "href", type: "url", validation: (r) => r.uri({ allowRelative: true, scheme: ["http", "https", "mailto"] }) }],
          },
        ],
      },
    }),
    defineArrayMember({
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({ name: "alt", type: "string", title: "Alt text", description: "Describe the image for screen readers.", validation: (r) => r.required() }),
        defineField({ name: "caption", type: "string" }),
      ],
    }),
    defineArrayMember({ type: "codeBlock" }),
  ],
});

export const projectImage = defineType({
  name: "projectImage",
  title: "Screenshot",
  type: "image",
  options: { hotspot: true },
  description: "Only real screenshots of the actual product. Never mock-ups presented as real work.",
  fields: [
    defineField({ name: "alt", type: "string", title: "Alt text", validation: (r) => r.required() }),
    defineField({ name: "caption", type: "string" }),
  ],
});

export const objectTypes = [seo, point, faqItem, stackGroup, heroBlock, codeBlock, portableText, projectImage];
