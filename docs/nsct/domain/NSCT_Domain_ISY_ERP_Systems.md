# NSCT Enterprise Resource Planning Systems: Complete Preparation Guide (BS ISY Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Information Systems). It follows the HEC NSCT 2027 course outline for Enterprise Resource Planning Systems.

## Course Map

| # | Topic |
|---|-------|
| 1 | Evolution of enterprise systems and ERP |
| 2 | ERP modules: finance and accounting |
| 3 | ERP modules: human resources |
| 4 | ERP modules: supply chain, sales and manufacturing |
| 5 | Business process reengineering |
| 6 | ERP architecture |
| 7 | ERP selection |
| 8 | ERP implementation life cycle |
| 9 | Customisation and integration |
| 10 | Change management and training |
| 11 | ERP and e-business |
| 12 | Post-implementation issues |
| 13 | Hands-on with an ERP system (SAP or Odoo) |
| 14 | Master fact sheet |

---

# 1. Evolution of Enterprise Systems and ERP

## 1.1 What ERP Is
**Enterprise Resource Planning (ERP)** is integrated software that manages an organisation's core business processes (finance, HR, procurement, inventory, sales, production) using a **single shared database** and common business processes, so every department sees the same real-time data.

## 1.2 Problems ERP Solves
Before ERP, departments used **separate "silo" systems** (islands of information) with duplicate, inconsistent data, manual re-entry, slow reporting and poor coordination.

## 1.3 Evolution
| Era | System | Focus |
|-----|--------|-------|
| 1960s | **Inventory control** packages | reorder points |
| 1970s | **MRP** (Material Requirements Planning) | calculates material needs from the master production schedule, BOM and inventory |
| 1980s | **MRP II** (Manufacturing Resource Planning) | adds capacity planning, shop floor, finance and "what-if" simulation |
| 1990s | **ERP** (term coined by Gartner, ~1990) | enterprise-wide integration of all functions; Y2K drove adoption |
| 2000s | **ERP II / extended ERP** | links with customers and suppliers via the web (CRM, SCM, e-business) |
| 2010s+ | **Cloud ERP / postmodern ERP** | SaaS, mobile, in-memory analytics (SAP S/4HANA), AI |

## 1.4 Characteristics
Integration, single database, real-time processing, modular structure, **best-practice** business processes built in, configurability, support for multiple currencies, languages and legal entities.

## 1.5 Benefits and Challenges
- **Benefits:** integrated information, standardised processes, reduced inventory and costs, faster closing of books, better decision making, improved customer service, regulatory compliance, scalability.
- **Challenges:** high cost and long implementation, complexity, organisational resistance, rigid processes, dependence on vendors, high failure rates (examples: Hershey's 1999 rollout disrupted Halloween deliveries; Nike's 2000 supply-chain problems).

## 1.6 Vendors
**SAP** (S/4HANA, Business One), **Oracle** (Oracle Cloud ERP, JD Edwards, PeopleSoft), **Microsoft Dynamics 365**, Infor, Epicor, Sage, **Odoo** (open source), ERPNext. Tier 1 (large enterprises) vs Tier 2/3 (mid-size and small).

---

# 2. ERP Modules: Finance and Accounting

## 2.1 Functions
- **General ledger (GL):** chart of accounts, journal entries, trial balance, financial statements (balance sheet, income statement, cash flow).
- **Accounts payable (AP):** vendor invoices and payments. **Accounts receivable (AR):** customer invoices, collections, ageing.
- **Asset accounting:** fixed assets, depreciation.
- **Cash and bank management**, budgeting, consolidation of multiple companies, taxation.
- **Controlling (management accounting):** cost centres, profit centres, product costing, internal orders, profitability analysis.

## 2.2 Integration Example
A goods receipt in purchasing automatically posts **Inventory (debit)** and **GR/IR clearing (credit)**; the vendor invoice then clears GR/IR and creates a payable. A customer delivery posts cost of goods sold; billing posts a receivable and revenue. Finance is updated in real time without re-entry.

