import { describe, expect, it } from "vitest";
import { formatZelle, isValidZelle, normalizeZelle } from "./zelle";

describe("normalizeZelle", () => {
  it("keeps only digits for phone numbers", () => {
    expect(normalizeZelle(" (949) 555-0123 ")).toBe("9495550123");
  });
  it("lowercases emails", () => {
    expect(normalizeZelle("Jason@Example.com")).toBe("jason@example.com");
  });
});

describe("isValidZelle", () => {
  it("accepts 10 digits, or 11 starting with 1", () => {
    expect(isValidZelle("9495550123")).toBe(true);
    expect(isValidZelle("19495550123")).toBe(true);
  });
  it("rejects short numbers and broken emails", () => {
    expect(isValidZelle("555012")).toBe(false);
    expect(isValidZelle("jason@")).toBe(false);
  });
  it("accepts a normal email", () => {
    expect(isValidZelle("jason@example.com")).toBe(true);
  });
});

describe("formatZelle", () => {
  it("adds dashes to phone numbers", () => {
    expect(formatZelle("9495550123")).toBe("949-555-0123");
    expect(formatZelle("19495550123")).toBe("949-555-0123");
  });
  it("leaves emails alone", () => {
    expect(formatZelle("jason@example.com")).toBe("jason@example.com");
  });
});
