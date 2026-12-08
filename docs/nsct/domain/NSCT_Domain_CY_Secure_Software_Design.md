# NSCT Secure Software Design and Development: Complete Preparation Guide (BS CY Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Cyber Security). It follows the HEC NSCT 2027 course outline for Secure Software Design and Development.

## Course Map

| # | Topic |
|---|-------|
| 1 | Secure software concepts, system issues and system properties |
| 2 | Project time management, costing and quality assurance |
| 3 | Security in the SDLC and risk management |
| 4 | Security standards and best practices (NIST, FIPS, OWASP) |
| 5 | Security methodologies: Socratic, OCTAVE, STRIDE, DREAD, OSSTMM |
| 6 | Security frameworks: Zachman, COBIT, SABSA |
| 7 | Regulations, privacy and compliance |
| 8 | Security models and trusted computing |
| 9 | Secure software requirements |
| 10 | Secure software design principles and processes |
| 11 | Secure implementation and defensive coding |
| 12 | Common vulnerabilities: buffer overflow, format strings, SQLi, XSS, CSRF, sessions |
| 13 | Secure software testing and acceptance |
| 14 | Legal protection, deployment, operations, maintenance and disposal |
| 15 | Master fact sheet |

---

# 1. Secure Software Concepts, System Issues and System Properties

## 1.1 What Secure Software Is
Software that keeps working correctly **under attack**, protects the data it handles and resists, tolerates and recovers from attacks. Security is a **property built in** throughout the lifecycle, not a feature added at the end.

## 1.2 Core Security Concepts
- **Confidentiality, Integrity, Availability (CIA)**.
- **Authentication** (verify identity), **authorisation** (grant rights), **accountability/auditing** (logs tie actions to users), **non-repudiation**.
- Together with identification: the **AAA** or **IAAA** model.
- **Session management**, **error/exception management** and **configuration parameter management** are also core concepts (ISC² CSSLP).

## 1.3 System Issues
- Software runs inside systems: OS, network, hardware, other services and people. Weakness in any part can compromise the whole.
- **Complexity** is the enemy of security; legacy components, third-party libraries (supply chain), integration interfaces, and misconfiguration create risk.
- Bugs vs **flaws**: a bug is an implementation error (buffer overflow); a flaw is a design error (missing authorisation check). About half of security problems are design flaws.

## 1.4 Secure System Properties
- **Dependability:** reliability, availability, safety, integrity, maintainability.
- **Trustworthiness:** no exploitable weaknesses or malicious logic.
- **Predictable execution:** behaves as specified even with malicious input.
- **Conformance** to requirements and standards.
- **Resilience:** resist, tolerate and recover from attacks.
- **Attack surface** should be minimal.

---

# 2. Project Time Management, Costing and Quality Assurance

## 2.1 Time Management
- Define activities (WBS: work breakdown structure), sequence them, estimate durations, build the schedule, control it.
- **Gantt charts**; **network diagrams**; **Critical Path Method (CPM):** the longest path through the activity network = minimum project duration; activities on it have zero **slack (float)**.
- **PERT** three-point estimate: **TE = (O + 4M + P) / 6**. Example: O = 4, M = 6, P = 14 days → TE = (4 + 24 + 14)/6 = **7 days**.
- Security activities (threat modelling, code review, pen testing) must be scheduled, not squeezed in at the end.

## 2.2 Costing
- Estimation: expert judgement, analogy, **function points**, **COCOMO** (Effort = a × KLOC^b person-months; basic organic mode a = 2.4, b = 1.05).
- **Earned value management:** PV (planned value), EV (earned value), AC (actual cost). **CPI = EV/AC**, **SPI = EV/PV** (> 1 is good). CV = EV − AC, SV = EV − PV.
  - Example: PV 100, EV 80, AC 90 → CPI = 0.89 (over budget), SPI = 0.8 (behind schedule).
- The cost to fix a security defect grows dramatically in later phases: "shift left" saves money.

## 2.3 Software Quality Assurance
QA ensures processes and products meet requirements: reviews, inspections, audits, testing, metrics, standards (ISO 9001, CMMI). **Security assurance** is part of quality: secure coding standards, security reviews and security test gates.

---

# 3. Security in the SDLC and Risk Management

