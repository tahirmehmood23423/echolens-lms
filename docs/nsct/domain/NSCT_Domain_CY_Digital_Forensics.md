# NSCT Digital Forensics: Complete Preparation Guide (BS CY Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Cyber Security). It follows the HEC NSCT 2027 course outline for Digital Forensics.

## Course Map

| # | Topic |
|---|-------|
| 1 | Introduction to digital forensics, uses and key technical concepts |
| 2 | Challenges, and computer experts vs forensic experts |
| 3 | Investigative process methodologies |
| 4 | Education, training and awareness; ethics and professional conduct |
| 5 | Laws, standards and regulations |
| 6 | Digital evidence management and collecting evidence |
| 7 | Discovery of computers and storage media |
| 8 | Anti-forensics |
| 9 | Network and Internet forensics |
| 10 | Mobile and embedded forensics |
| 11 | Cloud and social media forensics |
| 12 | Audio/video evidence, forensic readiness and tools |
| 13 | Data visualization and analysis for forensics |
| 14 | Master fact sheet |

---

# 1. Introduction to Digital Forensics, Uses and Key Technical Concepts

## 1.1 Definition
**Digital forensics** is the scientific process of **identifying, preserving, collecting, analysing and presenting** digital evidence in a way that is **legally admissible**. Branches: computer, network, mobile, memory, cloud, database, malware, IoT and multimedia forensics.

## 1.2 Uses
- **Criminal investigations:** fraud, child exploitation, terrorism, cyber attacks, homicide (phones, location data).
- **Civil litigation:** e-discovery, intellectual property theft, contract disputes.
- **Corporate/internal investigations:** policy violations, insider threats, harassment.
- **Incident response:** determine how a breach happened, scope and impact.
- **Intelligence**, data recovery, regulatory compliance.

## 1.3 Key Technical Concepts
- **Bits, bytes and encoding:** binary, hexadecimal, ASCII/Unicode; endianness.
- **Storage:** sectors (512 bytes or 4 KB), clusters (allocation units), partitions (MBR, GPT), volumes, file systems (FAT32, exFAT, **NTFS**, ext4, APFS, HFS+).
- **Allocated vs unallocated space**, **slack space** (file slack = unused space at the end of the last cluster; RAM slack), deleted files (directory entry marked deleted; data remains until overwritten).
- **Metadata:** file system timestamps **MAC(B) times**: Modified, Accessed, Changed (metadata change / MFT entry modified), Born (created). EXIF data in photos, document properties.
- **NTFS:** the **Master File Table (MFT)** holds a record per file; small files are **resident** inside the MFT; $LogFile, $UsnJrnl journals record changes; **Alternate Data Streams (ADS)** can hide data.
- **Volatile vs non-volatile data:** RAM, running processes, network connections vanish at power-off.
- **Hashing:** MD5, SHA-1, **SHA-256** fingerprints to prove integrity; matching hashes means identical data.
- **File signatures (magic numbers):** JPEG `FF D8 FF`, PNG `89 50 4E 47`, PDF `25 50 44 46` (%PDF), ZIP/DOCX `50 4B 03 04` (PK). Signature analysis detects renamed extensions.
- **Locard's exchange principle:** every contact leaves a trace, which applies to digital systems too (logs, artefacts).

---

# 2. Challenges, and Computer Experts vs Forensic Experts

## 2.1 Challenges in Digital Forensics
- **Volume** of data (terabytes per case, backlogs).
- **Encryption** (BitLocker, FileVault, encrypted phones, end-to-end messaging).
- **Cloud** storage across jurisdictions; lack of physical access.
- **Device diversity** (IoT, wearables, vehicles), proprietary formats, rapid technology change.
- **Anti-forensics** techniques; volatile evidence.
- **Legal** issues: privacy, jurisdiction, warrants, admissibility; cost and skilled staff shortage.
- **SSD TRIM and wear levelling** destroy deleted data quickly.

## 2.2 Computer Expert vs Digital Forensics Expert
| Computer (IT) expert | Digital forensics expert |
|----------------------|--------------------------|
| goal: keep systems running, fix problems | goal: find, preserve and explain evidence |
| may change the system while troubleshooting | never alters original evidence (works on forensic copies) |
| no chain of custody | strict documentation and chain of custody |
| technical reports for IT | reports and **expert testimony** for courts |
| may reboot, install tools | uses write blockers, validated tools, repeatable methods |

