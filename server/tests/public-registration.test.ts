import { describe, expect, it } from "vitest";
import { registrationSchema } from "../src/validators/registration.validators.js";
import { toParticipantsCsv } from "../src/services/participant.service.js";
import { validateAnswers } from "../src/services/registration.service.js";

describe("public registration validation", () => {
  it("requires participant identity and a ticket", () => {
    const result = registrationSchema.safeParse({ participant: { name: "A" } });
    expect(result.success).toBe(false);
  });

  it("accepts a valid idempotent registration payload", () => {
    const result = registrationSchema.safeParse({
      participant: { name: "Ada Lovelace", email: "ada@example.com" },
      ticketCategoryId: "507f1f77bcf86cd799439011",
      answers: { company: "Analytical Engines" },
      submissionKey: "submission-key-123",
    });
    expect(result.success).toBe(true);
  });
});

describe("dynamic registration answer validation", () => {
  const fields = [
    {
      key: "age",
      label: "Age",
      type: "number",
      required: true,
      validation: { min: 18, max: 35 },
    },
  ];
  const input = (age: number) => ({
    participant: { name: "Ada Lovelace", email: "ada@example.com" },
    ticketCategoryId: "507f1f77bcf86cd799439011",
    answers: { age },
  });

  it("accepts values within configured numeric bounds", () => {
    expect(() => validateAnswers(input(18), fields)).not.toThrow();
    expect(() => validateAnswers(input(35), fields)).not.toThrow();
  });

  it("rejects values outside configured numeric bounds", () => {
    expect(() => validateAnswers(input(17), fields)).toThrow(
      "Age must be at least 18",
    );
    expect(() => validateAnswers(input(36), fields)).toThrow(
      "Age must be at most 35",
    );
  });

  it("rejects a required checkbox field when no option is selected", () => {
    expect(() =>
      validateAnswers(
        {
          ...input(25),
          answers: { age: 25, interests: [] },
        },
        [
          ...fields,
          {
            key: "interests",
            label: "Interests",
            type: "checkbox",
            required: true,
            options: [{ value: "design" }],
          },
        ],
      ),
    ).toThrow("Interests is required");
  });

  it("rejects a checkbox value that is not one of its configured options", () => {
    expect(() =>
      validateAnswers(
        {
          ...input(25),
          answers: { age: 25, interests: ["unknown"] },
        },
        [
          ...fields,
          {
            key: "interests",
            label: "Interests",
            type: "checkbox",
            required: false,
            options: [{ value: "design" }],
          },
        ],
      ),
    ).toThrow("Interests has an invalid option");
  });
});

describe("participant CSV export", () => {
  it("escapes values and neutralizes spreadsheet formulas", () => {
    const csv = toParticipantsCsv([
      {
        registrationId: "REG-1",
        participant: { name: '=HYPERLINK("x")', email: "a@example.com" },
        status: "confirmed",
        registeredAt: new Date("2026-01-01T00:00:00.000Z"),
      },
    ]);
    expect(csv).toContain('\'=HYPERLINK(""x"")');
    expect(csv.split("\r\n")).toHaveLength(2);
  });

  it("includes event and dynamic form responses in organization exports", () => {
    const csv = toParticipantsCsv(
      [
        {
          eventId: { title: "Community Meetup" },
          registrationId: "REG-2",
          participant: { name: "Ada Lovelace", email: "ada@example.com" },
          ticketCategoryId: { name: "Student" },
          answers: [{ label: "Course", value: "Computer Science" }],
          status: "confirmed",
          registeredAt: new Date("2026-01-02T00:00:00.000Z"),
        },
      ],
      true,
    );

    expect(csv).toContain('"Event"');
    expect(csv).toContain('"Community Meetup"');
    expect(csv).toContain('"Course: Computer Science"');
  });
});
