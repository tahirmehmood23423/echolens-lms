# Information Security: NSCT Preparation Notes

Study content following the 12-topic course outline. Each topic has key concepts, comparison tables, exam tips and practice MCQs (answers at the end of each topic).

---

## Table of Contents

1. Storing Passwords Safely
2. Security Principles and the CIA Triad
3. Symmetric Cryptography
4. Asymmetric Cryptography
5. Digital Signatures and Certificates
6. Authentication and Access Control
7. Software Vulnerabilities
8. Malware
9. Network Security and Firewalls
10. Intrusion Detection
11. Risk Assessment
12. Law, Ethics and Privacy
13. Master Quick-Revision Sheet

---

# 1. Storing Passwords Safely

## 1.1 Why It Matters
Databases get breached. If passwords are stored badly, one breach exposes every user's account (and other sites, since people reuse passwords). The goal is that even with the stolen database, an attacker cannot easily recover the original passwords.

## 1.2 Bad Ways to Store Passwords

| Method | Problem |
|---|---|
| Plaintext | Anyone with database access reads every password |
| Reversible encryption | If the key is stolen, all passwords are exposed |
| Plain fast hash (MD5, SHA-1, SHA-256 unsalted) | Fast to brute-force; identical passwords give identical hashes; rainbow tables work |

## 1.3 Hashing
- A **hash function** is a one-way function: easy to compute, infeasible to reverse.
- Properties: **deterministic**, **fixed-length output**, **avalanche effect** (a tiny input change produces a totally different output), **pre-image resistance**, **second pre-image resistance**, **collision resistance**.
- Login check: hash the entered password and compare it with the stored hash. The server never needs the original.

## 1.4 Salting
- A **salt** is a random, unique value generated per user and stored alongside the hash.
- Stored value: `hash(password + salt)`.
- Defeats **rainbow tables** (pre-computed hash tables) and hides the fact that two users have the same password.
- The salt is **not secret**. Its job is to make every hash unique.

## 1.5 Pepper
- A **pepper** is a secret value added to all passwords, stored *outside* the database (e.g. in an HSM or application config).
- Adds protection if only the database is stolen.

## 1.6 Key Stretching / Slow Hashing
Attackers try billions of guesses per second on fast hashes. Password hashing should be deliberately **slow** and tunable.

| Algorithm | Notes |
|---|---|
| **PBKDF2** | Repeats an HMAC many thousands of times; NIST-approved |
| **bcrypt** | Based on Blowfish; has a built-in salt and a cost factor |
| **scrypt** | Memory-hard; resists GPU/ASIC attacks |
| **Argon2** | Winner of the Password Hashing Competition (2015); memory-hard; currently recommended (Argon2id) |

## 1.7 Password Attacks

| Attack | Description |
|---|---|
| **Brute force** | Try every possible combination |
| **Dictionary** | Try common words and known passwords |
| **Hybrid** | Dictionary words plus variations (`password1`, `P@ssw0rd`) |
| **Rainbow table** | Look up pre-computed hash chains; defeated by salt |
| **Credential stuffing** | Reuse leaked username/password pairs on other sites |
| **Password spraying** | Try a few common passwords against many accounts |
| **Phishing / keylogging / shoulder surfing** | Steal the password from the user directly |

## 1.8 Good Password Practice
- Length matters more than complexity; use long **passphrases**.
- Do not reuse passwords; use a **password manager**.
- Enable **multi-factor authentication**.
- Enforce lockout or rate limiting after failed attempts.
- Check new passwords against lists of breached passwords.
- NIST guidance: do not force frequent periodic changes without evidence of compromise.

## 1.9 Exam Tips
- Salt = random, unique, per-user, stored with the hash. Pepper = secret, shared, stored separately.
- Salt defeats rainbow tables, **not** brute force against a single hash. Slow hashing is what slows brute force.
- MD5 and SHA-1 are considered broken for security use.

## 1.10 Practice MCQs
1. What is the main purpose of a salt?
 a) Encrypt the password b) Make identical passwords hash differently and defeat rainbow tables c) Speed up hashing d) Hide the hash function
2. Which is a memory-hard password hashing function?
 a) MD5 b) SHA-1 c) Argon2 d) CRC32
3. Passwords stored using reversible encryption are risky because:
 a) Encryption is slow b) Anyone with the key can recover all passwords c) Hashes are shorter d) Salt is missing
4. An attack that tries the same few common passwords across many accounts is:
 a) Brute force b) Rainbow table c) Password spraying d) Phishing

**Answers:** 1-b, 2-c, 3-b, 4-c

---

# 2. Security Principles and the CIA Triad

## 2.1 The CIA Triad

| Goal | Meaning | Violated by | Controls |
|---|---|---|---|
| **Confidentiality** | Only authorised parties can read information | Data leaks, eavesdropping, theft | Encryption, access control, MFA |
| **Integrity** | Information is accurate and unaltered | Tampering, unauthorised modification | Hashing, digital signatures, checksums, version control |
| **Availability** | Information and services are accessible when needed | DoS/DDoS, ransomware, hardware failure | Redundancy, backups, load balancing, DR plans |

## 2.2 Additional Security Goals
- **Authentication**: verifying who you are.
- **Authorization**: deciding what you may do.
- **Accountability**: actions can be traced to an entity (logging, auditing).
- **Non-repudiation**: a sender cannot deny having sent a message (digital signatures).
- **Authenticity**: data really comes from the claimed source.
- **Privacy**: control over personal information.

## 2.3 AAA Framework
**Authentication → Authorization → Accounting (Auditing).**

## 2.4 Key Terminology

| Term | Meaning |
|---|---|
| **Asset** | Anything of value (data, hardware, reputation) |
| **Vulnerability** | A weakness that can be exploited |
| **Threat** | A potential danger that could exploit a vulnerability |
| **Threat actor** | Entity carrying out a threat (hacker, insider, nation-state) |
| **Exploit** | Technique or code that takes advantage of a vulnerability |
| **Attack** | An actual attempt to harm an asset |
| **Risk** | Likelihood × impact of a threat exploiting a vulnerability |
| **Countermeasure / control** | Action that reduces risk |
| **Zero-day** | Vulnerability unknown to the vendor, with no patch available |

## 2.5 Types of Attacks
- **Passive**: eavesdropping, traffic analysis (threatens confidentiality; hard to detect, prevention is key).
- **Active**: modification, masquerade, replay, DoS (threatens integrity/availability; detectable).
- **Interception, Interruption, Modification, Fabrication** are the classic four attack categories.

## 2.6 Design Principles (Saltzer & Schroeder and others)

| Principle | Idea |
|---|---|
| **Least privilege** | Give only the minimum rights needed |
| **Separation of duties** | Split critical tasks among several people |
| **Defense in depth** | Multiple layered controls |
| **Fail-safe defaults** | Default is deny; access must be explicitly granted |
| **Economy of mechanism** | Keep designs simple |
| **Complete mediation** | Check every access every time |
| **Open design (Kerckhoffs's principle)** | Security should not depend on secrecy of the algorithm, only the key |
| **Psychological acceptability** | Security should be usable |
| **Least common mechanism** | Minimise shared resources |
| **Need to know** | Access only to information required for the job |
| **Security by obscurity** | Considered weak as a sole defense |

## 2.7 Types of Security Controls
- **Preventive**: stop incidents (firewall, locks).
- **Detective**: discover incidents (IDS, logs, CCTV).
- **Corrective**: fix after an incident (patching, restore backups).
- **Deterrent**: discourage attackers (warning signs, policies).
- **Compensating**: alternative control when the primary one is not feasible.
- By nature: **Administrative** (policies, training), **Technical** (encryption, firewalls), **Physical** (guards, locks).

## 2.8 Social Engineering
Manipulating people rather than systems: **phishing**, **spear phishing**, **whaling**, **vishing**, **smishing**, **pretexting**, **baiting**, **tailgating**, **dumpster diving**.

## 2.9 Practice MCQs
1. Which CIA property does a DDoS attack primarily violate?
 a) Confidentiality b) Integrity c) Availability d) Non-repudiation
2. A digital signature mainly provides:
 a) Availability b) Non-repudiation and integrity c) Compression d) Anonymity
3. Giving users only the access they need to do their job is:
 a) Defense in depth b) Least privilege c) Separation of duties d) Open design
4. Eavesdropping is an example of:
 a) Active attack b) Passive attack c) DoS d) Fabrication
5. Kerckhoffs's principle says a system should be secure even if:
 a) The key is public b) Everything except the key is public knowledge c) The users are untrained d) The network is open

**Answers:** 1-c, 2-b, 3-b, 4-b, 5-b

---

# 3. Symmetric Cryptography

