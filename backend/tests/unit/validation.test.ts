import { describe, expect, it } from "vitest";
import { contactSchema, enquirySchema, legacyQuoteSchema, newsletterSchema } from "@agency/shared/lib/validation/schemas";

const validQuote = {
  fullName: "Ada Lovelace",
  email: "ADA@Example.com",
  company: "Analytical Engines",
  phone: "+44 20 7946 0000",
  country: "United Kingdom",
  websiteUrl: "example.com",
  services: ["web-application-development"],
  budget: "10k-25k",
  timeline: "3-6-months",
  description: "We need a customer portal for booking and invoicing, integrated with our CRM.",
  preferredContact: "email",
  privacyAccepted: true,
};

describe("legacy quote schema", () => {
  it("accepts a complete enquiry and normalises values", () => {
    const parsed = legacyQuoteSchema.parse(validQuote);
    expect(parsed.email).toBe("ada@example.com");
    expect(parsed.websiteUrl).toBe("https://example.com");
  });

  it("treats an auto-filled dial code on its own as no phone number", () => {
    expect(legacyQuoteSchema.parse({ ...validQuote, phone: "+44 " }).phone).toBe("");
  });

  it("rejects invalid phone numbers", () => {
    expect(legacyQuoteSchema.safeParse({ ...validQuote, phone: "call me maybe" }).success).toBe(false);
  });

  it("requires at least one known service and a budget option", () => {
    expect(legacyQuoteSchema.safeParse({ ...validQuote, services: [] }).success).toBe(false);
    expect(legacyQuoteSchema.safeParse({ ...validQuote, services: ["not-a-service"] }).success).toBe(false);
    expect(legacyQuoteSchema.safeParse({ ...validQuote, budget: "a-million" }).success).toBe(false);
  });

  it("requires privacy acceptance", () => {
    expect(legacyQuoteSchema.safeParse({ ...validQuote, privacyAccepted: false }).success).toBe(false);
  });

  it("rejects a filled honeypot", () => {
    expect(legacyQuoteSchema.safeParse({ ...validQuote, company_website: "http://spam.example" }).success).toBe(false);
  });
});

describe("enquiry schema", () => {
  const enquiry = { fullName: " 李 小龍 ", email: " PERSON@Example.COM ", message: " A website. " };

  it("accepts the three required fields and trims their values", () => {
    expect(enquirySchema.parse(enquiry)).toEqual({ fullName: "李 小龍", email: "person@example.com", message: "A website." });
  });

  it("accepts optional blank fields and international numbers", () => {
    expect(enquirySchema.parse({ ...enquiry, phone: "  ", company: " " })).toMatchObject({ phone: "", company: "" });
    expect(enquirySchema.parse({ ...enquiry, phone: " +44 (0)20 7946 0000 ", company: " Example " })).toMatchObject({
      phone: "+44 (0)20 7946 0000", company: "Example",
    });
    expect(enquirySchema.safeParse({ ...enquiry, phone: "+44" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...enquiry, phone: "call me" }).success).toBe(false);
  });

  it("rejects blank or oversized messages and a filled honeypot", () => {
    expect(enquirySchema.safeParse({ ...enquiry, message: " \t " }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...enquiry, message: "x".repeat(5001) }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...enquiry, company_website: "spam.example" }).success).toBe(false);
  });
});

describe("contact and newsletter schemas", () => {
  it("validates contact messages", () => {
    const ok = contactSchema.safeParse({
      fullName: "Grace Hopper",
      email: "grace@example.com",
      category: "new-project",
      message: "We would like to discuss a new internal tool.",
      privacyAccepted: true,
    });
    expect(ok.success).toBe(true);
    expect(contactSchema.safeParse({ fullName: "", email: "x", category: "other", message: "hi", privacyAccepted: true }).success).toBe(false);
  });

  it("lower-cases newsletter emails", () => {
    expect(newsletterSchema.parse({ email: "Someone@Example.COM" }).email).toBe("someone@example.com");
  });
});
