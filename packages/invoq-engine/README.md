# InvoQ Engine

Framework-independent, deterministic invoice field-presence validation extracted
from InvoQ. This initial milestone does not perform OCR, call an AI provider,
calculate VAT, or establish legal compliance.

## Installation and development

This package is part of the InvoQ repository and uses the repository's existing
TypeScript compiler and Node.js built-in test runner. It introduces no runtime
or test dependencies.

From the repository root:

```bash
npm.cmd run build --prefix packages/invoq-engine
npm.cmd test --prefix packages/invoq-engine
```

The package emits CommonJS JavaScript and type declarations to `dist/`. That
directory is generated and ignored by Git.

## Usage

```ts
import { analyzeInvoice } from "./packages/invoq-engine/dist/index.js";

const result = analyzeInvoice({
  title: "TAX INVOICE",
  supplier_tin: "123456789",
  supplier_name: "Example Trading",
  supplier_address: "Colombo",
  purchaser_tin: "987654321",
  purchaser_name: "Sample Buyer",
  purchaser_address: "Kandy",
  invoice_serial_number: "26JUL_BR03_00001",
  invoice_date: "07/14/2026",
  supply_date: "07/14/2026",
  line_items: [
    { description: "Sample service", quantity: 2, unit_price: "1000.00" }
  ],
  net_value: "2000.00",
  vat_amount: "0.00",
  total_consideration: "2000.00"
});
```

The input is a structured plain object keyed by invoice field ID. At runtime,
the engine rejects `null`, arrays, primitives, and non-plain objects such as
dates or maps. Invalid top-level values return an `invalid_input` result instead
of being passed to field validation.

All invoice fields are optional so missing required fields can be reported.
The supported field names are described by the bundled ruleset; additional
JSON-compatible fields are accepted. For mandatory fields, `null`, empty
strings, and whitespace-only strings count as missing. Strings containing
non-whitespace characters are present even if they have surrounding spaces.
Zero and `false` count as present.

## Output

`analyzeInvoice()` returns:

- `ruleset`: jurisdiction, version, and separate legal-verification status.
- `status`: `checks_passed` when all implemented checks pass, otherwise
  `issues_found`; malformed top-level input returns `invalid_input`.
- `score`: percentage of mandatory fields considered present. It is `null` for
  `invalid_input`.
- `scoreMetric`: `mandatory_field_presence_percentage`, identifying exactly
  what the score measures.
- `findings`: stable structured findings for missing mandatory fields.

`checks_passed` means only that this engine's currently implemented mandatory
field-presence checks found no missing values. It is not a statement of legal
compliance. The score is not an overall invoice-quality or legal-compliance
score; it measures only mandatory-field presence.

## Ruleset and limitations

The bundled rules are copied from InvoQ's existing
`rules/vat-invoice-v2481-22.json` without changing their contents. The source
identifies Sri Lanka and version `2481/22`; the engine marks the ruleset's
legal verification status as `unverified`. The rules have not been independently
verified against primary legal sources and may be outdated or incomplete.

The current validator preserves the original implementation: it checks only
presence for rules marked mandatory. It does not validate field formats,
conditional requirements, line-item contents, totals, tax treatment, or
effective dates. It does not calculate VAT, produce corrected invoices, parse
images, access a database, or call Alibaba/DashScope or any other external API.
No VAT rate is assumed or included.