A forensic expert must explain findings simply to non-technical judges and juries and withstand cross-examination.

---

# 3. Investigative Process Methodologies

## 3.1 General Process (NIST SP 800-86)
1. **Collection:** identify, label, record and acquire data while preserving integrity.
2. **Examination:** process data with automated and manual methods; extract relevant data.
3. **Analysis:** derive useful information that answers the investigation questions.
4. **Reporting:** present findings, methods, tools and recommendations.

## 3.2 Other Models
- **DFRWS model:** identification → preservation → collection → examination → analysis → presentation → decision.
- **ACPO principles (UK):**
  1. No action should change data that may be relied upon in court.
  2. If original data must be accessed, the person must be competent and explain the implications.
  3. An **audit trail** of all processes must be kept, so a third party can repeat them and get the same result.
  4. The officer in charge is responsible for ensuring the principles are followed.
- **Incident response (NIST SP 800-61):** preparation → detection and analysis → containment, eradication and recovery → post-incident activity.
- Scientific method: form hypotheses, test them against evidence, consider alternative explanations.

## 3.3 Case Workflow
Obtain authorisation (warrant, consent, corporate policy) → secure the scene and photograph it → identify devices → decide on **live vs dead (post-mortem) acquisition** → acquire with hashes → transport and store securely → analyse forensic copies → document everything → report and testify.

---

# 4. Education, Training and Awareness; Ethics and Professional Conduct

## 4.1 Education, Training and Awareness
- Forensic examiners need knowledge of operating systems, file systems, networks, mobile devices, law and report writing, plus continuous training because technology changes fast.
- **Certifications:** GCFA, GCFE (SANS/GIAC), **EnCE** (EnCase), **CHFI** (EC-Council), CFCE (IACIS), ACE (AccessData), CCE.
- **Proficiency testing** and tool validation keep labs reliable; labs pursue **ISO/IEC 17025** accreditation.
- **Awareness** for first responders and employees: don't switch off or browse a suspect device; call the forensic team.

## 4.2 Ethics and Professional Conduct
- **Objectivity and impartiality:** report all findings, including **exculpatory** evidence (that helps the accused).
- **Integrity and honesty:** never alter, fabricate or overstate evidence; admit tool and method limitations.
- **Confidentiality** and privacy: examine only what is authorised (scope of the warrant).
- **Competence:** take only cases within your expertise.
- Avoid **conflicts of interest**; follow professional codes (ISC², IACIS, ACFE). Expert witnesses owe their duty to the court, not the party paying them.

---

# 5. Laws, Standards and Regulations

## 5.1 Legal Concepts
- **Admissibility:** evidence must be **relevant**, **authentic**, **reliable**, **complete** and obtained legally. Illegally obtained evidence may be excluded ("fruit of the poisonous tree" in the US).
- **Search and seizure:** warrants, consent, plain view; the Fourth Amendment (US).
- **Hearsay** rules; business records exceptions for logs.
- **Daubert standard** (US): scientific testimony must use testable methods with known error rates, peer review and general acceptance (Frye standard: general acceptance).
- **Best evidence rule:** an accurate, verified copy (bit-stream image) is acceptable.

## 5.2 Relevant Laws
- **Pakistan:** **Prevention of Electronic Crimes Act (PECA) 2016** (unauthorised access, data interference, cyber terrorism, electronic fraud; FIA Cyber Crime Wing investigates; Sections on preservation and real-time collection of data), **Qanun-e-Shahadat Order 1984** (evidence law; amended for electronic evidence), Electronic Transactions Ordinance 2002.
- **International:** Budapest Convention on Cybercrime, US Computer Fraud and Abuse Act, Electronic Communications Privacy Act, UK Computer Misuse Act, GDPR (privacy constraints on data handling).