## 3.1 Basics
- **Cryptography** = writing secret messages; **cryptanalysis** = breaking them; **cryptology** = both.
- **Plaintext → (Encryption + Key) → Ciphertext → (Decryption + Key) → Plaintext**.
- **Symmetric** (secret-key): the **same key** encrypts and decrypts.
- Fast and efficient for bulk data. Main drawback: the **key distribution problem** (how to share the key securely) and the number of keys: n users need **n(n−1)/2** keys.

## 3.2 Classical Ciphers

| Cipher | Type | Notes |
|---|---|---|
| **Caesar** | Substitution (shift) | Shift of 3 classically; only 25 keys, trivial brute force |
| **Monoalphabetic substitution** | Substitution | Broken by frequency analysis |
| **Vigenère** | Polyalphabetic | Uses a repeating keyword; broken by Kasiski examination |
| **Playfair** | Digraph substitution | 5×5 key matrix |
| **Hill cipher** | Matrix-based | Linear algebra; vulnerable to known-plaintext attack |
| **Transposition / Rail fence** | Transposition | Rearranges letters, does not change them |
| **One-Time Pad** | Polyalphabetic | Unbreakable if key is truly random, as long as the message, used once; impractical key management |

- **Substitution** replaces symbols; **transposition** permutes positions.
- Shannon's principles: **confusion** (hide key–ciphertext relation) and **diffusion** (spread plaintext influence across ciphertext).

## 3.3 Block vs Stream Ciphers

| | Block cipher | Stream cipher |
|---|---|---|
| Processes | Fixed-size blocks | One bit/byte at a time |
| Examples | DES, 3DES, AES, Blowfish | RC4, ChaCha20, A5/1 |
| Needs mode of operation | Yes | No |
| Use | Files, disks, general data | Real-time streams |

## 3.4 Major Algorithms

| Algorithm | Block size | Key size | Notes |
|---|---|---|---|
| **DES** | 64 bits | 56 bits (+8 parity) | Feistel, 16 rounds; **insecure**, brute-forced |
| **3DES** | 64 bits | 112/168 bits | Applies DES three times (EDE); deprecated |
| **AES (Rijndael)** | 128 bits | 128/192/256 bits | SPN structure; 10/12/14 rounds; current standard (NIST, 2001) |
| **Blowfish** | 64 bits | 32–448 bits | Feistel, by Bruce Schneier |
| **Twofish** | 128 bits | up to 256 bits | AES finalist |
| **RC4** | Stream | 40–2048 bits | Now considered insecure |
| **ChaCha20** | Stream | 256 bits | Modern, used in TLS and mobile devices |

**AES round steps:** SubBytes → ShiftRows → MixColumns → AddRoundKey (final round skips MixColumns).

## 3.5 Modes of Operation

| Mode | Features |
|---|---|
| **ECB** (Electronic Codebook) | Each block encrypted independently; identical plaintext blocks produce identical ciphertext; **insecure for most uses** (patterns leak) |
| **CBC** (Cipher Block Chaining) | Each block XORed with the previous ciphertext block; needs an IV; encryption is sequential |
| **CFB** (Cipher Feedback) | Turns a block cipher into a self-synchronising stream cipher |
| **OFB** (Output Feedback) | Keystream independent of plaintext; stream-like |
| **CTR** (Counter) | Encrypts a counter to make a keystream; parallelisable |
| **GCM** (Galois/Counter Mode) | CTR plus authentication (**authenticated encryption**); widely used in TLS |

- **IV (Initialisation Vector)**: random/unique value ensuring the same plaintext encrypts differently each time.
- **Padding** is needed in block modes such as ECB/CBC.

## 3.6 Attacks on Ciphers
- **Ciphertext-only**, **known-plaintext**, **chosen-plaintext**, **chosen-ciphertext**.
- **Brute force** (exhaustive key search): a key of n bits has 2ⁿ possibilities.
- **Frequency analysis**, **differential cryptanalysis**, **linear cryptanalysis**, **side-channel attacks** (timing, power).
- **Meet-in-the-middle** attack is why Double DES offers only ~57 bits of security.

## 3.7 Exam Tips
- Symmetric = one shared key; fast; key distribution problem.
- AES replaced DES; the AES block size is always 128 bits.
- ECB is the weakest mode; GCM gives confidentiality **and** integrity.

## 3.8 Practice MCQs
1. The AES block size is:
 a) 56 bits b) 64 bits c) 128 bits d) 256 bits
2. Which mode encrypts identical plaintext blocks to identical ciphertext blocks?
 a) CBC b) ECB c) CTR d) GCM
3. The effective key length of DES is:
 a) 40 bits b) 56 bits c) 128 bits d) 168 bits
4. The number of keys needed for 10 users using symmetric cryptography is:
 a) 10 b) 20 c) 45 d) 90
5. Which cipher is unbreakable when used correctly?
 a) Caesar b) Vigenère c) One-time pad d) DES

**Answers:** 1-c, 2-b, 3-b, 4-c (10×9/2), 5-c

---

# 4. Asymmetric Cryptography

## 4.1 Concept
- Also called **public-key cryptography**.
- Each user has a **key pair**: a **public key** (shared openly) and a **private key** (kept secret).
- Based on **trapdoor one-way functions**: easy in one direction, infeasible to reverse without secret information.
- Solves the key distribution problem; needs only **2n keys** for n users.
- Much **slower** than symmetric cryptography.

## 4.2 Two Main Uses

| Goal | Encrypt with | Decrypt with |
|---|---|---|
| **Confidentiality** | Receiver's **public** key | Receiver's **private** key |
| **Authentication / digital signature** | Sender's **private** key | Sender's **public** key |

## 4.3 Key Algorithms

| Algorithm | Based on | Use |
|---|---|---|
| **RSA** (Rivest–Shamir–Adleman, 1977) | Difficulty of **factoring** large primes | Encryption, signatures, key exchange |
| **Diffie–Hellman (DH)** | **Discrete logarithm** problem | Key exchange only |
| **ElGamal** | Discrete logarithm | Encryption, signatures |
| **DSA** | Discrete logarithm | Signatures only |
| **ECC** (Elliptic Curve Cryptography) | Elliptic curve discrete log | Shorter keys, same security; ECDH, ECDSA, Ed25519 |

## 4.4 RSA in Brief
1. Choose two large primes **p** and **q**.
2. Compute **n = p × q**.
3. Compute **φ(n) = (p−1)(q−1)**.
4. Choose public exponent **e** such that gcd(e, φ(n)) = 1 (commonly 65537).
5. Compute private exponent **d** such that **d × e ≡ 1 (mod φ(n))**.
6. Public key = (e, n); private key = (d, n).
7. **Encrypt:** C = Mᵉ mod n. **Decrypt:** M = Cᵈ mod n.

**Small worked example:** p = 3, q = 11 → n = 33, φ = 20. Choose e = 7 → d = 3 (7×3 = 21 ≡ 1 mod 20). Encrypt M = 2: C = 2⁷ mod 33 = 128 mod 33 = 29. Decrypt: 29³ mod 33 = 24389 mod 33 = 2 ✓.

- Recommended RSA key size: **2048 bits minimum** (3072+ for long-term security).

## 4.5 Diffie–Hellman Key Exchange
1. Public parameters: prime **p** and base **g**.
2. Alice picks secret **a**, sends **A = gᵃ mod p**. Bob picks secret **b**, sends **B = gᵇ mod p**.
3. Shared secret: **K = Bᵃ mod p = Aᵇ mod p = gᵃᵇ mod p**.
- Vulnerable to **man-in-the-middle** unless the exchanged values are authenticated.

## 4.5.1 Security Comparison (approximate equivalence)

| Symmetric | RSA/DH | ECC |
|---|---|---|
| 80 bits | 1024 | 160 |
| 128 bits | 3072 | 256 |
| 256 bits | 15360 | 512 |

## 4.6 Hybrid Encryption
Real systems (TLS, PGP) use **both**: asymmetric crypto to exchange a **session key**, then **symmetric** crypto (AES) to encrypt the bulk data.

## 4.7 Symmetric vs Asymmetric

| Feature | Symmetric | Asymmetric |
|---|---|---|
| Keys | One shared secret | Public/private pair |
| Speed | Fast | Slow |
| Key distribution | Hard | Easy |
| Keys for n users | n(n−1)/2 | 2n |
| Examples | AES, DES | RSA, ECC, DH |
| Non-repudiation | No | Yes (signatures) |

## 4.8 Threat: Quantum Computing
Shor's algorithm could break RSA, DH and ECC. **Post-quantum cryptography** (lattice-based, e.g. CRYSTALS-Kyber) is being standardised by NIST. Symmetric crypto is less affected (Grover's algorithm roughly halves effective key strength, so use AES-256).

