export type InvoiceValue =
  | string
  | number
  | boolean
  | null
  | readonly InvoiceValue[]
  | { readonly [key: string]: InvoiceValue | undefined };

export interface InvoiceLineItem {
  description?: string | null;
  quantity?: string | number | null;
  unit_price?: string | number | null;
  [field: string]: InvoiceValue | undefined;
}

export interface InvoiceInput {
  title?: InvoiceValue;
  supplier_tin?: InvoiceValue;
  supplier_name?: InvoiceValue;
  supplier_address?: InvoiceValue;
  supplier_telephone?: InvoiceValue;
  purchaser_tin?: InvoiceValue;
  purchaser_name?: InvoiceValue;
  purchaser_address?: InvoiceValue;
  purchaser_telephone?: InvoiceValue;
  invoice_serial_number?: InvoiceValue;
  invoice_date?: InvoiceValue;
  supply_date?: InvoiceValue;
  place_of_supply?: InvoiceValue;
  line_items?: readonly InvoiceLineItem[] | InvoiceValue;
  net_value?: InvoiceValue;
  vat_amount?: InvoiceValue;
  total_consideration?: InvoiceValue;
  total_in_words?: InvoiceValue;
  mode_of_payment?: InvoiceValue;
  [field: string]: InvoiceValue | undefined;
}

export type FindingSeverity = "critical" | "warning" | "info";

export type ValidationStatus =
  | "checks_passed"
  | "issues_found"
  | "invalid_input";

export type LegalVerificationStatus = "unverified";

export type ScoreMetric = "mandatory_field_presence_percentage";

export interface MandatoryFieldFinding {
  code: "mandatory_field_missing";
  field: string;
  label: string;
  issue: string;
  severity: FindingSeverity;
  ruleReference: string;
  suggestion?: string;
}

export interface InvalidInputFinding {
  code: "invalid_input";
  field: "$";
  label: "Invoice input";
  issue: string;
  severity: "critical";
  ruleReference: "input";
}

export type ValidationFinding = MandatoryFieldFinding | InvalidInputFinding;

export interface EngineRulesetMetadata {
  jurisdiction: string;
  version: string;
  legalVerificationStatus: LegalVerificationStatus;
}

export interface InvoiceAnalysisResult {
  ruleset: EngineRulesetMetadata;
  status: ValidationStatus;
  score: number | null;
  scoreMetric: ScoreMetric;
  findings: ValidationFinding[];
}
