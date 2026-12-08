# NSCT Network Security: Complete Preparation Guide (BS CY Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Cyber Security). It follows the HEC NSCT 2027 course outline for Network Security.

## Course Map

| # | Topic |
|---|-------|
| 1 | Introduction to network security |
| 2 | Networking concepts and protocols for security |
| 3 | Network threats and vulnerabilities |
| 4 | Security planning, policy and access control |
| 5 | DoS and DDoS detection and prevention |
| 6 | Firewalls |
| 7 | Intrusion detection and prevention, antivirus filtering and honeypots |
| 8 | DNS security and DNSSEC |
| 9 | IPsec and VPNs |
| 10 | SSL/TLS |
| 11 | Packet sniffing, spoofing and Ethernet (LAN) security |
| 12 | Wireless security: attacks, 802.11i and WIDS |
| 13 | Physical security, Tor and network forensics |
| 14 | Master fact sheet |

---

# 1. Introduction to Network Security

## 1.1 Goals: the CIA Triad and More
- **Confidentiality:** only authorised parties read data (encryption, access control).
- **Integrity:** data is not altered undetected (hashes, MACs, digital signatures).
- **Availability:** services remain usable (redundancy, DDoS protection).
- Also **authentication** (who you are), **authorisation** (what you may do), **accounting/auditing**, **non-repudiation** (cannot deny an action).

## 1.2 Terms
- **Asset:** something of value. **Vulnerability:** a weakness. **Threat:** a potential cause of harm. **Exploit:** a way to use a vulnerability. **Risk** = likelihood × impact. **Control/countermeasure:** reduces risk.
- **Attack surface:** all the points where an attacker can try to enter.
- **Passive attacks:** eavesdropping, traffic analysis (hard to detect; prevent with encryption). **Active attacks:** masquerade, replay, modification, denial of service (detect and recover).

## 1.3 Security Principles
**Defence in depth** (layers of controls), **least privilege**, **separation of duties**, **fail secure**, **zero trust** ("never trust, always verify", every request authenticated), **security by design**, keep it simple.

## 1.4 Cryptography Refresher
- **Symmetric** (one shared key; fast): AES, 3DES, ChaCha20. **Asymmetric** (public/private key pair): RSA, ECC, Diffie-Hellman key exchange.
- **Hash** functions (SHA-256): fixed-length fingerprint; **HMAC** adds a key for integrity + authentication.
- **Digital signature:** sign a hash with the private key; verify with the public key.
- **PKI:** certificate authorities (CAs) issue X.509 certificates binding public keys to identities.

---

# 2. Networking Concepts and Protocols for Security

## 2.1 Models
| OSI layer | TCP/IP | Examples | Security examples |
|-----------|--------|----------|-------------------|
| 7 Application | Application | HTTP, DNS, SMTP | HTTPS, DNSSEC, S/MIME, PGP |
| 6 Presentation | | TLS (often placed here or at 4–7) | encryption |
| 5 Session | | | |
| 4 Transport | Transport | TCP, UDP | TLS, DTLS |
| 3 Network | Internet | IP, ICMP | IPsec |
| 2 Data link | Link | Ethernet, Wi-Fi, ARP | 802.1X, WPA2/3, MACsec |
| 1 Physical | | cables, radio | physical security |

## 2.2 Key Protocols and Their Weaknesses
- **IP:** no source authentication → **IP spoofing**.
- **TCP:** 3-way handshake (SYN, SYN-ACK, ACK) → **SYN flood**, **session hijacking** (predict sequence numbers), RST injection.
- **UDP:** connectionless → used for **amplification** attacks.
- **ICMP:** ping flood, smurf attack, ICMP redirect.
- **ARP:** no authentication → **ARP spoofing/poisoning**.
- **DNS:** UDP, unauthenticated replies → **cache poisoning**.
- **DHCP:** rogue DHCP servers, **DHCP starvation**.
- Plaintext protocols (Telnet, FTP, HTTP, SMTP without TLS) expose credentials; replace with SSH, SFTP/FTPS, HTTPS.