## 4.9 Practice MCQs
1. RSA security relies on the difficulty of:
 a) Discrete logarithms b) Factoring large integers c) Hashing d) Sorting
2. To send a confidential message to Bob using public-key crypto, you encrypt with:
 a) Your private key b) Your public key c) Bob's public key d) Bob's private key
3. Diffie–Hellman is used for:
 a) Digital signatures b) Key exchange c) Hashing d) Compression
4. For 20 users, asymmetric cryptography needs how many keys?
 a) 20 b) 40 c) 190 d) 380
5. A hybrid cryptosystem uses asymmetric crypto mainly to:
 a) Encrypt large files b) Exchange a symmetric session key c) Compress data d) Generate hashes

**Answers:** 1-b, 2-c, 3-b, 4-b, 5-b

---

# 5. Digital Signatures and Certificates

## 5.1 Cryptographic Hash Functions
Used for integrity. Common ones:

| Algorithm | Output | Status |
|---|---|---|
| **MD5** | 128 bits | Broken (collisions) |
| **SHA-1** | 160 bits | Deprecated |
| **SHA-2** (SHA-224/256/384/512) | 224–512 bits | Secure, widely used |
| **SHA-3** (Keccak) | 224–512 bits | Secure, different design |

- **Birthday attack**: finds collisions in about 2^(n/2) attempts for an n-bit hash.

## 5.2 MAC and HMAC
- **MAC (Message Authentication Code)**: a tag computed from the message **and a shared secret key**; provides **integrity + authenticity** (not non-repudiation, because both parties hold the key).
- **HMAC**: MAC built from a hash function: HMAC = H((K ⊕ opad) ‖ H((K ⊕ ipad) ‖ M)).

## 5.3 Digital Signature
A digital signature provides **authentication, integrity and non-repudiation**.

**Signing:**
1. Compute the **hash** of the message.
2. **Encrypt the hash with the sender's private key** → signature.
3. Send message + signature.

**Verifying:**
1. Receiver hashes the received message.
2. Decrypts the signature with the **sender's public key**.
3. If both hashes match → valid.

- Algorithms: **RSA signatures, DSA, ECDSA, EdDSA (Ed25519)**.
- Signatures **do not provide confidentiality** unless the message is also encrypted.

| | MAC | Digital signature |
|---|---|---|
| Key type | Shared secret | Private/public pair |
| Non-repudiation | No | Yes |
| Speed | Faster | Slower |

## 5.4 Public Key Infrastructure (PKI)
PKI manages the creation, distribution, validation and revocation of digital certificates.

**Components:**
- **Certificate Authority (CA)**: trusted entity that issues certificates.
- **Registration Authority (RA)**: verifies identity on behalf of the CA.
- **Digital certificate**: binds a public key to an identity.
- **Certificate repository** and **revocation mechanisms**.

## 5.5 X.509 Certificate Contents
Version, **serial number**, signature algorithm, **issuer**, validity period (**not before / not after**), **subject**, **subject's public key**, extensions (e.g. Subject Alternative Name, key usage), and the **CA's digital signature**.

## 5.6 Certificate Types
- **DV** (Domain Validated), **OV** (Organisation Validated), **EV** (Extended Validation).
- **Wildcard** (`*.example.com`), **multi-domain/SAN**, **self-signed**, **code-signing**, **client certificates**.

## 5.7 Chain of Trust
**Root CA** (self-signed, in the OS/browser trust store) → **Intermediate CA** → **End-entity (server) certificate**. A browser validates each signature up the chain to a trusted root.

## 5.8 Revocation
- **CRL** (Certificate Revocation List): periodically published list of revoked serial numbers.
- **OCSP** (Online Certificate Status Protocol): real-time status query; **OCSP stapling** lets the server attach the response.

## 5.9 SSL/TLS Overview
- **TLS** (successor to SSL; SSL is deprecated) secures data in transit; used in **HTTPS** (port 443).
- Simplified handshake: ClientHello → ServerHello + certificate → client verifies certificate → key exchange (ECDHE) → **session keys** derived → encrypted communication with symmetric crypto (AES-GCM/ChaCha20).
- TLS 1.3 is the current version; it removes weak algorithms and shortens the handshake.
- **Perfect forward secrecy (PFS)**: compromise of a long-term key does not expose past sessions (via ephemeral DH).

## 5.10 Other Related Technologies
- **PGP/GPG**: email encryption using a **web of trust** rather than CAs.
- **S/MIME**: email security using X.509 certificates.
- **Code signing**: proves software authorship and integrity.

## 5.11 Practice MCQs
1. A digital signature is created using:
 a) Sender's public key b) Sender's private key c) Receiver's public key d) Receiver's private key
2. A digital certificate binds:
 a) A hash to a file b) A public key to an identity c) A password to a user d) An IP to a MAC
3. Which does NOT provide non-repudiation?
 a) Digital signature b) HMAC c) Both d) Neither
4. Real-time checking of certificate validity uses:
 a) CRL b) OCSP c) DNS d) ARP
5. SHA-256 produces a digest of:
 a) 128 bits b) 160 bits c) 256 bits d) 512 bits

**Answers:** 1-b, 2-b, 3-b, 4-b, 5-c

---

# 6. Authentication and Access Control

## 6.1 Authentication Factors

| Factor | Category | Examples |
|---|---|---|
| **Something you know** | Knowledge | Password, PIN, security question |
| **Something you have** | Possession | Smart card, hardware token, phone/OTP, security key |
| **Something you are** | Inherence | Fingerprint, face, iris, voice |
| **Somewhere you are** | Location | GPS, IP address |
| **Something you do** | Behaviour | Typing rhythm, gait |

- **MFA** = two or more **different categories**. A password plus a security question is **not** MFA (both are knowledge).

## 6.2 One-Time Passwords
- **HOTP**: counter-based (RFC 4226). **TOTP**: time-based (RFC 6238), e.g. Google Authenticator.
- **FIDO2 / WebAuthn / passkeys**: public-key-based, phishing-resistant authentication.
- **SMS OTP** is weaker (SIM swapping, interception).

## 6.3 Biometrics

| Metric | Meaning |
|---|---|
| **FAR** (False Acceptance Rate) | Imposter wrongly accepted (security risk) |
| **FRR** (False Rejection Rate) | Genuine user wrongly rejected (usability issue) |
| **EER / CER** (Equal/Crossover Error Rate) | Point where FAR = FRR; lower is better |

- Lowering the threshold lowers FRR but raises FAR, and vice versa.
- Biometrics can't be changed if compromised and raise privacy concerns.

## 6.4 Authentication Protocols and Technologies
- **Kerberos**: ticket-based, uses a **KDC** (Key Distribution Center) with **AS** (Authentication Server) and **TGS** (Ticket Granting Server); issues a **TGT**; uses symmetric keys and timestamps; port 88.
- **RADIUS / TACACS+**: centralised AAA for network access.
- **LDAP / Active Directory**: directory services.
- **SSO** (Single Sign-On): authenticate once, access many services.
- **SAML**: XML-based federated identity; **OAuth 2.0**: **authorization** (delegated access); **OpenID Connect**: **authentication** layer on OAuth 2.0.
- **CHAP/PAP**: PPP authentication (CHAP is challenge-response, PAP sends plaintext).
- **Challenge–response** and **nonces** prevent **replay attacks**.

## 6.5 Access Control Concepts
- **Subject** (user/process), **Object** (resource), **Permission/Right**.
- **Identification → Authentication → Authorization → Accountability**.

## 6.6 Access Control Models

| Model | Who decides access | Key idea |
|---|---|---|
| **DAC** (Discretionary) | Resource **owner** | Flexible; ACLs; used in Windows/Unix permissions; vulnerable to Trojans |
| **MAC** (Mandatory) | **System policy** | Security labels/clearances (Top Secret, Secret, Confidential, Unclassified); military; SELinux |
| **RBAC** (Role-Based) | **Roles** | Permissions assigned to roles, users to roles; scales well in organisations |
| **ABAC** (Attribute-Based) | **Attributes/policies** | Rules based on user, resource, environment attributes (time, location) |
| **Rule-Based** | Predefined rules | E.g. firewall rules, time-of-day restrictions |

## 6.7 Formal Security Models

| Model | Focus | Rules |
|---|---|---|
| **Bell–LaPadula** | **Confidentiality** | **No read up** (simple security), **no write down** (*-property) |
| **Biba** | **Integrity** | **No read down**, **no write up** |
| **Clark–Wilson** | Integrity (commercial) | Well-formed transactions, separation of duties |
| **Chinese Wall (Brewer–Nash)** | Conflict of interest | Access changes dynamically based on past access |

