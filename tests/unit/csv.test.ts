import { describe, expect, it } from "vitest";
import { parseRecipientsCsv } from "@/lib/csv";

describe("parseRecipientsCsv", () => {
  it("parses valid recipient rows", () => {
    const result = parseRecipientsCsv(
      "email,name,department,employeeId,title\nalice@example.com,Alice,Finance,1001,Manager"
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.recipients).toEqual([
        {
          email: "alice@example.com",
          name: "Alice",
          department: "Finance",
          employeeId: "1001",
          title: "Manager"
        }
      ]);
    }
  });

  it("rejects missing required columns", () => {
    const result = parseRecipientsCsv("email,name\nalice@example.com,Alice");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0]?.message).toContain("department");
    }
  });

  it("rejects invalid and duplicate emails", () => {
    const result = parseRecipientsCsv(
      "email,name,department\nnot-email,Alice,Finance\nbob@example.com,Bob,IT\nbob@example.com,Bob2,IT"
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.map((error) => error.message)).toEqual(
        expect.arrayContaining([
          "이메일 형식이 올바르지 않습니다.",
          "CSV 안에서 이메일이 중복되었습니다."
        ])
      );
    }
  });
});
