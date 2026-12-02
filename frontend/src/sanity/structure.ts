import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .title("Site settings")
        .id("siteSettings")
        .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
      S.divider(),
      S.documentTypeListItem("service").title("Services"),
      S.documentTypeListItem("technology").title("Technologies"),
      S.documentTypeListItem("industry").title("Industries"),
      S.divider(),
      S.listItem()
        .title("Portfolio")
        .child(
          S.list()
            .title("Portfolio")
            .items([
              S.documentTypeListItem("project").title("Projects"),
              S.documentTypeListItem("caseStudy").title("Case studies"),
            ]),
        ),
      S.listItem()
        .title("Blog")
        .child(
          S.list()
            .title("Blog")
            .items([
              S.documentTypeListItem("blogPost").title("Posts"),
              S.documentTypeListItem("author").title("Authors"),
              S.documentTypeListItem("blogCategory").title("Categories"),
            ]),
        ),
      S.listItem()
        .title("Company")
        .child(
          S.list()
            .title("Company")
            .items([
              S.documentTypeListItem("teamMember").title("Team members"),
              S.documentTypeListItem("engagementModel").title("Engagement models"),
              S.documentTypeListItem("faq").title("FAQs"),
              S.documentTypeListItem("jobOpening").title("Job openings"),
              S.documentTypeListItem("testimonial").title("Testimonials"),
            ]),
        ),
    ]);
