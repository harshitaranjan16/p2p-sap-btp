# P2P Application on SAP BTP

A Procure-to-Pay application demonstrating the end-to-end procurement lifecycle on **SAP Business Technology Platform**.

## Architecture

| Layer       | Technology                                      |
|-------------|-------------------------------------------------|
| Frontend    | SAP Fiori / UI5 (`sap.m`) + Fiori-style launchpad |
| Backend     | CAP (Node.js) — `@sap/cds`                      |
| Database    | SQLite (dev) / SAP HANA Cloud (prod)            |
| Auth        | Mocked users (dev) / XSUAA (prod)               |
| Deployment  | Cloud Foundry via MTA                           |

## Functional modules (from the PRD)

1. **Purchase Requisition** — create, submit, approve, convert
2. **Purchase Order** — auto-generated from approved PR, sent to vendor
3. **Goods Receipt** — record delivered goods, cascade to PO status
4. **Invoice Verification** — verify/reject vendor invoices
5. **Payment** — schedule and process payment against verified invoice
6. **Process Flow** — end-to-end audit trail across all documents
7. **Master Data** — Vendors and Materials

## Directory layout

```
p2p-sap-btp/
├── db/
│   ├── schema.cds              # Data model (PR, PO, GR, Invoice, Payment, ProcessFlow)
│   └── data/                   # Sample CSVs loaded on boot
├── srv/
│   ├── p2p-service.cds         # OData service definition + workflow actions
│   └── p2p-service.js          # Action handlers (status transitions, cascades, KPIs)
├── app/
│   ├── launchpad/index.html    # Fiori-style launchpad with KPI tiles
│   └── p2p/webapp/             # UI5 application
│       ├── Component.js
│       ├── manifest.json
│       ├── controller/         # BaseController + one per view
│       ├── view/               # Home, PR, PO, GR, Invoice, Payment, ProcessFlow, Vendors, Materials
│       ├── i18n/
│       └── css/
├── mta.yaml                    # Multi-target app descriptor (Cloud Foundry)
├── xs-security.json            # XSUAA scopes & roles
└── package.json
```

## Run locally

```bash
# 1) Install deps
npm install

# 2) Boot CAP with SQLite in-memory + sample data
npx cds watch
```

Open:
- **Launchpad**: http://localhost:4004/launchpad/index.html
- **UI5 App**:   http://localhost:4004/p2p/webapp/index.html
- **OData V4**:  http://localhost:4004/p2p/

Mocked users (password `initial`):
- `proc.officer` — Procurement Officer
- `wh.manager`  — Warehouse Manager
- `fin.officer` — Finance Officer
- `admin`       — all roles

## Happy path

1. Open **Purchase Requisitions** → Create a PR → Submit → Approve → **Convert to PO**
2. Open the generated **PO** → Send to Vendor → Receive Goods → Create Invoice
3. Open **Invoices** → Verify → Pay
4. Open **Payments** → Process (if not already auto-processed)
5. Open **Process Flow** to see the full audit trail

## Deploy to SAP BTP Cloud Foundry

```bash
# Build MTA
npm install -g mbt
mbt build

# Deploy
cf login
cf deploy mta_archives/p2p-sap-btp_1.0.0.mtar
```

## Non-Functional

- Responsive UI via `sap.m` + SAP Horizon theme
- Secure APIs via `@requires: 'authenticated-user'` + XSUAA scopes in production
- Scalable — stateless CAP service, horizontally scaled on CF
- Draft-enabled entities for safe edit flows

## Future enhancements (per PRD §12)

- AI-based demand prediction on PR volumes
- Vendor rating calculated from on-time delivery + invoice accuracy
- Analytics dashboard (SAC embedded)
- Integration with SAP S/4HANA via SAP Integration Suite
