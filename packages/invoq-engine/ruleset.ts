import rulesData from "./rules/vat-invoice-v2481-22.json";
import type { EngineRulesetMetadata } from "./contracts";

export interface FieldRule {
  id: string;
  label: string;
  mandatory: boolean;
  format: string;
  sourceReference: string;
  example?: string;
  implementationNote?: string;
  commonError?: string;
}

export const VAT_INVOICE_RULESET: EngineRulesetMetadata & {
  readonly sourceDocument: string;
  readonly effectiveDate: string;
  readonly lastVerified: string;
  readonly note: string;
  readonly fields: readonly FieldRule[];
} = {
  jurisdiction: "Sri Lanka",
  version: rulesData.rulesetVersion,
  legalVerificationStatus: "unverified",
  sourceDocument: rulesData.sourceDocument,
  effectiveDate: rulesData.effectiveDate,
  lastVerified: rulesData.lastVerified,
  note: rulesData.note,
  fields: rulesData.fields,
};