## 5.3 Standards
- **ISO/IEC 27037:** identification, collection, acquisition and preservation of digital evidence.
- **ISO/IEC 27041** (assuring methods), **27042** (analysis and interpretation), **27043** (investigation principles and processes), **ISO/IEC 17025** (lab competence).
- **NIST SP 800-86** (integrating forensics into incident response), **NIST SP 800-101** (mobile device forensics), **NIST CFTT** (Computer Forensics Tool Testing).
- **SWGDE** best practices, **ACPO** Good Practice Guide, RFC 3227 (evidence collection and archiving, order of volatility).

---

# 6. Digital Evidence Management and Collecting Evidence

## 6.1 Characteristics of Digital Evidence
Latent (needs tools to see), fragile (easily altered or destroyed), easily copied exactly, can cross borders quickly, time-sensitive.

## 6.2 Chain of Custody
A documented record of **who** collected, handled, transferred and stored evidence, **when**, **where** and **why**, from seizure to court. Any gap can make evidence inadmissible. Includes evidence labels, tamper-evident bags, hash values, and secure storage logs.

## 6.3 Order of Volatility (RFC 3227)
Collect the most volatile first:
1. CPU registers and cache
2. Routing table, ARP cache, process table, kernel statistics, **RAM**
3. Temporary file systems
4. Disk
5. Remote logging and monitoring data
6. Physical configuration, network topology
7. Archival media (backups)

## 6.4 Live vs Dead Acquisition
- **Live acquisition:** the system is running: capture RAM (encryption keys, processes, network connections, malware in memory). Tools: FTK Imager, **DumpIt**, WinPmem, LiME (Linux). Changes the system slightly, so document every action.
- **Dead (static) acquisition:** power off (pulling the plug vs graceful shutdown debate) and image the disk.
- Encrypted volumes may require live capture before shutdown.

## 6.5 Forensic Imaging
- **Bit-stream (physical) image:** sector-by-sector copy including unallocated and slack space. **Logical acquisition:** only files and folders.
- Use a **write blocker** (hardware such as Tableau, or software) to prevent writes to the original.
- Formats: **raw (dd)**, **E01 (EnCase Expert Witness)** with compression, metadata and checksums, AFF, AD1 (logical).
- **Verify** by hashing the source and the image (MD5/SHA-1/SHA-256): hashes must match.
- Work only on copies; keep the original and a master copy.

## 6.6 Investigation Methods for Collecting Digital Evidence
Seizure of devices, imaging on-site, remote acquisition over networks (F-Response, EnCase Enterprise), legal requests to service providers (subscriber info, logs, content), log collection, network captures, open-source intelligence (OSINT), interviews to obtain passwords, and **preservation orders** asking providers to keep data.

---

# 7. Discovery of Computers and Storage Media

## 7.1 Identifying Storage
HDDs, SSDs, USB drives, memory cards, optical discs, external drives, NAS, RAID arrays, virtual machines, game consoles, smart TVs, printers (stored jobs), hidden or disguised devices.

## 7.2 File System Analysis
- Partition tables (MBR: 4 primary partitions, 2 TB limit; **GPT**: 128 partitions), hidden partitions, **Host Protected Area (HPA)** and **Device Configuration Overlay (DCO)** can hide data.
- **File recovery:** recover deleted entries from the MFT or FAT directory; **file carving** recovers files by header/footer signatures from unallocated space without file system metadata (tools: Scalpel, Foremost, PhotoRec).
- **Keyword searching** (indexed and live), regular expressions, **hash analysis**: known-good (NSRL) hashes filter system files; known-bad hashes flag contraband.
- **Timeline analysis** using MAC times, logs and registry (log2timeline/Plaso).

## 7.3 Windows Artefacts
- **Registry:** SAM (users), SYSTEM, SOFTWARE, NTUSER.DAT (user activity: **RecentDocs**, **UserAssist**, **MRU** lists, typed URLs), **USBSTOR** (connected USB devices with serial numbers), ShellBags (folders browsed).
- **Event logs** (.evtx: Security 4624 logon, 4625 failed logon), **Prefetch** (programs executed), **LNK** files and **Jump Lists** (recently opened files), **Recycle Bin** ($I and $R files), **pagefile.sys** and **hiberfil.sys** (memory remnants), Volume Shadow Copies, browser history, thumbnails cache.
- Linux: /var/log, bash_history, /etc/passwd, cron jobs. macOS: plists, unified logs, FSEvents.

