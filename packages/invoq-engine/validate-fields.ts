import type {
  InvoiceInput,
  ValidationFinding,
} from "./contracts";
import { VAT_INVOICE_RULESET } from "./ruleset";

export interface FieldValidationResult {
  findings: ValidationFinding[];
  score: number;
}

export function validateFields(invoice: InvoiceInput): FieldValidationResult {
  const findings: ValidationFinding[] = [];
  const mandatoryFields = VAT_INVOICE_RULESET.fields.filter(
    (rule) => rule.mandatory
  );

  for (const rule of VAT_INVOICE_RULESET.fields) {
    const value = invoice[rule.id];
    const hasValue =
      value !== undefined &&
      value !== null &&
      !(typeof value === "string" && value.trim() === "");

    if (rule.mandatory && !hasValue) {
      findings.push({
        code: "mandatory_field_missing",
        field: rule.id,
        label: rule.label,
        issue: `Missing mandatory field: "${rule.label}". ${rule.format}`,
        severity: "critical",
        ruleReference: `${rule.sourceReference} — ${rule.id}`,
        suggestion: rule.format,
      });
    }
  }

  const criticalCount = findings.filter(
    (finding) => finding.severity === "critical"
  ).length;
  const score =
    mandatoryFields.length > 0
      ? Math.round(
          ((mandatoryFields.length - criticalCount) / mandatoryFields.length) *
            100
        )
      : 100;

  return { findings, score };
}