## 3.1 Security Activities per SDLC Phase
| Phase | Security activities |
|-------|---------------------|
| Requirements | security and privacy requirements, abuse/misuse cases, risk assessment |
| Design | **threat modelling**, secure architecture, design reviews, attack surface analysis |
| Implementation | secure coding standards, static analysis (SAST), peer code review |
| Testing | security testing, DAST, fuzzing, penetration testing |
| Deployment | secure configuration, hardening, final security review |
| Operations/maintenance | patching, monitoring, incident response, vulnerability management |
| Disposal | data sanitisation, decommissioning |

## 3.2 Secure Development Lifecycles
- **Microsoft SDL:** training → requirements → design → implementation → verification → release → response.
- **OWASP SAMM** (Software Assurance Maturity Model): governance, design, implementation, verification, operations.
- **BSIMM** (Building Security In Maturity Model): describes what real organisations do.
- **NIST SSDF (SP 800-218):** prepare the organisation, protect the software, produce well-secured software, respond to vulnerabilities.
- **DevSecOps:** automate security checks in CI/CD pipelines.

## 3.3 Risk Management
- **Risk = threat × vulnerability × impact** (likelihood × impact).
- Process: identify assets → identify threats and vulnerabilities → analyse likelihood and impact → evaluate and prioritise → treat (mitigate, transfer, avoid, accept) → monitor.
- **Qualitative** (high/medium/low matrices) vs **quantitative** (ALE = SLE × ARO).
- **Residual risk** remains after controls; management must formally accept it.
- NIST **Risk Management Framework (SP 800-37):** categorise, select, implement, assess, authorise, monitor. **NIST SP 800-30** guides risk assessments.

---

# 4. Security Standards and Best Practices (NIST, FIPS, OWASP)

## 4.1 Coding Standards
- **SEI CERT** secure coding standards (C, C++, Java), **MISRA C** (safety-critical), CWE (Common Weakness Enumeration) and the **CWE Top 25** most dangerous weaknesses.
- Organisational coding standards define banned functions (e.g. `strcpy`, `gets`), input validation rules, error handling and logging conventions.

## 4.2 NIST Standards
- **SP 800-53:** security and privacy controls catalogue. **SP 800-64** (security in the SDLC), **SP 800-218** (SSDF), **SP 800-63** (digital identity/authentication), **SP 800-115** (security testing), **SP 800-88** (media sanitisation), NIST Cybersecurity Framework.

## 4.3 Federal Information Processing Standards (FIPS)
- **FIPS 140-2/140-3:** security requirements for **cryptographic modules** (levels 1–4).
- **FIPS 197:** AES. **FIPS 180-4:** SHA family. **FIPS 186:** digital signatures (DSA, ECDSA, RSA). **FIPS 199:** security categorisation (low/moderate/high impact on CIA). **FIPS 200:** minimum security requirements.

## 4.4 OWASP Best Practices
- **OWASP Top 10 (2021):** A01 Broken Access Control, A02 Cryptographic Failures, A03 Injection (incl. XSS), A04 Insecure Design, A05 Security Misconfiguration, A06 Vulnerable and Outdated Components, A07 Identification and Authentication Failures, A08 Software and Data Integrity Failures, A09 Security Logging and Monitoring Failures, A10 Server-Side Request Forgery (SSRF).
- **OWASP Development Guide:** how to build secure web applications (architecture, authentication, session management, data validation).
- **OWASP Code Review Guide:** methodology and checklists for manual security code review (focus on input handling, auth, crypto, error handling).
- **OWASP Testing Guide (WSTG):** methodology for web application security testing (information gathering, configuration, identity, authentication, authorisation, session, input validation, error handling, crypto, business logic, client-side).
- Also **ASVS** (Application Security Verification Standard, levels 1–3), Cheat Sheet Series, ZAP (scanner), Dependency-Check.

---

# 5. Security Methodologies: Socratic, OCTAVE, STRIDE, DREAD, OSSTMM

## 5.1 Socratic Methodology
A questioning technique for security reviews and requirements: the analyst asks probing "why", "what if" and "how" questions to expose hidden assumptions and gaps (e.g. "What happens if this input is empty? Who else can call this API?"). Useful in design reviews and when eliciting security requirements from stakeholders.