## 2.3 Important Ports
FTP 20/21, SSH 22, Telnet 23, SMTP 25, DNS 53, DHCP 67/68, HTTP 80, POP3 110, NTP 123, IMAP 143, SNMP 161, LDAP 389, HTTPS 443, SMB 445, IKE 500 (UDP), RDP 3389.

## 2.4 Network Devices
Hub (layer 1, broadcasts everything), switch (layer 2, MAC table), router (layer 3), firewall, IDS/IPS, proxy, load balancer, VPN concentrator. Segmentation with **VLANs** and **DMZ** (a buffer network for public servers).

---

# 3. Network Threats and Vulnerabilities

## 3.1 Threat Actors
Script kiddies, hacktivists, cybercriminals, insiders, nation-state **APTs** (advanced persistent threats), competitors.

## 3.2 Attack Phases (Kill Chain)
Reconnaissance → weaponisation → delivery → exploitation → installation → command and control (C2) → actions on objectives. **MITRE ATT&CK** catalogues adversary tactics and techniques.

## 3.3 Common Network Attacks
- **Reconnaissance:** footprinting, **port scanning** (Nmap: SYN/half-open scan, connect scan, UDP scan, FIN/Xmas/Null scans), OS fingerprinting, banner grabbing.
- **Man-in-the-middle (MITM):** ARP spoofing, rogue access points, SSL stripping.
- **Spoofing:** IP, MAC, DNS, email.
- **Session hijacking** and **replay attacks** (defend with nonces, timestamps, sequence numbers).
- **DoS/DDoS** (see chapter 5).
- **Malware:** viruses (attach to files), **worms** (self-propagating over networks), trojans, ransomware, botnets, rootkits, spyware.
- **Password attacks:** brute force, dictionary, credential stuffing, pass-the-hash.
- **Social engineering:** phishing, spear phishing, pretexting.
- **Zero-day** exploits (unknown to the vendor).

## 3.4 Vulnerability Management
Scan (Nessus, OpenVAS), score with **CVSS** (0–10), track in **CVE** identifiers, patch, re-test. **Penetration testing** actively exploits weaknesses with permission (black, grey, white box).

---

# 4. Security Planning, Policy and Access Control

## 4.1 Security Planning
- **Risk assessment:** identify assets, threats, vulnerabilities; estimate likelihood and impact; prioritise.
- **Risk treatment:** **mitigate**, **transfer** (insurance), **avoid**, **accept**.
- Quantitative: **ALE = SLE × ARO** (annual loss expectancy = single loss expectancy × annual rate of occurrence); SLE = asset value × exposure factor.
  - Example: server worth 100,000, exposure factor 40%, ARO 0.5 → SLE 40,000, **ALE 20,000** per year.
- Business continuity and **disaster recovery** plans: RTO (recovery time objective), RPO (recovery point objective).

## 4.2 Policies
- **Policy** (high-level management statement) → **standards** (mandatory specifics) → **procedures** (step-by-step) → **guidelines** (recommendations).
- Examples: acceptable use policy, password policy, remote access policy, BYOD, incident response policy.
- Frameworks: ISO/IEC 27001/27002, NIST Cybersecurity Framework (Identify, Protect, Detect, Respond, Recover), CIS Controls.

## 4.3 Access Control
- **Identification → authentication → authorisation → accounting (AAA).**
- **Authentication factors:** something you know (password), have (token, phone), are (biometrics); **MFA** combines factors.
- **Models:**
  - **DAC** (discretionary): owner decides (file permissions, ACLs).
  - **MAC** (mandatory): labels and clearances set by policy (military; Bell-LaPadula).
  - **RBAC** (role-based): permissions assigned to roles.
  - **ABAC** (attribute-based): rules over user, resource and environment attributes.