## 2.3 Key Concepts
Double-entry accounting, **period-end closing**, audit trails, multi-currency, organisational structures (in SAP: client → company code → business area, plant).

---

# 3. ERP Modules: Human Resources

## 3.1 Human Capital Management (HCM) Functions
- **Organisational management:** structures, positions, jobs.
- **Personnel administration:** employee master data.
- **Recruitment** and onboarding.
- **Time management:** attendance, leave, shifts.
- **Payroll:** salaries, allowances, deductions, taxes; posts to finance.
- **Training and development**, **performance management**, compensation and benefits, succession planning.
- **Employee self-service (ESS)** and **manager self-service (MSS)** portals.

## 3.2 Integration
Payroll results post to the GL; HR cost centres link to controlling; time data feeds project and production costing.

---

# 4. ERP Modules: Supply Chain, Sales and Manufacturing

## 4.1 Procurement (Purchasing): Procure-to-Pay (P2P)
**Purchase requisition → request for quotation → purchase order → goods receipt → invoice verification (three-way match: PO, goods receipt, invoice) → payment.**
- Vendor master data, source lists, **material master**.

## 4.2 Sales and Distribution: Order-to-Cash (O2C)
**Inquiry → quotation → sales order (availability check, credit check, pricing) → delivery (picking, packing) → post goods issue → billing (invoice) → payment receipt.**
- Customer master data, pricing conditions, returns.

## 4.3 Inventory and Warehouse Management
Stock levels, goods movements, stock valuation (FIFO, weighted average), physical inventory counts, bins and warehouse locations, barcode/RFID.

## 4.4 Manufacturing (Production Planning): Plan-to-Produce
- **Bill of materials (BOM)**, **routings** (operations and work centres), **master production schedule (MPS)**.
- **MRP run:** net requirements = gross requirements − on-hand inventory − scheduled receipts (+ safety stock); generates **planned orders** and purchase requisitions.
  - **Example:** demand 500 units, on hand 120, scheduled receipt 80, safety stock 50 → net requirement = 500 − 120 − 80 + 50 = **350** units.
- **Production orders**, shop floor control, capacity requirements planning, quality management, plant maintenance.
- Production strategies: make-to-stock, make-to-order, assemble-to-order, engineer-to-order.

## 4.5 Supply Chain Management (SCM)
Demand forecasting, supply network planning, distribution, transportation, logistics; **bullwhip effect** (demand variability amplifying upstream) is reduced by information sharing. Advanced planning and optimisation tools (SAP APO/IBP).

## 4.6 Other Modules
**CRM** (customer relationship management: marketing, sales force automation, service), **project systems**, **business intelligence/analytics**, quality management, plant maintenance.

---

# 5. Business Process Reengineering

## 5.1 Definition
**BPR** (Hammer and Champy, 1993): "the **fundamental rethinking** and **radical redesign** of business processes to achieve **dramatic improvements** in critical measures of performance such as cost, quality, service and speed."
- Key words: **fundamental**, **radical**, **dramatic**, **processes**.
- Hammer's slogan: "Don't automate, obliterate."

## 5.2 Business Processes
A process is a set of activities that takes inputs and creates outputs of value to a customer, often crossing departments (order fulfilment, procurement, product development).

## 5.3 BPR vs Continuous Improvement
| BPR | Continuous improvement (TQM, Kaizen) |
|-----|-------------------------------------|
| radical, start from a clean sheet | incremental, improves existing process |
| high risk, high reward | low risk, steady gains |
| top-down, one-time | bottom-up, ongoing |

## 5.4 BPR Steps
Develop vision and objectives → identify processes to redesign → understand and measure existing (**as-is**) processes → identify IT levers → design and prototype new (**to-be**) processes → implement and monitor.