## 7.4 Memory Forensics
Analyse RAM images with **Volatility** (pslist, pstree, netscan, malfind, cmdline, hashdump) to find hidden processes, injected code, network connections, encryption keys and passwords.

---

# 8. Anti-Forensics

## 8.1 Definition
Techniques to **prevent, hinder or mislead** forensic investigation, or to reduce the quality and quantity of evidence.

## 8.2 Techniques
| Category | Examples |
|----------|----------|
| **Data destruction/wiping** | secure deletion tools (Eraser, sdelete, DBAN), overwriting, degaussing, physical destruction |
| **Data hiding** | **steganography** (hiding data in images/audio), ADS, slack space, HPA/DCO, hidden partitions, renaming extensions |
| **Encryption** | full-disk encryption, encrypted containers (VeraCrypt), hidden volumes, encrypted messaging |
| **Artefact wiping** | clearing logs, browser history, registry cleaners (CCleaner) |
| **Trail obfuscation** | **timestomping** (altering MAC times), log tampering, spoofing, proxies, Tor, VPNs |
| **Program/tool attacks** | exploiting forensic tool bugs, zip bombs, fileless malware living only in memory |
| **Others** | live OS / amnesic systems (Tails), virtual machines deleted after use, burner phones |

## 8.3 Detecting Anti-Forensics
Look for wiping tool artefacts (Prefetch, registry), inconsistent timestamps (e.g. $STANDARD_INFORMATION vs $FILE_NAME times in NTFS), gaps in logs, high-entropy files (encrypted data), steganalysis tools (StegExpose, statistical tests), signature mismatches, unexplained unallocated patterns (zeros from wiping).

---

# 9. Network and Internet Forensics

## 9.1 Network Forensics
Capture and analyse network traffic and logs to investigate incidents.
- Sources: **full packet capture (PCAP)**, **NetFlow/IPFIX** (metadata: who talked to whom, when, how much), firewall, IDS/IPS, proxy, DNS, DHCP, VPN and authentication logs, SIEM.
- Approaches: "catch-it-as-you-can" (capture all) vs "stop, look and listen" (analyse on the fly).
- Analysis: reconstruct sessions (TCP stream following), extract transferred files, identify C2 beacons, exfiltration, lateral movement; correlate IPs with DHCP leases and user logins; geolocation and WHOIS.
- Tools: **Wireshark**, tcpdump, **Zeek**, NetworkMiner, Snort/Suricata, Arkime (Moloch).

## 9.2 Internet Forensics
- **Web browser forensics:** history, cache, cookies, downloads, form data, saved passwords, bookmarks, session restore files (Chrome SQLite databases, Firefox places.sqlite). Private browsing leaves fewer traces but some remain in memory, DNS cache and pagefile.
- **Email forensics:** analyse **headers** (Received lines read bottom-up to trace the path, Message-ID, Return-Path, X-Originating-IP), SPF/DKIM/DMARC results, attachments; mailbox formats PST/OST, MBOX, EML.
- Website and server logs (Apache access logs), domain registration (WHOIS), IP tracing, cached and archived pages (Wayback Machine), OSINT.

---

# 10. Mobile and Embedded Forensics

