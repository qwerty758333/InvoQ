import type {
  InvoiceAnalysisResult,
  InvoiceInput,
  InvalidInputFinding,
} from "./contracts";
import { VAT_INVOICE_RULESET } from "./ruleset";
import { validateFields } from "./validate-fields";

const SCORE_METRIC = "mandatory_field_presence_percentage" as const;

function isInvoiceInput(input: unknown): input is InvoiceInput {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(input);
  return prototype === Object.prototype || prototype === null;
}

function invalidInputResult(): InvoiceAnalysisResult {
  const finding: InvalidInputFinding = {
    code: "invalid_input",
    field: "$",
    label: "Invoice input",
    issue: "Expected a plain object containing invoice fields.",
    severity: "critical",
    ruleReference: "input",
  };

  return {
    ruleset: {
      jurisdiction: VAT_INVOICE_RULESET.jurisdiction,
      version: VAT_INVOICE_RULESET.version,
      legalVerificationStatus: VAT_INVOICE_RULESET.legalVerificationStatus,
    },
    status: "invalid_input",
    score: null,
    scoreMetric: SCORE_METRIC,
    findings: [finding],
  };
}

export function analyzeInvoice(invoice: unknown): InvoiceAnalysisResult {
  if (!isInvoiceInput(invoice)) {
    return invalidInputResult();
  }

  const { findings, score } = validateFields(invoice);

  return {
    ruleset: {
      jurisdiction: VAT_INVOICE_RULESET.jurisdiction,
      version: VAT_INVOICE_RULESET.version,
      legalVerificationStatus: VAT_INVOICE_RULESET.legalVerificationStatus,
    },
    status: findings.length === 0 ? "checks_passed" : "issues_found",
    score,
    scoreMetric: SCORE_METRIC,
    findings,
  };
}
