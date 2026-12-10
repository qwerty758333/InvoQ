const assert = require("node:assert/strict");
const { test } = require("node:test");
const { analyzeInvoice } = require("../dist/index.js");

const completeInvoice = {
  title: "TAX INVOICE",
  supplier_tin: "123456789",
  supplier_name: "Synthetic Supplier",
  supplier_address: "Colombo",
  purchaser_tin: "987654321",
  purchaser_name: "Synthetic Purchaser",
  purchaser_address: "Kandy",
  invoice_serial_number: "26JUL_BR03_00001",
  invoice_date: "07/14/2026",
  supply_date: "07/14/2026",
  line_items: [{ description: "Synthetic service", quantity: 2, unit_price: "10.00" }],
  net_value: "20.00",
  vat_amount: "0.00",
  total_consideration: "20.00",
};

test("reports each missing mandatory field", () => {
  const result = analyzeInvoice({});

  assert.equal(result.status, "issues_found");
  assert.equal(result.score, 0);
  assert.equal(result.scoreMetric, "mandatory_field_presence_percentage");
  assert.equal(result.findings.length, 14);
  assert.ok(result.findings.every((finding) => finding.severity === "critical"));
  assert.ok(
    result.findings.every((finding) => finding.code === "mandatory_field_missing")
  );
});

test("preserves original missing-value semantics for null, empty string, zero, and false", () => {
  const nullResult = analyzeInvoice({ ...completeInvoice, title: null });
  const emptyResult = analyzeInvoice({ ...completeInvoice, title: "" });
  const zeroResult = analyzeInvoice({ ...completeInvoice, title: 0 });
  const falseResult = analyzeInvoice({ ...completeInvoice, title: false });

  assert.equal(nullResult.findings[0].field, "title");
  assert.equal(emptyResult.findings[0].field, "title");
  assert.equal(zeroResult.status, "checks_passed");
  assert.equal(falseResult.status, "checks_passed");
});

test("rejects invalid top-level inputs with a structured result", () => {
  for (const input of [null, [], "invoice", 42, false, undefined, new Date(), new Map()]) {
    const result = analyzeInvoice(input);

    assert.equal(result.status, "invalid_input");
    assert.equal(result.score, null);
    assert.equal(result.scoreMetric, "mandatory_field_presence_percentage");
    assert.equal(result.findings.length, 1);
    assert.deepEqual(result.findings[0], {
      code: "invalid_input",
      field: "$",
      label: "Invoice input",
      issue: "Expected a plain object containing invoice fields.",
      severity: "critical",
      ruleReference: "input",
    });
  }
});

test("treats whitespace-only mandatory values as missing", () => {
  const result = analyzeInvoice({ ...completeInvoice, title: " \t\n " });

  assert.equal(result.status, "issues_found");
  assert.equal(result.findings[0].field, "title");
  assert.equal(result.score, 93);
});

test("treats meaningful strings with surrounding spaces as present", () => {
  const result = analyzeInvoice({ ...completeInvoice, title: " TAX INVOICE " });

  assert.equal(result.status, "checks_passed");
  assert.equal(result.score, 100);
});

test("passes presence checks for a complete synthetic invoice", () => {
  const result = analyzeInvoice(completeInvoice);

  assert.equal(result.status, "checks_passed");
  assert.equal(result.score, 100);
  assert.equal(result.scoreMetric, "mandatory_field_presence_percentage");
  assert.deepEqual(result.findings, []);
});

test("returns a stable structured result and keeps legal status separate", () => {
  const result = analyzeInvoice(completeInvoice);

  assert.deepEqual(Object.keys(result), [
    "ruleset",
    "status",
    "score",
    "scoreMetric",
    "findings",
  ]);
  assert.deepEqual(Object.keys(result.ruleset), [
    "jurisdiction",
    "version",
    "legalVerificationStatus",
  ]);
  assert.equal(result.ruleset.jurisdiction, "Sri Lanka");
  assert.equal(result.ruleset.version, "2481/22");
  assert.equal(result.ruleset.legalVerificationStatus, "unverified");
});

test("calculates score as the percentage of mandatory fields present", () => {
  const result = analyzeInvoice({
    ...completeInvoice,
    title: null,
    supplier_tin: null,
    supplier_name: null,
    supplier_address: null,
    purchaser_tin: null,
    purchaser_name: null,
    purchaser_address: null,
  });

  assert.equal(result.status, "issues_found");
  assert.equal(result.score, 50);
  assert.equal(result.scoreMetric, "mandatory_field_presence_percentage");
  assert.equal(result.findings.length, 7);
});

test("runs without Alibaba credentials", () => {
  const hadCredential = Object.hasOwn(process.env, "DASHSCOPE_API_KEY");
  const previousCredential = process.env.DASHSCOPE_API_KEY;

  try {
    delete process.env.DASHSCOPE_API_KEY;
    assert.equal(analyzeInvoice(completeInvoice).status, "checks_passed");
  } finally {
    if (hadCredential && previousCredential !== undefined) {
      process.env.DASHSCOPE_API_KEY = previousCredential;
    } else {
      delete process.env.DASHSCOPE_API_KEY;
    }
  }
});