## 10.1 Mobile Device Forensics
- Evidence: call logs, SMS/MMS, contacts, chats (WhatsApp, Telegram, Signal databases), photos with GPS EXIF, location history, app data, browser data, emails, cloud tokens.
- **Isolation:** put the phone in **airplane mode** or a **Faraday bag** to stop remote wiping and new data; keep it charged.
- **Acquisition levels (Brothers' tool classification pyramid):**
  1. **Manual** (photograph the screen)
  2. **Logical** (via APIs/backups; files the OS exposes)
  3. **File system** (full file system incl. databases)
  4. **Physical** (bit-by-bit image of flash memory, incl. deleted data)
  5. **Chip-off / JTAG / ISP** (remove or tap the memory chip), micro read (electron microscope)
- Challenges: encryption (iOS Data Protection, Android FBE), lock screens, many OS versions, frequent updates, cloud-only data.
- Tools: **Cellebrite UFED**, Oxygen Forensic Detective, MSAB XRY, Magnet AXIOM, ALEAPP/iLEAPP (open source), Andriller.
- SIM card evidence: ICCID, IMSI, contacts, SMS. IMEI identifies the handset. Carrier records give cell tower locations.

## 10.2 Embedded and IoT Forensics
Devices: smart home hubs, Alexa/Google speakers, wearables (fitness trackers), vehicles (infotainment, event data recorders), drones, CCTV DVRs, medical devices, routers, smart TVs.
- Evidence may reside on the device, a companion phone app, or the vendor's cloud.
- Acquisition via JTAG, UART, chip-off, firmware extraction; proprietary formats and limited storage are challenges.

---

# 11. Cloud and Social Media Forensics

## 11.1 Cloud Forensics
- Challenges: no physical access to servers, **multi-tenancy** (other customers' data), data spread across jurisdictions, volatile virtual instances, dependence on the **cloud service provider (CSP)**, different access in **IaaS** (most customer control: VM snapshots, disk images), **PaaS** and **SaaS** (least: rely on provider logs and APIs).
- Sources: provider logs (**AWS CloudTrail**, CloudWatch, VPC Flow Logs, Azure Activity Logs, Google Cloud Audit Logs), VM snapshots, storage buckets, identity logs, client-side artefacts (sync folders, cached tokens on the user's PC/phone).
- Legal: subpoenas, warrants, **MLATs** (mutual legal assistance treaties), US CLOUD Act; SLAs should define forensic support and log retention.

## 11.2 Social Media Forensics
- Evidence: posts, messages, comments, friends/followers, photos and metadata, location check-ins, account information, deleted content (from provider records).
- Collection: **legal requests** to the platform (Facebook/Meta, X, Google provide law-enforcement portals), account data downloads (with consent), forensic **web capture** tools (Hunchly, Page Vault, X1 Social Discovery) that record hashes and timestamps, mobile app databases.
- Authentication issues: fake accounts, edited screenshots (screenshots alone are weak evidence), deepfakes; link accounts to people via IP logs, phone numbers and emails.
- OSINT investigation must respect privacy laws and platform terms.

---

# 12. Audio/Video Evidence, Forensic Readiness and Tools

## 12.1 Discovery of Audio/Video Evidence
- Sources: CCTV/DVR systems, phones, body cams, dash cams, voice recordings, voicemail, smart speakers.
- Tasks: **authentication** (detect editing: ENF analysis of mains-hum frequency, metadata consistency, compression artefacts, frame duplication), **enhancement** (noise reduction, sharpening, stabilisation; always on copies, document every step), **speaker identification**, **image/video comparison**, extracting proprietary DVR formats, timestamp verification.
- Deepfake detection is a growing challenge.
- Tools: Amped FIVE, iZotope, Adobe Audition, VLC/ffmpeg for frame extraction, ExifTool for metadata.

## 12.2 Digital Forensic Readiness
Preparing an organisation **before** an incident to gather admissible evidence at minimal cost (Rowlingson's 10 steps).
- Define business scenarios requiring evidence; identify evidence sources; decide collection requirements; ensure **logging** is enabled, time-synchronised (NTP) and retained; secure log storage (WORM, central SIEM); legal review; train staff; incident response plans with forensic procedures; documented escalation; monitoring to detect incidents; forensic toolkits ready.
- Benefits: faster investigations, lower cost, stronger legal position, deterrence, compliance.

## 12.3 Digital Forensics Tools
| Category | Tools |
|----------|-------|
| Imaging | FTK Imager, dd/dcfldd/dc3dd, Guymager, write blockers (Tableau) |
| Suites | **EnCase**, **FTK** (Forensic Toolkit), **Autopsy/The Sleuth Kit** (open source), X-Ways, Magnet AXIOM |
| Memory | **Volatility**, Rekall, DumpIt, WinPmem |
| Mobile | Cellebrite UFED, XRY, Oxygen, ALEAPP/iLEAPP |
| Network | Wireshark, Zeek, NetworkMiner |
| Carving/recovery | Scalpel, Foremost, PhotoRec, Recuva |
| Registry/artefacts | RegRipper, Registry Explorer, KAPE, Eric Zimmerman tools |
| Timeline | Plaso/log2timeline, Timesketch |
| Distributions | **SIFT Workstation**, CAINE, Kali (forensic mode), Paladin |
| Hashing | md5sum/sha256sum, HashMyFiles, NSRL hash sets |

Tools must be **validated** (NIST CFTT) and results cross-checked with a second tool.

---

# 13. Data Visualization and Analysis for Forensics

## 13.1 Data Sources
File system metadata, logs (system, security, application, firewall, web server), registry, network flows, phone records (call detail records), financial transactions, emails, chat messages, GPS/location data, social graphs.

## 13.2 Analysing Data
- **Filtering** (time windows, users, keywords), **sorting**, **grouping and aggregation** (counts per user/IP/hour), **correlation** across sources (login events with network connections), **pattern and anomaly detection** (unusual login hours, large outbound transfers), **link analysis** (who communicated with whom), **timeline reconstruction**.
- **Data distributions:** frequency of events per hour/day; outliers (spikes) indicate suspicious activity; compare to baselines.
- Statistical techniques: frequency analysis, entropy (to spot encrypted/compressed data), clustering of similar artefacts.

## 13.3 Graphing and Charting
| Visual | Forensic use |
|--------|-------------|
| **Timeline** | sequence of events across sources (super-timelines) |
| **Histogram / bar chart** | activity per hour/day; event types |
| **Line chart** | traffic volume over time (exfiltration spikes) |
| **Link/network graph** | communications between people, IPs, accounts |
| **Geographic map** | phone and photo locations, IP geolocation |
| **Heat map** | activity by day and hour |
| **Pie/treemap** | file types, disk usage |
| **Sankey/flow diagram** | money or data flows |

## 13.4 Analysis Scenarios
- **Insider data theft:** USB device connection (USBSTOR) + file access times + large copy events + cloud upload logs plotted on a timeline.
- **Intrusion:** failed logons (4625) spike then success (4624) from a foreign IP → new service installed → outbound C2 beacons at regular intervals (line chart shows periodic spikes).
- **Fraud:** link analysis of transactions and communications reveals a network of accomplices.
- **Phone case:** map of location points and call timeline places the suspect at the scene.

## 13.5 Data Visualization Tools
Excel, **Maltego** (link analysis, OSINT), **i2 Analyst's Notebook**, Gephi, **Kibana (ELK)**, **Splunk**, Timesketch, Tableau/Power BI, Python (pandas, matplotlib), Autopsy's timeline and geolocation views, Magnet AXIOM Connections.
- Visuals must be accurate and not misleading: they support testimony and must be traceable to the underlying evidence.

## 13.6 Reporting
A forensic report includes: case summary, scope and authorisation, evidence items with hashes, tools and versions, methodology, findings (facts), analysis and opinions (clearly separated), conclusions, limitations and appendices. Written for a non-technical reader; reproducible by another examiner.

---

# 14. Master Fact Sheet

| Topic | Key fact |
|-------|----------|
| Forensic process (NIST 800-86) | collection, examination, analysis, reporting |
| ACPO principle 1 | don't change data relied upon in court |
| Chain of custody | who, what, when, where, why for every transfer |
| Order of volatility | registers/cache → RAM → temp files → disk → logs → archives |
| Write blocker | prevents changes to the original |
| Image verification | source hash = image hash |
| E01 | EnCase format with metadata and checksums |
| MAC(B) times | modified, accessed, changed, born |
| Slack space | unused space in the last cluster |
| File carving | recover by header/footer signatures |
| JPEG / PDF / ZIP signatures | FF D8 FF / %PDF / PK |
| USBSTOR | registry key listing USB devices |
| Prefetch | evidence of program execution |
| Volatility | memory forensics framework |
| Timestomping | anti-forensic alteration of timestamps |
| Steganography | hiding data inside media |
| Mobile isolation | airplane mode or Faraday bag |
| Mobile acquisition levels | manual, logical, file system, physical, chip-off/micro read |
| Cloud logs | CloudTrail (AWS), Activity Log (Azure) |
| Email headers | read Received lines bottom-up |
| Daubert | testable, peer-reviewed, known error rate, accepted |
| PECA 2016 | Pakistan's cybercrime law |
| ISO/IEC 27037 | identification, collection, acquisition, preservation |
| Forensic readiness | prepare logging and procedures before incidents |
