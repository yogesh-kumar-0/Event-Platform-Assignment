import { describe, expect, it } from "vitest";
import { serializeCsv } from "./csv";

describe("CSV serialization", () => {
  it("quotes delimiters and neutralizes spreadsheet formulas", () => {
    const csv = serializeCsv(
      [{ name: 'Ada, "Countess"', email: " =SUM(1,1)" }],
      [
        { header: "Name", value: (row) => row.name },
        { header: "Email", value: (row) => row.email },
      ],
    );

    expect(csv).toBe(
      '"Name","Email"\r\n"Ada, ""Countess""","\' =SUM(1,1)"',
    );
  });
});