## 6.8 Implementation Mechanisms
- **ACL** (Access Control List): list attached to an object stating who can do what.
- **Capability list**: list attached to a subject stating what objects it can access.
- **Access control matrix**: subjects × objects.
- **Unix permissions**: rwx for owner/group/others; e.g. `chmod 754` = rwx r-x r--.
- **Principle of least privilege**, **separation of duties**, **job rotation**, **need-to-know**.

## 6.9 Common Attacks on Authentication
Brute force, dictionary, **replay**, **session hijacking**, **pass-the-hash**, **man-in-the-middle**, **phishing**, **keylogging**, **privilege escalation** (vertical = gaining higher rights; horizontal = accessing peer accounts).

## 6.10 Practice MCQs
1. A fingerprint is an example of:
 a) Something you know b) Something you have c) Something you are d) Somewhere you are
2. In Bell–LaPadula, which is prohibited?
 a) Read down b) Write up c) Read up d) None
3. In which model does the resource owner decide permissions?
 a) MAC b) DAC c) RBAC d) ABAC
4. The point where FAR equals FRR is the:
 a) Threshold b) EER/CER c) FTE d) ROC
5. Kerberos relies on:
 a) Tickets and a KDC b) Public key certificates only c) Biometrics d) CAPTCHAs
6. Which model focuses on **integrity** with "no read down, no write up"?
 a) Bell–LaPadula b) Biba c) Chinese Wall d) RBAC

**Answers:** 1-c, 2-c, 3-b, 4-b, 5-a, 6-b

---

# 7. Software Vulnerabilities

## 7.1 Why Vulnerabilities Exist
Poor input validation, unsafe languages (C/C++ without bounds checking), complexity, bad configuration, legacy code, rushed development, trust in user input.

## 7.2 Memory Corruption Vulnerabilities

### Buffer Overflow
- Writing more data than a buffer can hold, overwriting adjacent memory.
- **Stack overflow**: overwrites the **return address** so execution jumps to attacker code (**shellcode**).
- **Heap overflow**: corrupts dynamically allocated memory.
- Unsafe C functions: `gets()`, `strcpy()`, `strcat()`, `sprintf()`, `scanf("%s")`.
- Safer: `fgets()`, `strncpy()`, `snprintf()`, bounds checking, memory-safe languages (Rust, Java, Python).

### Related Issues
- **Integer overflow/underflow**: arithmetic exceeding data type limits, leading to wrong buffer sizes.
- **Format string vulnerability**: user input used as `printf` format (`%x`, `%n`) leaks or writes memory.
- **Use-after-free**, **double free**, **dangling pointer**, **null pointer dereference**.
- **Return-oriented programming (ROP)** and **return-to-libc**: reuse existing code to bypass non-executable memory.

### Mitigations
| Defense | Description |
|---|---|
| **Stack canaries** | Known value placed before return address; checked before return |
| **DEP / NX bit** | Marks data memory non-executable |
| **ASLR** | Randomises memory layout |
| **Safe libraries / bounds checking** | Avoid unsafe functions |
| **Code review, fuzzing, static/dynamic analysis** | Find bugs early |

## 7.3 Web Application Vulnerabilities

### SQL Injection (SQLi)
- Attacker inserts SQL code through input fields.
- Example: input `' OR '1'='1` makes a login query always true.
- Types: in-band (error/union-based), **blind** (boolean/time-based), out-of-band.
- **Defenses:** **parameterised queries / prepared statements**, stored procedures, input validation, least-privilege DB accounts, ORM, WAF.

### Cross-Site Scripting (XSS)
- Injecting malicious **JavaScript** that runs in other users' browsers.
- Types: **Stored (persistent)**, **Reflected**, **DOM-based**.
- Impact: session cookie theft, defacement, redirection.
- **Defenses:** output encoding/escaping, input validation, **Content Security Policy (CSP)**, `HttpOnly` cookies.

### Cross-Site Request Forgery (CSRF)
- Tricks an authenticated user's browser into sending an unwanted request to a site where they're logged in.
- **Defenses:** **anti-CSRF tokens**, `SameSite` cookies, re-authentication for sensitive actions.

### Others
- **Command injection**, **path/directory traversal** (`../`), **file inclusion (LFI/RFI)**, **XXE**, **insecure deserialization**, **SSRF**, **broken authentication**, **session fixation**, **clickjacking**, **open redirects**.
- **Insecure Direct Object Reference (IDOR)**: accessing objects by changing an ID in the URL.

## 7.4 OWASP Top 10 (2021 version, high level)
1. Broken Access Control
2. Cryptographic Failures
3. Injection
4. Insecure Design
5. Security Misconfiguration
6. Vulnerable and Outdated Components
7. Identification and Authentication Failures
8. Software and Data Integrity Failures
9. Security Logging and Monitoring Failures
10. Server-Side Request Forgery (SSRF)

## 7.5 Race Conditions
- **TOCTOU** (Time-Of-Check to Time-Of-Use): state changes between checking a condition and using it.
- Mitigation: atomic operations, locks, avoid separate check-then-use sequences.

## 7.6 Other Concepts
- **Backdoor**, **trapdoor**, **logic bomb**, **covert channel**.
- **Privilege escalation** via software flaws.
- **Zero-day**, **N-day**, **patch management**.
- **CVE** (Common Vulnerabilities and Exposures) identifies a vulnerability; **CVSS** scores severity from 0 to 10; **NVD** is the US vulnerability database.
- **Penetration testing**, **vulnerability scanning**, **fuzzing**, **SAST** (static) vs **DAST** (dynamic) testing.

## 7.7 Secure Coding Principles
- **Validate all input** (whitelist over blacklist); **sanitise and encode output**.
- Use **least privilege**; handle errors without leaking details.
- Keep dependencies updated; avoid hard-coded secrets.
- Follow a **Secure SDLC** (threat modelling, code review, testing).

## 7.8 Practice MCQs
1. Which defense best prevents SQL injection?
 a) Longer passwords b) Prepared statements c) Firewalls only d) Antivirus
2. A stack canary protects against:
 a) SQL injection b) Buffer overflow c) CSRF d) Phishing
3. Injecting script that runs in other users' browsers is:
 a) CSRF b) XSS c) SQLi d) DoS
4. ASLR stands for:
 a) Automatic Secure Login Routine b) Address Space Layout Randomization c) Advanced Security Layer Rule d) Application Session Lock Rule
5. `gets()` in C is unsafe because it:
 a) Is slow b) Does no bounds checking c) Needs a license d) Encrypts input
6. CVSS is used to:
 a) Encrypt data b) Score vulnerability severity c) Hash passwords d) Route packets

**Answers:** 1-b, 2-b, 3-b, 4-b, 5-b, 6-b

---

# 8. Malware

## 8.1 Definition
**Malware** (malicious software) is software designed to damage, disrupt or gain unauthorised access to systems or data.

## 8.2 Types of Malware

| Type | Key characteristics |
|---|---|
| **Virus** | Attaches to a host file/program; **needs user action** to spread; replicates by infecting files |
| **Worm** | **Self-replicating**, spreads over networks **without user action** (e.g. Morris, Conficker, WannaCry's worm component) |
| **Trojan horse** | Disguised as legitimate software; **does not self-replicate** |
| **Ransomware** | Encrypts files/locks systems and demands payment (e.g. WannaCry, Petya, LockBit) |
| **Spyware** | Secretly gathers user information |
| **Adware** | Displays unwanted ads, may track behaviour |
| **Keylogger** | Records keystrokes |
| **Rootkit** | Hides malware and attacker presence at deep level (user, kernel, firmware) |
| **Backdoor** | Hidden access mechanism bypassing authentication |
| **Botnet / bot** | Network of compromised machines ("zombies") controlled by a **C&C (command and control)** server |
| **Logic bomb** | Triggers on a specific condition or date |
| **Time bomb** | Logic bomb triggered by time |
| **RAT** (Remote Access Trojan) | Gives remote control to the attacker |
| **Fileless malware** | Lives in memory, abuses legitimate tools (PowerShell, WMI) |
| **Cryptojacking** | Secretly uses victim's CPU to mine cryptocurrency |
| **Scareware** | Fake alerts to scare users into buying bogus software |
| **Dropper / Downloader** | Installs or fetches other malware |
| **Spam / Phishing kits** | Support mass fraudulent campaigns |

## 8.3 Virus Types
- **File infector**, **boot sector virus**, **macro virus** (Office documents), **multipartite**, **polymorphic** (changes its code/signature each infection), **metamorphic** (rewrites itself entirely), **stealth**, **companion**.
- Virus life cycle: **dormant → propagation → triggering → execution**.

## 8.4 Infection Vectors
Email attachments and links, malicious websites (**drive-by downloads**), infected USB drives, pirated software, software vulnerabilities, **supply chain attacks**, malvertising, social engineering.

## 8.5 Advanced Persistent Threat (APT)
Long-term, targeted, stealthy intrusion, typically by well-resourced actors (nation-states). Example: **Stuxnet** (targeted industrial control systems, spread via USB and Windows zero-days).

## 8.6 Cyber Kill Chain (Lockheed Martin)
Reconnaissance → Weaponisation → Delivery → Exploitation → Installation → Command & Control → Actions on Objectives.

## 8.7 Detection Techniques

| Method | Description | Weakness |
|---|---|---|
| **Signature-based** | Matches known patterns/hashes | Misses new/polymorphic malware |
| **Heuristic** | Looks for suspicious code traits | Can produce false positives |
| **Behaviour-based** | Monitors runtime activity | May detect late |
| **Sandboxing** | Runs sample in isolated environment | Malware may detect the sandbox |
| **Machine learning / EDR** | Analyses patterns and telemetry | Needs good data |
| **Integrity checking** | Compares file hashes to a baseline | Only detects change |

## 8.8 Prevention and Response
- Keep OS and software **patched**; install and update **anti-malware/EDR**.
- Use **least privilege**, **application whitelisting**, **email filtering**, **network segmentation**.
- **Regular offline backups** (3-2-1 rule: 3 copies, 2 media types, 1 offsite).
- **User awareness training**.
- Incident response: **Preparation → Identification → Containment → Eradication → Recovery → Lessons learned**.

## 8.9 Analysis
- **Static analysis**: examine code without running it. **Dynamic analysis**: run it in a controlled environment.
- **Reverse engineering**, **IOCs** (Indicators of Compromise).

## 8.10 Practice MCQs
1. Which malware spreads automatically across networks without user action?
 a) Virus b) Worm c) Trojan d) Spyware