- **Network access control:** **802.1X** port-based authentication (supplicant, authenticator, authentication server), RADIUS (UDP, encrypts only the password) and TACACS+ (TCP, encrypts the whole payload, separates AAA), Kerberos (tickets, KDC), NAC posture checks.

---

# 5. DoS and DDoS Detection and Prevention

## 5.1 Definitions
- **DoS:** an attack that makes a service unavailable, from one source.
- **DDoS:** from many sources, usually a **botnet** of compromised machines controlled via C2.

## 5.2 Attack Types
| Category | Examples |
|----------|----------|
| **Volumetric** (bandwidth) | UDP flood, ICMP flood, **amplification/reflection** (DNS, NTP, memcached, SSDP) |
| **Protocol** (state exhaustion) | **SYN flood**, Ping of Death, Teardrop (overlapping fragments), Smurf (ICMP to broadcast with spoofed source), LAND |
| **Application layer (L7)** | HTTP GET/POST flood, **Slowloris** (keeps connections half open), DNS query floods |

- **Amplification factor** = response size / request size. DNS can reach ~50×; memcached up to ~50,000×. The attacker spoofs the victim's IP as the source.
- **SYN flood:** the attacker sends SYNs with spoofed sources and never completes the handshake, filling the server's half-open connection backlog.

## 5.3 Detection
Traffic baselining and anomaly detection (sudden spikes), NetFlow/sFlow analysis, entropy of source addresses, many half-open connections, IDS signatures.

## 5.4 Prevention and Mitigation
- **SYN cookies** (no state kept until the handshake completes), backlog tuning, shorter timeouts.
- **Rate limiting**, connection limits, **ingress/egress filtering** (**BCP 38**: drop packets with spoofed sources at the network edge), blackholing/sinkholing, **scrubbing centres** and **CDNs/anycast** (Cloudflare, Akamai), over-provisioning, WAF for L7 attacks, CAPTCHAs, disabling open resolvers and unused UDP services.

---

# 6. Firewalls

## 6.1 Purpose
A firewall enforces an **access control policy** between networks of different trust levels. Default policy should be **default deny** (block everything not explicitly allowed).

## 6.2 Types
| Type | Layer | How it works | Notes |
|------|-------|--------------|-------|
| **Packet filter (stateless)** | 3–4 | checks each packet's IPs, ports, protocol against ACL rules | fast; no context; fooled by fragments and spoofing |
| **Stateful inspection** | 3–4 | tracks connection state table; allows return traffic of established sessions | most common |
| **Application-level gateway (proxy)** | 7 | relays traffic per application; inspects content | strong but slower |
| **Circuit-level gateway** | 5 | validates TCP/UDP sessions (SOCKS) | does not inspect content |
| **Next-generation firewall (NGFW)** | 3–7 | stateful + deep packet inspection, application awareness, IPS, user identity, TLS inspection | |
| **Web application firewall (WAF)** | 7 | protects web apps from SQLi, XSS | |
| Host-based vs network-based | | personal firewall (iptables, Windows Firewall) vs perimeter appliance | |

## 6.3 Rules
Rules are processed **top-down, first match wins**, ending with an implicit deny. Put specific rules before general ones.
```
iptables -P INPUT DROP
iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT
iptables -A INPUT -p tcp --dport 22 -s 10.0.0.0/24 -j ACCEPT
iptables -A INPUT -p tcp --dport 443 -j ACCEPT
```

## 6.4 Architectures
- **Screened host**, **screened subnet / DMZ** (public servers between an external and an internal firewall), **dual-homed host**, **bastion host** (hardened, exposed system).
- NAT hides internal addresses. Firewalls cannot stop insider attacks, attacks that bypass them (rogue modems/Wi-Fi), or malicious content in allowed traffic without deep inspection.

---

# 7. Intrusion Detection and Prevention, Antivirus Filtering and Honeypots

