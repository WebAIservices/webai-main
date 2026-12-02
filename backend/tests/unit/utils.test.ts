import { describe, expect, it } from "vitest";
import { csvCell, parseCsv, toCsv } from "@/lib/csv";
import { escapeHtml } from "@/lib/email/templates";
import { can, permissions } from "@agency/shared/lib/auth/permissions";

describe("csv", () => {
  it("parses quoted fields, escaped quotes and newlines", () => {
    const rows = parseCsv('name,email,notes\r\n"Doe, Jane",jane@example.com,"said ""hi""\nthen left"\n');
    expect(rows).toEqual([
      ["name", "email", "notes"],
      ["Doe, Jane", "jane@example.com", 'said "hi"\nthen left'],
    ]);
  });

  it("neutralises spreadsheet formula injection on export", () => {
    expect(csvCell("=HYPERLINK(\"http://evil\")")).toBe("\"'=HYPERLINK(\"\"http://evil\"\")\"");
    expect(csvCell("+1 555 0100")).toBe("'+1 555 0100");
    expect(toCsv(["a"], [["@cmd"]])).toBe("a\r\n'@cmd");
  });
});

describe("email escaping", () => {
  it("escapes HTML in user input", () => {
    expect(escapeHtml(`<img src=x onerror="alert(1)">`)).toBe("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
  });
});

describe("permissions", () => {
  it("restricts financial records and team management to admins", () => {
    expect(can("admin", "payments:read")).toBe(true);
    expect(can("sales", "payments:read")).toBe(false);
    expect(can("operations", "payments:read")).toBe(false);
    expect(can("sales", "team:manage")).toBe(false);
  });

  it("keeps proposals away from operations and lead export away from operations", () => {
    expect(can("operations", "proposals:read")).toBe(false);
    expect(can("operations", "leads:export")).toBe(false);
    expect(can("sales", "leads:export")).toBe(true);
  });

  it("denies everything without a role", () => {
    for (const permission of Object.keys(permissions) as (keyof typeof permissions)[]) {
      expect(can(null, permission)).toBe(false);
    }
  });
});