2. Software that hides its presence at a deep OS level is a:
 a) Rootkit b) Adware c) Keylogger d) Dropper
3. A network of compromised computers controlled by an attacker is a:
 a) VPN b) Botnet c) DMZ d) Honeynet
4. Malware that encrypts files for payment is:
 a) Spyware b) Ransomware c) Adware d) Worm
5. A virus that changes its code each time it infects is:
 a) Boot-sector b) Polymorphic c) Macro d) Stealth
6. A Trojan differs from a virus in that it:
 a) Self-replicates b) Disguises itself as legitimate software and doesn't self-replicate c) Only affects Linux d) Is harmless

**Answers:** 1-b, 2-a, 3-b, 4-b, 5-b, 6-b

---

# 9. Network Security and Firewalls

## 9.1 Network Threats and Attacks

| Attack | Description | Defense |
|---|---|---|
| **Sniffing / eavesdropping** | Capturing traffic (Wireshark) | Encryption (TLS, VPN) |
| **Spoofing** (IP, MAC, DNS, email) | Faking identity/address | Ingress/egress filtering, authentication |
| **ARP spoofing/poisoning** | Fake ARP replies redirect traffic (LAN) | Dynamic ARP Inspection, static ARP |
| **DNS spoofing/cache poisoning** | Forged DNS records redirect users | **DNSSEC**, secure resolvers |
| **Man-in-the-Middle (MITM)** | Attacker sits between two parties | TLS with certificate validation |
| **Session hijacking** | Stealing session tokens | HTTPS, secure cookies, token regeneration |
| **Replay attack** | Re-sending captured valid messages | Nonces, timestamps, sequence numbers |
| **DoS / DDoS** | Overwhelm resources to deny service | Rate limiting, CDNs, scrubbing, blackholing |
| **SYN flood** | Floods half-open TCP connections | SYN cookies, rate limits |
| **Smurf attack** | ICMP echo to broadcast with spoofed source | Disable directed broadcasts |
| **Ping of death / Teardrop** | Malformed/oversized packets | Patching |
| **Port scanning** | Discovering open ports (Nmap) | Firewalls, IDS |
| **Evil twin / rogue AP** | Fake Wi-Fi access point | Wireless IDS, WPA3, user awareness |
| **VLAN hopping** | Crossing VLAN boundaries | Disable DTP, proper trunk config |
| **Pharming / phishing** | Redirecting or tricking users to fake sites | DNSSEC, awareness, filters |

## 9.2 Firewalls
A firewall controls traffic between networks according to a security policy. **Default deny** is the best practice.

| Type | Layer | How it works |
|---|---|---|
| **Packet-filtering** | Network/Transport (L3–L4) | Checks source/dest IP, port, protocol; **stateless**, fast, simple |
| **Stateful inspection** | L3–L4 | Tracks connection state tables; allows return traffic for established sessions |
| **Application-level gateway / proxy** | L7 | Inspects application data; hides internal hosts; slower but deeper |
| **Circuit-level gateway** | Session (L5) | Validates TCP handshakes/sessions |
| **Next-Generation Firewall (NGFW)** | L3–L7 | Deep packet inspection, application awareness, IPS, user identity |
| **WAF** (Web Application Firewall) | L7 (HTTP) | Protects web apps from SQLi, XSS |
| **Host-based vs network-based** | | Software on one host vs dedicated device at the perimeter |

### Firewall Rules
- Rules processed **top to bottom**; first match applies; usually an **implicit deny** at the end.
- Rule elements: source, destination, port, protocol, action (allow/deny/drop).
- **Drop** silently discards; **reject** discards and informs the sender.

### Firewall Limitations
Cannot stop insider threats, encrypted malicious traffic (without inspection), traffic bypassing it, social engineering, or malware brought in by other channels.

## 9.3 Network Architectures
- **DMZ (Demilitarised Zone)**: a separate subnet for public-facing servers (web, mail, DNS) between the internet and the internal network.
- **Screened subnet** (two firewalls) is more secure than a single **screened host**.
- **Bastion host**: hardened server exposed to the internet.
- **Network segmentation / VLANs**: limit lateral movement.
- **NAT**: hides internal addresses (not a security control on its own).
- **Zero Trust**: "never trust, always verify".
- **Proxy server**, **reverse proxy**, **load balancer**.

## 9.4 VPN and Secure Protocols

| Protocol | Purpose | Notes |
|---|---|---|
| **IPsec** | Network-layer security (VPN) | **AH** (integrity/authentication, no encryption), **ESP** (encryption + integrity); **transport** vs **tunnel** mode; **IKE** negotiates keys |
| **SSL/TLS VPN** | Remote access via browser/client | Port 443 |
| **SSH** | Secure remote login (port 22) | Replaces Telnet |
| **HTTPS** | Secure web (port 443) | HTTP over TLS |
| **SFTP / SCP / FTPS** | Secure file transfer | Replace FTP |
| **PPTP / L2TP** | Older VPN tunnelling | PPTP is weak; L2TP is usually paired with IPsec |
| **WPA2 / WPA3** | Wi-Fi security | WEP is broken; WPA3 uses SAE |
| **DNSSEC** | Signs DNS records | Authenticity, not confidentiality |
| **S/MIME, PGP** | Email security | |

## 9.5 Insecure vs Secure Protocols (Common Ports)

| Insecure | Port | Secure replacement | Port |
|---|---|---|---|
| Telnet | 23 | SSH | 22 |
| HTTP | 80 | HTTPS | 443 |
| FTP | 21 | SFTP/FTPS | 22/990 |
| SMTP | 25 | SMTPS/STARTTLS | 465/587 |
| POP3 | 110 | POP3S | 995 |
| IMAP | 143 | IMAPS | 993 |
| DNS | 53 | DNS over TLS/HTTPS | 853/443 |
| LDAP | 389 | LDAPS | 636 |
| RDP | 3389 | (use VPN/NLA) | |

## 9.6 Network Devices and Concepts
- **Hub** (broadcasts), **switch** (MAC-based), **router** (IP-based).
- **Port security** on switches limits MAC addresses.
- **802.1X** port-based network access control.
- **NAC** (Network Access Control), **honeypot/honeynet**.
- **OSI model** layers: Physical, Data Link, Network, Transport, Session, Presentation, Application. Know which attack/defense belongs to which layer.

## 9.7 Practice MCQs
1. A firewall that tracks connection state is:
 a) Packet filter b) Stateful inspection firewall c) Hub d) Repeater
2. A DMZ is used to:
 a) Store backups b) Host public-facing servers separated from the internal LAN c) Encrypt email d) Replace antivirus
3. IPsec ESP provides:
 a) Only authentication b) Encryption and optionally authentication c) Only routing d) Compression only
4. SYN flood is a type of:
 a) Phishing b) DoS attack c) Malware d) Cipher
5. Which replaces Telnet securely?
 a) FTP b) SSH c) HTTP d) SNMP
6. Fake ARP replies are used in:
 a) ARP poisoning b) Smurf c) XSS d) SQLi