## 5.2 OCTAVE
**Operationally Critical Threat, Asset, and Vulnerability Evaluation** (CERT/SEI): a self-directed, **organisational risk assessment** run by an internal team.
- Phase 1: build asset-based threat profiles (organisational view).
- Phase 2: identify infrastructure vulnerabilities (technological view).
- Phase 3: develop a security strategy and mitigation plans.
- Variants: OCTAVE-S (small organisations), OCTAVE Allegro (streamlined, information-asset focused).

## 5.3 STRIDE (Microsoft threat classification)
| Threat | Violates | Example | Mitigation |
|--------|----------|---------|-----------|
| **S**poofing | authentication | stolen credentials | strong auth, MFA |
| **T**ampering | integrity | modify data in transit | hashes, signatures, MACs |
| **R**epudiation | non-repudiation | deny placing an order | secure audit logs, signatures |
| **I**nformation disclosure | confidentiality | data leak | encryption, access control |
| **D**enial of service | availability | resource exhaustion | rate limits, redundancy |
| **E**levation of privilege | authorisation | user becomes admin | least privilege, authorisation checks |

Threat modelling steps: model the system with **data flow diagrams** (processes, data stores, data flows, external entities, **trust boundaries**), identify threats per element with STRIDE, rate them, mitigate, validate. Tools: Microsoft Threat Modeling Tool, OWASP Threat Dragon. Attack trees are an alternative.

## 5.4 DREAD (risk rating)
Score each threat (e.g. 1–10) on **D**amage potential, **R**eproducibility, **E**xploitability, **A**ffected users, **D**iscoverability; risk = average.
- Example: D 8, R 10, E 7, A 10, D 5 → (8 + 10 + 7 + 10 + 5)/5 = **8** (high).
- Criticised as subjective; CVSS is common today.

## 5.5 OSSTMM
**Open Source Security Testing Methodology Manual** (ISECOM): a peer-reviewed methodology for **operational security testing and measurement**, covering channels (human, physical, wireless, telecommunications, data networks). It uses metrics such as **RAV** (risk assessment values) to give a factual measure of the attack surface.

---

# 6. Security Frameworks: Zachman, COBIT, SABSA

## 6.1 Zachman Framework
An **enterprise architecture** framework: a 6 × 6 matrix.
- Columns (interrogatives): **What** (data), **How** (function), **Where** (network), **Who** (people), **When** (time), **Why** (motivation).
- Rows (perspectives): planner (scope), owner (business), designer (system), builder (technology), subcontractor (components), the working system.
- Helps ensure security is considered for every viewpoint; it is a taxonomy, not a process.

## 6.2 COBIT
**Control Objectives for Information and Related Technology** (ISACA): an IT **governance and management** framework that aligns IT with business goals.
- COBIT 2019 separates **governance** (EDM: Evaluate, Direct, Monitor) from **management** (APO, BAI, DSS, MEA: Align-Plan-Organise, Build-Acquire-Implement, Deliver-Service-Support, Monitor-Evaluate-Assess).
- Used for audits, control objectives and maturity/capability assessment.

## 6.3 SABSA
**Sherwood Applied Business Security Architecture:** a risk-driven, **business-driven enterprise security architecture** methodology.
- Six layers: **contextual** (business view), **conceptual** (architect), **logical** (designer), **physical** (builder), **component** (tradesman), **operational** (facilities manager).
- Columns ask the same six questions as Zachman (what, why, how, who, where, when). Uses business attribute profiling to trace security controls back to business requirements.

## 6.4 Other Frameworks
ISO/IEC 27001 (ISMS), **TOGAF** (enterprise architecture), ITIL (IT service management), NIST CSF.

---

# 7. Regulations, Privacy and Compliance