## 5.5 BPR and ERP
- **ERP drives BPR:** adopting the ERP's built-in **best practices** often forces process redesign ("vanilla" implementation).
- **BPR before ERP:** redesign processes first, then configure ERP to match (more customisation).
- **Gap analysis** compares as-is processes with ERP standard processes: close gaps by changing the business, configuring, or customising.
- Classic example: Ford's accounts payable reduced staff by 75% by paying on goods receipt (invoiceless processing).
- Process modelling notation: **BPMN** (events, activities, gateways, pools and swimlanes).

---

# 6. ERP Architecture

## 6.1 Tiered Architecture
- **Two-tier:** client (presentation + some logic) and database server.
- **Three-tier (most common, e.g. SAP R/3):** **presentation layer** (GUI/web browser), **application layer** (business logic on application servers), **database layer** (central RDBMS). Scales by adding application servers.
- **Web/service-oriented architecture (SOA):** business functions exposed as web services; integration via an enterprise service bus.
- **Cloud ERP:** SaaS multi-tenant (vendor hosts and upgrades), private cloud, hybrid; subscription pricing.

## 6.2 Components
Central database, application modules, **workflow engine**, reporting and analytics (OLAP, data warehouse), integration middleware (APIs, EDI, IDocs in SAP), security and authorisation (roles), development environment (SAP ABAP, Odoo Python framework).

## 6.3 Data
- **Master data** (relatively stable: customers, vendors, materials, employees, chart of accounts).
- **Transaction data** (business events: orders, invoices, goods movements).
- **Configuration (customising) data** (company structures, document types).
- Data quality and master data governance are critical.

## 6.4 Modern Trends
In-memory databases (SAP HANA) for real-time analytics, mobile access, embedded AI/ML, IoT integration, two-tier ERP (corporate ERP + subsidiary ERP).

---

# 7. ERP Selection

## 7.1 Steps
1. Form a selection team with business and IT representatives and executive sponsorship.
2. Define requirements and business goals (functional and technical); document key processes.
3. Market research and long list of vendors; **RFI** (request for information).
4. **RFP** (request for proposal) to a short list.
5. Vendor **demonstrations** with scripted scenarios, reference checks and site visits.
6. Evaluate with a **weighted scoring matrix**.
7. Negotiate contract and licensing; select an implementation partner.

## 7.2 Selection Criteria
Functional fit, technology and architecture, **total cost of ownership (TCO)** (licences or subscriptions, hardware, implementation, consulting, training, customisation, maintenance and upgrades), vendor stability and support, industry experience, scalability, ease of use, localisation (Pakistani tax laws, Urdu support), implementation time, integration capability, cloud vs on-premise.

## 7.3 Weighted Scoring Example
| Criterion (weight) | Vendor A | Vendor B |
|--------------------|----------|----------|
| Functionality (40%) | 8 | 7 |
| Cost (30%) | 5 | 9 |
| Vendor support (30%) | 7 | 6 |
| **Total** | 3.2 + 1.5 + 2.1 = **6.8** | 2.8 + 2.7 + 1.8 = **7.3** |
→ Vendor B scores higher.

## 7.4 Make vs Buy
Building in-house gives exact fit but is risky and slow; buying a package gives proven best practices and faster deployment.

---

# 8. ERP Implementation Life Cycle

## 8.1 Implementation Phases (generic)
1. **Project preparation/planning:** scope, team, budget, governance (steering committee, project manager, consultants, key users).
2. **Business blueprint (analysis/design):** as-is and to-be processes, **gap/fit analysis**, decisions on configuration vs customisation.
3. **Realisation (build):** configure, develop extensions (RICEFW: reports, interfaces, conversions, enhancements, forms, workflows), unit and integration testing.
4. **Final preparation:** data migration, **user acceptance testing**, end-user training, cutover planning.
5. **Go-live and support:** switch over, hypercare support, stabilisation.
6. **Operations/continuous improvement.**

SAP's **ASAP methodology** followed these steps; **SAP Activate** (current) uses **Prepare, Explore, Realize, Deploy, Run** with agile sprints and fit-to-standard workshops.