7. The best firewall policy is:
 a) Default allow b) Default deny c) Allow all outbound only d) No rules

**Answers:** 1-b, 2-b, 3-b, 4-b, 5-b, 6-a, 7-b

---

# 10. Intrusion Detection

## 10.1 Basics
- **Intrusion**: an attempt to compromise confidentiality, integrity or availability, or bypass security.
- **IDS (Intrusion Detection System)**: monitors and **alerts** (passive; detective control).
- **IPS (Intrusion Prevention System)**: monitors and **blocks** (active, inline; preventive control).

| | IDS | IPS |
|---|---|---|
| Position | Out-of-band (via tap/span port) | **Inline** |
| Action | Alert/log | Block/drop/reset |
| Failure impact | No traffic disruption | Can disrupt traffic if it fails or false-positives |

## 10.2 Types by Location

| Type | Description | Pros/Cons |
|---|---|---|
| **NIDS** (Network-based) | Monitors network traffic at strategic points (e.g. Snort, Suricata, Zeek) | Covers many hosts; cannot see inside encrypted traffic |
| **HIDS** (Host-based) | Monitors a single host: logs, file integrity, system calls (e.g. OSSEC, Tripwire, Wazuh) | Sees local activity; per-host overhead |
| **Hybrid** | Combines both | |
| **Wireless IDS** | Detects rogue APs and Wi-Fi attacks | |

## 10.3 Detection Methods

| Method | How it works | Strength | Weakness |
|---|---|---|---|
| **Signature-based (misuse)** | Matches known attack patterns | Accurate for known attacks, few false positives | Cannot detect **new/zero-day** attacks; needs updates |
| **Anomaly-based** | Compares activity with a learned **normal baseline** | Can detect unknown attacks | **High false positives**; needs training |
| **Stateful protocol analysis** | Compares behaviour with protocol standards | Detects protocol misuse | Resource-heavy |
| **Heuristic / behaviour** | Rules based on suspicious behaviours | | |

## 10.4 Alert Outcomes

| | Attack occurs | No attack |
|---|---|---|
| **Alert raised** | **True Positive** (correct) | **False Positive** (false alarm) |
| **No alert** | **False Negative** (missed attack, most dangerous) | **True Negative** (correct) |

- Too many false positives cause **alert fatigue**.
- Tuning thresholds trades off false positives and false negatives.

## 10.5 Related Tools and Concepts
- **Snort**: open-source NIDS/IPS using rule-based signatures. A rule has a **header** (action, protocol, IPs, ports) and **options** (message, content, SID).
- **Honeypot**: decoy system to attract and study attackers; **honeynet**: network of honeypots; **honeytoken**: fake data/credentials that raise alerts when used.
- **SIEM** (Security Information and Event Management): aggregates, correlates and analyses logs from many sources, with alerting and dashboards.
- **SOC** (Security Operations Centre): team monitoring and responding.
- **EDR/XDR**: endpoint/extended detection and response.
- **Log management**: centralised logs, time synchronisation (NTP), protected from tampering.
- **File integrity monitoring** (hash baselines).
- **Network forensics**, **packet capture** (pcap), **NetFlow**.
- **Threat intelligence**, **IOCs**.
- **Evasion techniques**: fragmentation, encryption, obfuscation, slow scans (**low-and-slow**).

## 10.6 Incident Response Cycle (NIST)
**Preparation → Detection & Analysis → Containment, Eradication & Recovery → Post-Incident Activity.**

## 10.7 Practice MCQs
1. Which detects unknown attacks best?
 a) Signature-based b) Anomaly-based c) Hash-based d) Port-based
2. An IPS differs from an IDS because it:
 a) Only logs b) Can block traffic inline c) Works only on hosts d) Uses no rules
3. A missed attack is a:
 a) False positive b) False negative c) True positive d) True negative
4. A decoy system used to lure attackers is a:
 a) Proxy b) Honeypot c) Bastion d) Router
5. Tripwire is an example of:
 a) NIDS b) HIDS/file integrity checker c) Firewall d) VPN
6. A SIEM is mainly used for:
 a) Log correlation and analysis b) Password hashing c) Key exchange d) Disk encryption

**Answers:** 1-b, 2-b, 3-b, 4-b, 5-b, 6-a

---

# 11. Risk Assessment

## 11.1 Core Formula and Terms
- **Risk = Threat × Vulnerability × Impact** (or **Likelihood × Impact**).
- **Asset**: what you protect. **Threat**: what could go wrong. **Vulnerability**: weakness. **Likelihood/Probability**, **Impact/Consequence**.
- **Inherent risk**: before controls. **Residual risk**: remaining **after** controls. **Risk appetite/tolerance**: how much risk the organisation will accept.

## 11.2 Risk Management Process
1. **Establish context** (scope, criteria).
2. **Asset identification and valuation**.
3. **Threat identification**.
4. **Vulnerability identification**.
5. **Risk analysis** (qualitative or quantitative).
6. **Risk evaluation** (prioritise against criteria).
7. **Risk treatment** (select controls).
8. **Monitoring and review** (continuous).
9. **Communication and documentation**.

## 11.3 Qualitative vs Quantitative

| | Qualitative | Quantitative |
|---|---|---|
| Scale | High / Medium / Low, risk matrix | Monetary values |
| Basis | Judgement, experience | Data and calculations |
| Pros | Quick, easy | Objective, supports cost–benefit analysis |
| Cons | Subjective | Needs accurate data; time-consuming |
| Examples | Risk matrix, Delphi technique | SLE, ARO, ALE |

## 11.4 Quantitative Formulas (frequently tested)

| Term | Formula / Meaning |
|---|---|
| **AV** (Asset Value) | Value of the asset |
| **EF** (Exposure Factor) | % of the asset lost in one incident |
| **SLE** (Single Loss Expectancy) | **SLE = AV × EF** |
| **ARO** (Annualised Rate of Occurrence) | Expected incidents per year |
| **ALE** (Annualised Loss Expectancy) | **ALE = SLE × ARO** |
| **Control value** | **ALE before − ALE after − annual cost of control** |

**Example:** Server worth Rs. 1,000,000; a flood destroys 40% (EF = 0.4); flood occurs once every 5 years (ARO = 0.2).
- SLE = 1,000,000 × 0.4 = **Rs. 400,000**
- ALE = 400,000 × 0.2 = **Rs. 80,000** per year.
- A control costing Rs. 50,000/year that reduces ALE to Rs. 20,000 gives net benefit = 80,000 − 20,000 − 50,000 = **Rs. 10,000** (worth it).

## 11.5 Risk Treatment Options

| Option | Meaning | Example |
|---|---|---|
| **Avoid** | Eliminate the activity | Do not store card data |
| **Mitigate / Reduce** | Apply controls | Install firewall, patch |
| **Transfer / Share** | Shift to a third party | Cyber insurance, outsourcing |
| **Accept / Retain** | Live with the risk | Low-impact risk, cost of control exceeds loss |
| **Ignoring/denying** a risk is **not** valid treatment |

## 11.6 Risk Matrix (Qualitative)

| Likelihood ↓ / Impact → | Low | Medium | High |
|---|---|---|---|
| **High** | Medium | High | **Critical** |
| **Medium** | Low | Medium | High |
| **Low** | Low | Low | Medium |

## 11.7 Threat Modelling
- **STRIDE** (Microsoft):
 - **S**poofing (authentication)
 - **T**ampering (integrity)
 - **R**epudiation (non-repudiation)
 - **I**nformation disclosure (confidentiality)
 - **D**enial of service (availability)
 - **E**levation of privilege (authorization)
- **DREAD**: Damage, Reproducibility, Exploitability, Affected users, Discoverability (risk rating).
- **Attack trees**, **data flow diagrams**.

## 11.8 Standards and Frameworks

| Standard | Description |
|---|---|
| **ISO/IEC 27001** | International standard for an **ISMS** (Information Security Management System); certifiable |
| **ISO/IEC 27002** | Code of practice (controls) |
| **ISO/IEC 27005** | Information security **risk management** |
| **ISO 31000** | General risk management |
| **NIST SP 800-30** | Guide for risk assessments |
| **NIST SP 800-53** | Security and privacy controls |
| **NIST Cybersecurity Framework** | Identify, Protect, Detect, Respond, Recover (v2.0 adds **Govern**) |
| **PCI DSS** | Payment card data security |
| **COBIT, ITIL** | IT governance and service management |
| **CIS Controls**, **OWASP** | Practical control/guidance sets |