## 7.1 IDS vs IPS
- **IDS (intrusion detection system):** monitors and **alerts** (passive, out of band via a span port or tap).
- **IPS (intrusion prevention system):** sits **inline** and **blocks** malicious traffic.
- **NIDS/NIPS:** network-based (Snort, Suricata, Zeek). **HIDS:** host-based (OSSEC, Wazuh, Tripwire file integrity).

## 7.2 Detection Methods
| Signature (misuse) based | Anomaly (behaviour) based |
|--------------------------|--------------------------|
| matches known attack patterns | learns normal baseline; flags deviations |
| low false positives, precise | detects **zero-day** attacks |
| misses new attacks; needs updates | more false positives; needs training |

Also **stateful protocol analysis** (compares to expected protocol behaviour) and **heuristic** methods.

## 7.3 Accuracy Terms
**True positive** (attack detected), **false positive** (benign flagged: alert fatigue), **false negative** (attack missed: most dangerous), true negative.

**Snort rule example:**
```
alert tcp any any -> 192.168.1.0/24 80 (msg:"Possible SQLi"; content:"UNION SELECT"; nocase; sid:1000001;)
```

## 7.4 Antivirus Filtering
- Methods: **signature scanning**, **heuristics**, **behaviour monitoring**, sandboxing, machine-learning detection, integrity checking.
- **Gateway antivirus** scans email, web and file transfers at the perimeter; **EDR** (endpoint detection and response) monitors hosts.
- Evasion by polymorphic and metamorphic malware, packers and encryption.
- **Email filtering:** spam filters, attachment sandboxing, SPF, DKIM and DMARC to stop spoofed senders.

## 7.5 SIEM
A **SIEM** (Splunk, ELK, QRadar) collects and correlates logs from firewalls, IDS, servers to detect incidents; SOAR automates responses.

## 7.6 Honeypots
- A **honeypot** is a decoy system with no production value; any interaction is suspicious. It diverts attackers, gathers intelligence and gives early warning.
- **Low-interaction** (emulated services, low risk: Honeyd) vs **high-interaction** (real systems, rich data, higher risk).
- **Honeynet:** a network of honeypots; **honeytoken:** fake data (e.g. a fake credential) whose use signals a breach.
- Must be isolated so attackers cannot pivot; legal issues (entrapment, privacy) must be considered.

---

# 8. DNS Security and DNSSEC

## 8.1 Naming and DNS Basics
DNS maps names to IP addresses through a hierarchy: **root** servers → **TLD** servers (.com, .pk) → **authoritative** servers. **Recursive resolvers** query on behalf of clients and **cache** answers for their **TTL**. Records: A, AAAA, CNAME, MX, NS, TXT, PTR, SOA.

## 8.2 DNS Attacks
- **Cache poisoning (Kaminsky attack, 2008):** the attacker races forged replies with guessed transaction IDs so the resolver caches a false record. Mitigation: randomise **source ports** and IDs, DNSSEC.
- **DNS spoofing / hijacking:** forged responses, compromised routers or registrar accounts.
- **DNS amplification DDoS** via open resolvers.
- **DNS tunnelling:** hide data exfiltration or C2 in DNS queries.
- **Typosquatting**, **domain shadowing**, **fast flux** botnets.
- Zone transfer (AXFR) leaks: restrict to authorised secondaries.