## 7.1 Privacy Principles
Notice, choice/consent, **purpose limitation**, **data minimisation**, accuracy, storage limitation, security, access and correction, accountability. **Privacy by design** (Ann Cavoukian's 7 principles): proactive, privacy as default, embedded in design, full functionality (positive-sum), end-to-end security, visibility, user-centric.

## 7.2 Key Regulations
- **GDPR (EU):** lawful basis for processing, data subject rights (access, rectification, erasure "right to be forgotten", portability), 72-hour breach notification, DPIA, fines up to 4% of global turnover.
- **HIPAA (US):** health information. **PCI DSS:** payment card data (12 requirements). **SOX:** financial reporting integrity. **GLBA:** financial privacy. **CCPA/CPRA:** California consumer privacy. **FISMA:** US federal systems.
- **Pakistan:** **Prevention of Electronic Crimes Act (PECA) 2016**; draft Personal Data Protection Bill.
- Data classification, retention and **cross-border transfer** rules affect software design.

## 7.3 Compliance in Software
Map regulatory requirements to security requirements, implement controls (encryption, audit logs, consent management), keep evidence for audits, perform **privacy impact assessments**. Techniques: anonymisation, **pseudonymisation**, tokenisation, data masking.

---

# 8. Security Models and Trusted Computing

## 8.1 Bell-LaPadula (BLP): Confidentiality
- Formal state-machine model for **military confidentiality** with security levels (Top Secret > Secret > Confidential > Unclassified).
- **Simple security property: no read up** (a subject cannot read an object at a higher level).
- **\*-property (star): no write down** (a subject cannot write to a lower level, preventing leaks).
- **Strong star property:** read/write only at the same level. **Discretionary security property:** uses an access matrix.
- Does not address integrity.

## 8.2 Biba: Integrity
The dual of BLP: **no read down** (simple integrity) and **no write up** (\*-integrity).

## 8.3 Clark-Wilson: Integrity for Commercial Systems
- Users never access data directly; they use **well-formed transactions**.
- **Access triple: (subject, transformation procedure, constrained data item)** → user, TP, CDI.
- Elements: **CDI** (constrained data items), **UDI** (unconstrained data items, e.g. input), **TP** (transformation procedures), **IVP** (integrity verification procedures).
- Enforces **separation of duties** and auditing; fits banking and business systems.

## 8.4 Other Models
**Brewer-Nash (Chinese Wall):** prevents conflicts of interest dynamically. **Graham-Denning**, **Harrison-Ruzzo-Ullman (HRU)**: access rights management. **Lattice-based** and **non-interference** models.

## 8.5 Trusted Computing
- **Trusted Computing Base (TCB):** all hardware, firmware and software components critical to security; keep it small.
- **Reference monitor:** mediates every access; must be **tamper-proof**, **always invoked** (complete mediation) and **small enough to verify**. The **security kernel** implements it.
- **Trusted Platform Module (TPM):** a hardware chip for secure key storage, **measured/secure boot**, remote attestation, sealing data to a platform state.
- **Secure enclaves** (Intel SGX, ARM TrustZone), **Common Criteria** (ISO/IEC 15408) evaluation assurance levels EAL1–EAL7, and the old Orange Book (TCSEC) classes D–A1.

---

# 9. Secure Software Requirements

## 9.1 Sources for Security Requirements
- **Internal:** organisational policies, standards, business requirements, risk assessments, data classification.
- **External:** laws and regulations (GDPR, PCI DSS, HIPAA), contracts, industry standards (OWASP ASVS, NIST).
- **Threat modelling** and **abuse/misuse cases** (what an attacker wants to do), past incidents, penetration test findings.
- Stakeholders: business owners, legal, compliance, operations, end users.

## 9.2 Types of Security Requirements
| Type | Example |
|------|---------|
| Confidentiality | encrypt card numbers at rest with AES-256 |
| Integrity | sign software updates; validate all input |
| Availability | 99.9% uptime; recover within 4 hours (RTO) |
| Authentication | MFA for administrators |
| Authorisation | role-based access; deny by default |
| Accountability/auditing | log all logins and privilege changes with timestamps |
| Session management | expire sessions after 15 minutes idle; regenerate ID on login |
| Error handling | show generic error messages; no stack traces to users |
| Configuration management | no default passwords; secure defaults |
| Privacy | collect only needed data; support erasure requests |
| Others | interface, deployment, operational, archiving, international, procurement requirements |

## 9.3 Techniques
**Misuse/abuse cases** (use case diagrams with mal-actors), **data classification and labelling**, **subject-object matrix** (who may do what to which data), **use-case-to-misuse-case mapping**, security requirements traceability matrix (SRTM), protection needs elicitation (PNE). Requirements must be specific, measurable and testable.

---

# 10. Secure Software Design Principles and Processes

## 10.1 Design Considerations
Attack surface reduction, threat modelling, choosing secure architectures (layered, tiered), secure interfaces, data protection (encryption at rest and in transit), secure authentication and session design, logging design, error handling, and the use of proven components.

## 10.2 Saltzer and Schroeder Secure Design Principles (and others)
| Principle | Meaning |
|-----------|---------|
| **Least privilege** | give only the rights needed, for the time needed |
| **Fail-safe defaults** | deny by default; access must be explicitly granted |
| **Economy of mechanism** | keep the design simple and small |
| **Complete mediation** | check every access, every time (no caching of decisions) |
| **Open design** | security must not depend on secrecy of the design (Kerckhoffs) |
| **Separation of privilege** | require more than one condition (e.g. two keys) |
| **Least common mechanism** | minimise shared mechanisms between users |
| **Psychological acceptability** | security should be easy to use |
| **Defence in depth** | multiple layers of controls |
| **Weakest link**, **leveraging existing components**, **single point of failure** avoidance | |
| **Secure by default / secure in deployment** | |

## 10.3 IT Security Principles (NIST SP 800-27)
Establish a sound security policy as the foundation, treat security as integral to design, delineate physical and logical boundaries, reduce risk to an acceptable level, assume external systems are insecure, implement layered security, design for availability and recovery, use open standards, minimise system elements to be trusted, and authenticate users and processes.

## 10.4 Design Processes
- Architecture risk analysis, **threat modelling** (STRIDE on DFDs), **design reviews** against principles, choosing security patterns (secure proxy, authentication enforcer, input validator, secure logger), documenting security decisions.
- Cryptographic design: use vetted libraries, approved algorithms (AES, SHA-256, RSA-2048+/ECC), proper key management; never roll your own crypto.
- Secure design of interfaces and APIs: authentication on every call, rate limiting, input validation, output encoding.

---

# 11. Secure Implementation and Defensive Coding

## 11.1 Development Methodologies and Security
Waterfall (security gates at phase ends), iterative/spiral (risk-driven), **agile** (security user stories, evil user stories, security in the Definition of Done, sprint-level threat modelling), **DevSecOps** (automated SAST, DAST, SCA in pipelines), formal methods for high-assurance code.

## 11.2 Defensive Coding Practices
- **Input validation:** validate type, length, format and range on the **server side**; prefer **allow-lists** (whitelists) over deny-lists; canonicalise before validating.
- **Output encoding** for the target context (HTML, JavaScript, URL, SQL).
- **Parameterised queries** / prepared statements; stored procedures used safely; ORM.
- **Safe memory handling:** bounds checking; use safe functions (`strncpy`/`strlcpy`, `fgets` instead of `gets`, `snprintf`); memory-safe languages (Rust, Java, C#, Go).
- **Error and exception handling:** fail securely, generic messages to users, detailed logs internally; no sensitive data in logs.
- **Secure session management**, strong password storage (**bcrypt, scrypt, Argon2, PBKDF2** with salt), secure randomness (CSPRNG).
- **Least privilege** for processes and database accounts; avoid hard-coded credentials and secrets.
- **Concurrency safety:** avoid **race conditions** and **TOCTOU** (time-of-check to time-of-use) bugs with locks and atomic operations.
- **Type safety**, integer overflow checks, avoiding unsafe deserialisation, safe file handling (path traversal checks), **code signing**.
- **Code review** (manual and automated **SAST**: SonarQube, Checkmarx, Fortify), **software composition analysis** for vulnerable libraries.

## 11.3 Avoiding Polymorphic Malware Attacks
Polymorphic malware changes its code (encryption with a varying key, mutation engines) each time it spreads to evade signatures; **metamorphic** malware rewrites its whole body. Defences in software: code signing and integrity verification, memory protections (**DEP/NX**, **ASLR**, stack canaries, **CFI**), least privilege, application allow-listing, sandboxing, behaviour-based detection, secure update channels, avoiding code that executes untrusted data (eval, dynamic loading).

---

# 12. Common Vulnerabilities: Buffer Overflow, Format Strings, SQLi, XSS, CSRF, Sessions

## 12.1 Buffer Overflow
Writing past the end of a buffer overwrites adjacent memory (stack: return address → control flow hijack; heap: metadata, function pointers).
```c
char buf[16];
strcpy(buf, user_input);   // unsafe: no length check
```
Controls: bounds checking, safe APIs, compiler protections (**stack canaries**, `-fstack-protector`, FORTIFY_SOURCE), **ASLR**, **DEP/NX**, memory-safe languages, fuzzing.

## 12.2 Format String Bug
Passing user input as the format string: `printf(user_input);`. `%x` reads stack memory (information leak); `%n` **writes** to memory (code execution). Fix: `printf("%s", user_input);` and compiler warnings (-Wformat-security).

## 12.3 SQL Injection
User input changes the structure of a SQL query.
- Vulnerable: `"SELECT * FROM users WHERE name='" + name + "' AND pass='" + pass + "'"`; input `' OR '1'='1' --` bypasses login.
- Types: in-band (error-based, **UNION**-based), **blind** (boolean, time-based), out-of-band; second-order.
- Controls: **parameterised queries**, stored procedures without dynamic SQL, input validation, least-privilege DB accounts, WAF, ORM.

## 12.4 Cross-Site Scripting (XSS)
Attacker-supplied script runs in another user's browser.
- **Reflected** (in the request, echoed back), **stored/persistent** (saved in the database, e.g. comments), **DOM-based** (client-side JS writes untrusted data into the page).
- Impact: session/cookie theft, defacement, keylogging, phishing.
- Controls: **context-aware output encoding**, input validation, **Content Security Policy (CSP)**, **HttpOnly** cookies, frameworks that auto-escape, sanitising HTML (DOMPurify).

## 12.5 Cross-Site Request Forgery (CSRF)
A malicious site makes the victim's browser send an authenticated request (with cookies) to a trusted site, e.g. a hidden form that transfers money.
- Controls: **anti-CSRF (synchroniser) tokens**, **SameSite** cookie attribute, checking Origin/Referer headers, re-authentication for sensitive actions, not using GET for state changes.
- XSS vs CSRF: XSS exploits the user's trust in a site; CSRF exploits the site's trust in the user's browser.

## 12.6 Session Management Vulnerabilities
- **Session hijacking** (stolen session ID via XSS or sniffing), **session fixation** (attacker sets a known ID before login), predictable IDs, missing expiry, IDs in URLs.
- Controls: long random session IDs, **regenerate the ID after login**, **Secure**, **HttpOnly** and **SameSite** cookie flags, HTTPS everywhere, idle and absolute timeouts, invalidate on logout.

## 12.7 Replication of Vulnerabilities and Exploitation
Security testers **reproduce** a reported vulnerability in a controlled lab to confirm it, understand root cause and verify the fix; a **proof of concept (PoC)** exploit demonstrates impact. Patching includes **regression tests** so the vulnerability is not reintroduced, and variant analysis to find similar bugs elsewhere. Exploitation must only occur with authorisation (ethical and legal).

## 12.8 Others
Command injection, path traversal, insecure direct object references (IDOR), XML external entities (XXE), insecure deserialisation, SSRF, open redirects, race conditions, hard-coded credentials, clickjacking (defend with X-Frame-Options/CSP frame-ancestors).

---

# 13. Secure Software Testing and Acceptance

## 13.1 Security Testing Methodologies
- **White box** (full knowledge: code review, SAST), **black box** (no knowledge: DAST, pen testing), **grey box** (partial knowledge).
- **Static Application Security Testing (SAST):** analyse source without running. **Dynamic (DAST):** test the running app (OWASP ZAP, Burp Suite). **Interactive (IAST):** instrumented runtime. **Software composition analysis (SCA):** known-vulnerable libraries.
- **Fuzzing:** send malformed/random input to find crashes (mutation-based and generation-based; AFL, libFuzzer).
- **Penetration testing:** authorised simulated attacks: planning and scoping → reconnaissance → scanning → exploitation → post-exploitation → reporting. Methodologies: OWASP WSTG, OSSTMM, PTES, NIST SP 800-115.
- **Vulnerability scanning**, **security regression testing**, **threat-model-driven tests**, testing of authentication, authorisation, session management, input validation, error handling and crypto.

## 13.2 Types of Software Security Tests
Attack surface validation, **misuse case testing**, **scanning**, **simulation testing** (production-like environment), **failure testing** (fault injection, chaos), **cryptographic validation** (FIPS 140 module testing), **load and stress testing** for DoS resilience, **regression testing**, **environment testing** (interoperability, disaster recovery testing), **privacy testing**.

## 13.3 Defect Handling
Report, triage by severity (CVSS), fix, verify, track to closure. Bug bars define which security bugs block release.

## 13.4 Software Acceptance
- Before release, verify the software meets functional and **security acceptance criteria**: all high-severity issues fixed or risk-accepted, security tests passed, documentation complete (installation guides, security configuration), compliance evidence ready.
- **Certification** (technical evaluation of security controls) and **accreditation/authorisation** (management formally accepts residual risk and approves operation).
- Pre-release activities: final security review, **code signing**, completion criteria, change control, **go/no-go decision**; post-release: independent verification and validation (IV&V).
- Supply-chain acceptance for third-party/COTS software: vendor assessments, SBOM (software bill of materials), escrow.

---

# 14. Legal Protection, Deployment, Operations, Maintenance and Disposal

## 14.1 Legal Protection Mechanisms
- **Intellectual property:** **copyright** (protects code expression automatically), **patents** (novel inventions/algorithms in some jurisdictions), **trademarks** (names and logos), **trade secrets** (confidential information, protected via NDAs).
- **Licences:** proprietary (EULA), open source: **permissive** (MIT, BSD, Apache 2.0) vs **copyleft** (GPL requires derived works to be released under GPL; LGPL; AGPL for network use).
- Contracts and **service-level agreements (SLAs)**, **non-disclosure agreements (NDAs)**, **non-compete** clauses, **software escrow** (source held by a third party for the customer if the vendor fails).
- Anti-piracy and protection techniques: licence keys, obfuscation, code signing, digital rights management (DRM), anti-tamper.
- Cyber laws (PECA 2016, Computer Fraud and Abuse Act, DMCA).

## 14.2 Secure Deployment
Secure installation and **hardening** (remove default accounts, disable unused services and ports, apply least privilege), secure configuration baselines (CIS Benchmarks), secrets management, environment separation, **release management** with code signing and integrity checks, bootstrapping security (secure startup, key provisioning).

## 14.3 Operations and Maintenance
- **Monitoring** (logs, SIEM, intrusion detection, continuous monitoring), metrics.
- **Incident management:** preparation, detection and analysis, containment, eradication, recovery, post-incident review.
- **Problem management** (root cause), **change management** (CAB approval), **patch management** (test then deploy; emergency patches), **vulnerability disclosure** programmes and bug bounties.
- Backup, recovery and **business continuity**.

## 14.4 Disposal
- **End-of-life** policies: notify users, stop support, migrate data, archive or destroy.
- **Data sanitisation (NIST SP 800-88):** **clear** (overwrite with standard tools), **purge** (degauss, secure erase, cryptographic erase), **destroy** (shred, incinerate, pulverise).
- Remove credentials, revoke certificates and keys, update documentation and asset inventories; beware **data remanence**.

---

# 15. Master Fact Sheet

| Topic | Key fact |
|-------|----------|
| PERT | (O + 4M + P)/6 |
| CPI / SPI | EV/AC, EV/PV (< 1 is bad) |
| OWASP Top 10 #1 (2021) | Broken Access Control |
| FIPS 140 | cryptographic module security levels 1–4 |
| FIPS 199 | security categorisation (low/moderate/high) |
| STRIDE | Spoofing, Tampering, Repudiation, Information disclosure, DoS, Elevation of privilege |
| DREAD | Damage, Reproducibility, Exploitability, Affected users, Discoverability |
| OCTAVE | self-directed organisational risk evaluation (CERT) |
| OSSTMM | operational security testing methodology (ISECOM) |
| Zachman | 6 × 6 enterprise architecture matrix |
| COBIT | IT governance (ISACA); EDM governance |
| SABSA | business-driven security architecture, 6 layers |
| BLP | no read up, no write down (confidentiality) |
| Biba | no read down, no write up (integrity) |
| Clark-Wilson | access triple (user, TP, CDI) |
| Reference monitor | tamper-proof, always invoked, verifiable |
| Saltzer & Schroeder | least privilege, fail-safe defaults, complete mediation, open design… |
| Format string fix | printf("%s", input) |
| SQLi fix | parameterised queries |
| XSS fix | output encoding + CSP + HttpOnly |
| CSRF fix | anti-CSRF tokens + SameSite |
| Session fixation fix | regenerate ID on login |
| SAST / DAST | source code / running app |
| Copyleft | GPL; permissive: MIT, BSD, Apache |
| NIST SP 800-88 | clear, purge, destroy |