## 11.9 Business Continuity and Disaster Recovery
- **BIA** (Business Impact Analysis): identifies critical functions and impact of downtime.
- **BCP** (Business Continuity Plan): keeps operations running.
- **DRP** (Disaster Recovery Plan): restores IT systems after a disaster.
- **RTO** (Recovery Time Objective): maximum acceptable downtime.
- **RPO** (Recovery Point Objective): maximum acceptable **data loss** measured in time.
- **MTD/MTTR/MTBF**: maximum tolerable downtime / mean time to repair / mean time between failures.
- **Backup types:** **Full**, **Incremental** (changes since last backup of any type), **Differential** (changes since last full).
- **Site types:** **Hot** (ready, minimal downtime), **Warm** (partially ready), **Cold** (empty space, longest recovery).

## 11.10 Security Policies and Governance
- **Policy** (high-level, mandatory) → **Standard** (specific requirements) → **Procedure** (step-by-step) → **Guideline** (recommendations).
- **Security audit**, **compliance**, **penetration test** (authorised simulated attack), **vulnerability assessment** (identify weaknesses only).
- **Due care** (doing the right thing) vs **due diligence** (investigating and verifying).
- Roles: **Data owner**, **data custodian**, **data user**, **CISO**.
- **Data classification:** Public, Internal, Confidential, Restricted/Secret.

## 11.11 Security Policy Formation and Enforcement

A **security policy** is a formal, management approved statement of **what** must be protected, **who** is responsible and **what is allowed**. It answers "what", while standards and procedures answer "how".

### Types of policy (NIST SP 800-12 view)
| Type | Scope | Example |
|---|---|---|
| **Enterprise (program) policy** | Whole organisation; sets direction and responsibilities | "Information security is the duty of every employee; the CISO owns the programme." |
| **Issue specific policy** | One topic | Acceptable Use, Email, BYOD, Password, Remote Work |
| **System specific policy** | One system | "Only the finance team may approve payments in the ERP; changes need two approvals." |

### Formation: the policy life cycle
1. **Identify needs:** assets, legal and regulatory requirements (e.g. PECA 2016, SBP rules for banks), risk assessment results.
2. **Draft** with stakeholders (IT, legal, HR, business owners).
3. **Review and approve** by senior management (policy needs authority to be enforceable).
4. **Communicate and train:** publish, awareness sessions, signed acknowledgement.
5. **Implement:** standards, procedures, technical controls.
6. **Monitor and enforce:** audits, logs, compliance checks.
7. **Review periodically** (e.g. yearly) or after incidents and changes.

A good policy is **clear, concise, realistic, enforceable, owned (has a named owner), and technology neutral** (it says "strong authentication", the standard says "MFA with authenticator app").

### Enforcement
- **Technical enforcement:** access control lists, Group Policy, password rules in Active Directory, firewalls, DLP (data loss prevention) tools, MDM for phones.
- **Administrative enforcement:** audits, separation of duties, mandatory vacations, job rotation, background checks, **disciplinary action** written into HR policy.
- **Monitoring and accountability:** logging, SIEM alerts, periodic access reviews.
- **Exceptions process:** documented, time limited, risk accepted by a named manager.
- **Formal policy models** enforce rules mathematically: **Bell LaPadula** (confidentiality: no read up, no write down), **Biba** (integrity: no read down, no write up), **Clark Wilson** (integrity via well formed transactions and separation of duties), **Chinese Wall** (conflict of interest).

**Exam tips**
- Policy = **what and why** (mandatory, high level); Standard = specific mandatory requirement; Procedure = step by step; Guideline = recommended.
- A policy without management approval and consequences **cannot be enforced**.
- "Employees must sign before using company laptops" → **Acceptable Use Policy**.

## 11.12 Practice MCQs
1. ALE is calculated as:
 a) SLE × ARO b) AV × EF c) AV + EF d) ARO ÷ SLE
2. Buying cyber insurance is an example of risk:
 a) Avoidance b) Transfer c) Acceptance d) Mitigation
3. Risk remaining after controls are applied is:
 a) Inherent risk b) Residual risk c) Total risk d) Zero risk
4. If AV = Rs. 500,000 and EF = 50%, SLE is:
 a) 100,000 b) 250,000 c) 500,000 d) 50,000
5. STRIDE is used for:
 a) Threat modelling b) Password hashing c) Backups d) Key exchange
6. RPO measures:
 a) Acceptable downtime b) Acceptable data loss in time c) Cost of recovery d) Number of staff
7. Which standard is for an ISMS?
 a) ISO 27001 b) PCI DSS c) IEEE 802.11 d) RFC 2616

**Answers:** 1-a, 2-b, 3-b, 4-b, 5-a, 6-b, 7-a

---

# 12. Law, Ethics and Privacy

## 12.1 Cybercrime Categories
- **Computer-focused crimes**: hacking, malware, DoS, unauthorised access, data theft.
- **Computer-assisted crimes**: fraud, identity theft, phishing, cyberstalking, cyberbullying, child exploitation, online harassment, cyberterrorism.
- Evidence handling: **digital forensics**, **chain of custody**, **hash verification of evidence**, **order of volatility** (RAM before disk), **write blockers**.

## 12.2 Pakistan's Legal Framework
> Verify the latest amendments and notified rules before the exam, as laws are updated periodically.

| Law/Body | Key points |
|---|---|
| **Prevention of Electronic Crimes Act (PECA) 2016** | Main cybercrime law: unauthorised access to systems/data, interference with data and systems, cyber terrorism, electronic fraud/forgery, identity theft, cyberstalking, offences against dignity/modesty, child pornography, unauthorised interception, spoofing, malicious code. Provides for investigation powers, penalties (fines and imprisonment) and international cooperation. Amended in 2025 (including provisions on false information and a regulatory/investigation framework) |
| **Electronic Transactions Ordinance (ETO) 2002** | Gives **legal recognition to electronic documents, electronic/digital signatures and electronic records**, and certification service providers |
| **FIA – NCCIA** (formerly the Cyber Crime Wing, NR3C) | Federal agency investigating cybercrime; the National Cyber Crime Investigation Agency replaced the earlier wing under the 2025 amendments |
| **PTA** (Pakistan Telecommunication Authority) | Telecom regulator; blocks/regulates content and services under its laws |
| **Personal Data Protection** | A personal data protection law has been drafted/proposed for years; confirm its current legislative status |
| **Pakistan Telecommunication (Re-organization) Act 1996** | Framework for telecom sector |
| **Copyright Ordinance 1962** and **IPO Pakistan** | Copyright and intellectual property |
| **National Cyber Security Policy** | Policy framework for national cybersecurity |
| **Electronic Funds Transfer / SBP regulations** | State Bank of Pakistan rules on payment and cyber-resilience |

## 12.3 International Laws and Standards

| Law/Standard | Region/Focus |
|---|---|
| **GDPR** (General Data Protection Regulation) | EU privacy law, 2018; applies to anyone handling EU residents' data; heavy fines (up to €20 million or 4% of global annual turnover) |
| **HIPAA** | US health information privacy |
| **SOX** (Sarbanes–Oxley) | US financial reporting integrity |
| **GLBA** | US financial institutions' customer data |
| **FERPA** | US student records |
| **COPPA** | US children's online privacy |
| **CCPA/CPRA** | California consumer privacy |
| **PCI DSS** | Payment card industry standard (industry, not law) |
| **CFAA** (Computer Fraud and Abuse Act) | US anti-hacking law |
| **DMCA** | US digital copyright law |
| **Budapest Convention (2001)** | First international treaty on cybercrime (Council of Europe) |
| **Wassenaar Arrangement** | Export controls for dual-use tech including cryptography |

## 12.4 Intellectual Property

| Type | Protects | Duration/Notes |
|---|---|---|
| **Copyright** | Original works (software code, books, music) | Automatic upon creation; long duration (typically life of author + decades) |
| **Patent** | Inventions/processes | Typically 20 years; must be novel, useful, non-obvious |
| **Trademark** | Brand names, logos | Renewable; identifies source of goods |
| **Trade secret** | Confidential business information | Lasts as long as secrecy is maintained |
| **License types** | Proprietary, open source (GPL, MIT, Apache), freeware, shareware, EULA | |

- **Software piracy** and **plagiarism** are violations of IP rights and ethical codes.

## 12.5 Ethics in Information Security
- **Ethical hacking / penetration testing**: authorised testing with written permission (**scope and rules of engagement**).

| Hacker type | Description |
|---|---|
| **White hat** | Authorised, ethical, helps improve security |
| **Black hat** | Malicious, unauthorised, illegal |
| **Grey hat** | Unauthorised but without malicious intent; still legally risky |
| **Script kiddie** | Uses existing tools without deep knowledge |
| **Hacktivist** | Hacks for political/social causes |
| **State-sponsored / APT** | Government-backed groups |
| **Insider threat** | Employee or contractor misuse |
| **Red/Blue/Purple team** | Attackers / defenders / collaboration |