## 8.3 DNSSEC
- Adds **origin authentication and data integrity** to DNS using digital signatures. It does **not** provide confidentiality.
- Records: **RRSIG** (signature over a record set), **DNSKEY** (public keys: **ZSK** zone-signing key and **KSK** key-signing key), **DS** (delegation signer: hash of the child's KSK stored in the parent zone), **NSEC/NSEC3** (authenticated denial of existence).
- **Chain of trust:** root (trust anchor) → TLD → domain, each verified by DS records.
- Privacy for queries comes from **DNS over TLS (DoT)** and **DNS over HTTPS (DoH)**.

---

# 9. IPsec and VPNs

## 9.1 IPsec
A suite securing IP at the **network layer**, transparent to applications.
- **AH (Authentication Header):** integrity and authentication of the packet (including parts of the IP header), **no encryption**. Breaks with NAT.
- **ESP (Encapsulating Security Payload):** **confidentiality** plus integrity and authentication of the payload.
- **Modes:** **transport mode** (protects the payload; host-to-host) vs **tunnel mode** (encapsulates the whole original packet in a new IP header; gateway-to-gateway VPNs).
- **IKE (Internet Key Exchange, UDP 500; NAT-T on 4500):** negotiates **security associations (SAs)** using Diffie-Hellman. IKEv1 phase 1 (main/aggressive mode) and phase 2 (quick mode); IKEv2 is simpler.
- **SA** is one-way, identified by the **SPI**, destination IP and protocol; stored in the SAD. Anti-replay via sequence numbers.

## 9.2 VPNs
A **virtual private network** creates an encrypted tunnel over an untrusted network.
- **Site-to-site** (connects networks; often IPsec tunnel mode) vs **remote access** (individual users).
- Technologies: IPsec, **SSL/TLS VPN** (browser or client, e.g. OpenVPN), **WireGuard** (modern, small codebase), PPTP (obsolete, insecure), L2TP/IPsec.
- **Split tunnelling** sends only corporate traffic through the VPN (convenient but riskier).
- VPNs protect data in transit but not compromised endpoints.

---

# 10. SSL/TLS

## 10.1 Purpose
**Transport Layer Security** (successor to SSL; SSL 2.0/3.0 and TLS 1.0/1.1 are deprecated) secures application traffic over TCP: **confidentiality** (symmetric encryption), **integrity** (MAC/AEAD) and **server authentication** (certificates), optionally client authentication. HTTPS = HTTP over TLS (port 443).

## 10.2 TLS 1.2 Handshake (simplified)
1. **ClientHello:** supported versions, cipher suites, client random.
2. **ServerHello:** chosen cipher suite, server random; **Certificate**; (ServerKeyExchange for ECDHE).
3. Client verifies the certificate chain against trusted CAs.
4. **ClientKeyExchange:** key exchange (ECDHE) → both derive the **pre-master** and **master secret** and session keys.
5. **ChangeCipherSpec** and **Finished** messages from both sides (encrypted, verify the handshake).

## 10.3 TLS 1.3 Improvements
1-RTT handshake (0-RTT resumption), only **forward-secret** key exchange (ECDHE/DHE; static RSA key exchange removed), only AEAD ciphers (AES-GCM, ChaCha20-Poly1305), encrypted certificates, removal of weak algorithms (RC4, MD5, SHA-1, CBC modes).

## 10.4 Cipher Suite Example
`TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384`: ECDHE key exchange, RSA authentication, AES-256-GCM encryption, SHA-384 for the PRF/hash.

## 10.5 Attacks and Defences
- **SSL stripping** (downgrade HTTPS to HTTP): defend with **HSTS**.
- Known attacks on old versions: **POODLE** (SSL 3.0), **BEAST**, **Heartbleed** (OpenSSL bug leaking memory), **DROWN**, **FREAK/Logjam** (export-grade crypto).
- Certificate issues: fake or mis-issued certificates → **Certificate Transparency**, OCSP stapling, certificate pinning.
- **Perfect forward secrecy:** compromise of the long-term key doesn't expose past sessions.

---

# 11. Packet Sniffing, Spoofing and Ethernet (LAN) Security

## 11.1 Packet Sniffing
- Capturing network traffic with the NIC in **promiscuous mode** (or **monitor mode** for Wi-Fi). Tools: **Wireshark**, tcpdump, tshark.
- On a hub, every frame is visible; on a switch, the attacker needs MAC flooding, ARP spoofing or a span port.
- Defences: encryption (TLS, SSH, IPsec), switched networks, port security, detecting promiscuous NICs.

## 11.2 Spoofing
- **IP spoofing:** forged source address (used in DDoS and reflection); prevented by ingress filtering.
- **MAC spoofing:** change the MAC to bypass filters.
- **ARP spoofing/poisoning:** send forged ARP replies so the victim maps the gateway IP to the attacker's MAC → MITM. Defences: **Dynamic ARP Inspection (DAI)**, static ARP entries, ARPwatch.
- **DNS spoofing**, **email spoofing** (SPF/DKIM/DMARC).

## 11.3 Layer-2 (Ethernet) Attacks and Defences
| Attack | Description | Defence |
|--------|-------------|---------|
| **MAC flooding** (CAM table overflow) | fill the switch MAC table so it floods frames like a hub | **port security** (limit MACs per port) |
| **ARP spoofing** | forged ARP replies | Dynamic ARP Inspection |
| **DHCP starvation / rogue DHCP** | exhaust leases; hand out a malicious gateway | **DHCP snooping** (trusted ports only) |
| **VLAN hopping** (switch spoofing, double tagging) | reach other VLANs | disable DTP/auto-trunking, change native VLAN, unused ports in a dead VLAN |
| **STP manipulation** | claim root bridge | **BPDU guard**, root guard |
| **CDP/LLDP** information leaks | device details exposed | disable on edge ports |

Also **802.1X** port authentication and **MACsec (802.1AE)** link encryption.

---

# 12. Wireless Security: Attacks, 802.11i and WIDS

## 12.1 Wireless Security Protocols
| Protocol | Encryption | Status |
|----------|-----------|--------|
| **WEP** | RC4 with 24-bit IV, CRC-32 integrity | broken (IV reuse; cracked in minutes); never use |
| **WPA** | **TKIP** (RC4 with per-packet keys, Michael MIC) | interim fix; deprecated |
| **WPA2 (802.11i)** | **CCMP / AES** | standard; vulnerable to KRACK (patched) and offline dictionary attacks on weak PSKs |
| **WPA3** | AES with **SAE** (Simultaneous Authentication of Equals, Dragonfly) | resists offline dictionary attacks; forward secrecy; 192-bit enterprise mode; OWE for open networks |

## 12.2 IEEE 802.11i (RSN: Robust Security Network)
- Authentication: **Personal mode (PSK)**, shared passphrase; **Enterprise mode** uses **802.1X/EAP** with a RADIUS server (EAP-TLS, PEAP, EAP-TTLS).
- **4-way handshake** between client and AP derives the **PTK** (pairwise transient key) from the **PMK**, ANonce, SNonce and MAC addresses, and delivers the **GTK** (group key) for broadcast traffic.
- Data protection: **CCMP** (AES in counter mode with CBC-MAC).

## 12.3 Wireless Attacks
- **Eavesdropping**, **war driving** (finding networks), **rogue access points** (unauthorised AP on the corporate network), **evil twin** (fake AP with the same SSID to perform MITM).
- **Deauthentication attacks** (forged deauth frames disconnect users; used to capture the handshake for offline cracking); 802.11w (protected management frames) defends.
- **WPS PIN brute force**, **KRACK** (key reinstallation), **jamming** (RF DoS), **MAC spoofing** past MAC filters, **bluejacking/bluesnarfing** (Bluetooth).
- Hiding the SSID and MAC filtering are **weak** controls.
- Tools: Aircrack-ng suite (airodump-ng, aireplay-ng), Kismet.

## 12.4 Wireless Intrusion Detection/Prevention (WIDS/WIPS)
Sensors monitor the RF spectrum to detect rogue APs, evil twins, deauth floods, unusual associations and policy violations; WIPS can contain rogue devices. Best practice: WPA3/WPA2-Enterprise, strong passphrases, separate guest networks, disable WPS, regular site surveys.

---

# 13. Physical Security, Tor and Network Forensics

## 13.1 Physical Access and Security
If an attacker has physical access, most logical controls can be bypassed (boot from USB, steal disks, plug in rogue devices).
- Controls: perimeter fencing, guards, **mantraps**, badge readers and biometrics, CCTV, locked server racks and wiring closets, visitor logs, disabling unused network ports, **full-disk encryption**, cable locks, secure disposal (degaussing, shredding).
- Attacks: **tailgating/piggybacking**, shoulder surfing, dumpster diving, keyloggers, rogue devices.
- Environmental controls: fire suppression, HVAC, UPS and generators.

## 13.2 Tor Network
- **The Onion Router** provides **anonymity** by routing traffic through three relays: **entry (guard) → middle → exit**, with layered (onion) encryption: each relay peels one layer and knows only its predecessor and successor.
- **Onion services** (.onion) hide the server's location too.
- Limits: the exit node sees unencrypted traffic (use HTTPS), timing/correlation attacks by global observers, slow speed, browser fingerprinting. Organisations may block Tor because it hides attackers and exfiltration.

## 13.3 Network Forensics
- The capture, recording and analysis of network events to discover the source of security attacks.
- Evidence sources: **full packet capture (PCAP)**, **NetFlow/IPFIX** records, firewall/IDS/proxy/DNS/DHCP logs, SIEM data.
- Approaches: "**catch-it-as-you-can**" (capture everything, analyse later; needs large storage) vs "**stop, look and listen**" (analyse in memory, store selectively).
- Process: identification, preservation (hashes, chain of custody), collection, examination, analysis (reconstruct sessions, extract files, timeline), presentation.
- Tools: Wireshark, tcpdump, **Zeek (Bro)**, NetworkMiner, Snort, Security Onion.
- Challenges: encryption, volume of data, privacy laws, IP spoofing and anonymity networks.

## 13.4 Defence Against Network Attacks (Summary)
Segment networks (VLANs, DMZ, micro-segmentation), encrypt everything in transit, harden and patch devices, least privilege and MFA, monitor with IDS/SIEM, have an **incident response plan** (preparation, identification, containment, eradication, recovery, lessons learned), and train users against social engineering.

---

# 14. Master Fact Sheet

| Topic | Key fact |
|-------|----------|
| CIA | confidentiality, integrity, availability |
| ALE | SLE × ARO; SLE = asset value × EF |
| Access control models | DAC, MAC, RBAC, ABAC |
| RADIUS vs TACACS+ | UDP, password only encrypted vs TCP, full payload, separates AAA |
| SYN flood defence | SYN cookies |
| BCP 38 | ingress filtering against spoofed sources |
| Firewall rule order | top-down, first match, implicit deny |
| Stateful firewall | tracks connection state |
| IDS vs IPS | alert (out of band) vs block (inline) |
| Signature vs anomaly | known attacks, few false positives vs zero-days, more false positives |
| False negative | missed attack (worst) |
| DNSSEC | integrity and authenticity, no confidentiality; RRSIG, DNSKEY, DS, NSEC |
| AH vs ESP | integrity only vs encryption + integrity |
| Transport vs tunnel mode | payload vs whole packet |
| IKE | UDP 500; NAT-T 4500 |
| TLS 1.3 | 1-RTT, forward secrecy only, AEAD only |
| HSTS | defeats SSL stripping |
| ARP spoofing defence | Dynamic ARP Inspection |
| MAC flooding defence | port security |
| Rogue DHCP defence | DHCP snooping |
| WEP / WPA / WPA2 / WPA3 | RC4 broken / TKIP / AES-CCMP / SAE |
| 802.11i | 4-way handshake derives PTK, delivers GTK |
| Evil twin | fake AP with the same SSID |
| Tor | guard → middle → exit; exit sees plaintext |
| Honeypot | decoy; low vs high interaction |
