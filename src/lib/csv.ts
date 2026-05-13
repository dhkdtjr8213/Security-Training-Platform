import { parse } from "csv-parse/sync";

export type ParsedRecipient = {
  email: string;
  name: string;
  department: string;
  employeeId?: string;
  title?: string;
  location?: string;
  managerEmail?: string;
};

export type CsvParseResult =
  | { ok: true; recipients: ParsedRecipient[] }
  | { ok: false; errors: Array<{ row: number; message: string }> };

const requiredColumns = ["email", "name", "department"];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseRecipientsCsv(input: string): CsvParseResult {
  let rows: Array<Record<string, string>>;

  try {
    rows = parse(input, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    });
  } catch (error) {
    return {
      ok: false,
      errors: [
        {
          row: 1,
          message: error instanceof Error ? error.message : "CSV를 읽을 수 없습니다."
        }
      ]
    };
  }

  const headers = rows.length > 0 ? Object.keys(rows[0] ?? {}) : parseHeader(input);
  const missingColumns = requiredColumns.filter((column) => !headers.includes(column));

  if (missingColumns.length > 0) {
    return {
      ok: false,
      errors: missingColumns.map((column) => ({
        row: 1,
        message: `필수 컬럼이 없습니다: ${column}`
      }))
    };
  }

  const errors: Array<{ row: number; message: string }> = [];
  const seenEmails = new Set<string>();
  const recipients: ParsedRecipient[] = [];

  rows.forEach((row, index) => {
    const rowNumber = index + 2;
    const email = row.email?.trim().toLowerCase() ?? "";
    const name = row.name?.trim() ?? "";
    const department = row.department?.trim() ?? "";

    if (!emailPattern.test(email)) {
      errors.push({ row: rowNumber, message: "이메일 형식이 올바르지 않습니다." });
    }

    if (seenEmails.has(email)) {
      errors.push({ row: rowNumber, message: "CSV 안에서 이메일이 중복되었습니다." });
    }
    seenEmails.add(email);

    if (!name) {
      errors.push({ row: rowNumber, message: "이름은 필수입니다." });
    }

    if (!department) {
      errors.push({ row: rowNumber, message: "부서는 필수입니다." });
    }

    recipients.push(
      stripEmpty({
        email,
        name,
        department,
        employeeId: row.employeeId?.trim(),
        title: row.title?.trim(),
        location: row.location?.trim(),
        managerEmail: row.managerEmail?.trim()
      })
    );
  });

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, recipients };
}

function parseHeader(input: string) {
  return input.split(/\r?\n/, 1)[0]?.split(",").map((header) => header.trim()) ?? [];
}

function stripEmpty(recipient: ParsedRecipient): ParsedRecipient {
  return Object.fromEntries(
    Object.entries(recipient).filter(([, value]) => value !== undefined && value !== "")
  ) as ParsedRecipient;
}