## 8.2 Implementation Strategies
| Strategy | Description | Pros | Cons |
|----------|-------------|------|------|
| **Big bang** | all modules and sites go live at once | quick, no temporary interfaces | very high risk |
| **Phased (by module or site)** | step by step | lower risk, learning | longer, temporary interfaces |
| **Parallel** | old and new run together | safest fallback | costly, double work |
| **Pilot** | one site first | test in real conditions | slower rollout |

## 8.3 Critical Success Factors (CSFs)
**Top management support**, clear goals and scope, strong project management, **business process reengineering** and minimal customisation, **change management**, user involvement and training, competent team and consultants, data quality, vendor support, effective communication, careful testing.

## 8.4 Reasons for Failure
Underestimating cost and time, poor requirements, excessive customisation, inadequate training, resistance to change, poor data migration, lack of executive sponsorship, scope creep.

---

# 9. Customisation and Integration

## 9.1 Configuration vs Customisation
- **Configuration:** setting parameters, tables and options the vendor provides (no code changes); preserved during upgrades.
- **Customisation (modification):** changing or adding code to fit unique processes; increases cost, complexity and **upgrade difficulty**.
- **Extensions** through user exits, BAdIs (SAP), add-ons, separate apps on a platform (SAP BTP) keep the core clean ("**clean core**").
- Guideline: **adopt best practices; customise only for true competitive advantage**.

## 9.2 Integration
- **Internal integration:** modules share one database (purchasing ↔ inventory ↔ finance).
- **External integration:** with legacy systems, banks, e-commerce, suppliers and customers.
- Methods: **APIs** (REST/OData, SOAP), **middleware** and **enterprise application integration (EAI)**, **enterprise service bus (ESB)**, **EDI** (electronic data interchange: standard formats such as EDIFACT, ANSI X12), file transfers, SAP **IDocs**, iPaaS (cloud integration).
- **Data migration:** extract, cleanse, transform and load legacy data (master data, open transactions, balances); validate.

---

# 10. Change Management and Training

## 10.1 Why Change Management
ERP changes jobs, processes and power structures. Most failures are **people** problems, not technical.

## 10.2 Models
- **Lewin's three-stage model:** **unfreeze** (create readiness) → **change** (move) → **refreeze** (institutionalise).
- **Kotter's 8 steps:** create urgency, build a guiding coalition, form a vision, communicate it, empower action, create short-term wins, consolidate gains, anchor in culture.
- **ADKAR:** Awareness, Desire, Knowledge, Ability, Reinforcement.

## 10.3 Handling Resistance
Communicate early and often, involve users (key users/super users), show benefits, top management visible support, training, incentives, addressing fears about jobs.

## 10.4 Training
- Who: project team (deep), **key users / super users** (train-the-trainer), end users (role-based), IT support staff, managers.
- Methods: classroom, hands-on in a **sandbox/training system**, e-learning, manuals and quick-reference guides, on-the-job support.
- Timing: just before go-live so knowledge is fresh; continuing after go-live.

---

# 11. ERP and E-Business

## 11.1 E-Business Models
**B2B** (business to business), **B2C** (business to consumer), **C2C**, B2G (government), B2E (employees).

## 11.2 ERP as the E-Business Backbone
- Online orders from e-commerce sites flow into ERP sales orders; inventory availability shown online; automatic billing.
- **Supplier portals**, **e-procurement**, **EDI** and web services connect partners.
- **ERP II:** extends ERP with **CRM**, **SCM**, **SRM** (supplier relationship management), **PLM** (product lifecycle management), e-commerce and collaboration.
- **Customer portals** and self-service; **business intelligence** on integrated data.

## 11.3 Related Systems
| System | Focus |
|--------|-------|
| CRM | customers: marketing, sales, service (Salesforce, SAP CRM) |
| SCM | planning and executing supply chains |
| SRM | supplier collaboration, sourcing |
| PLM | product design and engineering data |
| BI/analytics | dashboards, OLAP, data warehouse |

---

# 12. Post-Implementation Issues