- **Responsible disclosure**: report vulnerabilities privately to the vendor and allow time to fix before public release; **bug bounty programs** reward this.
- **Professional codes of ethics**: **ACM Code of Ethics**, **IEEE Code of Ethics**, **(ISC)² Code of Ethics** (protect society, act honourably and legally, provide diligent service, advance the profession), **ISACA**.
- Core ethical principles: honesty, integrity, confidentiality, **do no harm**, respect for privacy, professional competence, **avoid conflicts of interest**, **accountability**.
- **Whistleblowing**: reporting unethical or illegal activity.
- Ethical theories: **utilitarianism** (greatest good), **deontology** (duty/rules), **virtue ethics** (character), **rights-based**.
- **Acceptable Use Policy (AUP)**, **NDA**, **code of conduct**.

## 12.6 Privacy
- **Privacy**: an individual's right to control collection, use and sharing of their personal data.
- **PII** (Personally Identifiable Information): name, CNIC, phone, email, biometrics, address, IP address (in many laws).
- **Sensitive personal data**: health, religion, biometrics, financial data, political opinions.
- **Privacy vs security**: security protects data; privacy governs **how data is used**. Good security supports privacy, but privacy also covers consent and purpose.

### Core Privacy Principles (OECD/GDPR-style)
1. **Lawfulness, fairness, transparency**
2. **Purpose limitation**
3. **Data minimisation**
4. **Accuracy**
5. **Storage limitation**
6. **Integrity and confidentiality**
7. **Accountability**
- **Consent**, **right to access**, **right to rectification**, **right to erasure ("right to be forgotten")**, **data portability**, **right to object**.
- **Data controller** (decides purpose and means) vs **data processor** (processes on behalf of the controller); **Data Protection Officer (DPO)**.
- **Breach notification**: GDPR requires reporting to authorities within **72 hours**.
- **Privacy by design and by default**.

### Privacy Techniques and Threats
- **Anonymisation**, **pseudonymisation**, **encryption**, **data masking**, **tokenisation**, **differential privacy**, **k-anonymity**.
- **Tracking**: cookies, **third-party cookies**, browser fingerprinting, supercookies; **cookie consent**.
- **Surveillance**, **metadata collection**, **data brokers**, **profiling**.
- **Anonymity tools**: **VPN**, **Tor** (onion routing: layered encryption through multiple relays).
- **Social media risks**: oversharing, location tagging, doxxing.
- **Identity theft** and **social engineering** prevention.
- **Re-identification** risk: combining datasets can identify anonymised individuals.

## 12.7 Digital Forensics and Legal Process
- **Phases**: Identification → Preservation → Collection → Examination → Analysis → Presentation.
- **Chain of custody**: documented record of who handled evidence and when.
- **Order of volatility**: CPU registers/cache → RAM → network state → disk → remote logs/backups.
- **Admissibility**: evidence must be authentic, complete and collected lawfully.

## 12.8 Practice MCQs
1. Pakistan's primary cybercrime law is:
 a) ETO 2002 b) PECA 2016 c) GDPR d) HIPAA
2. Legal recognition of electronic signatures in Pakistan was provided by:
 a) Electronic Transactions Ordinance 2002 b) Copyright Ordinance c) PTA Act d) None
3. GDPR applies to:
 a) Only EU companies b) Any organisation processing personal data of EU residents c) US companies only d) Government only
4. An ethical hacker differs from a black hat mainly because they:
 a) Use different tools b) Have authorisation and permission c) Are faster d) Use only Linux
5. Which type of IP protects a brand logo?
 a) Patent b) Trademark c) Copyright only d) Trade secret
6. Data minimisation means:
 a) Compressing data b) Collecting only data that is necessary c) Deleting all data daily d) Encrypting data
7. Order of volatility says to collect first:
 a) Hard disk b) RAM/memory c) Backups d) Printed logs
8. HIPAA protects:
 a) Health information b) Credit cards c) Student records d) Source code

**Answers:** 1-b, 2-a, 3-b, 4-b, 5-b, 6-b, 7-b, 8-a

---

# 13. Master Quick-Revision Sheet

## 13.1 Must-Memorise Facts

| Topic | Fact |
|---|---|
| CIA | Confidentiality, Integrity, Availability |
| Salt | Random, per-user, stored with hash; defeats rainbow tables |
| Password hashing | Use bcrypt / scrypt / Argon2 / PBKDF2 |
| AES | 128-bit block; 128/192/256-bit key; 10/12/14 rounds |
| DES | 64-bit block; 56-bit key; 16 rounds; broken |
| 3DES | Effective 112/168-bit key |
| ECB | Weakest mode; patterns visible |
| Symmetric keys for n users | n(n−1)/2 |
| Asymmetric keys for n users | 2n |
| RSA | Factoring problem; min 2048-bit |
| Diffie–Hellman | Discrete log; key exchange only |
| ECC | Smaller keys for same security |
| Signature | Hash then encrypt hash with **private key** |
| Signature verification | Decrypt with **public key** and compare hashes |
| HMAC | Integrity + authenticity (shared key) |
| Certificate | Binds public key to identity; signed by CA (X.509) |
| CRL / OCSP | Revocation list / online status check |
| TLS | Secures HTTPS (443); uses hybrid cryptography |
| MFA | Two different categories of factors |
| FAR / FRR / EER | Imposter accepted / genuine rejected / equal point |
| Bell–LaPadula | No read up, no write down (confidentiality) |
| Biba | No read down, no write up (integrity) |
| DAC / MAC / RBAC | Owner / system labels / roles |
| SQLi defense | Prepared statements |
| XSS defense | Output encoding, CSP |
| CSRF defense | Anti-CSRF tokens, SameSite cookies |
| Buffer overflow defenses | Canaries, DEP/NX, ASLR, bounds checking |
| Virus vs worm | Needs host/user action vs self-propagating |
| Ransomware | Encrypts files for payment |
| Firewall best practice | Default deny |
| Stateless vs stateful | Per-packet vs tracks connections |
| DMZ | Public-facing servers between internet and LAN |
| IPsec | AH (integrity) and ESP (encryption), IKE |
| IDS vs IPS | Alerts vs blocks (inline) |
| Anomaly IDS | Detects unknown attacks but more false positives |
| SLE / ALE | AV × EF / SLE × ARO |
| Risk treatment | Avoid, Mitigate, Transfer, Accept |
| RTO / RPO | Downtime / data loss tolerance |
| Hot/warm/cold site | Fastest to slowest recovery |
| STRIDE | Spoofing, Tampering, Repudiation, Info disclosure, DoS, Elevation |
| PECA | Pakistan Prevention of Electronic Crimes Act 2016 |
| ETO 2002 | Legal recognition of e-signatures and records |
| GDPR breach notification | 72 hours |

## 13.2 Common Port Numbers

| Port | Service | Port | Service |
|---|---|---|---|
| 20/21 | FTP | 110 | POP3 |
| 22 | SSH/SFTP | 143 | IMAP |
| 23 | Telnet | 161/162 | SNMP |
| 25 | SMTP | 389 | LDAP |
| 53 | DNS | 443 | HTTPS |
| 67/68 | DHCP | 445 | SMB |
| 80 | HTTP | 3389 | RDP |

## 13.3 Frequently Confused Pairs

| Pair | Difference |
|---|---|
| Encryption vs hashing | Reversible with key vs one-way |
| Encoding vs encryption | Encoding (Base64) is not secret; encryption needs a key |
| Authentication vs authorization | Who you are vs what you can do |
| Vulnerability vs threat vs risk | Weakness vs danger vs likelihood × impact |
| Virus vs worm vs Trojan | Needs host vs self-spreads vs disguised |
| IDS vs IPS | Detect/alert vs prevent/block |
| Firewall vs IDS | Filters by rules vs inspects for malicious activity |
| MAC vs digital signature | Shared key vs private/public key (non-repudiation) |
| Salt vs pepper | Per-user, stored vs global secret, stored separately |
| Penetration test vs vulnerability scan | Exploits weaknesses (authorised) vs only identifies them |
| Privacy vs security | Control over use of data vs protection of data |
| DR vs BC | Restore IT systems vs keep business operating |
| Incremental vs differential backup | Changes since last backup vs changes since last full |
| RPO vs RTO | How much data loss vs how much downtime |
| Inherent vs residual risk | Before vs after controls |

## 13.4 Study Strategy for NSCT
1. Learn definitions and the comparison tables first, as most MCQs test distinctions.
2. Practise the formulas (SLE, ALE, RSA small examples, key counts).
3. Memorise attack names with their primary defense.
4. Revise the legal section against current official sources.
5. Attempt timed MCQs for each topic, review mistakes, and revisit weak areas.

*Good luck with your preparation.*