- **Stabilisation (hypercare):** fixing defects, performance tuning, user support after go-live; productivity often dips at first.
- **Benefits realisation:** measure KPIs against the business case (inventory turnover, days sales outstanding, order cycle time, closing time).
- **Post-implementation review/audit:** lessons learned, unresolved issues, user satisfaction.
- **Ongoing support:** help desk, competency centre (**ERP Centre of Excellence**), knowledge transfer from consultants.
- **Upgrades and patches:** customisation makes upgrades costly; cloud ERP upgrades automatically.
- **Continuous improvement:** add modules, optimise processes, analytics.
- **Security and controls:** role-based access, **segregation of duties (SoD)** conflicts (e.g. same user creating vendors and paying them), audit trails, compliance (SOX).
- **Data governance:** keep master data clean.
- **Total cost of ownership** continues (licences, support, staff).

---

# 13. Hands-on with an ERP System (SAP or Odoo)

## 13.1 SAP Basics
- **SAP GUI** and **SAP Fiori** (web/mobile UI). Navigate with **transaction codes (T-codes)**.
- Organisational elements: **client**, **company code**, plant, storage location, sales organisation, purchasing organisation.
- Common T-codes:
| T-code | Purpose |
|--------|---------|
| ME21N | create purchase order |
| MIGO | goods movement (goods receipt) |
| MIRO | invoice verification |
| VA01 | create sales order |
| VL01N | create outbound delivery |
| VF01 | create billing document |
| MM01 | create material master |
| FB50 | GL journal entry |
| FS00 | GL account master |
| MD01 | MRP run |
| CO01 | create production order |
| PA30 | maintain HR master data |
| SE38 | ABAP editor |

## 13.2 Odoo Basics
- Open-source ERP (Python, PostgreSQL), modular **apps**: Sales, Purchase, Inventory, Accounting/Invoicing, Manufacturing (MRP), CRM, HR (Employees, Payroll, Time Off), Website/eCommerce, Point of Sale.
- Community (free) and Enterprise editions; Odoo.sh / Odoo Online hosting.
- Typical lab: install apps → configure company and chart of accounts → create products (BoM in Manufacturing) → create a quotation → confirm sales order → deliver → invoice → register payment; purchase flow: RFQ → purchase order → receipt → vendor bill.
- Customise with **Odoo Studio** (no code) or develop modules in Python and XML.

## 13.3 Lab Scenario: Order-to-Cash in Odoo
1. Sales → create quotation for customer → add product → confirm (becomes **sales order**).
2. Inventory → validate the **delivery order** (stock decreases).
3. Create **invoice** → post → register **payment** (accounting entries posted automatically).
4. Check reports: sales analysis, stock valuation, aged receivables.

---

# 14. Master Fact Sheet

| Topic | Key fact |
|-------|----------|
| Evolution | inventory control → MRP → MRP II → ERP → ERP II → cloud ERP |
| ERP core idea | single integrated database |
| MRP net requirement | gross − on hand − scheduled receipts + safety stock |
| P2P | requisition → PO → goods receipt → invoice → payment |
| Three-way match | PO, goods receipt, invoice |
| O2C | order → delivery → billing → payment |
| BPR (Hammer & Champy) | fundamental, radical, dramatic, process |
| Gap analysis | as-is vs ERP standard |
| Three-tier architecture | presentation, application, database |
| Master vs transaction data | stable vs event data |
| RFI / RFP | information / proposal from vendors |
| TCO | all costs over the system's life |
| SAP Activate | Prepare, Explore, Realize, Deploy, Run |
| Big bang vs phased | all at once (high risk) vs step by step |
| Top CSF | top management support |
| Configuration vs customisation | parameters vs code changes |
| EDI | standard electronic business documents |
| Lewin | unfreeze, change, refreeze |
| ADKAR | Awareness, Desire, Knowledge, Ability, Reinforcement |
| ERP II | ERP + CRM, SCM, SRM, PLM, e-business |
| SoD | segregation of duties |
| SAP T-codes | ME21N PO, MIGO GR, MIRO invoice, VA01 sales order |
| Odoo | open-source Python ERP |
