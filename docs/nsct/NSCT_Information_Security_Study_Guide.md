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

### The Big Idea
A server needs to **check** a password, not **know** it. So it should keep something that lets it say "yes, that matches" but that cannot be turned back into the password. Every good technique in this chapter adds one more layer to that idea:

| Layer | What it adds | What it defeats |
|---|---|---|
| Hash | One-way: the stored value cannot be reversed | Reading passwords straight out of the database |
| Salt | Every user's hash is unique | Rainbow tables, spotting users with the same password |
| Slow hash (key stretching) | Every guess is expensive | Fast brute force with GPUs |
| Pepper | A secret that is not in the database | A leak of the database alone |
| Login controls (rate limiting, MFA) | Limits guesses at the live login page | Online guessing, spraying, credential stuffing |

> **How to study this chapter:** most NSCT questions here are scenarios ("a site stores X, an attacker does Y, what happens?") or small calculations (entropy, brute-force time). For each worked example, cover the answer, work it out, then check.

### Analogy: the cloakroom ticket
A cloakroom does not need a photo of your face. It gives you a ticket and keeps the matching stub. When you come back, it only checks that your ticket matches the stub. A thief who steals the box of stubs still cannot walk out as you. A stored password hash should work like that stub.

## 1.2 Bad Ways to Store Passwords

| Method | Problem |
|---|---|
| Plaintext | Anyone with database access reads every password |
| Reversible encryption | If the key is stolen, all passwords are exposed |
| Plain fast hash (MD5, SHA-1, SHA-256 unsalted) | Fast to brute-force; identical passwords give identical hashes; rainbow tables work |

### Why does each one fail?
- **Plaintext:** no attack is needed at all. A database admin, a backup tape or a SQL injection bug reveals everything.
- **Reversible encryption:** encryption is *designed* to be undone by whoever holds the key. The server must keep that key somewhere it can reach (often a config file on the same machine), so a full server compromise or a stolen backup usually takes the key too. Then every password comes back at once, strong or weak.
- **Plain fast hash:** it is one-way, which is good, but three things go wrong. (1) It is fast, so an attacker can test billions of guesses per second. (2) Two users with the same password have the same stored hash, which shows who shares a password. (3) Because the same password always gives the same hash for everyone, attackers can precompute huge lookup tables once and reuse them on every breach (rainbow tables).

### Worked example: what an unsalted table leaks
A site stores `SHA-256(password)` with no salt. Part of the leaked table:

| User | Stored hash (first 16 hex characters) |
|---|---|
| ali | `5e884898da280471...` |
| sara | `e7cf3ef4f17c3999...` |
| omar | `5e884898da280471...` |
| hina | `5e884898da280471...` |

Step by step, the attacker reasons:
1. ali, omar and hina have **the same hash**, so they have **the same password** (equal input gives equal output).
2. A hash shared by many users is almost always a common password. In fact `5e884898...` is the well-known SHA-256 of `password`.
3. Cracking that one hash (instantly, by lookup) opens **three** accounts.
4. sara's hash starts `e7cf...` (that is `Password` with a capital P). One letter changed, a totally different hash: this is the avalanche effect from 1.3.

## 1.3 Hashing
- A **hash function** is a one-way function: easy to compute, infeasible to reverse.
- Properties: **deterministic**, **fixed-length output**, **avalanche effect** (a tiny input change produces a totally different output), **pre-image resistance**, **second pre-image resistance**, **collision resistance**.
- Login check: hash the entered password and compare it with the stored hash. The server never needs the original.

### The six properties in plain words

| Property | Plain meaning | Why it matters for passwords |
|---|---|---|
| Deterministic | Same input, same output, every time | The login check can recompute and compare |
| Fixed-length output | Any input gives the same size digest (SHA-256: 256 bits = 32 bytes = 64 hex characters) | The hash does not leak the password's length |
| Avalanche effect | Change one character and about half the output bits flip | Similar passwords do not give similar hashes |
| Pre-image resistance | Given only a digest, you cannot find an input for it | The stored hash cannot be turned back |
| Second pre-image resistance | Given one input, you cannot find a *different* input with the same digest | A known password cannot be swapped for another that also matches |
| Collision resistance | You cannot find *any* two inputs with the same digest (you choose both) | The hash stays a reliable "fingerprint" |

**Pre-image vs second pre-image vs collision** is a favourite trap. Ask: what is the attacker given?
- Only a digest → pre-image.
- One input (and therefore its digest) → second pre-image.
- Nothing; free to choose both inputs → collision.

**Birthday bound:** for an n-bit hash, a collision is expected after about 2^(n/2) random inputs, not 2^n. For a 128-bit hash that is about 2^64. (MD5 is much weaker even than that because of known flaws.)

### Why can't a hash be reversed?
A hash squeezes inputs of any length into a fixed number of bits, mixing the bits through many rounds. Information is thrown away, and the mixing has no "undo" step. The only general way back is to **guess** an input, hash it and compare. That is why all password cracking is guessing, and why the rest of this chapter is about making guessing slow and unrewarding.

*Analogy: a fruit smoothie. Easy to make from the fruit; impossible to turn back into the fruit. But if you suspect it contains banana and strawberry, you can blend those yourself and compare the taste. That comparison is exactly how a login check (and a cracking attempt) works.*

### Worked example: the login check
Registration with password `tiger77` and salt `S1x9` (salts are explained in 1.4):
1. Server computes `hash("S1x9" + "tiger77")` and stores the salt and the digest. It forgets `tiger77`.

Login attempt with `tiger77`:
1. Server reads the stored salt `S1x9`.
2. Computes `hash("S1x9" + "tiger77")`.
3. Deterministic, so it gets the same digest → match → logged in.

Login attempt with `tiger78`:
1. Computes `hash("S1x9" + "tiger78")`.
2. Avalanche effect: a completely different digest → no match → rejected.

A common bug is generating a **new** random salt at login instead of reading the stored one. Then even the correct password produces a different digest and every login fails.

### Seeing it in Python
```python
import hashlib
print(len(hashlib.sha256(b"a").hexdigest()))             # 64  (256 bits / 4 bits per hex char)
print(len(hashlib.sha256(b"a").digest()))                # 32  (256 bits / 8 bits per byte)
print(len(hashlib.md5(b"x").digest()))                   # 16  (MD5 is 128 bits)
print(len(hashlib.sha1(b"x").digest()))                  # 20  (SHA-1 is 160 bits)
print(hashlib.sha256(b"abc").hexdigest() == hashlib.sha256(b"abc").hexdigest())   # True (deterministic)
```
Comparing digests should use a **constant-time** comparison such as `hmac.compare_digest(a, b)`. A normal `==` may stop at the first different byte, and the time it takes can leak how many bytes matched.

## 1.4 Salting
- A **salt** is a random, unique value generated per user and stored alongside the hash.
- Stored value: `hash(password + salt)`.
- Defeats **rainbow tables** (pre-computed hash tables) and hides the fact that two users have the same password.
- The salt is **not secret**. Its job is to make every hash unique.

### Why does a salt work if it is not secret?
A rainbow table is built for one exact recipe, `hash(password)`. Once each user's input becomes `salt + password` with a different salt, none of the precomputed values match. To precompute again, the attacker would need a separate table **for every possible salt**: with a 32-bit salt that is 2^32 (about 4.3 billion) tables; with the usual 128-bit salt it is hopeless. So the attacker must go back to guessing, one user at a time. Knowing the salt does not reverse anything; it just tells the attacker what to put in front of each guess.

### Worked example: two users, same password
```python
import hashlib, os
pw = b"letmein"
s1, s2 = os.urandom(16), os.urandom(16)        # 16 random bytes = 128 bits each
h1 = hashlib.sha256(s1 + pw).hexdigest()
h2 = hashlib.sha256(s2 + pw).hexdigest()
print(h1 == h2)                                  # False: different salts, different hashes
```
Without the salts, `h1 == h2` would be `True` and the database would show that both users chose `letmein`.

### Worked example: how much work a salt adds
A leak has 1,000,000 users. The attacker tries a list of 10,000 common passwords against all of them.

| Storage | Hashes the attacker must compute | Why |
|---|---|---|
| Unsalted | 10,000 | Hash each guess once, then look the digest up among all 1,000,000 stolen hashes at once |
| Unique salt per user | 10,000 x 1,000,000 = 10^10 | Each guess must be re-hashed with each user's own salt |

The salt multiplied the work by the number of users.

### What a salt does NOT do
A salt does **not** slow down an attack on **one** hash. If an attacker targets one admin whose salt is known, they just compute `hash(salt + guess)` for each guess. With a fast hash at 10^10 guesses per second, a 1-billion-word dictionary takes 10^9 / 10^10 = **0.1 seconds**, salt or no salt. Slowing that down is the job of slow hashing (1.6).

### Choosing a salt
| Choice | Good? | Reason |
|---|---|---|
| `os.urandom(16)` or `secrets.token_bytes(16)`, fresh per user | Yes | Unique and unpredictable |
| One fixed salt for all users | No | Equal passwords still match; one table built for that salt covers everyone |
| The username | No | Common usernames (`admin`, `root`) repeat across sites, so tables can be built for them |
| The sign-up date | No | Everyone who joined that day shares it |
| `random` seeded with the user ID | No | Predictable: anyone can re-run it |

## 1.5 Pepper
- A **pepper** is a secret value added to all passwords, stored *outside* the database (e.g. in an HSM or application config).
- Adds protection if only the database is stolen.

### Salt vs pepper side by side
| | Salt | Pepper |
|---|---|---|
| How many | One per user | One for the whole system |
| Secret? | No | Yes |
| Stored where | In the database, next to the hash | Outside the database (HSM, app config, secrets manager) |
| Main job | Make every hash unique | Make a database-only leak useless for guessing |

### Scenario walk-through: what leaked, and what still protects?
Setup: `Argon2id(password + pepper)` with a unique salt per user, pepper kept in the app config.

| What the attacker stole | Pepper | Salts | Slow hash | Result |
|---|---|---|---|---|
| Database only (e.g. SQL injection dump) | Still secret | Known | Works | Cannot even start guessing: every guess needs the pepper |
| Database + app config (root on the app server) | Known | Known | Works | Guessing is possible, but salts force one attack per user and Argon2id makes each guess slow |
| Nothing stored, but a keylogger on the user's laptop | Not involved | Not involved | Not involved | Password stolen before it reaches the server; only MFA helps |

*Analogy: the salt is a different label on every jar; the pepper is a lock on the kitchen door. If the burglar is already inside the kitchen, the lock no longer helps, but the labels still do.*

## 1.6 Key Stretching / Slow Hashing
Attackers try billions of guesses per second on fast hashes. Password hashing should be deliberately **slow** and tunable.

| Algorithm | Notes |
|---|---|
| **PBKDF2** | Repeats an HMAC many thousands of times; NIST-approved |
| **bcrypt** | Based on Blowfish; has a built-in salt and a cost factor |
| **scrypt** | Memory-hard; resists GPU/ASIC attacks |
| **Argon2** | Winner of the Password Hashing Competition (2015); memory-hard; currently recommended (Argon2id) |

### Why is "slow" a good thing?
Hashing a password with plain SHA-256 takes about 0.1 ms; a tuned Argon2id might take 100 ms. That is 100 / 0.1 = **1,000 times** more work. A real user pays 0.1 seconds once per login and never notices. An attacker pays the same 1,000-fold cost on **every one** of billions of guesses: cracking that took a day now takes nearly three years.

### Worked example: same keyspace, fast hash vs bcrypt
Password: 8 random lowercase letters, so 26^8 = 208,827,064,576 (about 2.09 x 10^11) possibilities.

| Hash | Attacker's rate | Worst-case time | Working |
|---|---|---|---|
| Unsalted fast hash on a GPU rig | 10^10 guesses/s | about 21 seconds | 2.09 x 10^11 / 10^10 = 20.9 s |
| bcrypt | 20,000 guesses/s | about 121 days | 2.09 x 10^11 / 2 x 10^4 = 1.04 x 10^7 s; / 86,400 = 121 days |

The keyspace did not change; only the cost per guess did. (121 days is still not enough, so length matters too: see 1.8.)

### Tuning the cost
- **bcrypt cost factor:** the work is 2^cost. Cost 12 means 2^12 = 4,096 rounds of key setup. Raising the cost by 1 doubles the work; from 10 to 12 is 2^2 = 4 times; from 10 to 14 is 2^4 = 16 times. A bcrypt string looks like `$2b$12$` + salt + hash: version `2b`, cost `12`, and the salt is stored inside the string.
- **PBKDF2 iterations:** work grows in proportion to the iteration count. Going from 10,000 to 600,000 iterations is 60 times more work, so an attacker's 1,200,000 guesses/s drops to 1,200,000 / 60 = 20,000 guesses/s. The output length does not change (PBKDF2-HMAC-SHA256 gives 32 bytes by default).

```python
import hashlib
dk = hashlib.pbkdf2_hmac("sha256", b"pw", b"salt1234", 100000)
print(len(dk))     # 32: one SHA-256 output; iterations change the cost, not the length
```

### Why memory-hard beats "just loop SHA-256"
A loop of SHA-256 a million times can take 100 ms on a server, just like Argon2id. But it uses only a few bytes of memory, so a GPU with thousands of cores runs thousands of guesses side by side. A memory-hard function needs a big block of RAM **per guess**.

Worked example: Argon2id set to 64 MiB per hash; the attacker's GPU has 8 GiB.
1. 8 GiB = 8 x 1,024 = 8,192 MiB.
2. 8,192 / 64 = **128** guesses at the same time, however many cores the GPU has.

### Upgrading old hashes without waiting
A site with 2 million unsalted MD5 hashes cannot "decrypt" them, but it can **wrap** them today: store `Argon2id(salt, MD5(password))`. Every account is protected at once. At each user's next login the server has the real password and replaces the value with plain `Argon2id(salt, password)`.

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

### Online vs offline: the most useful split
| | Online attack | Offline attack |
|---|---|---|
| Where | At the live login page | On a stolen copy of the hashes |
| Examples | Spraying, credential stuffing, guessing a PIN | Brute force, dictionary, hybrid, rainbow table |
| Speed limit | Whatever the server allows | Only the attacker's hardware and the hash cost |
| Main defences | Rate limiting, lockout, MFA, banning common passwords | Salt, slow hash, pepper, long passwords |

Mixing these up is a classic mistake: a salt does nothing against spraying, and lockout does nothing against a stolen database.

### Spotting the attack from the evidence
| Evidence | Attack | Why |
|---|---|---|
| 2 million email/password pairs from a forum tried on a bank's login | Credential stuffing | Each account gets its own leaked password |
| "Welcome1" tried once on each of 4,000 accounts from a few IPs | Password spraying | Same password, one try per account, so per-account lockout never fires |
| `football`, `Football1`, `f00tball`, `football2026` | Hybrid | Word list plus common changes |
| A precomputed table matched against unsalted hashes | Rainbow table | Works only when there is no salt |
| A fake login page emailed to staff | Phishing | Password taken from the user directly |

### Worked example: size of a hybrid guess list
```python
words = ["dragon", "monkey", "shadow"]
suffixes = ["", "1", "123", "!", "2026"]
guesses = [w.capitalize() + s for w in words for s in suffixes] + words
print(len(guesses))      # 18
```
| Part | Count |
|---|---|
| Each word with each suffix (the empty suffix counts) | 3 x 5 = 15 |
| The 3 original lowercase words added at the end | 3 |
| Total | 18 |

### Worked example: online PIN guessing with lockout
An app allows 5 wrong attempts, then locks the account for 15 minutes. A 4-digit PIN has 10,000 values.
1. Lockout periods needed: 10,000 / 5 = 2,000.
2. Time: 2,000 x 15 = 30,000 minutes = 500 hours.
3. 500 / 24 = about **21 days** in the worst case.

Compare: if the same PINs were stored as unsalted SHA-256 and the table leaked, all 10,000 could be hashed offline in about a microsecond. **Short secrets are only safe behind online limits.**

## 1.8 Password Entropy and Brute-Force Time
NSCT often asks you to compare passwords or estimate cracking time. Two formulas do all the work.

**Entropy (bits) = length x log2(pool size)**, for passwords whose characters are chosen at random.

**Worst-case time = keyspace / guesses per second.** The **average** time is half of that, because on average the right password turns up halfway through.

Useful values of log2(pool):

| Pool | Size | Bits per character |
|---|---|---|
| Digits | 10 | 3.32 |
| Lowercase letters | 26 | 4.70 |
| Letters and digits | 62 | 5.95 |
| All printable ASCII | 95 | 6.57 |
| One Diceware word | 7,776 | 12.92 per word |

Every extra bit **doubles** the work. One extra random lowercase letter adds 4.7 bits, which multiplies the work by 26 (not by 11/10 or by 2).

### Worked table: entropy and worst-case time
(Fast hash at 10^10 guesses/s; bcrypt at 2 x 10^4 guesses/s.)

| Password (chosen at random) | Keyspace | Entropy | Fast hash | bcrypt |
|---|---|---|---|---|
| 4-digit PIN | 10^4 | 13.3 bits | about 1 microsecond | 0.5 s |
| 8 lowercase | 2.09 x 10^11 | 37.6 bits | 21 s | 121 days |
| 8 letters and digits | 2.18 x 10^14 | 47.6 bits | 6.1 hours | 346 years |
| 8 printable characters | 6.63 x 10^15 | 52.6 bits | 7.7 days | about 10,500 years |
| 4 Diceware words | 3.66 x 10^15 | 51.7 bits | 4.2 days | about 5,800 years |
| 12 lowercase | 9.54 x 10^16 | 56.4 bits | 110 days | about 151,000 years |
| 6 Diceware words | 2.21 x 10^23 | 77.5 bits | about 700,000 years | far longer |

Two lessons from the table: **length beats complexity** (12 lowercase beats 8 printable), and **slow hashing and length work together**.

### Worked example: which random password is strongest?
| Password | Working | Entropy |
|---|---|---|
| 16 lowercase letters | 16 x 4.70 | 75.2 bits |
| 10 letters and digits | 10 x 5.95 | 59.5 bits |
| 8 printable characters | 8 x 6.57 | 52.6 bits |
| 6-digit PIN | 6 x 3.32 | 19.9 bits |

### Worked example: how many bits survive a year?
An attacker tests 10^12 guesses per second for one year (about 3.16 x 10^7 seconds).
1. Guesses in a year: 10^12 x 3.16 x 10^7 = 3.16 x 10^19.
2. log2(3.16 x 10^19) is about 64.8.
3. So a random password needs about **65 bits** or more. Eight random printable characters (52.6 bits) are not enough against this attacker.

### Worked example: entropy comes from the choice, not the look
A system builds passwords as "one of 1,000 common words + a 2-digit number", e.g. `football47`.
1. Possible passwords: 1,000 x 100 = 100,000.
2. Entropy: log2(100,000) = **16.6 bits**.
3. Counting characters (8 letters x 4.7 + 2 digits x 3.3 = 44 bits) is wrong, because the letters were not chosen one by one at random; the whole word is one of only 1,000.

The same rule explains passphrases: 5 random Diceware words give 5 x 12.92 = 64.6 bits (not log2(5 x 7,776) = 15.2 bits, and not 1 word's 12.9 bits).

### Checking the numbers with code
```python
import math
print(round(12 * math.log2(62), 1))     # 71.5 bits for 12 random letters and digits
keyspace = 62 ** 8
rate = 10 ** 10
print(keyspace // rate // 3600)         # 6 whole hours to try every 8-character alphanumeric password
```

### Worked example: even bcrypt cannot save common passwords
100,000 bcrypt hashes with unique salts leak. The attacker manages 20,000 bcrypt guesses per second and tries the 1,000 most common passwords against everyone.
1. Hashes needed: 1,000 x 100,000 = 10^8 (one per guess per user, because of the salts).
2. Time: 10^8 / 20,000 = 5,000 seconds, about **1.4 hours**.
3. Every user with a top-1,000 password falls in an afternoon. That is why new passwords are checked against breached and common-password lists.

## 1.9 Good Password Practice
- Length matters more than complexity; use long **passphrases**.
- Do not reuse passwords; use a **password manager**.
- Enable **multi-factor authentication**.
- Enforce lockout or rate limiting after failed attempts.
- Check new passwords against lists of breached passwords.
- NIST guidance: do not force frequent periodic changes without evidence of compromise.

### Why these rules?
| Rule | The reason behind it |
|---|---|
| Long passphrases | Entropy grows with length; four or more random words are strong and easy to remember |
| No reuse, password manager | Reuse is what makes credential stuffing work: a perfect site still falls if Site B leaks the same password |
| MFA | A stolen or guessed password alone is no longer enough |
| Lockout / rate limiting | Turns an instant online attack into days or weeks |
| Breach-list checks | Attackers try leaked and common passwords first |
| No forced periodic changes | Users forced to change on a timer pick predictable patterns (`Spring2026!`, `Summer2026!`) |

### Other places passwords leak
Good hashing protects only the copy in the users table. Watch for:
- **Logs:** logging full login request bodies writes plaintext passwords to disk.
- **Reset tokens:** a valid reset token works like a temporary password. Store tokens hashed, make them single-use and short-lived.
- **The user's device:** keyloggers, phishing and shoulder surfing steal the password before hashing happens.

## 1.10 Exam Tips
- Salt = random, unique, per-user, stored with the hash. Pepper = secret, shared, stored separately.
- Salt defeats rainbow tables, **not** brute force against a single hash. Slow hashing is what slows brute force.
- MD5 and SHA-1 are considered broken for security use.
- First decide **online or offline**. Online → rate limiting, lockout, MFA. Offline → salt, slow hash, pepper, length.
- For calculations write the keyspace first, then divide by the rate, then convert units (86,400 s per day, about 3.16 x 10^7 s per year).

## 1.11 Common Mistakes to Avoid
1. **Thinking a salt must be secret.** It is stored in plain view; its power is uniqueness.
2. **Thinking a salt stops brute force.** It stops precomputation and multiplies work across users, but one targeted hash is not slowed at all.
3. **Using one salt for everyone.** That is not a salt's job done; equal passwords still match.
4. **Encrypting instead of hashing.** Encryption is reversible; one stolen key exposes every password.
5. **Treating SHA-256 as a password hash.** It is a good general hash but far too fast; use Argon2id, bcrypt, scrypt or PBKDF2.
6. **Adding instead of multiplying.** Keyspace is pool^length (26^8), not 26 x 8; entropy is length x log2(pool), not length x pool.
7. **Forgetting average vs worst case.** Average time is half of the full search.
8. **Unit slips.** 500 hours is not 500 minutes; 21 seconds is not 21 hours.
9. **Counting letters in a word as random.** A word from a 1,000-word list carries 10 bits, however long it is.
10. **Matching defence to the wrong attack.** Lockout does not protect a stolen database; a salt does not stop spraying.
11. **Mixing up pre-image, second pre-image and collision.** Ask what the attacker is given: a digest, one input, or nothing.
12. **Making a new salt at login.** The stored salt must be reused, or the correct password fails.

## 1.12 Check Yourself (answers below)
1. A site uses bcrypt with cost 10 and raises it to 13. How many times more work is each hash?
2. Why is a random 16-character lowercase password stronger than a random 8-character password using all 95 printable symbols? Give both entropies.
3. 50,000 users, unsalted fast hashes. An attacker tries 1,000 common passwords. How many hashes are needed? How many if each user has a unique salt?
4. A pepper is kept in the app config. Which leak does it protect against, and which does it not?
5. Logs show one failed login on each of 3,000 accounts, all with the password `Winter2026`. Name the attack and one good defence.
6. A keyspace is 10^14 and the attacker tests 10^10 guesses per second. What are the worst-case and average times?

**Answers:**

1. 2^(13 - 10) = 2^3 = 8 times.
2. 16 x 4.70 = 75.2 bits versus 8 x 6.57 = 52.6 bits. Length adds more than a bigger symbol set.
3. Unsalted: 1,000 (hash each guess once, compare against everyone). Salted: 1,000 x 50,000 = 50,000,000.
4. It protects against a leak of the database alone. It does not help once the attacker also reads the config file (for example with root on the app server).
5. Password spraying. Ban common and breached passwords and require MFA (per-account lockout never fires because each account sees only one failure).
6. Worst case 10^14 / 10^10 = 10,000 seconds (about 2.8 hours); average 5,000 seconds (about 1.4 hours).

## 1.13 Quick Revision Box
- Store `slow_hash(salt + password [+ pepper])`, never plaintext and never reversible encryption.
- Hash properties: deterministic, fixed length, avalanche, pre-image, second pre-image, collision resistance.
- Salt: random, unique per user, public, stored with the hash; kills rainbow tables and hides equal passwords; multiplies work by the number of users; does NOT slow an attack on one hash.
- Pepper: one secret for all users, kept outside the database; helps only while it stays secret.
- Slow hashes: PBKDF2 (iterations), bcrypt (cost 2^n, salt built in), scrypt and Argon2id (memory-hard; Argon2 won the PHC in 2015).
- Entropy = length x log2(pool). Worst-case time = keyspace / rate; average = half. Each bit doubles the work.
- Online attacks (spraying, stuffing) → rate limiting, lockout, MFA, breach checks. Offline attacks → salt, slow hash, pepper, length.
- MD5 (128-bit) and SHA-1 (160-bit) are broken for security use. Compare digests in constant time (`hmac.compare_digest`).
- NIST: long passphrases, no forced periodic changes, check against breached passwords, use MFA.

## 1.14 Practice MCQs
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

> **The Big Idea:** security is not one thing. It is a small set of **goals** (what we want to keep safe), a shared **vocabulary** (asset, threat, vulnerability, risk), and a set of **design principles** and **controls** (how we keep it safe). Almost every NSCT question on this topic gives you a short story and asks you to name the goal that was hit, the principle that was used or broken, or the type of control that fits. If you can map a story to the right word, you can answer it in seconds.

> **How to study this chapter:** for every scenario below, cover the answer, decide which goal, principle or control it is, then check. Ask yourself one question each time: *what exactly went wrong, or what exactly does this control do?*

## 2.1 The CIA Triad

| Goal | Meaning | Violated by | Controls |
|---|---|---|---|
| **Confidentiality** | Only authorised parties can read information | Data leaks, eavesdropping, theft | Encryption, access control, MFA |
| **Integrity** | Information is accurate and unaltered | Tampering, unauthorised modification | Hashing, digital signatures, checksums, version control |
| **Availability** | Information and services are accessible when needed | DoS/DDoS, ransomware, hardware failure | Redundancy, backups, load balancing, DR plans |

### Why three goals and not one?
Each goal fails in a different way, so each needs a different fix.
- If the wrong person **reads** the data, that is a confidentiality failure. Encryption helps, because stolen ciphertext is useless without the key.
- If someone **changes** the data, that is an integrity failure. Encryption alone does not tell you the data was changed. A hash or a digital signature does, because any change gives a different value.
- If the right person **cannot get to** the data, that is an availability failure. Neither encryption nor hashing helps here. You need spare capacity: redundant servers, backups, load balancers.

### Analogy: a bank locker
- **Confidentiality:** only you have the key, so nobody else can look inside.
- **Integrity:** a tamper seal on the box shows if anyone opened it and changed what is inside.
- **Availability:** the bank is open when you need your box. A locked, perfectly sealed box is no use if the bank is shut.

### The one-question test
To find the property that was violated, ask **"what did the attacker do to the data or service?"**

| What happened | Verb | Property hit |
|---|---|---|
| Someone saw, copied or leaked it | **read** | Confidentiality |
| Someone changed, deleted a record, or forged it | **changed** | Integrity |
| Legitimate users could not use it | **blocked** | Availability |

### Worked example: one incident, three questions
A hospital is hit by ransomware. The attacker first copies 5,000 patient files to an outside server, then encrypts every file on the hospital servers so that staff cannot open them.

| Step | What happened | Property hit |
|---|---|---|
| 1 | Files copied to the attacker's server | Confidentiality (data was **read** by an outsider) |
| 2 | Files encrypted so staff cannot open them | Availability (staff are **blocked**) |
| 3 | Did the attacker alter a diagnosis? | No evidence, so integrity is not the main property hit |

**Lesson:** a single attack can hit more than one property. When an exam asks which property is hit **directly** or **primarily**, pick the one that matches the main effect described.

### Worked example: availability as a number
Availability is often written as a percentage of uptime. A year has 365 × 24 = **8,760 hours**.

| Availability | Downtime allowed per year | Working |
|---|---|---|
| 99% | 87.6 hours | 8,760 × 0.01 |
| 99.9% ("three nines") | 8.76 hours | 8,760 × 0.001 |
| 99.99% ("four nines") | about 52.6 minutes | 8,760 × 0.0001 = 0.876 h × 60 |

**Redundancy, worked out.** Suppose one web server is up 99% of the time (A = 0.99).
- **Two servers in parallel** (either one can serve users): the service is down only if **both** are down. Chance both down = 0.01 × 0.01 = 0.0001, so availability = 1 − 0.0001 = **0.9999 (99.99%)**.
- **Two parts in series** (a web server **and** a database, both needed): the service is up only if **both** are up: 0.99 × 0.99 = **0.9801 (98.01%)**.

So adding a spare copy raises availability, but adding another part that must work lowers it. This is why redundancy is the classic availability control.

## 2.2 Additional Security Goals
- **Authentication**: verifying who you are.
- **Authorization**: deciding what you may do.
- **Accountability**: actions can be traced to an entity (logging, auditing).
- **Non-repudiation**: a sender cannot deny having sent a message (digital signatures).
- **Authenticity**: data really comes from the claimed source.
- **Privacy**: control over personal information.

### Why does non-repudiation need a digital signature, not just a hash or a shared key?
- A plain **hash** has no key. An attacker who changes a message can simply compute a new hash for the new message. So a hash alone detects accidental change, not deliberate forgery, and it proves nothing about who sent it.
- A **MAC** (a hash computed with a shared secret key) proves the message came from someone who knows the key. But **both** sides know the key, so the receiver could have made the MAC too. The sender can say "the receiver forged it."
- A **digital signature** is made with the sender's **private key**, which only the sender has. Anyone can check it with the public key. Only the sender could have made it, so the sender cannot deny it. That is non-repudiation (and it also gives integrity and authenticity).

| Tool | Detects change? | Proves who sent it? | Non-repudiation? |
|---|---|---|---|
| Checksum / plain hash | Yes (accidental) | No | No |
| MAC (shared key) | Yes | Yes, to the other key holder | No |
| Digital signature (private key) | Yes | Yes, to anyone | Yes |

### Authentication vs authorization: a trace
Sara logs in to the university portal and tries to change a grade.
1. She types her username and password and enters an OTP. The system checks they match: **authentication** (who are you?). Result: "this is Sara, a student."
2. She clicks "edit grade". The system checks her role: **authorization** (what may you do?). Result: students may only view grades, so the request is refused.
3. The refused request is written to the log with her user ID and the time: **accountability / accounting**.

**Remember the order:** you must know *who* someone is before you can decide *what* they may do.

### Privacy vs confidentiality
Confidentiality is about **keeping data secret from unauthorised people**. Privacy is about **a person's control over their own personal information**: what is collected, why, and who it is shared with. A company can keep data perfectly confidential (encrypted, locked down) and still break privacy by collecting more personal data than it needs or using it for a purpose the person never agreed to.

## 2.3 AAA Framework
**Authentication → Authorization → Accounting (Auditing).**

| Step | Question it answers | Example |
|---|---|---|
| Authentication | Who are you? | Password, fingerprint, smart card, OTP |
| Authorization | What are you allowed to do? | Role "teacher" may edit marks; "student" may only view |
| Accounting | What did you do? | Log line: `teacher07 changed marks of BSCS-21 at 10:42` |

*Analogy: an office building. The guard checks your ID card (authentication), your card only opens the floors you work on (authorization), and every door swipe is recorded (accounting).*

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

### Analogy: a house
- **Asset:** the jewellery in the house.
- **Vulnerability:** a broken window latch.
- **Threat:** burglary (something that could happen).
- **Threat actor:** the burglar.
- **Exploit:** the trick of lifting the window from outside.
- **Attack:** the night the burglar actually tries it.
- **Control:** fixing the latch, adding an alarm.
- **Risk:** how likely a break-in is, times how much you would lose.

### Worked example: label each part of a story
"An old web server runs software with a known SQL injection flaw. A criminal group uses a public script to dump the customer table."

| Part of the story | Term |
|---|---|
| Customer table | Asset |
| Known SQL injection flaw in old software | Vulnerability |
| Data theft by criminals (the possibility) | Threat |
| The criminal group | Threat actor |
| The public script | Exploit |
| Running the script against the server | Attack |
| Patching the software, using parameterised queries | Controls |

### Why is risk "likelihood × impact"?
A threat that is very likely but harmless, or very harmful but almost impossible, is not your top worry. Multiplying combines both. Many organisations score each from 1 (low) to 5 (high).

### Worked example: ranking risks
| Risk | Likelihood (1-5) | Impact (1-5) | Score = L × I |
|---|---|---|---|
| Phishing steals staff passwords | 4 | 3 | 12 |
| Laptop with student data is stolen | 3 | 3 | 9 |
| DDoS on admissions portal | 2 | 4 | 8 |
| Flood destroys server room | 1 | 5 | 5 |

Phishing is treated first (12), the flood last (5), even though the flood has the biggest impact.

**Effect of a control.** Staff training cuts phishing likelihood from 4 to 2 but does not change impact: new score = 2 × 3 = 6. The risk dropped by half (12 → 6). A control reduces risk by lowering likelihood, impact, or both. It rarely makes risk zero; what is left is called **residual risk**.

### Zero-day: why it is so dangerous
The vendor does not know about the flaw, so no patch exists. Patching (the usual control) is impossible until the vendor learns of it. Defenders must rely on other layers: least privilege, network segmentation, monitoring for strange behaviour.

## 2.5 Types of Attacks
- **Passive**: eavesdropping, traffic analysis (threatens confidentiality; hard to detect, prevention is key).
- **Active**: modification, masquerade, replay, DoS (threatens integrity/availability; detectable).
- **Interception, Interruption, Modification, Fabrication** are the classic four attack categories.

### Why is a passive attack hard to detect?
A passive attacker only **listens**. Nothing is changed, so there is no trace in the data or in the service. That is why the defence is **prevention**, mainly encryption: even if the attacker records the traffic, they cannot read it. Note that encryption hides the content but not the pattern: **traffic analysis** can still learn who talks to whom, when and how much.

An active attacker **changes something**: alters a message, pretends to be someone else, sends an old message again, or floods a server. Changes leave traces, so active attacks can be **detected** (hashes, signatures, sequence numbers, timestamps, monitoring).

### The four classic categories mapped to goals
| Category | What the attacker does | Main goal hit | Example |
|---|---|---|---|
| **Interception** | Gains unauthorised access to data in transit or at rest | Confidentiality | Sniffing Wi-Fi traffic |
| **Interruption** | Makes an asset unavailable or destroys it | Availability | DoS, cutting a cable |
| **Modification** | Changes data or a message | Integrity | Changing the amount in a transfer |
| **Fabrication** | Creates fake data or messages and inserts them | Authenticity (integrity) | Fake email from "the bank" |

### Worked example: replay attack
1. Ali sends the bank a valid, signed message: "Pay Rs 5,000 to Bilal."
2. An attacker records it.
3. Later the attacker sends the same message again. The signature is still valid, because the message has not changed.
4. The bank pays twice.

The signature did not help because nothing was modified. The fix is to make every message unique: a **timestamp**, a **sequence number** or a random **nonce** that the bank remembers and refuses to accept twice.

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

### Why each principle exists
- **Least privilege:** if an account is stolen or a program is hijacked, the attacker gets only that account's rights. Fewer rights means less damage.
- **Separation of duties:** fraud now needs two people to agree (collusion), which is much harder than one person acting alone.
- **Defense in depth:** every control fails sometimes. With several independent layers, one failure is not a breach.
- **Fail-safe defaults:** when the system is unsure (unknown user, missing rule, error), denying is the safe mistake; allowing is the dangerous one.
- **Economy of mechanism:** simple designs have fewer bugs and are easier to review.
- **Complete mediation:** permissions change. A check done once and cached can let a user keep access after it was taken away.
- **Open design:** algorithms leak (reverse engineering, insiders). Keys are small and easy to change. So put all the secrecy in the key.
- **Psychological acceptability:** if security is too painful, users work around it (passwords on sticky notes), and the control fails.
- **Least common mechanism:** a shared resource (shared temp folder, shared account) is a path for information to leak from one user to another.
- **Need to know:** even inside your allowed area, you see only the records your current task needs.

### Least privilege vs need to know
They sound alike. **Least privilege** is about **rights / actions** (read, write, delete, install, admin). **Need to know** is about **which information** you may see. A nurse with read-only rights (least privilege) should still open only the files of patients under their care (need to know).

### Worked example: name the principle
| Scenario | Principle |
|---|---|
| A new employee account starts with no permissions; the manager adds what is needed | Fail-safe defaults |
| A web server runs as a normal user, not as root | Least privilege |
| One clerk creates a vendor payment; a different officer must approve it | Separation of duties |
| Firewall + antivirus + MFA + encrypted disks + staff training | Defense in depth |
| The file system checks permission on every read, not only when the file was first opened | Complete mediation |
| The company uses AES, a public algorithm, and keeps only the key secret | Open design (Kerckhoffs) |
| Replacing a 40-page login process with single sign-on so staff stop sharing passwords | Psychological acceptability |
| Each user gets a private temp folder instead of one shared folder | Least common mechanism |
| A small, well-reviewed authentication module instead of a huge custom one | Economy of mechanism |
| An admin hides the admin page at `/secret123` and adds no password | Security by obscurity (weak) |

### Kerckhoffs's principle, step by step
1. Company A uses a secret, home-made cipher. An insider leaves and publishes the algorithm. Every message ever sent is now at risk, and the whole system must be replaced.
2. Company B uses AES, which is public and has been studied by experts for years. A key leaks. Company B makes a new key. Done.

Company B's system stays secure even though "everything except the key is public knowledge". That is the principle.

### Fail-safe defaults in code (Python)
```python
perms = {"ali": {"read"}, "sara": {"read", "write"}}

def allowed(user, action):
    # unknown users get an empty set, so the answer is "deny"
    return action in perms.get(user, set())

print(allowed("sara", "write"))   # True
print(allowed("bilal", "read"))   # False: bilal is not listed, so denied
```
Trace for `allowed("bilal", "read")`: `perms.get("bilal", set())` returns `set()` → `"read" in set()` is `False` → deny.

A **fail-open** version is a classic bug:
```python
def allowed(user, action):
    try:
        return action in perms[user]
    except KeyError:
        return True        # BUG: unknown user is allowed everything
```
Here `allowed("guest", "delete")` returns `True`. An error should lead to "deny", never "allow".

## 2.7 Types of Security Controls
- **Preventive**: stop incidents (firewall, locks).
- **Detective**: discover incidents (IDS, logs, CCTV).
- **Corrective**: fix after an incident (patching, restore backups).
- **Deterrent**: discourage attackers (warning signs, policies).
- **Compensating**: alternative control when the primary one is not feasible.
- By nature: **Administrative** (policies, training), **Technical** (encryption, firewalls), **Physical** (guards, locks).

### Two independent labels
Every control has a **function** (what it does: prevent, detect, correct, deter, compensate) and a **nature** (what it is made of: administrative, technical, physical). Give both when asked.

| Control | Function | Nature |
|---|---|---|
| Firewall blocking a port | Preventive | Technical |
| CCTV camera recording a server room | Detective | Physical |
| "Trespassers will be prosecuted" sign | Deterrent | Physical |
| Acceptable-use policy signed by staff | Deterrent / preventive | Administrative |
| Restoring files from last night's backup | Corrective | Technical |
| Audit log review every Monday | Detective | Administrative |
| Security guard at the door | Preventive (and deterrent) | Physical |

### Timeline view
Think of an incident on a timeline:
- **Before:** deterrent (make them not want to try) and preventive (stop them if they try).
- **During:** detective (notice it is happening).
- **After:** corrective (repair and recover).

### Worked example: compensating control
An old machine controlling a factory cannot be patched, because the vendor no longer supports it (the primary control, patching, is not possible). The company puts it on an isolated network segment with strict firewall rules and extra monitoring. That isolation is a **compensating** control: it reduces the same risk by another route.

## 2.8 Social Engineering
Manipulating people rather than systems: **phishing**, **spear phishing**, **whaling**, **vishing**, **smishing**, **pretexting**, **baiting**, **tailgating**, **dumpster diving**.

### Why does it work?
Technical controls can be strong, but people want to be helpful, obey authority, and act fast under pressure. Attackers use **urgency** ("your account closes in 1 hour"), **authority** ("this is the CEO"), and **curiosity** ("salary list 2026.xlsx").

| Attack | How it works | Key clue |
|---|---|---|
| Phishing | Mass fake emails to many people | Untargeted, by email |
| Spear phishing | Fake email crafted for one person or group | Targeted, uses personal details |
| Whaling | Spear phishing aimed at senior executives | Target is a "big fish" (CEO, CFO) |
| Vishing | Voice phishing by phone call | Voice / phone |
| Smishing | Phishing by SMS text message | SMS |
| Pretexting | Inventing a believable story or role to get information | A made-up scenario ("I'm from IT support") |
| Baiting | Leaving an infected USB or offering free downloads | Curiosity or greed |
| Tailgating | Following an authorised person through a secure door | Physical entry |
| Dumpster diving | Searching rubbish for documents and passwords | Discarded paper and devices |

### Worked example: classify the attack
1. A caller says, "This is the bank's fraud desk. Read me the OTP we just sent." → **Vishing** (phone), using a pretext.
2. A USB stick labelled "Exam Papers 2026" is left in the staff room. → **Baiting**.
3. An email to the CFO only, quoting a real supplier invoice number, asks for an urgent transfer. → **Whaling** (spear phishing at an executive).
4. A man carrying boxes asks a staff member to hold the badge-controlled door. → **Tailgating**.

**Best controls:** security awareness training (administrative), verifying requests through a second channel, shredding paper, mantraps or turnstiles for doors, and MFA so a stolen password alone is not enough.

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

## 2.10 Common Mistakes to Avoid
1. **Thinking encryption protects integrity.** Encryption hides data; it does not by itself show that data was changed. Use a hash, MAC or signature for integrity.
2. **Saying a hash gives non-repudiation.** A plain hash has no key; anyone can recompute it. A MAC uses a shared key, so either side could have made it. Only a digital signature (private key) gives non-repudiation.
3. **Mixing up authentication and authorization.** Authentication = who you are; authorization = what you may do. Authentication always comes first.
4. **Calling ransomware only a confidentiality attack.** Its direct effect is that users cannot open their files: availability. If data is also stolen, confidentiality is hit as well.
5. **Confusing threat and vulnerability.** The weakness (unpatched software) is the vulnerability; the possible danger (an attacker using it) is the threat.
6. **Treating least privilege and need to know as identical.** Least privilege limits actions/rights; need to know limits which information is seen.
7. **Thinking Kerckhoffs means "keep the algorithm secret".** It means the opposite: assume the algorithm is public; only the key is secret.
8. **Believing backups only help availability.** A clean backup also restores integrity after tampering, and backups must themselves be kept confidential.
9. **Labelling CCTV as preventive.** Recording is detective; a visible camera may also deter, but it does not physically stop anyone.
10. **Thinking a signature stops replay.** A replayed message is unchanged, so its signature is valid. Use nonces, timestamps or sequence numbers.

## 2.11 Check Yourself (answers below)
1. A student uses a packet sniffer on campus Wi-Fi and reads other students' unencrypted chat messages. Which property is hit, and is the attack active or passive?
2. Two servers, each 99% available, are placed behind a load balancer so that either can serve users. What is the combined availability (ignore the load balancer)?
3. A risk has likelihood 4 and impact 5. A control lowers its likelihood to 2. What are the old and new risk scores?
4. A login page shows an error and lets the user in when the database of permissions cannot be reached. Which principle is broken?
5. A visible "CCTV in operation" sign and the camera behind it: name the function of each.
6. Why can a MAC not give non-repudiation?

**Answers:**

1. Confidentiality; passive (the attacker only listens and changes nothing).
2. 1 − (0.01 × 0.01) = 0.9999, so 99.99%.
3. Old: 4 × 5 = 20. New: 2 × 5 = 10 (risk halved).
4. Fail-safe defaults (it fails open; it should deny when unsure).
5. The sign is deterrent; the recording camera is detective.
6. Both sender and receiver hold the same secret key, so either could have produced the MAC; the sender can claim the receiver made it.

## 2.12 Quick Revision Box
- **C** = only authorised people **read** it (encryption, access control, MFA). **I** = nobody **changes** it undetected (hash, signature, checksum, version control). **A** = it **works** when needed (redundancy, backups, load balancing, DR).
- Ask "read, changed or blocked?" to find the property hit.
- Non-repudiation needs a **digital signature** (private key). Hash: no key. MAC: shared key, no non-repudiation.
- **AAA:** Authentication (who) → Authorization (what) → Accounting (what you did).
- Vulnerability = weakness; threat = possible danger; exploit = the method; attack = the attempt; **risk = likelihood × impact**; zero-day = no patch yet.
- Passive (listen, hard to detect, prevent with encryption) vs active (change, detectable). Four categories: interception (C), interruption (A), modification (I), fabrication (authenticity).
- Principles: least privilege, separation of duties, defense in depth, fail-safe defaults (deny by default), economy of mechanism, complete mediation, open design (Kerckhoffs: only the key is secret), psychological acceptability, least common mechanism, need to know. Obscurity alone is weak.
- Controls by function: preventive, detective, corrective, deterrent, compensating. By nature: administrative, technical, physical.
- Availability maths: 8,760 h/year; 99.9% → 8.76 h down; parallel 1 − (1 − A)²; series A × A.
- Social engineering: phishing (mass), spear phishing (targeted), whaling (executives), vishing (phone), smishing (SMS), pretexting (made-up story), baiting (USB), tailgating (door), dumpster diving (rubbish).

---

# 3. Symmetric Cryptography

## 3.1 Basics

### The Big Idea
Symmetric cryptography is a **locked box with one key, and both people hold a copy of that key**. Whoever has the key can lock (encrypt) and unlock (decrypt). Nobody else can read what is inside.

Three things decide almost every NSCT question on this topic:
1. **Same key both ways.** That makes it fast, but the two sides must first share the key safely.
2. **The algorithm is public; only the key is secret** (Kerckhoffs's principle). Security depends on the key being long and random.
3. **How the cipher is used matters as much as the cipher.** AES used in the wrong mode (ECB) or with a reused IV or nonce still leaks information.

### The core facts
- **Cryptography** = writing secret messages; **cryptanalysis** = breaking them; **cryptology** = both.
- **Plaintext → (Encryption + Key) → Ciphertext → (Decryption + Key) → Plaintext**.
- **Symmetric** (secret-key): the **same key** encrypts and decrypts.
- Fast and efficient for bulk data. Main drawback: the **key distribution problem** (how to share the key securely) and the number of keys: n users need **n(n−1)/2** keys.

### Why n(n−1)/2?
Every pair of people needs its own key, so you are counting **pairs**. Each of the n people can pair with n − 1 others, giving n(n − 1). But the pair Ali–Sara is the same as Sara–Ali, so each pair was counted twice: divide by 2.

### Worked example: counting keys
| Users (n) | n(n − 1) | Keys = n(n − 1)/2 | With public keys (2n) |
|---|---|---|---|
| 4 | 12 | 6 | 8 |
| 10 | 90 | 45 | 20 |
| 50 | 2,450 | 1,225 | 100 |
| 1,000 | 999,000 | 499,500 | 2,000 |

- **Adding one person** to a group of n needs only **n new keys** (one with each existing member). Example: 30 → 31 people: 465 − 435 = 30 new keys.
- **Working backwards:** 66 keys means n(n − 1) = 132, so n = 12 (12 × 11 = 132).
- **Key Distribution Centre (KDC):** if every user shares one long-term key with a trusted central server, which hands out session keys, 1,000 users need only 1,000 long-term keys instead of 499,500. The price: everyone must trust the KDC.

### Analogy: house keys
If every pair of neighbours in a street of 50 houses wanted a private padlock, the street would need 1,225 different padlocks. That is the key distribution problem in one picture. Public-key cryptography (Chapter 4) and KDCs exist mainly to solve it.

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

> **Convention used in all examples:** A = 0, B = 1, …, Z = 25, and all letter arithmetic is **mod 26** (after Z comes A again).

### Quick test: substitution or transposition?
Count the letters. If the ciphertext has **exactly the same letters** as the plaintext in a new order (HELLO → LOHLE), it is transposition. If the letters themselves changed (HELLO → KHOOR), it is substitution.

### Worked example: Caesar cipher
Encrypt: C = (P + k) mod 26. Decrypt: P = (C − k) mod 26.

Decrypt KHOOR with k = 3:

| Ciphertext | K | H | O | O | R |
|---|---|---|---|---|---|
| Number | 10 | 7 | 14 | 14 | 17 |
| − 3 | 7 | 4 | 11 | 11 | 14 |
| Plaintext | H | E | L | L | O |

**Wrap-around:** W (22) + 5 = 27, and 27 mod 26 = 1 = B. So WXYZ with k = 5 becomes BCDE.

**ROT13** is Caesar with k = 13. Because 13 + 13 = 26, applying ROT13 twice gives the original back: NSCT → AFPG → NSCT.

**Why it is weak:** only 25 useful keys (shift 0 does nothing), so an attacker simply tries them all. Even one known word breaks it: if THE encrypts to XLI, then X − T = 23 − 19 = 4, so k = 4.

### Worked example: frequency analysis
A monoalphabetic substitution maps each letter to one fixed letter. It has 26! ≈ 4 × 10²⁶ ≈ 2⁸⁸ keys, far more than DES's 2⁵⁶, yet it is easy to break. Why? **Letter frequencies survive.** In English, E is the most common letter, then T, A, O. If the most common ciphertext letter is H, it probably stands for E. For a Caesar cipher that gives the key directly: H − E = 7 − 4 = 3.

> **Lesson:** a huge key space is necessary but **not enough**. If the ciphertext keeps patterns of the plaintext, the attacker never needs to search the keys.

### Worked example: Vigenère cipher
The keyword repeats under the plaintext, and each letter is shifted by the key letter under it. Encrypt ATTACK with key LEMON:

| Plaintext | A | T | T | A | C | K |
|---|---|---|---|---|---|---|
| Key (repeated) | L | E | M | O | N | L |
| P + K | 0+11 | 19+4 | 19+12 | 0+14 | 2+13 | 10+11 |
| mod 26 | 11 | 23 | 5 | 14 | 15 | 21 |
| Ciphertext | L | X | F | O | P | V |

Decrypt by subtracting. RIJVS with key KEY: R−K = 17−10 = 7 (H), I−E = 4 (E), J−Y = 9−24 = −15, +26 = 11 (L), V−K = 11 (L), S−E = 14 (O) → **HELLO**. When a subtraction goes negative, add 26.

**Recovering the key from known plaintext:** key letter = ciphertext − plaintext. CODE → MSBO gives K, E, Y, K, which is the keyword KEY repeating.

### Why Kasiski examination works
Because the keyword repeats, the same plaintext word sometimes lines up with the same part of the key and produces the **same ciphertext group** again. The distance between such repeats is a **multiple of the key length**.

Example: repeats at distances 15, 35 and 50. gcd(15, 35, 50) = 5, so the key is most likely 5 letters long. The attacker then splits the ciphertext into 5 columns; each column is just a Caesar cipher, broken by frequency analysis.

### Worked example: rail fence (transposition)
Write the message in a zigzag over the rails, then read the rails top to bottom. DEFENDTHEEAST on 3 rails:

```
Rail 1:  D . . . N . . . E . . . T
Rail 2:  . E . E . D . H . E . S .
Rail 3:  . . F . . . T . . . A . .
```
Read rail 1, then 2, then 3: DNET + EEDHES + FTA = **DNETEEDHESFTA**.

With 2 rails it is simply "even positions, then odd positions". In Python (shown only to check the idea):
```python
msg = "HELLOWORLD"
print(msg[0::2] + msg[1::2])   # HLOOLELWRD
```

### Worked example: Hill cipher
C = K × P mod 26, with P written as a column of numbers. Key K = [[3, 3], [2, 5]], plaintext HI = (7, 8):
- First letter: 3×7 + 3×8 = 45, 45 mod 26 = 19 = T
- Second letter: 2×7 + 5×8 = 54, 54 mod 26 = 2 = C

Ciphertext: **TC**. Because the cipher is **linear**, an attacker with enough known plaintext–ciphertext pairs can solve the equations for K. That is the known-plaintext weakness in the table.

### Playfair in one line
The keyword and the rest of the alphabet fill a **5×5** grid (25 cells, so I and J share one). Letters are encrypted **two at a time** (digraphs), which hides single-letter frequencies better than Caesar.

### The one-time pad (OTP): why it is perfect and why nobody uses it
C = P XOR K, where K is truly random, **at least as long as the message**, and **used only once**. Every possible plaintext of that length is equally likely for a given ciphertext, so the ciphertext tells the attacker nothing.

What goes wrong in practice:
- **Key volume:** protecting 1 GB a day for a year needs **365 GB** of pad, delivered securely in advance.
- **Reuse:** if the same pad encrypts two messages, C1 XOR C2 = (P1 XOR K) XOR (P2 XOR K) = P1 XOR P2. The key cancels out.

Worked example of reuse: P1 = 'A' = 0x41, C1 = 0x5C, C2 = 0x4F.
1. Key = P1 XOR C1 = 0x41 XOR 0x5C = 0x1D.
2. P2 = C2 XOR key = 0x4F XOR 0x1D = 0x52 = 'R'.

One known plaintext plus a reused pad reveals the other message.

### Confusion and diffusion, by example
- **Diffusion:** change one plaintext bit and about half the ciphertext bits flip (the avalanche effect). Patterns in the plaintext get spread out.
- **Confusion:** each ciphertext bit depends on the key in a complicated, non-linear way, so the key cannot be worked out from the ciphertext. In AES the S-box (SubBytes) gives confusion; ShiftRows and MixColumns give diffusion.

## 3.3 Block vs Stream Ciphers

| | Block cipher | Stream cipher |
|---|---|---|
| Processes | Fixed-size blocks | One bit/byte at a time |
| Examples | DES, 3DES, AES, Blowfish | RC4, ChaCha20, A5/1 |
| Needs mode of operation | Yes | No |
| Use | Files, disks, general data | Real-time streams |

### Why XOR is everywhere
Stream ciphers (and the stream-like modes CTR, OFB, CFB) make a **keystream** and combine it with the data using XOR. XOR gives 1 when the bits differ:

| a | b | a XOR b |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

Two properties make it perfect for encryption: **x XOR k XOR k = x** (applying the same key again undoes it), and if k is random the result looks random.

Worked example: 1011 XOR 0110 = 1101. Check: 1101 XOR 0110 = 1011, the original.

Worked example in bytes: "HI" = 0x48 0x49, key byte 0x2A. 0x48 XOR 0x2A = 0x62 and 0x49 XOR 0x2A = 0x63, so the ciphertext is 62 63 in hex.

### Analogy
A block cipher is a **sealing machine** that takes exactly one 16-byte envelope at a time. A stream cipher is a **paint sprayer** that colours each byte as it passes. To seal a long letter with the machine you need rules for many envelopes; those rules are the modes of operation (3.5).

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

### DES key: 64 bits in, 56 bits of security
A DES key is 8 bytes, but one bit of each byte is a parity bit. 64 − 8 = 56 real key bits. Each of the 16 rounds uses a 48-bit subkey taken from those 56 bits.

### How a Feistel round works (DES, Blowfish)
Split the block into a left half L and right half R. One round:
- L(new) = R(old)
- R(new) = L(old) XOR F(R(old), round key)

Worked example with 4-bit halves, F(R, K) = R XOR K, K = 0x3, L = 0x5, R = 0x9:
1. F(0x9, 0x3) = 0x9 XOR 0x3 = 0xA
2. L(new) = 0x9
3. R(new) = 0x5 XOR 0xA = 0xF

**Why F never needs to be reversed:** to undo the round you already know R(old) (it is L(new)), so you compute F(R(old), K) again and XOR it off: L(old) = R(new) XOR F(L(new), K). XOR does the undoing. That is why DES decryption is the **same network with the subkeys in reverse order**, and why DES S-boxes (6 bits in, 4 bits out) can be non-invertible.

### How AES differs: substitution-permutation network (SPN)
AES treats the 128-bit block as a **4 × 4 array of bytes** (the state). Each round changes the **whole** block:

| Step | What it does | Gives |
|---|---|---|
| SubBytes | Each byte replaced through the S-box (a lookup table) | Confusion (the only non-linear step) |
| ShiftRows | Row r rotated left by r bytes (row 0 stays) | Diffusion across columns |
| MixColumns | Each column mixed by a matrix multiplication | Diffusion within columns |
| AddRoundKey | State XORed with the round key | Brings in the key |

ShiftRows worked example: row 2 = [a b c d], rotate left by 2 → [c d a b]. Row 1 would give [b c d a]; row 3 would give [d a b c].

Rounds depend on key size only: AES-128 = 10, AES-192 = 12, AES-256 = 14. The block is **always 128 bits**.

### 3DES (EDE) step by step
C = E(K3, D(K2, E(K1, P))). Decryption is the reverse: P = D(K1, E(K2, D(K3, C))).
- **Why a D in the middle?** If K1 = K2 = K3, the first E and the D cancel, leaving single DES. Old DES systems could talk to new 3DES hardware. The flip side: a 3DES set up with three equal keys is only as strong as single DES.
- Two-key 3DES (K1 = K3) gives about 112 bits; three-key 3DES has 168 key bits but meet-in-the-middle cuts its strength to about 112 bits.

### Choosing an algorithm today
| Situation | Good choice | Why not the others |
|---|---|---|
| General data, servers, laptops with AES hardware | AES-128 or AES-256 in GCM | DES/3DES too weak or slow |
| Phone or chip without AES instructions | ChaCha20 (with Poly1305) | Fast in plain software; RC4 is broken |
| Legacy system still on DES/3DES/RC4 | Migrate to AES-GCM or ChaCha20 | DES key falls in hours; RC4 keystream is biased |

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

### The formulas (P = plaintext block, C = ciphertext block, E/D = block encrypt/decrypt)
| Mode | Encryption | Decryption |
|---|---|---|
| ECB | C_i = E(P_i) | P_i = D(C_i) |
| CBC | C_i = E(P_i XOR C_(i−1)), with C_0 = IV | P_i = D(C_i) XOR C_(i−1) |
| CTR | C_i = P_i XOR E(nonce ‖ i) | P_i = C_i XOR E(nonce ‖ i) |
| OFB | O_i = E(O_(i−1)), C_i = P_i XOR O_i | same keystream, XOR again |
| CFB | C_i = P_i XOR E(C_(i−1)) | P_i = C_i XOR E(C_(i−1)) |

### Why ECB leaks
The same block with the same key always gives the same output. If ciphertext blocks 1 and 3 are identical, the attacker knows plaintext blocks 1 and 3 are identical, without the key. An ECB-encrypted bitmap still shows the outline of the picture.

### Worked example: padding and ciphertext length (AES, 16-byte blocks, PKCS#7)
PKCS#7 always adds 1 to 16 bytes, each byte holding the number of padding bytes.

| Message length | Mode | Padding added | Ciphertext length (no IV) |
|---|---|---|---|
| 37 bytes | CBC | 11 bytes of value 11 | 48 bytes |
| 32 bytes | CBC | 16 bytes of value 16 (a whole extra block) | 48 bytes |
| 37 bytes | CTR | none | 37 bytes |

Why a whole block for 32 bytes? So the receiver can always read the last byte and strip that many bytes, with no guessing. CTR needs no padding because the last keystream block is simply cut to the length of the data.

### Worked example: what one error does
| Event (AES) | Effect after decryption |
|---|---|
| CBC: one bit of C2 flipped | P2 completely garbled; the same bit flipped in P3; P4 onward fine |
| CBC: block C2 lost entirely | P3 = D(C3) XOR C1 is wrong; P4 onward fine |
| CTR or OFB: one bit flipped | Only that same bit of plaintext flips; nothing else |
| 8-bit CFB: one byte lost | Garbage for a short while, then it resynchronises by itself |
| CTR or OFB: one byte lost | Every later byte uses the wrong keystream |

Trace the CBC bit flip: P2 = D(C2) XOR C1. The damaged C2 goes **through** the block cipher, so P2 becomes random-looking. P3 = D(C3) XOR C2: C3 is fine, but the flipped bit of C2 is **XORed straight in**, so the same bit flips in P3. P4 = D(C4) XOR C3 uses only good blocks.

### Malleability: why encryption alone is not integrity
In CTR, flipping bit 3 of byte 10 in the ciphertext flips bit 3 of byte 10 in the plaintext, and nothing complains. An attacker who knows where an amount field sits can change it. Fix: use an **authenticated** mode (GCM) or add a MAC. GCM gives confidentiality **and** integrity.

### Which modes run in parallel?
| Mode | Encrypt in parallel? | Decrypt in parallel? | Jump straight to block i? |
|---|---|---|---|
| ECB | Yes | Yes | Yes (but leaks patterns) |
| CBC | No (each block waits for the previous C) | Yes (all C already known) | For reading, yes |
| CTR / GCM | Yes | Yes | Yes |
| OFB | No (keystream is a chain) | No | No |
| CFB | No | Yes | For reading, yes |

So for an encrypted disk that must read and write block 1000 directly, CTR-style modes fit (block i's keystream needs only the nonce and i).

### Analogy for IVs and nonces
An IV is like a **different starting word on every letter** you send in a code. Even if you send the same letter twice, the coded versions look different. Reusing a nonce in CTR or GCM is like reusing a one-time pad: the keystream repeats and C1 XOR C2 = P1 XOR P2.

## 3.6 Attacks on Ciphers
- **Ciphertext-only**, **known-plaintext**, **chosen-plaintext**, **chosen-ciphertext**.
- **Brute force** (exhaustive key search): a key of n bits has 2ⁿ possibilities.
- **Frequency analysis**, **differential cryptanalysis**, **linear cryptanalysis**, **side-channel attacks** (timing, power).
- **Meet-in-the-middle** attack is why Double DES offers only ~57 bits of security.

### The four attack models, by what the attacker holds
| Model | Attacker has | Example |
|---|---|---|
| Ciphertext-only | Only ciphertext | Intercepted radio traffic |
| Known-plaintext | Some plaintext–ciphertext pairs, not chosen | Standard file headers, "Dear Sir" |
| Chosen-plaintext | Can pick plaintexts and see them encrypted | Tricking a server into encrypting attacker data |
| Chosen-ciphertext | Can pick ciphertexts and see them decrypted | Sending crafted packets to a decrypting server |

**Differential cryptanalysis** feeds chosen plaintext pairs with a fixed XOR difference and watches how the difference travels through the rounds (chosen-plaintext). **Linear cryptanalysis** collects many known plaintexts and looks for linear equations between plaintext, ciphertext and key bits that hold slightly more than half the time (known-plaintext). **Side-channel attacks** measure the device, not the maths: time taken, power drawn.

### Worked example: brute-force time
Every extra key bit **doubles** the work. A 64-bit key space is 2⁸ = 256 times bigger than a 56-bit one, not 64/56 times. AES-256 is 2¹²⁸ times more work than AES-128.

| Key | Keys to try | Speed | Worst-case time |
|---|---|---|---|
| DES, 56 bits | 2⁵⁶ ≈ 7.2 × 10¹⁶ | 10¹² keys/s | 7.2 × 10⁴ s ≈ **20 hours** (average ≈ 10 hours) |
| AES-128 | 2¹²⁸ ≈ 3.4 × 10³⁸ | 10¹⁸ keys/s | 3.4 × 10²⁰ s ≈ **10¹³ years** |

Steps for the AES line: 3.4 × 10³⁸ / 10¹⁸ = 3.4 × 10²⁰ s. One year ≈ 3.16 × 10⁷ s. 3.4 × 10²⁰ / 3.16 × 10⁷ ≈ 1.1 × 10¹³ years.

**Sizing a key:** an attacker who can test 2⁸⁰ keys a year for 100 years tries 2⁸⁰ × 100 ≈ 2⁸⁶·⁶ keys. Keys of 56, 64 or 80 bits all fall; 128 bits stays safe by a factor of about 2⁴¹.

### Worked example: meet-in-the-middle on Double DES
C = E(K2, E(K1, P)) with two 56-bit keys looks like 112 bits. But with one known pair (P, C):
1. Encrypt P under all 2⁵⁶ values of K1 and store the results in a table.
2. Decrypt C under all 2⁵⁶ values of K2 and look each result up in the table.
3. A match in the middle gives (K1, K2).

Work ≈ 2⁵⁶ + 2⁵⁶ = 2⁵⁷ (plus a lot of memory), not 2¹¹². That is why the world went from DES straight to **Triple** DES.

## 3.7 Exam Tips
- Symmetric = one shared key; fast; key distribution problem.
- AES replaced DES; the AES block size is always 128 bits.
- ECB is the weakest mode; GCM gives confidentiality **and** integrity.
- For key counts, always divide by 2: n(n − 1)/2. One new member adds n keys.
- For brute force, think in powers of 2: one bit doubles the work.
- For error questions in CBC, write P_i = D(C_i) XOR C_(i−1) and see which blocks use the damaged one.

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

## 3.9 Common Mistakes to Avoid
1. **Forgetting to divide by 2** in n(n − 1)/2. 50 users need 1,225 keys, not 2,450.
2. **Thinking key strength grows linearly.** 64 bits is 256 times stronger than 56 bits, not 14% stronger.
3. **Confusing AES block size with key size.** The block is always 128 bits; only the key (128/192/256) and the rounds (10/12/14) change.
4. **Counting all 64 DES key bits.** 8 are parity; the real key is 56 bits. 48 bits is the round subkey.
5. **Believing a big key space means security.** Monoalphabetic substitution has about 2⁸⁸ keys and falls to frequency analysis.
6. **Reusing a one-time pad, keystream or CTR/GCM nonce.** The key cancels: C1 XOR C2 = P1 XOR P2.
7. **Assuming encryption detects tampering.** Plain CBC or CTR does not; use GCM or add a MAC.
8. **Saying CBC is fully sequential.** Encryption is; decryption can run in parallel.
9. **Forgetting PKCS#7 always pads.** A message that fills whole blocks still gets a full extra block.
10. **Thinking Double DES gives 112 bits.** Meet-in-the-middle cuts it to about 57.
11. **Mixing up substitution and transposition.** If the letters are the same and only the order changed, it is transposition.
12. **Dropping mod 26 or the wrap.** In Vigenère decryption a negative value needs +26 (J − Y = −15 → 11 = L).

## 3.10 Check Yourself (answers below)
1. A firm of 40 people uses pairwise symmetric keys. How many keys does it need, and how many new keys when a 41st person joins?
2. Encrypt CAT with a Caesar cipher, shift 7.
3. Encrypt HI with Vigenère and key BC.
4. A 50-byte message is encrypted with AES-CBC and PKCS#7 padding. How long is the ciphertext without the IV? And with AES-CTR?
5. In AES-CBC, one bit of ciphertext block C4 is flipped. Which plaintext blocks are affected, and how?
6. Why is 3DES called "EDE", and what happens when K1 = K2 = K3?

**Answers:**

1. 40 × 39 / 2 = 780 keys. A 41st person needs 40 new keys (one with each existing member).
2. C(2)+7 = 9 = J, A(0)+7 = 7 = H, T(19)+7 = 26 mod 26 = 0 = A. Answer: JHA.
3. H(7)+B(1) = 8 = I, I(8)+C(2) = 10 = K. Answer: IK.
4. CBC: 50 = 3 × 16 + 2, so 14 padding bytes are added, giving 64 bytes. CTR: no padding, 50 bytes.
5. P4 is completely garbled (C4 passes through the block decryption). P5 has the same single bit flipped (C4 is XORed into P5). Everything else is correct.
6. It means Encrypt with K1, Decrypt with K2, Encrypt with K3. With three equal keys the first two steps cancel, so it behaves exactly like single DES (56-bit strength), which kept old systems compatible.

## 3.11 Quick Revision Box
- Symmetric = one shared secret key; fast for bulk data; the hard part is sharing the key.
- Pairwise keys: n(n − 1)/2 (10 users → 45, 50 → 1,225). One new member adds n keys. A KDC needs only n.
- Substitution changes letters; transposition moves them. Caesar: 25 keys. Vigenère: Kasiski (gcd of repeat distances = key length). Hill: linear, falls to known plaintext. Playfair: 5×5 grid, digraphs.
- One-time pad: random, as long as the message, used once. Reuse gives C1 XOR C2 = P1 XOR P2.
- Confusion hides the key (S-boxes); diffusion spreads the plaintext (one bit in → about half the bits out).
- DES: 64-bit block, 56-bit key (+8 parity), 16 Feistel rounds, broken. 3DES = EDE, deprecated. Double DES ≈ 2⁵⁷ by meet-in-the-middle.
- AES: 128-bit block always; keys 128/192/256 → 10/12/14 rounds; SubBytes → ShiftRows → MixColumns → AddRoundKey; last round has no MixColumns.
- Stream ciphers XOR a keystream: ChaCha20 good, RC4 broken.
- ECB leaks patterns. CBC needs an IV, encrypts sequentially, decrypts in parallel. CTR is parallel and needs no padding. CFB self-synchronises. GCM = CTR + authentication.
- PKCS#7 always adds 1–16 bytes (a full block if already aligned).
- Brute force: n bits → 2ⁿ keys; each extra bit doubles the work. 56 bits falls in hours; 128 bits is out of reach.

---

# 4. Asymmetric Cryptography

## 4.1 The Big Idea
In symmetric cryptography (Chapter 3) both people use the **same secret key**. That works well, but it leaves one hard question: **how do two strangers agree on that key in the first place**, when every message between them can be read by an attacker?

Asymmetric cryptography answers this by giving every person **two different keys** that belong together:
- a **public key** that anyone may see, and
- a **private key** that only the owner ever holds.

What one key locks, only the other key can unlock. Because the public key can be published, nobody has to meet in secret to share a key. That single change makes secure web browsing, digital signatures and software updates possible.

If you can answer three questions quickly, you can answer most NSCT items on this topic:
1. **Which key** is used for which job (secrecy or signing)?
2. **Which hard maths problem** protects each algorithm (factoring or discrete logarithm)?
3. **Why** real systems combine asymmetric and symmetric crypto (hybrid encryption)?

> **How to study this chapter:** for every calculation box, cover the answer, do the arithmetic on paper (or with a calculator's mod key), then check. NSCT numbers are always small enough to work by hand.

## 4.2 Concept
- Also called **public-key cryptography**.
- Each user has a **key pair**: a **public key** (shared openly) and a **private key** (kept secret).
- Based on **trapdoor one-way functions**: easy in one direction, infeasible to reverse without secret information.
- Solves the key distribution problem; needs only **2n keys** for n users.
- Much **slower** than symmetric cryptography.

### Why does it work like this?
A **one-way function** is easy to compute but practically impossible to undo. Multiplying two primes is a good example: 61 × 53 = 3233 takes seconds, but going from 3233 back to 61 and 53 means trying divisors. For numbers with 600 digits, no known classical computer can do that in any useful time.

A **trapdoor** one-way function has a secret shortcut. Whoever knows the shortcut (the private key) can undo the function easily. Everyone else faces the hard problem. The public key lets anyone go "forwards"; only the private key lets you go "backwards".

### Analogy: the open padlock
Bob makes many copies of an **open padlock** and hands them out to everyone (his public key). He keeps the only **key** that opens it (his private key). Anyone can put a letter in a box and snap Bob's padlock shut. Once it is shut, even the sender cannot open it again. Only Bob can.

### Worked example: counting keys
With symmetric crypto every **pair** of people needs its own secret key. With asymmetric crypto every **person** needs one pair (2 keys).

| Users n | Symmetric keys n(n−1)/2 | Asymmetric keys 2n |
|---|---|---|
| 10 | 10 × 9 / 2 = 45 | 20 |
| 20 | 20 × 19 / 2 = 190 | 40 |
| 50 | 50 × 49 / 2 = 1225 | 100 |
| 1000 | 1000 × 999 / 2 = 499,500 | 2000 |

Step by step for n = 20: there are 20 people; each can pair with 19 others, giving 20 × 19 = 380, but the pair (A, B) is the same as (B, A), so divide by 2: **190** shared keys. With public keys: 20 people × 2 keys = **40** keys.

Adding a new person shows the difference even more clearly. In a 100-user symmetric system the newcomer needs **100 new** shared keys (one with each old user). In a public-key system the newcomer just makes **one new pair (2 keys)** and publishes the public one.

## 4.3 Two Main Uses

| Goal | Encrypt with | Decrypt with |
|---|---|---|
| **Confidentiality** | Receiver's **public** key | Receiver's **private** key |
| **Authentication / digital signature** | Sender's **private** key | Sender's **public** key |

### Why does it work like this?
- **Secrecy:** you want only the receiver to read it, so you lock it with something only the receiver can unlock. Only the receiver has the receiver's private key.
- **Signing:** you want everyone to be sure *you* made it, so you use something only you have, your private key. Anyone can check it with your public key. Because only you could have produced it, you cannot later deny it: this is **non-repudiation**.

A quick memory trick: **"Secrecy goes to the receiver's keys; signatures come from the sender's keys."** The private key is always the one that does the secret-only job: **decrypting** or **signing**.

### Worked example: Alice sends Bob a secret, signed message
| Step | Who | Key used | What it gives |
|---|---|---|---|
| 1 | Alice | Alice's **private** key | Signs the message (proves it came from Alice) |
| 2 | Alice | Bob's **public** key | Encrypts it (only Bob can read it) |
| 3 | Bob | Bob's **private** key | Decrypts it |
| 4 | Bob | Alice's **public** key | Verifies the signature |

Notice that Alice uses **one key of her own and one of Bob's**, and Bob does the same. If Alice "encrypts" with her own private key only, the message is **not secret**: anyone with her public key can read it. It only proves origin.

## 4.4 Key Algorithms

| Algorithm | Based on | Use |
|---|---|---|
| **RSA** (Rivest–Shamir–Adleman, 1977) | Difficulty of **factoring** large primes | Encryption, signatures, key exchange |
| **Diffie–Hellman (DH)** | **Discrete logarithm** problem | Key exchange only |
| **ElGamal** | Discrete logarithm | Encryption, signatures |
| **DSA** | Discrete logarithm | Signatures only |
| **ECC** (Elliptic Curve Cryptography) | Elliptic curve discrete log | Shorter keys, same security; ECDH, ECDSA, Ed25519 |

Strictly, RSA rests on the difficulty of **factoring the product n = p × q** back into its two large primes. The **discrete logarithm problem** is: given g, p and A = gᵃ mod p, find a. Computing A from a is fast; finding a from A is infeasible when p is large.

Memory hooks:
- **RSA = factoring.** Everything else in the table = some kind of **discrete log**.
- **DH** only agrees on a key; it cannot encrypt a message or sign by itself.
- **DSA** only signs; it does not encrypt.
- **ECC** gives the same strength with much **shorter keys**, which suits phones, smart cards and IoT devices.

## 4.5 RSA in Brief
1. Choose two large primes **p** and **q**.
2. Compute **n = p × q**.
3. Compute **φ(n) = (p−1)(q−1)**.
4. Choose public exponent **e** such that gcd(e, φ(n)) = 1 (commonly 65537).
5. Compute private exponent **d** such that **d × e ≡ 1 (mod φ(n))**.
6. Public key = (e, n); private key = (d, n).
7. **Encrypt:** C = Mᵉ mod n. **Decrypt:** M = Cᵈ mod n.

**Small worked example:** p = 3, q = 11 → n = 33, φ = 20. Choose e = 7 → d = 3 (7×3 = 21 ≡ 1 mod 20). Encrypt M = 2: C = 2⁷ mod 33 = 128 mod 33 = 29. Decrypt: 29³ mod 33 = 24389 mod 33 = 2 ✓.

- Recommended RSA key size: **2048 bits minimum** (3072+ for long-term security).

### Why does it work like this?
- d is the **inverse** of e "modulo φ(n)". Raising to e and then to d is like multiplying the exponent by e × d, which is 1 more than a multiple of φ(n). A result from number theory (Euler's theorem) says that such an exponent brings M back to itself, as long as **M < n**.
- An attacker knows e and n. To find d they need φ(n), and to find φ(n) they need p and q. Finding p and q means **factoring n**. That is why RSA is safe only while factoring is infeasible, and why **p, q and φ(n) must be kept secret** (or destroyed) along with d.
- **Why e must satisfy gcd(e, φ(n)) = 1:** only then does an inverse d exist. For φ = 40, e = 3 works, but e = 4, 5 or 10 do not, because each shares a factor with 40.
- **Why 65537?** It is prime (so it is almost always coprime to φ) and in binary it is 1 followed by fifteen 0s and a 1 (2¹⁶ + 1). Few 1-bits mean encryption needs very few multiplications, so it is fast.

### Worked example 2: building a key, step by step
Take p = 5, q = 11, e = 3.

| Step | Working | Result |
|---|---|---|
| n | 5 × 11 | 55 |
| φ(n) | (5 − 1)(11 − 1) = 4 × 10 | 40 |
| Check e | gcd(3, 40) = 1 | e = 3 is valid |
| Find d | try d = 27: 3 × 27 = 81 = 2 × 40 + 1 | d = 27 |
| Public key | (e, n) | (3, 55) |
| Private key | (d, n) | (27, 55) |

How to find d by hand: list 1 + 40k (41, 81, 121, ...) until one divides by e. 41 / 3 is not whole; 81 / 3 = 27. So d = 27.

Encrypt M = 7: C = 7³ mod 55. 7² = 49; 49 × 7 = 343; 343 − 6 × 55 = 343 − 330 = **13**. So C = 13.

Decrypt C = 13 with d = 27 by **repeated squaring** (never compute 13²⁷ in full):

| Power | Working (mod 55) | Value |
|---|---|---|
| 13¹ | | 13 |
| 13² | 169 − 3 × 55 | 4 |
| 13⁴ | 4² = 16 | 16 |
| 13⁸ | 16² = 256 − 4 × 55 | 36 |
| 13¹⁶ | 36² = 1296 − 23 × 55 | 31 |

27 = 16 + 8 + 2 + 1, so 13²⁷ ≡ 31 × 36 × 4 × 13 (mod 55). 31 × 36 = 1116 ≡ 16; 16 × 4 = 64 ≡ 9; 9 × 13 = 117 ≡ 7. **M = 7 ✓**

The same check in Python (the built-in `pow(base, exp, mod)` does fast modular exponentiation; `pow(e, -1, phi)` gives the inverse in Python 3.8+):
```python
p, q, e = 5, 11, 3
n, phi = p * q, (p - 1) * (q - 1)
d = pow(e, -1, phi)
c = pow(7, e, n)
print(n, phi, d, c, pow(c, d, n))   # 55 40 27 13 7
```

### Worked example 3: why factoring breaks RSA
An attacker sees the public key (e = 13, n = 77).
1. Factor n: 77 = 7 × 11 (easy for tiny n, infeasible for 2048-bit n).
2. φ(n) = 6 × 10 = 60.
3. d = 13⁻¹ mod 60. Try 1 + 60k: 61, 121, 181, 241, 301, 361, 421, **481** = 13 × 37. So d = **37**.
The attacker now holds the private key. Nothing else was needed.

### Practical RSA rules
- **M must be smaller than n.** If M ≥ n you get back M mod n, not M. (Real systems encrypt a short key, not a long file.)
- **Textbook RSA is deterministic:** the same M always gives the same C. An attacker who guesses the message is "YES" or "NO" can encrypt both guesses with the public key and compare. Real RSA adds random **padding (OAEP)** so the same message encrypts differently each time.
- **Textbook RSA is malleable:** multiplying two ciphertexts gives the ciphertext of the product of the messages. With n = 55, e = 3: E(2) = 8 and E(3) = 27; 8 × 27 = 216 ≡ 51 (mod 55), which is exactly E(6). Padding stops this too.
- Bigger keys are safer but slower; doubling the key size makes RSA operations several times slower.

## 4.6 Diffie–Hellman Key Exchange
1. Public parameters: prime **p** and base **g**.
2. Alice picks secret **a**, sends **A = gᵃ mod p**. Bob picks secret **b**, sends **B = gᵇ mod p**.
3. Shared secret: **K = Bᵃ mod p = Aᵇ mod p = gᵃᵇ mod p**.
- Vulnerable to **man-in-the-middle** unless the exchanged values are authenticated.

### Analogy: mixing paint
Alice and Bob agree in public on a common colour (yellow). Each secretly adds their own colour (Alice red, Bob blue) and swaps the mixtures in public. Each then adds their **own secret colour again** to the mixture they received. Both end up with yellow + red + blue, the same brown. An eavesdropper saw yellow, yellow+red and yellow+blue, but "un-mixing" paint is hard, just like taking a discrete logarithm.

### Worked example: p = 23, g = 5, a = 6, b = 15
| Step | Working | Result |
|---|---|---|
| Alice sends A | 5⁶ mod 23 = 15625 mod 23 | A = 8 |
| Bob sends B | 5¹⁵ mod 23 | B = 19 |
| Alice computes K | Bᵃ = 19⁶ mod 23 | K = 2 |
| Bob computes K | Aᵇ = 8¹⁵ mod 23 | K = 2 |

Both get **K = 2** without ever sending it. Eve saw p = 23, g = 5, A = 8 and B = 19. To get K she needs a or b, which means solving 5ˣ ≡ 8 (mod 23). With p = 23 she can just try all x (x = 6 works), but for a 2048-bit p that search is hopeless.

```python
p, g, a, b = 23, 5, 6, 15
A, B = pow(g, a, p), pow(g, b, p)
print(A, B, pow(B, a, p), pow(A, b, p))   # 8 19 2 2
```

### Worked example: the man-in-the-middle
Mallory sits between Alice and Bob and picks her own secret m = 3, so she sends M = 5³ mod 23 = 10 to **both** of them.

| Link | Alice's / Bob's calculation | Mallory's calculation | Shared key |
|---|---|---|---|
| Alice ↔ Mallory | 10⁶ mod 23 = 6 | A³ = 8³ mod 23 = 6 | 6 |
| Mallory ↔ Bob | 10¹⁵ mod 23 = 5 | B³ = 19³ mod 23 = 5 | 5 |

Alice thinks she shares key 6 with Bob; Bob thinks he shares key 5 with Alice. Mallory holds both, so she can decrypt, read, change and re-encrypt every message. The fix is to **authenticate** A and B, for example by signing them with certificates (as TLS does).

### Forward secrecy
If the server makes fresh DH values for every session (**ephemeral** DH: DHE or ECDHE) and then throws a and b away, stealing the server's long-term private key later does **not** reveal past session keys. With plain RSA key transport, an attacker who recorded old traffic and later steals the RSA private key can decrypt every recorded session key. This property is called **forward secrecy**.

## 4.7 Security Comparison (approximate equivalence)

| Symmetric | RSA/DH | ECC |
|---|---|---|
| 80 bits | 1024 | 160 |
| 128 bits | 3072 | 256 |
| 256 bits | 15360 | 512 |

How to read it: a 256-bit ECC key is about as hard to break as a 3072-bit RSA key or a 128-bit AES key. An ECC key is roughly **twice** as many bits as the matching symmetric key; RSA keys grow much faster than that. This is why 1024-bit RSA (only about 80-bit strength) is no longer acceptable, and why ECC is popular on small devices.

## 4.8 Hybrid Encryption
Real systems (TLS, PGP) use **both**: asymmetric crypto to exchange a **session key**, then **symmetric** crypto (AES) to encrypt the bulk data.

### Why does it work like this?
Asymmetric crypto solves key distribution but is slow and can only handle short inputs (M < n). Symmetric crypto is fast but needs a shared key. Combining them takes the strength of each.

### Worked example: one big file, five readers
Sara must send a 2 GB report to 5 managers.
1. Generate one random AES session key K.
2. Encrypt the 2 GB file **once** with K (fast).
3. Encrypt K **five times**, once with each manager's **public** key (five small, slow operations).
4. Send the encrypted file plus the five encrypted copies of K (a "digital envelope").
Each manager decrypts their copy of K with their **private** key, then decrypts the file with K. Encrypting the whole 2 GB with RSA, five times, would be far slower and is not how RSA is used.

## 4.9 Symmetric vs Asymmetric

| Feature | Symmetric | Asymmetric |
|---|---|---|
| Keys | One shared secret | Public/private pair |
| Speed | Fast | Slow |
| Key distribution | Hard | Easy |
| Keys for n users | n(n−1)/2 | 2n |
| Examples | AES, DES | RSA, ECC, DH |
| Non-repudiation | No | Yes (signatures) |

Why no non-repudiation with symmetric keys? Both people hold the same key, so either of them could have produced a given message. A judge cannot tell which one did. With a private key only one person could have signed.

## 4.10 Threat: Quantum Computing
Shor's algorithm could break RSA, DH and ECC. **Post-quantum cryptography** (lattice-based, e.g. CRYSTALS-Kyber) is being standardised by NIST. Symmetric crypto is less affected (Grover's algorithm roughly halves effective key strength, so use AES-256).

Worked numbers: Grover turns AES-128 into roughly 2⁶⁴ work (too weak for the long term) and AES-256 into roughly 2¹²⁸ work (still strong). Shor, by contrast, solves factoring and discrete logs in polynomial time, so making RSA or ECC keys bigger does not save them. "Harvest now, decrypt later" is the worry: traffic recorded today could be decrypted once a large quantum computer exists, which is why long-lived secrets should move to post-quantum methods early.

## 4.11 Common Mistakes to Avoid
1. **Encrypting with your own private key for secrecy.** Anyone with your public key can undo it; it only proves origin.
2. **Encrypting with the receiver's private key.** You never have anyone else's private key.
3. **Using n instead of φ(n) to find d.** d must satisfy d × e ≡ 1 (mod φ(n)), not mod n.
4. **Taking φ(n) = n − 1.** That is only true when n is prime; for n = p × q it is (p − 1)(q − 1).
5. **Picking an e that shares a factor with φ(n).** Then no d exists.
6. **Saying RSA rests on the discrete logarithm.** RSA = factoring; DH, DSA, ElGamal and ECC = discrete logarithm.
7. **Thinking DH encrypts messages or provides authentication.** It only agrees on a key, and without authentication it is open to man-in-the-middle.
8. **Confusing the key counts.** Asymmetric 2n; symmetric n(n−1)/2.
9. **Thinking a bigger RSA key defeats quantum attacks.** Shor breaks RSA at any practical size; move to post-quantum algorithms.
10. **Using textbook RSA directly.** Without padding (OAEP) it is deterministic and malleable.

## 4.12 Practice MCQs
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

## 4.13 Check Yourself (answers below)
1. RSA with p = 7, q = 13, e = 5. Find n, φ(n) and d.
2. Using that key, encrypt M = 10.
3. Diffie–Hellman with p = 11, g = 2, a = 3, b = 4. Find A, B and the shared key K.
4. Bob wants to check that a contract really came from Alice. Which key does he use?
5. A company of 30 staff switches from pairwise symmetric keys to public-key crypto. How many keys are needed before and after?
6. Why does TLS not encrypt the whole web page with RSA?

**Answers:**

1. n = 91, φ(n) = 6 × 12 = 72, d = 29 (5 × 29 = 145 = 2 × 72 + 1).
2. C = 10⁵ mod 91 = 100000 mod 91 = 82. (Check: 82²⁹ mod 91 = 10.)
3. A = 2³ mod 11 = 8, B = 2⁴ mod 11 = 16 mod 11 = 5, K = 5³ mod 11 = 125 mod 11 = 4 (and 8⁴ mod 11 = 4096 mod 11 = 4).
4. Alice's public key (she signed with her private key).
5. Before: 30 × 29 / 2 = 435 shared keys. After: 2 × 30 = 60 keys.
6. RSA is much slower and can only encrypt inputs smaller than n, so TLS uses RSA or ECDHE only to set up a session key, then AES for the page.

## 4.14 Quick Revision Box
- Public key is shared; private key is secret. 2n keys for n users (symmetric needs n(n−1)/2).
- Confidentiality: receiver's public key encrypts, receiver's private key decrypts.
- Signature: sender's private key signs, sender's public key verifies; gives non-repudiation.
- RSA = factoring; DH, ElGamal, DSA, ECC = discrete logarithm. DH = key exchange only; DSA = signatures only.
- RSA: n = pq, φ = (p−1)(q−1), gcd(e, φ) = 1, d·e ≡ 1 (mod φ), C = Mᵉ mod n, M = Cᵈ mod n, and M < n.
- DH: A = gᵃ mod p, B = gᵇ mod p, K = Bᵃ = Aᵇ = gᵃᵇ mod p. Unauthenticated DH falls to man-in-the-middle.
- Ephemeral DH (DHE/ECDHE) gives forward secrecy.
- Equivalence: AES-128 ≈ RSA-3072 ≈ ECC-256. RSA minimum 2048 bits.
- Hybrid: asymmetric for the session key, AES for the data (TLS, PGP).
- Use padding (OAEP); textbook RSA is deterministic and malleable.
- Shor breaks RSA/DH/ECC; Grover halves symmetric strength, so use AES-256 and post-quantum algorithms such as CRYSTALS-Kyber.

---

# 5. Digital Signatures and Certificates

## 5.0 The Big Idea
Encryption hides a message. This chapter is about a different question: **who sent this, and has anyone changed it?**

Three tools answer that question, and each one builds on the one before:
1. A **hash** turns any message into a short fixed-size "fingerprint". Change one letter and the fingerprint changes completely. This gives **integrity**.
2. A **MAC** or a **digital signature** adds a key to the fingerprint, so only someone holding the key could have made it. This gives **authenticity** (and, for signatures, **non-repudiation**).
3. A **certificate** answers the last question: "this public key really belongs to *that* person or website". A trusted **Certificate Authority (CA)** signs it.

Put together, these give **PKI** (Public Key Infrastructure), and PKI is what makes the padlock in your browser (HTTPS/TLS) work.

> **How to study this chapter:** for every scenario, ask two questions. (1) *Which key is used, and whose is it?* (2) *Which security property do we get: integrity, authenticity, non-repudiation or confidentiality?* Most NSCT questions on this topic are those two questions in disguise.

### The four properties at a glance
| Property | Plain meaning | Which tool gives it |
|---|---|---|
| **Integrity** | The data was not changed | Hash, MAC, signature |
| **Authenticity** | It really came from the claimed sender | MAC, signature |
| **Non-repudiation** | The sender cannot later deny sending it | Signature only |
| **Confidentiality** | Outsiders cannot read it | Encryption only (not hashes, MACs or signatures) |

## 5.1 Cryptographic Hash Functions
Used for integrity. Common ones:

| Algorithm | Output | Status |
|---|---|---|
| **MD5** | 128 bits | Broken (collisions) |
| **SHA-1** | 160 bits | Deprecated |
| **SHA-2** (SHA-224/256/384/512) | 224–512 bits | Secure, widely used |
| **SHA-3** (Keccak) | 224–512 bits | Secure, different design |

- **Birthday attack**: finds collisions in about 2^(n/2) attempts for an n-bit hash.

### What makes a hash "cryptographic"?
A hash function takes an input of **any length** and gives an output (the **digest**) of a **fixed length**. A cryptographic hash must also have these properties:

| Property | Meaning | What breaks if it fails |
|---|---|---|
| **Deterministic** | Same input always gives the same digest | Nothing could ever be checked |
| **Pre-image resistance** (one-way) | Given a digest, you cannot find an input that gives it | Stored password hashes could be reversed |
| **Second pre-image resistance** | Given one message, you cannot find a *different* message with the same digest | An attacker could swap a document for another with the same hash |
| **Collision resistance** | You cannot find *any* two different messages with the same digest | An attacker could prepare a good/bad pair with one signature (this is how MD5 broke) |
| **Avalanche effect** | Changing one bit changes about half the output bits | Similar inputs would give similar digests and leak information |

### Why does it work like this?
A hash is **not encryption**. There is no key and no way to "decrypt" it. It squeezes a message of any size into, say, 256 bits, so many messages must share each digest. The security comes from the fact that *finding* two such messages is so hard that nobody can do it in practice.

### Analogy: a fingerprint
A fingerprint is tiny compared with the person, it identifies them, and you cannot rebuild the person from it. A hash is the same for a file. Two people with the same fingerprint would be a **collision**.

### Worked example: the avalanche effect (Python)
```python
import hashlib
print(hashlib.sha256(b"hello").hexdigest()[:8])   # 2cf24dba
print(hashlib.sha256(b"Hello").hexdigest()[:8])   # 185f8db3
print(len(hashlib.sha256(b"hello").hexdigest()))  # 64
```
- Only one letter changed (h to H), yet the digests have nothing in common.
- The full digest is 64 hex characters. Each hex character is 4 bits, so 64 x 4 = **256 bits** = 32 bytes. That is why it is called SHA-**256**.

**Digest sizes in hex characters** (bits / 4):

| Algorithm | Bits | Bytes | Hex characters |
|---|---|---|---|
| MD5 | 128 | 16 | 32 |
| SHA-1 | 160 | 20 | 40 |
| SHA-256 | 256 | 32 | 64 |
| SHA-512 | 512 | 64 | 128 |

### Worked example: the birthday attack
**Why "birthday"?** In a room of only 23 people, there is already about a 50% chance that two share a birthday, even though there are 365 days. Matching *any two* is much easier than matching *one given* day. In the same way, finding *any* two messages with the same hash is much easier than matching a given hash.

| Hash | n (bits) | Collision (birthday) ≈ 2^(n/2) | Pre-image (brute force) ≈ 2^n |
|---|---|---|---|
| MD5 | 128 | 2^64 | 2^128 |
| SHA-1 | 160 | 2^80 | 2^160 |
| SHA-256 | 256 | 2^128 | 2^256 |
| SHA-512 | 512 | 2^256 | 2^512 |

Step by step for SHA-256: n = 256, so n/2 = 128, so a collision needs about 2^128 tries. That is why a 256-bit hash is said to give **128-bit security** against collisions. To get 128-bit collision security you need at least a 256-bit hash; a 128-bit hash (MD5) gives only 64-bit security even without its known weaknesses.

**"Broken" vs "deprecated":** MD5 is *broken*: real collisions can be made in seconds on a laptop, and forged certificates have been built with them. SHA-1 is *deprecated*: a practical collision was shown in 2017 (the "SHAttered" attack), so it must not be used for new signatures or certificates.

## 5.2 MAC and HMAC
- **MAC (Message Authentication Code)**: a tag computed from the message **and a shared secret key**; provides **integrity + authenticity** (not non-repudiation, because both parties hold the key).
- **HMAC**: MAC built from a hash function: HMAC = H((K ⊕ opad) ‖ H((K ⊕ ipad) ‖ M)).

### Why is a plain hash not enough?
If Ali sends "pay 100" plus its SHA-256 hash, an attacker in the middle can change the message to "pay 900", compute the new hash (anyone can, there is no key) and send both. The receiver sees a matching hash and is fooled. A hash alone protects only against **accidental** change (like a corrupted download), not against an **attacker**.

A MAC fixes this: the tag needs the secret key, and the attacker does not have it.

### Worked example: MAC in action
| Step | Who | What happens |
|---|---|---|
| 1 | Ali and the bank | Agree on a secret key K in advance |
| 2 | Ali | Computes tag = HMAC(K, "pay 100") and sends message + tag |
| 3 | Attacker | Changes the message to "pay 900" but cannot make a new tag without K |
| 4 | Bank | Computes HMAC(K, "pay 900"), gets a different value from the tag received, rejects it |

### Why no non-repudiation?
Both Ali and the bank know K. If the bank shows a judge a message with a valid tag, Ali can say "the bank made that tag itself, it has the key too". The judge cannot tell who made it. So a MAC proves the message came from **one of the key holders**, but not **which** one.

### Why HMAC has two hash passes
A simple `H(K ‖ M)` is weak for hashes like SHA-256: an attacker who sees the tag can append data to the message and compute a valid tag (a **length-extension attack**). HMAC hashes twice with two different padded keys (ipad and opad), which blocks this. HMAC output has the size of the hash used: HMAC-SHA256 gives a 256-bit tag.

*Analogy: a MAC is like a family code word. It proves the caller is family, but if two family members know the word, you cannot prove which one called.*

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

> **Note on wording:** "encrypt the hash with the private key" is the textbook description and is exactly right for RSA. DSA, ECDSA and EdDSA do not literally encrypt anything, but the idea is the same: only the **private key** can produce the signature, and anyone with the **public key** can check it. For exams: **private key signs, public key verifies.**

### Why does it work like this?
- Only the sender has the private key, so only the sender can make a signature that the public key accepts. That gives **authenticity**.
- The signature is tied to the hash of this exact message. Change one bit and the hash changes, so the check fails. That gives **integrity**.
- Nobody else ever had the private key (unlike a MAC key), so a judge can be convinced that the sender made it. That gives **non-repudiation**.
- The message itself is sent in the clear, so anyone can read it. **No confidentiality.**

### Why sign the hash and not the whole message?
1. **Speed:** public-key operations are slow. Signing a 32-byte hash is fast; signing a 2 GB video directly would be impossibly slow.
2. **Fixed size:** RSA can only process a number smaller than its modulus n. A hash always fits. That is also why a 2048-bit RSA signature is 2048 bits long whether the document is 1 KB or 1 GB.
3. **Security:** the hash step is part of what makes the scheme safe. It is also why the hash must be **collision resistant**: if an attacker finds two documents with the same hash, a signature on one is also valid on the other.

### Worked example: a toy RSA signature, traced step by step
Use the toy key from Chapter 4: p = 3, q = 11, so n = 33, e = 7 (public) and d = 3 (private).
Suppose the hash of the message, reduced to a small number, is **h = 4**.

**Signing (sender, uses private d):**
s = h^d mod n = 4^3 mod 33 = 64 mod 33 = **31**. The sender sends (message, 31).

**Verifying (receiver, uses public e):**
1. Hash the received message: h' = 4.
2. Compute s^e mod n = 31^7 mod 33. Since 31 = 33 − 2, 31 ≡ −2 (mod 33). (−2)^7 = −128. −128 + 4 x 33 = −128 + 132 = **4**.
3. 4 = h', so the signature is **valid**.

**Tampered message:** an attacker changes the message, so its hash becomes h' = 5. The receiver still computes 31^7 mod 33 = 4. Since 4 ≠ 5, the check **fails**. To make a new signature for h = 5 the attacker would need d.

| Step | Value | Key used |
|---|---|---|
| Hash of message | 4 | none |
| Signature s = 4^3 mod 33 | 31 | private d = 3 |
| Check 31^7 mod 33 | 4 | public e = 7 |
| Compare with hash of received message | 4 = 4 → valid | none |

Notice the two directions are the **opposite** of RSA encryption (Chapter 4): encryption uses the receiver's public key and decryption the receiver's private key, while signing uses the sender's private key and verifying the sender's public key.

### Worked example: whose key? (sign and encrypt)
Ayesha wants to send Bilal a contract that is **secret** and **provably from her**.

| Goal | Key used | Whose key |
|---|---|---|
| Sign (prove it is from Ayesha) | Private key | Ayesha's |
| Encrypt (only Bilal can read) | Public key | Bilal's |
| Bilal decrypts | Private key | Bilal's |
| Bilal verifies signature | Public key | Ayesha's |

A memory trick: **you sign with what only you have (your private key); you encrypt with what everyone has for the receiver (their public key).**

### Worked example: how many keys? (MAC vs signature)
Ten employees all want to authenticate messages to each other.
- **With MACs:** every pair needs its own shared key: n(n − 1)/2 = 10 x 9 / 2 = **45 keys**, each held by two people.
- **With signatures:** each person needs one key pair: **10 key pairs (20 keys)**, and each public key can be published for everyone.

With 100 employees it becomes 4,950 shared keys versus 100 key pairs. Signatures scale much better, but each operation is slower than a MAC.

### Analogy: wax seal
In the old days a king pressed his own ring into hot wax on a letter. Anyone could look at the seal and recognise it (public key), but only the king had the ring (private key). If the seal was broken, everyone knew the letter had been opened (integrity). Note that the letter itself was not hidden, just like a signed email.

## 5.4 Public Key Infrastructure (PKI)
PKI manages the creation, distribution, validation and revocation of digital certificates.

**Components:**
- **Certificate Authority (CA)**: trusted entity that issues certificates.
- **Registration Authority (RA)**: verifies identity on behalf of the CA.
- **Digital certificate**: binds a public key to an identity.
- **Certificate repository** and **revocation mechanisms**.

### Why do we need PKI at all?
A signature check needs the sender's **public key**. But how do you know the public key really belongs to the sender? If an attacker gives you *their* public key while claiming to be your bank, they can sign anything "as the bank", or read anything you encrypt "to the bank". This is the **man-in-the-middle (MITM)** problem of public-key cryptography.

A **certificate** solves it: a trusted CA checks the identity and then **signs** a statement saying "this public key belongs to example.com". You only need to trust a small number of CAs, not every website.

### Worked example: getting a certificate (life cycle)
| Step | Who | What happens |
|---|---|---|
| 1 | Website owner | Generates a key pair. The **private key never leaves** the server. |
| 2 | Website owner | Sends a **CSR** (Certificate Signing Request) containing the public key and domain name, signed with the private key to prove possession. |
| 3 | RA (or the CA itself) | Checks the identity: for DV, proves control of the domain; for OV/EV, checks the organisation's documents too. |
| 4 | CA | Builds the certificate and **signs it with the CA's private key**. |
| 5 | Website | Installs the certificate and sends it to every visiting browser. |
| 6 | Browser | Verifies the CA's signature with the CA's public key (from the trust store). |
| 7 | Later | If the private key leaks, the owner asks the CA to **revoke** the certificate (5.8). At the end of the validity period it **expires** and must be renewed. |

Note: the CA **never needs the website's private key**. A CA asking for it would be a serious red flag.

*Analogy: the CA is like NADRA issuing a CNIC. NADRA checks who you are (RA role), then issues a card with your photo and a tamper-proof seal (CA signature). A shopkeeper who trusts NADRA trusts the card without knowing you personally.*

## 5.5 X.509 Certificate Contents
Version, **serial number**, signature algorithm, **issuer**, validity period (**not before / not after**), **subject**, **subject's public key**, extensions (e.g. Subject Alternative Name, key usage), and the **CA's digital signature**.

### What each field is for
| Field | Example | Used to check... |
|---|---|---|
| Version | v3 | Which format (v3 is needed for extensions) |
| Serial number | 04:A3:9F... | Unique within the CA; this number appears on a CRL if revoked |
| Signature algorithm | sha256WithRSAEncryption | How the CA signed it |
| Issuer | CN=Example Intermediate CA | Which CA certificate to use for verifying |
| Validity | not before 2026-01-01, not after 2026-12-31 | That today's date is inside the period |
| Subject | CN=www.example.com | Whom the certificate is for |
| Subject public key | RSA 2048 / EC P-256 | The key the browser will use with this server |
| Subject Alternative Name (SAN) | www.example.com, example.com | That the site name you typed is listed (browsers use SAN, not the old CN field) |
| Key usage / extended key usage | digitalSignature; serverAuth | What the key may be used for |
| Basic constraints | CA:TRUE or CA:FALSE | Whether this certificate may sign other certificates |
| CA's signature | (bytes) | That the CA really issued it and nobody changed any field |

**Important:** a certificate contains the **public key only**. The private key is never in the certificate. A certificate is **public** information and may be sent to anyone.

### Why does the CA's signature protect every field?
The CA signs the hash of all the other fields. If an attacker changes the subject from `bank.com` to `evil.com`, or extends the expiry date, the hash changes and the CA's signature no longer verifies. That is why an attacker cannot simply edit a certificate.

## 5.6 Certificate Types
- **DV** (Domain Validated), **OV** (Organisation Validated), **EV** (Extended Validation).
- **Wildcard** (`*.example.com`), **multi-domain/SAN**, **self-signed**, **code-signing**, **client certificates**.

### Validation levels compared
| Type | What the CA checks | Speed / cost | Typical use |
|---|---|---|---|
| **DV** | Only that the requester controls the domain (DNS record, file on the site, or email) | Minutes, often free (e.g. automated CAs) | Blogs, most websites |
| **OV** | Domain **and** that the organisation legally exists | Days | Company sites |
| **EV** | Strict checks of the organisation's legal, physical and operational existence | Longest, most expensive | Banks, large businesses |

All three give the **same encryption strength**. The difference is only **how much identity checking** the CA did. A phishing site can have a perfectly valid DV certificate: the padlock means "the connection is encrypted to this domain", not "this site is honest".

### Worked example: does the wildcard match?
A wildcard `*` stands for **exactly one** label (the part between two dots).

| Certificate | Name visited | Match? | Reason |
|---|---|---|---|
| `*.example.com` | www.example.com | Yes | `*` = www |
| `*.example.com` | mail.example.com | Yes | `*` = mail |
| `*.example.com` | example.com | **No** | No label for `*` to stand for; list `example.com` in the SAN as well |
| `*.example.com` | a.b.example.com | **No** | `*` covers one label, not two |
| `*.example.com` | www.example.org | **No** | Different domain |

A **multi-domain (SAN)** certificate instead lists several exact names, for example `example.com`, `www.example.com`, `shop.example.net`, in one certificate.

### The other types
- **Self-signed:** the subject and the issuer are the same, signed with its own private key. Fine for testing or internal labs; browsers warn because no trusted CA vouches for it. (Root CA certificates are self-signed too, but they are already in the trust store.)
- **Code-signing:** used by software publishers to sign programs and updates. The OS can show "Verified publisher" and detect tampering.
- **Client certificate:** identifies a **user or device** to a server (instead of the server to the user), for example in **mutual TLS** or a company VPN.

## 5.7 Chain of Trust
**Root CA** (self-signed, in the OS/browser trust store) → **Intermediate CA** → **End-entity (server) certificate**. A browser validates each signature up the chain to a trusted root.

### Why have intermediates?
The root CA's private key is the most valuable key in the system. If it leaks, every certificate under it becomes untrustworthy and every browser must be updated. So the root key is kept **offline** (in a locked hardware security module) and used only to sign a few intermediate CAs. The intermediates do the daily signing. If an intermediate is compromised, only it is revoked; the root stays safe.

### Worked example: validating a chain step by step
The server sends: `www.shop.pk` certificate (issued by "Shop Intermediate CA") + the intermediate's certificate (issued by "Global Root CA").

| Step | Check | Using |
|---|---|---|
| 1 | Is the server certificate's signature valid? | The **intermediate's public key** |
| 2 | Is the intermediate's signature valid? | The **root's public key** |
| 3 | Is "Global Root CA" in my trust store? | The OS/browser trust store |
| 4 | Are all certificates inside their validity dates? | Today's date |
| 5 | Does `www.shop.pk` appear in the server certificate's SAN? | The name in the address bar |
| 6 | Is the intermediate allowed to sign certificates (CA:TRUE)? | Basic constraints extension |
| 7 | Has any certificate been revoked? | CRL or OCSP (5.8) |

All seven pass → padlock. Any one fails → warning. Notice that each certificate is verified with the public key of the **one above it**, and the root is trusted simply because it is **already installed**, not because of a signature.

### Worked example: diagnose the browser warning
| What went wrong | Which check fails |
|---|---|
| The certificate ended last week | Validity period (expired) |
| Certificate is for `shop.pk`, you visited `pay.shop.pk` | Name / SAN mismatch |
| Server forgot to send the intermediate certificate | Chain cannot be built to a root ("unknown issuer") |
| Certificate is self-signed | Issuer is not a trusted root |
| Private key was stolen, CA revoked the certificate | Revocation status |
| Attacker on public Wi-Fi presents his own certificate for your bank | Chain does not lead to a trusted root (or name mismatch) |

## 5.8 Revocation
- **CRL** (Certificate Revocation List): periodically published list of revoked serial numbers.
- **OCSP** (Online Certificate Status Protocol): real-time status query; **OCSP stapling** lets the server attach the response.

### Why is revocation needed?
A certificate is valid until its "not after" date. If the private key is stolen in March and the certificate expires in December, the thief could impersonate the site for nine months. Revocation lets the CA say "stop trusting serial number X now".

### CRL vs OCSP vs stapling
| | CRL | OCSP | OCSP stapling |
|---|---|---|---|
| How | Download a signed list of revoked serials | Ask the CA's responder "is serial X good?" | Server fetches a signed OCSP answer and sends it in the TLS handshake |
| Freshness | Only as fresh as the last publication (hours or days) | Near real time | Fresh (answer is short-lived and signed by the CA) |
| Size | Can grow large | One small answer | One small answer |
| Privacy | Good (CA does not see which site you visit) | Weak (CA learns which sites you check) | Good (client does not contact the CA) |
| Load on CA | Low | High (one query per visit) | Low (one query per server, cached) |

**Why stapling is trusted:** the stapled answer is **signed by the CA** and has a short validity time, so the server cannot fake a "good" answer for a revoked certificate.

*Analogy: a CRL is a printed list of stolen credit cards handed to shops every morning. OCSP is the shop phoning the bank for every card. Stapling is the customer bringing a fresh, signed "card is OK" note from the bank.*

## 5.9 SSL/TLS Overview
- **TLS** (successor to SSL; SSL is deprecated) secures data in transit; used in **HTTPS** (port 443).
- Simplified handshake: ClientHello → ServerHello + certificate → client verifies certificate → key exchange (ECDHE) → **session keys** derived → encrypted communication with symmetric crypto (AES-GCM/ChaCha20).
- TLS 1.3 is the current version; it removes weak algorithms and shortens the handshake.
- **Perfect forward secrecy (PFS)**: compromise of a long-term key does not expose past sessions (via ephemeral DH).

### Why mix asymmetric and symmetric crypto?
Public-key operations are slow; symmetric ciphers like AES are fast. TLS uses each where it is best:
- **Certificate + signature** (asymmetric): proves the server's identity.
- **ECDHE** (asymmetric key exchange): both sides agree on a shared secret without sending it.
- **AES-GCM / ChaCha20** (symmetric): encrypts all the actual data, fast, and also checks its integrity.

### Worked example: the handshake, traced
| Step | Message | What it achieves |
|---|---|---|
| 1 | ClientHello: supported versions, cipher suites, client's ECDHE share | Starts negotiation |
| 2 | ServerHello: chosen cipher suite, server's ECDHE share | Both can now compute the shared secret |
| 3 | Server sends its **certificate** (and chain) | Gives its public key, vouched for by a CA |
| 4 | Server signs the handshake transcript with its **private key** (CertificateVerify in TLS 1.3) | Proves it really owns the certificate's key |
| 5 | Client verifies the chain (5.7) and the signature | Authenticates the server, blocks MITM |
| 6 | Both derive **session keys** from the ECDHE secret | Fresh keys for this connection only |
| 7 | Application data encrypted with AES-GCM or ChaCha20 | Confidentiality + integrity of the data |

In TLS 1.3 the full handshake takes **one round trip** (TLS 1.2 needed two), and old weak options (RSA key transport, RC4, MD5, SHA-1 in signatures, CBC modes) were removed.

### Worked example: why PFS matters
A spy records all encrypted traffic to a bank for a year. Then the bank's server is hacked and its long-term private key is stolen.
- **Without PFS** (old RSA key transport): the session secret was encrypted with the server's RSA public key. With the stolen private key, the spy decrypts every recorded session.
- **With PFS** (ephemeral ECDHE): each session used a fresh, random DH key that was deleted afterwards. The stolen long-term key was only used to **sign**, never to protect the session secret. The recorded sessions stay secret.

The certificate's key **authenticates**; the ephemeral DH keys **protect the session**. Separating these two jobs is what gives forward secrecy.

## 5.10 Other Related Technologies
- **PGP/GPG**: email encryption using a **web of trust** rather than CAs.
- **S/MIME**: email security using X.509 certificates.
- **Code signing**: proves software authorship and integrity.

### Web of trust vs CA model
| | CA model (X.509, S/MIME, TLS) | Web of trust (PGP/GPG) |
|---|---|---|
| Who vouches for a key | A few trusted CAs | Ordinary users sign each other's keys |
| Trust decision | Made by browser/OS vendors (trust store) | Made by each user |
| Strength | Works at internet scale, automatic | No central point of failure |
| Weakness | One bad CA can mis-issue for any domain | Hard for non-experts, trust paths may be missing |

### Worked example: code signing in practice
1. A developer builds `setup.exe` and signs its hash with the private key of their code-signing certificate.
2. An attacker on a mirror site adds malware to the file.
3. The user's OS hashes the downloaded file; the hash no longer matches the signed hash, so the OS warns "unknown publisher" or blocks it.
4. If the developer's **private key** were stolen instead, the attacker could sign malware that looks genuine. That is why signing keys are kept in hardware tokens and why stolen keys must be revoked at once.

A **timestamp** from a timestamp authority, added at signing time, proves the code was signed while the certificate was valid, so the signature can still be accepted after the certificate expires.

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

## 5.12 Common Mistakes to Avoid
1. **"Signatures use the receiver's key."** No. Signing uses the **sender's private** key; verifying uses the **sender's public** key. The receiver's keys are for encryption.
2. **"A signed message is secret."** No. A signature gives integrity, authenticity and non-repudiation, **not confidentiality**. Encrypt as well if it must be secret.
3. **"A hash proves who sent it."** A plain hash has no key; anyone can recompute it. It only detects accidental change.
4. **"HMAC gives non-repudiation."** It cannot: both sides share the key, so either could have made the tag.
5. **"Hashing is encryption."** There is no key and no decryption; a hash is one-way.
6. **"The certificate contains the private key."** It contains only the **public key**, plus identity details and the CA's signature.
7. **"The CA encrypts my traffic."** The CA only vouches for the name–key binding. The CA is not part of the connection at all.
8. **"Padlock = safe, honest site."** A padlock means the connection is encrypted to *that* domain. Phishing sites can have valid DV certificates.
9. **"\*.example.com covers example.com and a.b.example.com."** A wildcard covers exactly one label, so neither is covered.
10. **"Expired and revoked are the same."** Expired = its time ran out naturally. Revoked = the CA withdrew it early (for example, a stolen key). CRL/OCSP are for revocation.
11. **"Birthday attack needs 2^n tries."** For collisions it is about **2^(n/2)**; 2^n is for finding a pre-image.
12. **"The root CA is trusted because someone signed it."** The root is self-signed; it is trusted because it is **pre-installed** in the trust store.
13. **"PFS means the key never expires."** PFS means stealing the long-term key later does **not** reveal *past* sessions, thanks to ephemeral DH keys.

## 5.13 Check Yourself
1. Sara signs a file and sends it to Hamid. Which key does Sara use, and which key does Hamid use to verify?
2. A 160-bit hash is used. About how many tries does a birthday attack need to find a collision?
3. Two branches of a company share an HMAC key. A disputed payment order arrives with a valid HMAC. Can the receiver prove in court which branch sent it? Why?
4. Using the toy key n = 33, e = 7, d = 3, sign the hash h = 2. Then verify your signature.
5. A browser visits `example.com`, but the certificate is only for `*.example.com`. Will the name check pass?
6. A server's private key leaked yesterday. The certificate is valid for 6 more months. What should happen, and how do browsers find out?

**Answers:**
1. Sara signs with her own private key. Hamid verifies with Sara's public key (usually taken from Sara's certificate).
2. About 2^(160/2) = 2^80 tries.
3. No. Both branches hold the same key, so either could have made the tag. A MAC gives integrity and authenticity but not non-repudiation. Digital signatures would be needed.
4. s = 2^3 mod 33 = 8. Verify: 8^7 mod 33. 8^2 = 64 ≡ 31 ≡ −2; 8^4 ≡ 4; 8^6 ≡ 4 x (−2) = −8; 8^7 ≡ −64 ≡ −64 + 66 = 2. It equals h = 2, so the signature is valid.
5. No. The wildcard needs exactly one label before `.example.com`. The bare domain must be listed separately in the SAN.
6. The owner must ask the CA to revoke the certificate and get a new one with a new key pair. Browsers learn of the revocation through the CA's CRL or an OCSP response (possibly stapled by the server).

## 5.14 Quick Revision Box
- **Hash:** fixed-size, one-way fingerprint → integrity only. MD5 (128, broken), SHA-1 (160, deprecated), SHA-2 and SHA-3 (secure). Hex length = bits / 4.
- **Birthday attack:** collision in about 2^(n/2) tries (SHA-256 → 2^128). Pre-image ≈ 2^n.
- **MAC/HMAC:** shared secret key → integrity + authenticity, **no** non-repudiation. HMAC = H((K ⊕ opad) ‖ H((K ⊕ ipad) ‖ M)); blocks length extension.
- **Signature:** hash, then sign with **sender's private key**; verify with **sender's public key** → authenticity + integrity + non-repudiation; **no** confidentiality. RSA, DSA, ECDSA, EdDSA (Ed25519). Signature size depends on the key, not the message.
- **Sign and encrypt:** sign with your private key, encrypt with the receiver's public key.
- **PKI:** CA issues, RA verifies identity, certificate binds public key to identity, repository + revocation. CSR carries the public key; the private key never leaves the owner.
- **X.509:** version, serial, signature algorithm, issuer, validity (not before/after), subject, subject public key, extensions (SAN, key usage, basic constraints), CA's signature.
- **Types:** DV < OV < EV (identity checking, not encryption strength); wildcard = one label; SAN = many names; self-signed; code-signing; client.
- **Chain:** root (self-signed, pre-installed) → intermediate → end-entity; each verified with the key above it; root key kept offline.
- **Revocation:** CRL (periodic list of serials), OCSP (real-time query), OCSP stapling (server attaches CA-signed answer). Expired ≠ revoked.
- **TLS:** HTTPS port 443; certificate authenticates, ECDHE agrees keys, AES-GCM/ChaCha20 encrypts data. TLS 1.3: 1-RTT, weak algorithms removed. PFS via ephemeral DH. SSL deprecated.
- **Email/code:** PGP/GPG = web of trust; S/MIME = X.509; code signing = authorship + integrity; timestamp keeps old signatures valid.

---

# 6. Authentication and Access Control

## 6.0 The Big Idea
Every secure system has to answer two questions, in this order:
1. **Who are you?** This is **authentication**. You make a claim ("I am Ayesha") and then prove it (password, token, fingerprint).
2. **What are you allowed to do?** This is **authorization**, also called **access control**. Once the system knows who you are, it checks the rules: may Ayesha read this file, delete that record, approve this payment?

A third question follows: **what did you do?** That is **accountability**, kept in logs.

Everything in this chapter fits into one of these boxes:
- **Authentication:** factors, MFA, one-time passwords, biometrics, Kerberos, RADIUS, SAML, OpenID Connect, CHAP.
- **Authorization:** DAC, MAC, RBAC, ABAC, rule-based control, formal models (Bell-LaPadula, Biba, Clark-Wilson, Chinese Wall), ACLs, capability lists, Unix permissions.
- **Attacks:** ways of cheating either box (stealing a login, replaying it, or getting more rights than you should).

> **How to study this chapter:** for every scenario, first ask "is this about proving identity or about granting rights?" Then ask "who makes the decision: the owner, a central policy, a role, or a set of attributes?" Those two questions solve most NSCT items on this topic.

## 6.1 Authentication Factors

| Factor | Category | Examples |
|---|---|---|
| **Something you know** | Knowledge | Password, PIN, security question |
| **Something you have** | Possession | Smart card, hardware token, phone/OTP, security key |
| **Something you are** | Inherence | Fingerprint, face, iris, voice |
| **Somewhere you are** | Location | GPS, IP address |
| **Something you do** | Behaviour | Typing rhythm, gait |

- **MFA** = two or more **different categories**. A password plus a security question is **not** MFA (both are knowledge).

### Why does it work like this?
Each category is stolen in a **different way**. A password is stolen by phishing or guessing. A phone or smart card must be physically taken. A fingerprint must be copied from the person's body. If two factors come from the same category, one attack (for example a phishing page) usually gets both. If they come from different categories, the attacker must succeed at two **different** kinds of attack, which is much harder.

### Analogy: a bank locker
To open a bank locker you need **your key** (something you have) **and** the bank officer must recognise **your face or signature** (something you are / do). Two keys to the same locker would not help much: a thief who steals your keyring gets both.

### Worked example: is it MFA?
Write the category next to each part, then check whether the categories differ.

| Login method | Part 1 | Part 2 | MFA? |
|---|---|---|---|
| Password + security question | Know | Know | **No** (same category) |
| Password + code from authenticator app | Know | Have (phone) | **Yes** |
| Smart card + PIN | Have | Know | **Yes** |
| Fingerprint + face scan | Are | Are | **No** |
| Smart card + hardware OTP token | Have | Have | **No** |
| Password + login only from office IP | Know | Where | **Yes** (but location is a weak factor) |

The trap in exams: "two passwords", "password + PIN", or "two biometrics" all look strong but are **one** category used twice.

## 6.2 One-Time Passwords
- **HOTP**: counter-based (RFC 4226). **TOTP**: time-based (RFC 6238), e.g. Google Authenticator.
- **FIDO2 / WebAuthn / passkeys**: public-key-based, phishing-resistant authentication.
- **SMS OTP** is weaker (SIM swapping, interception).

### How HOTP and TOTP work
Both start with a **shared secret key** that the server and the token (or phone app) both store when you enrol.

- **HOTP:** code = HMAC(secret, **counter**), cut down to 6 digits. The token adds 1 to its counter on every button press; the server keeps its own copy of the counter.
- **TOTP:** exactly the same, but the counter is the **time step** T = floor(Unix time / 30). Every 30 seconds T goes up by 1, so the code changes by itself.

So TOTP is simply "HOTP where the counter is the clock".

### Worked example: working out the TOTP time step
Unix time counts seconds since 1 January 1970. With a 30-second step:

| Unix time t | t / 30 | T = floor(t / 30) | Same code as the row above? |
|---|---|---|---|
| 90 | 3.0 | 3 | — |
| 119 | 3.97 | 3 | Yes (same T) |
| 120 | 4.0 | 4 | No (new step) |
| 125 | 4.17 | 4 | Yes |

Notice that 119 and 120 are only **1 second apart** but give different codes, while 90 and 119 are 29 seconds apart and give the same code. Codes change at the boundaries (multiples of 30), not "30 seconds after you looked". This is why servers usually also accept the code for the previous step (T − 1), to allow for typing time and small clock differences.

### Worked example: HOTP in code (Python)
```python
import hmac, hashlib, struct
def hotp(key, counter, digits=6):
    mac = hmac.new(key, struct.pack(">Q", counter), hashlib.sha1).digest()
    off = mac[-1] & 0x0F                      # dynamic truncation: pick 4 bytes
    code = struct.unpack(">I", mac[off:off+4])[0] & 0x7FFFFFFF
    return str(code % 10**digits).zfill(digits)

key = b"12345678901234567890"                 # test key from RFC 4226
print([hotp(key, c) for c in range(4)])       # ['755224', '287082', '359152', '969429']
```
Step by step for counter 1:
1. The counter 1 is packed into 8 bytes.
2. HMAC-SHA1 of those bytes with the secret gives a 20-byte value.
3. The last 4 bits of that value choose where to take 4 bytes from (dynamic truncation).
4. Those 4 bytes become a number; `% 10**6` keeps the last 6 digits: **287082**.

To turn this into TOTP, pass `int(time.time()) // 30` as the counter. At t = 59 seconds, T = 59 // 30 = 1, so the 6-digit TOTP code is the same 287082 (RFC 6238 lists the 8-digit version, 94287082).

### Worked example: an HOTP token gets out of step
The server's counter is at 100. It accepts codes for counters 101 to 110 (a "look-ahead window" of 10).
- Ali presses the button once and logs in: token counter 101, inside the window. Accepted, and the server moves to 101.
- The token then sits in Ali's bag and the button is pressed 15 times. The token is now at 116, so the next code uses 117.
- The server expects 102 to 111. 117 is outside the window, so the code is **rejected**. Ali must **resynchronise** (usually by typing two codes in a row).

TOTP tokens do not have this problem, but they have another one: if the device **clock drifts** too far, its time step no longer matches the server's.

### Why is SMS OTP weaker?
The code travels over the phone network to whatever SIM holds your number. An attacker who talks the mobile company into moving your number to their SIM (**SIM swapping**) receives your codes. SMS can also be intercepted. An authenticator app keeps the secret on your phone, so there is nothing to redirect.

### Why is FIDO2 / WebAuthn phishing-resistant?
With TOTP or SMS, the user **reads** a code and **types** it, so a fake website can collect the code and pass it to the real site within seconds (a real-time phishing proxy). With FIDO2, the security key or passkey holds a **private key** for each website. The browser tells the key which **origin** (domain) is asking, and the key signs a challenge for that origin. On a look-alike domain, the key either has no credential or signs for the wrong origin, so the real site rejects it. The user cannot be tricked into handing over something that works elsewhere.

### Analogy: a movie ticket vs. a season pass
An OTP is like a printed ticket with a number: anyone holding it at the right time gets in. A FIDO2 key is like a season pass that only works at the one cinema that issued it; showing it at a fake cinema gets the thief nothing.

## 6.3 Biometrics

| Metric | Meaning |
|---|---|
| **FAR** (False Acceptance Rate) | Imposter wrongly accepted (security risk) |
| **FRR** (False Rejection Rate) | Genuine user wrongly rejected (usability issue) |
| **EER / CER** (Equal/Crossover Error Rate) | Point where FAR = FRR; lower is better |

- Lowering the threshold lowers FRR but raises FAR, and vice versa.
- Biometrics can't be changed if compromised and raise privacy concerns.

### Why does it work like this?
A biometric reader never sees exactly the same fingerprint twice: the finger is pressed at a different angle, it is dry or wet. So the system computes a **match score** and compares it with a **threshold**.
- **Strict (high) threshold:** only very close matches pass. Impostors rarely get in (low FAR), but genuine users with a smudged finger are often rejected (high FRR).
- **Lenient (low) threshold:** almost every genuine user passes (low FRR), but some impostors pass too (high FAR).

You cannot push both errors down just by moving the threshold; you only slide along a trade-off. To reduce **both**, you need a **better sensor or algorithm**, which shows up as a **lower EER**.

### Analogy: a nightclub bouncer
A strict bouncer turns away anyone who looks slightly different from their ID photo: no fakes get in, but many real customers are annoyed (high FRR). A relaxed bouncer lets everyone in: no complaints, but fake IDs work (high FAR).

### Worked example: calculating FAR and FRR
A fingerprint system is tested with 500 impostor attempts (15 accepted) and 4,000 genuine attempts (80 rejected).
1. FAR = false acceptances / **impostor** attempts = 15 / 500 = 0.03 = **3%**.
2. FRR = false rejections / **genuine** attempts = 80 / 4,000 = 0.02 = **2%**.

Each rate is divided by its **own** group. Dividing by the total number of attempts is a common mistake.

### Worked example: finding the EER from a table

| Threshold | FAR | FRR |
|---|---|---|
| 0.50 (lenient) | 8% | 0.5% |
| 0.65 | 3% | 3% |
| 0.80 (strict) | 0.7% | 9% |

- As the threshold rises, FAR falls and FRR rises, as expected.
- FAR = FRR at threshold 0.65, so the **EER (CER) is 3%**.
- A competing product with EER 1.5% would be the more accurate one.

### Worked example: choosing a threshold for the job
| Situation | Which error is worse? | Tune for |
|---|---|---|
| Vault with nuclear material | Impostor getting in | Very low FAR (strict), accept more re-scans |
| Phone unlock for millions of users | Owner being locked out | Lower FRR (more lenient), backed by a PIN |
| Factory time-clock | Both matter a little | Near the EER |

### Worked example: errors per day
A gate has FRR 0.5% and handles 10,000 genuine scans a day: 10,000 x 0.005 = **50** workers rejected per day (helpdesk load). With FAR 0.1% and 200 impostor attempts: 200 x 0.001 = **0.2** impostors accepted per day, about one every 5 days.

### Why "can't be changed" matters
If your password leaks, you pick a new one. If a database of fingerprint templates leaks, you cannot grow new fingers. That is why biometric data needs strong protection and is often kept only on the device (as in phone face unlock), and why privacy laws treat it as sensitive.

## 6.4 Authentication Protocols and Technologies
- **Kerberos**: ticket-based, uses a **KDC** (Key Distribution Center) with **AS** (Authentication Server) and **TGS** (Ticket Granting Server); issues a **TGT**; uses symmetric keys and timestamps; port 88.
- **RADIUS / TACACS+**: centralised AAA for network access.
- **LDAP / Active Directory**: directory services.
- **SSO** (Single Sign-On): authenticate once, access many services.
- **SAML**: XML-based federated identity; **OAuth 2.0**: **authorization** (delegated access); **OpenID Connect**: **authentication** layer on OAuth 2.0.
- **CHAP/PAP**: PPP authentication (CHAP is challenge-response, PAP sends plaintext).
- **Challenge–response** and **nonces** prevent **replay attacks**.

### Worked example: a Kerberos login, step by step
Bilal logs in to his Windows domain in the morning and then opens a file share.

| Step | From → To | What is sent | What it achieves |
|---|---|---|---|
| 1 | Client → **AS** | "I am Bilal" plus a timestamp | Asks for a TGT |
| 2 | AS → Client | **TGT** (encrypted with the TGS's key) + a session key encrypted with a key derived from Bilal's password | Only the real Bilal can decrypt the session key, so the password is proven **without being sent** |
| 3 | Client → **TGS** | TGT + an authenticator (timestamp) + "I want the file server" | Asks for a service ticket |
| 4 | TGS → Client | **Service ticket** for the file server | No password needed this time |
| 5 | Client → File server | Service ticket + authenticator | Server accepts Bilal |

Later, when Bilal opens email, he repeats steps 3 to 5 with the same TGT: that is **single sign-on**.

Why the details matter:
- **The client cannot change its TGT.** It is encrypted with a key only the KDC knows, so the user name and expiry inside it cannot be edited.
- **Timestamps stop replay.** Servers accept only a small clock difference (commonly 5 minutes). A laptop whose clock is 15 minutes off will fail to log in even with the right password. Keep clocks synced with NTP.
- **Tickets expire** (often after about 10 hours), so a stolen ticket is useful only for a limited time.
- **The KDC is a single point of failure** and a high-value target. If it is down, nobody can get new tickets; if it is compromised, every key is exposed. Real networks run several domain controllers.

### Analogy: the amusement park wristband
At the gate you show your ID once and get a **wristband** (the TGT). At each ride you show the wristband to a booth and get a **ride token** (the service ticket), which you hand to the ride operator (the service). You never show your ID again that day, and the wristband stops working at closing time.

### OAuth 2.0 vs OpenID Connect vs SAML

| Standard | Answers the question | Format | Typical use |
|---|---|---|---|
| **OAuth 2.0** | "May this app call this API for the user?" (**authorization**) | Access tokens (often JSON) | A printing app reading your photos from cloud storage |
| **OpenID Connect** | "Who is this user?" (**authentication**) | Signed **ID token** (JWT) on top of OAuth 2.0 | "Sign in with Google" buttons |
| **SAML** | "Who is this user?" for web SSO between organisations | Signed **XML assertions** | Logging in once at the company identity provider, then opening a cloud HR system |

A classic design bug: an app accepts **any OAuth access token** for some API as proof that the user logged in. An access token says "the bearer may call this API", not "this person logged in to your app", so a token obtained by another app could be reused. Use an **OIDC ID token** issued for your app instead.

### RADIUS, TACACS+ and LDAP
- **RADIUS** and **TACACS+** do **AAA**: Authentication, Authorization, Accounting. Wi-Fi access points and VPN gateways forward each login to a central RADIUS server, which also records accounting data. TACACS+ is mainly used for administrators logging in to network devices.
- **LDAP / Active Directory** is the **directory**: the database of users, groups and attributes. A RADIUS server often looks users up in LDAP. LDAP is not itself an AAA protocol.

### PAP vs CHAP: a replay example
- **PAP:** the client sends the username and password **in plaintext**. Anyone sniffing the link reads the password.
- **CHAP:** the server sends a random **challenge**; the client replies with hash(challenge + shared secret). The secret never travels.

Trace an attack on CHAP:
1. Monday: server challenge = 7731; client reply = H(7731 + secret). An attacker records both.
2. Tuesday: the attacker connects and replays Monday's reply.
3. The server has sent a **new** challenge (say 4096), so it expects H(4096 + secret). Monday's reply does not match. **Replay fails.**

This is the general rule: a **fresh nonce** (number used once) in every login makes a recorded login useless.

## 6.5 Access Control Concepts
- **Subject** (user/process), **Object** (resource), **Permission/Right**.
- **Identification → Authentication → Authorization → Accountability**.

### Worked example: one login, four steps
Ayesha wants to delete a shared spreadsheet.

| Step | What happens | Question answered |
|---|---|---|
| Identification | She types the username `ayesha` | Who do you claim to be? |
| Authentication | She enters her password and taps the app prompt | Can you prove it? |
| Authorization | The system checks the file's permissions: may `ayesha` delete it? | What may you do? |
| Accountability | The log records "ayesha deleted budget.xlsx at 10:42" | What did you do? |

Here the subject is Ayesha's process, the object is the spreadsheet, and the right is "delete".

### Why shared accounts break accountability
If five admins all log in as `admin`, the log says "admin deleted the database", but not **which** person did it. Each admin needs a personal account (with extra rights through tools such as `sudo`), so every action is logged by name.

## 6.6 Access Control Models

| Model | Who decides access | Key idea |
|---|---|---|
| **DAC** (Discretionary) | Resource **owner** | Flexible; ACLs; used in Windows/Unix permissions; vulnerable to Trojans |
| **MAC** (Mandatory) | **System policy** | Security labels/clearances (Top Secret, Secret, Confidential, Unclassified); military; SELinux |
| **RBAC** (Role-Based) | **Roles** | Permissions assigned to roles, users to roles; scales well in organisations |
| **ABAC** (Attribute-Based) | **Attributes/policies** | Rules based on user, resource, environment attributes (time, location) |
| **Rule-Based** | Predefined rules | E.g. firewall rules, time-of-day restrictions |

### Why is DAC vulnerable to Trojans?
In DAC the owner can share anything they own, and every program the owner runs acts **as the owner**. If Sara runs a game that secretly contains a Trojan, the Trojan can copy Sara's files to a public folder or add the attacker to their ACLs. The system sees this as Sara's own choice. Under MAC, labels are set by the system policy, so even Sara's own programs cannot move Secret data into an Unclassified place.

### Worked example: which model fits?

| Scenario | Model | Clue |
|---|---|---|
| A student shares a Google Doc with two friends | DAC | The owner decides |
| An army system: a Secret-cleared officer cannot open Top Secret files | MAC | Labels and clearances set centrally |
| A hospital: every nurse gets the "Nurse" permissions on day one | RBAC | Permissions follow the job |
| Doctors may open records only on shift, from the hospital network, for their own ward | ABAC | User + resource + environment attributes |
| No logins for anyone between 11 pm and 6 am | Rule-based | One fixed rule for everyone |

### Worked example: why RBAC scales
A firm has 200 staff in 4 job types; each job type needs the same 25 permissions.
1. **Direct grants:** 200 users x 25 permissions = **5,000** assignments.
2. **RBAC:** 4 roles x 25 permissions = 100 role-permission links, plus 200 user-role links = **300** assignments.
3. When a new teller joins, RBAC needs **one** new link (user → Teller role) instead of 25 grants. When the bank adds a permission for all tellers, it changes **one** role instead of 50 users.

### Analogy: staff keycards
DAC is like each office owner handing out copies of their own key. RBAC is like the reception desk programming your keycard as "Accounts staff", which opens exactly the accounts rooms. ABAC is a smart card that also checks the time and which building you are in.

## 6.7 Formal Security Models

| Model | Focus | Rules |
|---|---|---|
| **Bell–LaPadula** | **Confidentiality** | **No read up** (simple security), **no write down** (*-property) |
| **Biba** | **Integrity** | **No read down**, **no write up** |
| **Clark–Wilson** | Integrity (commercial) | Well-formed transactions, separation of duties |
| **Chinese Wall (Brewer–Nash)** | Conflict of interest | Access changes dynamically based on past access |

### Why are the rules like this?
- **Bell-LaPadula** wants secrets to stay up. Reading up would let a low person see a secret. Writing down would let a high person (or a Trojan running as them) copy a secret into a low file. So both are blocked. Reading down and writing up are harmless to secrecy.
- **Biba** wants dirt to stay down. Reading down would let a trusted process take in untrusted data and spread errors. Writing up would let an untrusted subject corrupt trusted data. So Biba is Bell-LaPadula **turned upside down**.

Memory trick: **BLP = "secrets don't fall"** (no read up, no write down). **Biba = "mud doesn't rise"** (no read down, no write up).

### Worked example: a Bell-LaPadula grid
Levels: Unclassified (U) < Confidential (C) < Secret (S) < Top Secret (TS). The subject is cleared **Secret**.

| Object | Read? | Write? | Reason |
|---|---|---|---|
| TS | No | Yes | Read up blocked; write up allowed |
| S | Yes | Yes | Same level |
| C | Yes | No | Read down allowed; write down blocked (*-property) |
| U | Yes | No | Same reason |

Under **Biba** with the same levels used as integrity levels, flip the table: a Secret subject could read TS and S, write S, C and U.

### Worked example: the rules in code (Python)
```python
L = {"U": 0, "C": 1, "S": 2, "TS": 3}
def blp(subj, obj, op):
    if op == "read":  return L[subj] >= L[obj]   # no read up
    if op == "write": return L[subj] <= L[obj]   # no write down

print(blp("S", "TS", "read"))    # False (2 >= 3 fails)
print(blp("S", "TS", "write"))   # True  (2 <= 3)
print(blp("C", "U", "read"))     # True  (1 >= 0)
```
For Biba, simply swap the two comparisons: read needs subject <= object, write needs subject >= object.

### Worked example: the Chinese Wall
Conflict classes: Banks {A, B}, Oil {X, Y}, Telecom {T}. A consultant starts with no history.
1. She reads Bank A. Now **B is blocked** (same class as A).
2. She reads Oil X. Now **Y is blocked**.
3. She can still access **A, X and T**. Telecom is untouched, so she may later choose T.

The rights change with her **history**, which is what makes the model dynamic. It is used by consultancies, auditors and law firms.

### Clark-Wilson in plain words
Important data (account balances) may change **only** through approved programs (**well-formed transactions**) that check each change, and the steps are split between people (**separation of duties**): one clerk enters a transfer, another approves it. Users never edit the data directly.

## 6.8 Implementation Mechanisms
- **ACL** (Access Control List): list attached to an object stating who can do what.
- **Capability list**: list attached to a subject stating what objects it can access.
- **Access control matrix**: subjects × objects.
- **Unix permissions**: rwx for owner/group/others; e.g. `chmod 754` = rwx r-x r--.
- **Principle of least privilege**, **separation of duties**, **job rotation**, **need-to-know**.

### Worked example: one matrix, two views

| Subject \ Object | F1 | F2 |
|---|---|---|
| Ali | read, write | read |
| Sara | — | read, write |
| Omar | read | — |

- **ACL of F2** (read the F2 **column**): Ali: read; Sara: read, write. Omar is not listed.
- **Capability list of Sara** (read the Sara **row**): F2: read, write.

Real systems do not store the whole matrix. A university with 30,000 users and 2 million files would need 30,000 x 2,000,000 = 60 billion cells, almost all empty. Storing only the filled cells, by column (ACLs) or by row (capabilities), saves the space.

ACLs make it easy to answer "who can access this file?" and to revoke access to one file. Capability lists make it easy to answer "what can this user access?".

### Worked example: chmod numbers, digit by digit
Each digit is the sum of r = 4, w = 2, x = 1, in the order owner, group, others.

| Mode | Owner | Group | Others | ls shows |
|---|---|---|---|---|
| 754 | 7 = 4+2+1 = rwx | 5 = 4+1 = r-x | 4 = r-- | `-rwxr-xr--` |
| 640 | 6 = 4+2 = rw- | 4 = r-- | 0 = --- | `-rw-r-----` |
| 751 | 7 = rwx | 5 = r-x | 1 = --x | `-rwxr-x--x` |
| 644 | 6 = rw- | 4 = r-- | 4 = r-- | `-rw-r--r--` |

Going the other way, rwxr-x--- is 7, 5, 0 = **750**.

Python can show this for you:
```python
import stat
print(stat.filemode(0o100754))   # -rwxr-xr--  (0o100000 means "regular file")
```

A dangerous case: a nightly backup script run by **root** with mode **777** (rwxrwxrwx). Any user can add a line to it, and that line will run as root. A safer mode is 700 or 750.

### DAC and MAC together: SELinux
On SELinux, an access must pass **both** the normal Unix permission bits (DAC) **and** the label-based policy (MAC). A file owner can `chmod 777` a file, yet the web server process may still be denied, because the MAC policy says that process type may not read that file type. The owner controls DAC but cannot override MAC.

### The four principles, side by side

| Principle | Meaning | Example |
|---|---|---|
| Least privilege | Give only the rights the job needs | A web app's database account can SELECT and INSERT, not DROP tables |
| Separation of duties | Split a sensitive task between people | The clerk who adds a supplier cannot approve payments to it |
| Job rotation | Move people between duties (and enforce leave) | A replacement clerk notices a hidden scheme |
| Need-to-know | See only the information your task needs | A Secret-cleared officer still cannot read every Secret file |

## 6.9 Common Attacks on Authentication
Brute force, dictionary, **replay**, **session hijacking**, **pass-the-hash**, **man-in-the-middle**, **phishing**, **keylogging**, **privilege escalation** (vertical = gaining higher rights; horizontal = accessing peer accounts).

### Attack and defence table

| Attack | What the attacker does | Main defence |
|---|---|---|
| Brute force | Tries every combination | Lockout or throttling, long passwords, MFA |
| Dictionary | Tries common words and leaked passwords | Block common passwords, MFA |
| Replay | Resends a captured login message | Nonces, challenge-response, timestamps (Kerberos) |
| Session hijacking | Steals a session cookie or token | HTTPS, Secure and HttpOnly cookies, short sessions |
| Pass-the-hash | Logs in with a stolen password hash, no cracking needed | Protect credentials in memory, limit admin logins, Kerberos + MFA |
| Man-in-the-middle | Sits between user and server, reading or changing traffic | TLS with certificate checks, mutual authentication |
| Phishing | Tricks the user into typing secrets on a fake site | FIDO2/WebAuthn, user training |
| Keylogging | Records keystrokes on an infected machine | Anti-malware, MFA with a possession factor |
| Privilege escalation | Gets more rights than intended | Server-side authorization checks, least privilege |

### Worked example: horizontal or vertical?
- A customer changes `/orders?id=1001` to `/orders?id=1002` and sees another customer's order. Same level, peer's data: **horizontal**. Fix: the server checks that the order belongs to the logged-in user.
- A normal user calls `/admin/deleteUser` directly. The button was hidden in the page, but the server never checked the role. Gains admin power: **vertical**. Fix: check the role **on the server** for every request; hiding a button is not access control.

### Why a strong password does not stop pass-the-hash
With NTLM, the server checks a response computed **from the hash**. Whoever holds the hash can produce that response. Password strength only makes **cracking** slow, and in pass-the-hash nothing is cracked.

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

## 6.11 Common Mistakes to Avoid
1. **Counting prompts instead of categories.** Password + security question is one factor twice, not MFA.
2. **Mixing up HOTP and TOTP.** HOTP = counter (button presses); TOTP = time step (30 seconds).
3. **Dividing FAR or FRR by the wrong group.** FAR uses impostor attempts; FRR uses genuine attempts.
4. **Thinking a threshold change can reduce both errors.** It only trades one for the other; a lower EER needs a better system.
5. **Swapping the Bell-LaPadula and Biba rules.** BLP: no read up, no write down (secrecy). Biba: no read down, no write up (integrity).
6. **Calling OAuth 2.0 an authentication protocol.** OAuth is authorization; OpenID Connect adds authentication.
7. **Mixing up ACLs and capability lists.** ACL is stored with the object (a column); a capability list is stored with the subject (a row).
8. **Reading chmod digits in the wrong order or with wrong values.** Order is owner, group, others; r = 4, w = 2, x = 1.
9. **Treating a hidden button as access control.** Authorization must be checked on the server.
10. **Confusing horizontal and vertical escalation.** Horizontal = a peer's data at the same level; vertical = higher rights.
11. **Thinking Kerberos uses public-key certificates.** Classic Kerberos uses symmetric keys, tickets and timestamps (port 88).
12. **Forgetting that a strong password does not help against replay or pass-the-hash.** The attacker reuses a valid message or hash; nothing is guessed.

## 6.12 Check Yourself
1. A login asks for a password and then a 6-digit code from an authenticator app on the phone. Is this MFA? Which categories are used?
2. Which chmod number gives rwxr-x--- ?
3. In a test, 400 impostor attempts gave 8 false acceptances. What is the FAR?
4. Under Bell-LaPadula, may a Secret-cleared subject write to a Confidential file? Which rule decides?
5. With a 30-second TOTP step, what is the time step T at Unix time 125? Would a code made at time 119 still match?
6. A consultant has read Bank A and Oil X files (classes: Banks {A, B}, Oil {X, Y}, Telecom {T}). May she now read Bank B? Telecom T?

**Answers:**
1. Yes. The password is something you know and the phone app code is something you have: two different categories.
2. Owner rwx = 7, group r-x = 5, others --- = 0, so **750**.
3. FAR = 8 / 400 = 0.02 = **2%**.
4. No. Confidential is lower than Secret, so it is a write down, which the *-property forbids.
5. T = floor(125 / 30) = 4. At 119, T = floor(119 / 30) = 3, so the code is different (unless the server also accepts the previous step).
6. Bank B: no, it is in the same conflict class as Bank A. Telecom T: yes, she has not accessed that class yet.

## 6.13 Quick Revision Box
- **Factors:** know (password, PIN), have (card, token, phone, security key), are (fingerprint, face, iris, voice), where (GPS, IP), do (typing rhythm, gait). **MFA = different categories.**
- **OTP:** HOTP = HMAC(secret, counter), RFC 4226; TOTP = HOTP with counter = floor(time / 30), RFC 6238. HOTP can fall out of its look-ahead window; TOTP suffers clock drift. SMS OTP is weak (SIM swap, interception). FIDO2/WebAuthn/passkeys = public-key, origin-bound, phishing-resistant.
- **Biometrics:** FAR = impostors accepted / impostor attempts (security); FRR = genuine rejected / genuine attempts (usability); EER/CER where FAR = FRR, lower is better. Stricter threshold → FAR down, FRR up. Biometrics cannot be changed if leaked.
- **Kerberos:** KDC = AS + TGS; AS gives TGT, TGS gives service tickets; symmetric keys + timestamps (about 5 minutes skew); port 88; password never sent; KDC is a single point of failure.
- **Other protocols:** RADIUS/TACACS+ = AAA for network access; LDAP/AD = directory; SSO = log in once; SAML = XML assertions; OAuth 2.0 = authorization; OIDC = authentication on OAuth; PAP = plaintext, CHAP = challenge-response; nonces stop replay.
- **IAAA:** Identification → Authentication → Authorization → Accountability. Shared accounts destroy accountability.
- **Models:** DAC = owner (Trojan risk); MAC = labels/policy (military, SELinux); RBAC = roles (scales: 5,000 grants become 300); ABAC = attributes incl. time and location; rule-based = fixed rules for everyone.
- **Formal:** BLP = confidentiality, no read up, no write down. Biba = integrity, no read down, no write up. Clark-Wilson = well-formed transactions + separation of duties. Chinese Wall = conflict classes, history-based.
- **Mechanisms:** ACL = column, stored with object; capability = row, stored with subject; matrix = subjects × objects (sparse). chmod: r = 4, w = 2, x = 1; 754 = rwxr-xr--, 640 = rw-r-----. Never 777 on files run by root.
- **Principles:** least privilege, separation of duties, job rotation, need-to-know.
- **Attacks:** brute force, dictionary, replay, session hijacking, pass-the-hash, MITM, phishing, keylogging, privilege escalation (vertical = higher rights; horizontal = peer accounts).

---

# 7. Software Vulnerabilities

## 7.0 The Big Idea
A **vulnerability** is a weakness in software that lets someone make the program do something its designer never intended. Almost every vulnerability in this chapter comes from one root cause:

> **The program trusted data it should have checked.**

- A buffer overflow happens when the program trusts that the input will fit.
- SQL injection happens when the program trusts that the input is only data, not code.
- XSS happens when the program trusts that text it shows to users is harmless.
- CSRF happens when the server trusts that every request carrying the user's cookie was really meant by the user.
- A race condition happens when the program trusts that nothing changes between "check" and "use".

So the NSCT questions on this topic usually ask two things: **which weakness is this?** and **which defence stops it at the root?** Learn to spot the trusted data, and both answers come quickly.

> **How to study this chapter:** for each worked example, cover the answer and ask yourself "what did the program trust, and which defence removes that trust?" Then check.

> **Note:** the code in this chapter is a small classroom example to show how a defence works. It is not a recipe for attacking real systems.

### The main vulnerabilities at a glance
| Vulnerability | What is trusted | Root-cause defence |
|---|---|---|
| Buffer overflow | Input length | Bounds checking, safe functions, memory-safe languages |
| Integer overflow | Arithmetic result fits the type | Check before calculating, use wider types |
| Format string | User text is not a format | Always use a fixed format: `printf("%s", s)` |
| SQL injection | Input is only data | Parameterised queries / prepared statements |
| XSS | Displayed text is harmless | Output encoding/escaping, CSP |
| CSRF | Cookie means "user meant it" | Anti-CSRF token, SameSite cookies |
| Path traversal | File name stays inside a folder | Canonicalise the path, then check it, or use an allow-list of IDs |
| IDOR | User only asks for their own object | Server-side ownership (access control) check |
| TOCTOU race | State does not change between check and use | Atomic operations, locks |

## 7.1 Why Vulnerabilities Exist
Poor input validation, unsafe languages (C/C++ without bounds checking), complexity, bad configuration, legacy code, rushed development, trust in user input.

### Why does it work like this?
Programmers write code for the **expected** input: a name of 20 letters, a number between 1 and 100. Attackers send the **unexpected** input: 5,000 letters, a negative number, a quote mark, a `<script>` tag. If the code never checks, the unexpected input follows a path nobody tested.

Each cause in the list makes this more likely:
| Cause | How it creates vulnerabilities |
|---|---|
| Poor input validation | Unexpected input reaches parts of the code that assume it is safe |
| Unsafe languages (C/C++) | The language does not stop you writing past the end of an array |
| Complexity | More code and more features mean more places for mistakes |
| Bad configuration | Default passwords, debug mode left on, open admin pages |
| Legacy code | Written before modern attacks were known; hard to change |
| Rushed development | Security testing and review are skipped to meet deadlines |
| Trust in user input | Anything the user controls (forms, URLs, cookies, headers, files) can be forged |

### Analogy: the guard who only checks the front door
A building guard checks everyone at the front door, but the back door, the windows and the delivery entrance are open. An attacker does not need to beat the guard; they just use another way in. Software is the same: **every** input path (form fields, URL parameters, cookies, HTTP headers, uploaded files, API calls) must be validated, not just the obvious one.

## 7.2 Memory Corruption Vulnerabilities

### Buffer Overflow
- Writing more data than a buffer can hold, overwriting adjacent memory.
- **Stack overflow**: overwrites the **return address** so execution jumps to attacker code (**shellcode**).
- **Heap overflow**: corrupts dynamically allocated memory.
- Unsafe C functions: `gets()`, `strcpy()`, `strcat()`, `sprintf()`, `scanf("%s")`.
- Safer: `fgets()`, `strncpy()`, `snprintf()`, bounds checking, memory-safe languages (Rust, Java, Python).

### Why does it work like this?
In C, an array is just a block of memory with a starting address. `strcpy(dest, src)` copies bytes until it finds the `'\0'` at the end of `src`. It never asks "how big is `dest`?" because C does not store that information with the array. So if `src` is longer than `dest`, the copy keeps going into whatever memory comes next.

On the stack, the memory right after a function's local buffers holds saved information, including the **return address**: the place the CPU jumps back to when the function ends. Overwrite that, and you change where the program goes next.

### Worked example: what sits next to the buffer (simplified stack)
```c
void greet(const char *name) {
    char buf[8];          /* room for 7 letters + '\0' */
    strcpy(buf, name);    /* UNSAFE: no length check   */
    printf("Hi %s\n", buf);
}
```
A simplified picture of `greet`'s stack frame (real layouts vary by compiler):

| Memory (low to high address) | Contents |
|---|---|
| `buf[0]` ... `buf[7]` | 8 bytes for the name |
| saved frame pointer | 8 bytes (on a 64-bit system) |
| **return address** | 8 bytes: where to go after `greet` returns |

Trace the copy for different inputs:
| Input `name` | Bytes copied (with `'\0'`) | What happens |
|---|---|---|
| `"Ali"` | 4 | Fits. Safe. |
| `"Ayesha12"` | 9 | 1 byte past `buf`: already overflowing into saved data |
| 24 characters | 25 | Past `buf` (8) and the saved frame pointer (8), into the return address |

Key fact: an 8-byte buffer holds at most **7 visible characters** plus the terminating `'\0'`. An 8-character string already overflows by one byte. This "forgot the `'\0'`" mistake is called an **off-by-one** error.

### Worked example: the safe version
```c
void greet_safe(const char *name) {
    char buf[8];
    snprintf(buf, sizeof buf, "%s", name);   /* writes at most 7 chars + '\0' */
    printf("Hi %s\n", buf);
}
```
For input `"Ayesha12"`, `snprintf` writes `"Ayesha1"` and the `'\0'`. The extra character is dropped (**truncated**), but nothing outside `buf` is touched.

Reading input safely:
```c
char line[16];
fgets(line, sizeof line, stdin);   /* reads at most 15 chars + '\0' */
```
`gets(line)` has **no size parameter at all**, so there is no way to use it safely. It was removed from the C standard in C11.

### Unsafe vs safer functions
| Unsafe | Why unsafe | Safer choice | What the safer one adds |
|---|---|---|---|
| `gets(buf)` | No size limit at all | `fgets(buf, size, stdin)` | A maximum size |
| `strcpy(d, s)` | Copies until `'\0'`, ignores size of `d` | `strncpy` / `snprintf` | A maximum size |
| `strcat(d, s)` | Appends without checking space left | `strncat` / `snprintf` | A maximum size |
| `sprintf(buf, ...)` | Output length not limited | `snprintf(buf, size, ...)` | A maximum size |
| `scanf("%s", buf)` | Reads a word of any length | `scanf("%15s", buf)` (width) or `fgets` | A width limit |

Note on `strncpy`: if the source is too long, it does **not** add a `'\0'`, so you must add it yourself (`d[size-1] = '\0';`). That is why many teams prefer `snprintf`.

### Analogy: pouring water into a glass
A glass holds 250 ml. If you pour 400 ml, the extra does not vanish; it spills onto the table and soaks whatever is next to the glass. Memory-safe languages are like a glass with a sensor that stops the tap when it is full (Java throws `ArrayIndexOutOfBoundsException`, Python raises `IndexError`).

### Related Issues
- **Integer overflow/underflow**: arithmetic exceeding data type limits, leading to wrong buffer sizes.
- **Format string vulnerability**: user input used as `printf` format (`%x`, `%n`) leaks or writes memory.
- **Use-after-free**, **double free**, **dangling pointer**, **null pointer dereference**.
- **Return-oriented programming (ROP)** and **return-to-libc**: reuse existing code to bypass non-executable memory.

### Worked example: integer overflow makes a tiny buffer
A program allocates memory for `count` records of 4 bytes each, using 32-bit unsigned arithmetic:
```c
uint32_t count = read_count();          /* attacker sends 1073741825 */
uint32_t size  = count * 4;             /* should be 4294967300       */
char *p = malloc(size);
```
Trace:
1. True answer: 1,073,741,825 x 4 = 4,294,967,300.
2. A 32-bit unsigned value can hold at most 2^32 - 1 = 4,294,967,295.
3. The result **wraps around**: 4,294,967,300 mod 2^32 = **4**.
4. `malloc(4)` gives a 4-byte block, but the program then writes over a billion records into it: a heap overflow.

More wrap-around results to practise:
| Type (range) | Calculation | True value | Stored value |
|---|---|---|---|
| `uint8_t` (0..255) | 250 + 10 | 260 | 4 |
| `int8_t` (-128..127) | 127 + 1 | 128 | -128 (typical; signed overflow is undefined in C) |
| `uint32_t` | 0 - 1 | -1 | 4,294,967,295 (**underflow**) |
| `uint16_t` (0..65535) | 300 x 300 | 90,000 | 24,464 |

Defence: check **before** multiplying, e.g. `if (count > SIZE_MAX / 4) reject;`, or use a function that reports overflow, or a wider type.

### Worked example: format string
```c
printf(user_text);         /* UNSAFE: user_text is treated as a format */
printf("%s", user_text);   /* SAFE: user_text is only data             */
```
If `user_text` contains `%x %x %x`, the unsafe line prints values from the stack that were never passed as arguments (a **leak**). `%n` is worse: it **writes** the number of characters printed so far into memory. The fix is one rule: **the format string must always be a constant written by the programmer.**

### The pointer bugs, side by side
| Bug | What happens | Simple fix |
|---|---|---|
| **Use-after-free** | Memory is used after `free()`; it may now belong to something else | Set the pointer to `NULL` after `free` |
| **Double free** | The same block is freed twice, corrupting the allocator's lists | Set to `NULL` after `free` (`free(NULL)` does nothing) |
| **Dangling pointer** | A pointer still holds the address of memory that is gone | Same as above; do not return addresses of local variables |
| **Null pointer dereference** | Reading/writing through `NULL` | Check the pointer before use (`if (p != NULL)`) |

```c
char *p = malloc(16);
/* ... use p ... */
free(p);
p = NULL;        /* now a later free(p) or *p is caught, not silently reused */
```

### Why do ROP and return-to-libc exist?
After DEP/NX made the stack non-executable, attackers could no longer run their own injected code there. So instead of injecting new code, they **reuse code already in the program** (a library function such as `system` in libc, or short instruction sequences called "gadgets" that end in `ret`). That is why DEP alone is not enough, and why it is paired with **ASLR**: if the attacker cannot predict where libc or the gadgets are, they cannot chain them.

### Mitigations
| Defense | Description |
|---|---|
| **Stack canaries** | Known value placed before return address; checked before return |
| **DEP / NX bit** | Marks data memory non-executable |
| **ASLR** | Randomises memory layout |
| **Safe libraries / bounds checking** | Avoid unsafe functions |
| **Code review, fuzzing, static/dynamic analysis** | Find bugs early |

### Why each mitigation works (and what it does not stop)
| Defense | Attack step it breaks | What it does NOT stop |
|---|---|---|
| Stack canary | Overwriting the return address without being noticed | Overflows that skip the canary, heap overflows, data-only attacks |
| DEP / NX | Running injected shellcode on the stack or heap | Code-reuse attacks (ROP, return-to-libc) |
| ASLR | Knowing the exact address to jump to | Attacks that first leak an address (e.g. via a format string bug) |
| Bounds checking / safe functions | The overflow itself | Logic errors, injection flaws |

Only bounds checking removes the **cause**. Canaries, DEP and ASLR are **layers** that make exploitation harder after a bug already exists. Using all of them together is **defence in depth**.

### Worked example: a stack canary, step by step
1. When `greet` starts, the program places a random secret value (the canary, say `0x5A3F...`) between `buf` and the return address.
2. A long input overflows `buf`. To reach the return address it must pass through the canary, overwriting it.
3. Just before `greet` returns, the program compares the canary with the saved secret.
4. They differ, so the program **aborts** ("stack smashing detected") instead of jumping to the corrupted return address.

The attack becomes a crash (a denial of service) instead of code execution. Because the canary is random for each run, the attacker cannot simply write the right value back.

### Analogy: the canary in the coal mine
Miners carried a canary; if the bird collapsed, they knew the air was bad before they were harmed. The stack canary is the "bird" placed next to the return address: if it is damaged, the program knows the stack is bad before it uses the return address.

## 7.3 Web Application Vulnerabilities

### SQL Injection (SQLi)
- Attacker inserts SQL code through input fields.
- Example: input `' OR '1'='1` makes a login query always true.
- Types: in-band (error/union-based), **blind** (boolean/time-based), out-of-band.
- **Defenses:** **parameterised queries / prepared statements**, stored procedures, input validation, least-privilege DB accounts, ORM, WAF.

### Why does it work like this?
When a program builds a query by **joining strings**, the database receives one piece of text and cannot tell which parts the programmer wrote and which parts came from the user. A quote mark in the input ends the programmer's string early, and whatever follows is read as SQL code.

### Worked example: tracing the classic login bypass (Python, classroom example)
```python
# UNSAFE: query built by string concatenation
q = "SELECT * FROM users WHERE name = '" + name + "' AND pw = '" + pw + "'"
```
Normal input `name = ali`, `pw = abc123`:
```sql
SELECT * FROM users WHERE name = 'ali' AND pw = 'abc123'
```
Input `pw = ' OR '1'='1` (name = ali):
```sql
SELECT * FROM users WHERE name = 'ali' AND pw = '' OR '1'='1'
```
Work out the WHERE clause. `AND` binds tighter than `OR`, so it reads:

`(name = 'ali' AND pw = '')  OR  ('1' = '1')`

| Part | Value |
|---|---|
| `name = 'ali' AND pw = ''` | false (the password is not empty) |
| `'1' = '1'` | **true** for every row |
| false OR true | **true** for every row |

Every row matches, so the login check passes without the password.

### Worked example: the fix
```python
# SAFE: parameterised query (sqlite3 uses ? placeholders)
cur.execute("SELECT * FROM users WHERE name = ? AND pw = ?", (name, pw))
```
Now the query **structure** is sent to the database first, with holes (`?`) for values. The values are sent separately and are always treated as **data**. The input `' OR '1'='1` is simply compared as a strange password that matches nobody. No quote mark in the input can change the structure, because the structure was fixed before the input arrived.

(In real systems the password column would hold a salted hash, as in Chapter 1, but the injection idea is the same.)

### The SQLi types compared
| Type | How the attacker gets results | Example sign |
|---|---|---|
| In-band, error-based | Database error messages appear on the page | Error text reveals table names |
| In-band, union-based | `UNION SELECT` adds the attacker's rows to the page output | Extra rows show up in a list |
| Blind, boolean-based | Page looks different for a true vs false condition | "Welcome" vs "Not found" |
| Blind, time-based | Response is delayed when a condition is true | Page takes 5 s longer |
| Out-of-band | Database sends data over another channel (DNS/HTTP) | Request to an outside server |

All five are stopped by the same root fix: **parameterised queries**.

### Defences ranked
| Defence | Role |
|---|---|
| Parameterised queries / prepared statements | **Primary fix**: removes the injection itself |
| Stored procedures | Safe only if they do not build SQL by concatenation inside |
| ORM | Uses parameters for you; raw-query features can still be misused |
| Input validation (allow-list) | Extra layer: e.g. an ID must be digits only |
| Least-privilege DB account | **Limits damage**: the web app cannot drop tables it does not own |
| WAF | Filters known attack patterns; can be bypassed, so it is a layer, not a fix |
| Hiding error messages | Makes error-based SQLi harder; blind SQLi still works |

### Analogy: a form with boxes
A parameterised query is like a printed bank form with boxes. Whatever the customer writes in the "Amount" box, even "and also give me the vault keys", stays in that box as an amount. String concatenation is like letting the customer write the whole instruction letter themselves.

### Cross-Site Scripting (XSS)
- Injecting malicious **JavaScript** that runs in other users' browsers.
- Types: **Stored (persistent)**, **Reflected**, **DOM-based**.
- Impact: session cookie theft, defacement, redirection.
- **Defenses:** output encoding/escaping, input validation, **Content Security Policy (CSP)**, `HttpOnly` cookies.

### Why does it work like this?
A browser cannot tell which parts of an HTML page the site's developer wrote and which parts came from another user. If a comment containing `<script>...</script>` is placed into the page unchanged, the browser runs it as part of the trusted site, with access to that site's cookies and page.

### The three XSS types compared
| Type | Where the script lives | How the victim gets it |
|---|---|---|
| **Stored (persistent)** | Saved on the server (comment, profile, forum post) | Every visitor to that page |
| **Reflected** | In the request (URL parameter, form field), echoed back once | Victim clicks a crafted link |
| **DOM-based** | Never reaches the server's HTML; page's own JavaScript writes it into the page | Client-side code (e.g. `innerHTML`) uses `location.hash` or similar |

Stored XSS is usually the most serious: one injection hits every viewer, with no link-clicking needed.

### Worked example: output encoding
The fix is to **encode** special characters when inserting text into HTML, so they display as text instead of being read as tags:
| Character | Encoded as |
|---|---|
| `<` | `&lt;` |
| `>` | `&gt;` |
| `&` | `&amp;` |
| `"` | `&quot;` |
| `'` | `&#x27;` |

Python's standard library does this:
```python
import html
print(html.escape("<script>alert(1)</script>"))
# &lt;script&gt;alert(1)&lt;/script&gt;
```
The browser shows the literal text `<script>alert(1)</script>` on screen, and runs nothing.

Encoding must match the **context**: HTML body, HTML attribute, JavaScript string and URL each have their own encoding rules. In client-side code, writing with `textContent` instead of `innerHTML` keeps text as text.

### Why the extra layers help
- **CSP** (Content Security Policy header): tells the browser which script sources are allowed. Even if a script is injected, a strict CSP (no inline scripts) stops it running. It is a **second line**, not a replacement for encoding.
- **HttpOnly cookie**: JavaScript cannot read it via `document.cookie`, so a successful XSS cannot simply copy the session cookie. It does **not** stop the XSS itself (the script can still deface the page or act in the user's session).

### Cross-Site Request Forgery (CSRF)
- Tricks an authenticated user's browser into sending an unwanted request to a site where they're logged in.
- **Defenses:** **anti-CSRF tokens**, `SameSite` cookies, re-authentication for sensitive actions.

### Why does it work like this?
Browsers automatically attach a site's cookies to every request sent to that site, no matter which page started the request. So if a user is logged in to their bank and visits a malicious page, a hidden form on that page can send a "transfer money" request to the bank, and the bank sees a valid session cookie.

### Worked example: CSRF, step by step
| Step | What happens |
|---|---|
| 1 | Sara logs in to `bank.example`; her browser stores the session cookie |
| 2 | In another tab she opens a malicious page |
| 3 | The page silently submits a form to `bank.example/transfer` |
| 4 | Her browser attaches the bank's session cookie automatically |
| 5 | Without a defence, the bank sees a valid session and runs the transfer |

Now add an **anti-CSRF token**: the bank puts a secret random token inside its own transfer form and stores it with Sara's session. At step 5 the bank checks the token. The malicious page cannot read the bank's pages (the browser's same-origin policy blocks that), so it cannot know the token. The request fails.

**SameSite** cookies (`Lax` or `Strict`) tell the browser not to send the cookie on cross-site requests, which breaks step 4. **Re-authentication** (asking for the password or an OTP again before a transfer) breaks step 5 for sensitive actions.

### XSS vs CSRF: do not mix them up
| | XSS | CSRF |
|---|---|---|
| What runs | Attacker's **script** in the victim's browser, on the real site | A **forged request** from another site |
| Trust abused | The user's trust in the site | The site's trust in the user's browser |
| Main defence | Output encoding, CSP | Anti-CSRF token, SameSite |
| Note | XSS can defeat CSRF tokens (the script runs on the real site and can read them) | |

### Others
- **Command injection**, **path/directory traversal** (`../`), **file inclusion (LFI/RFI)**, **XXE**, **insecure deserialization**, **SSRF**, **broken authentication**, **session fixation**, **clickjacking**, **open redirects**.
- **Insecure Direct Object Reference (IDOR)**: accessing objects by changing an ID in the URL.

### What each one means, in one line
| Vulnerability | What goes wrong | Main defence |
|---|---|---|
| Command injection | Input is joined into an OS shell command | Avoid the shell; pass arguments as a list; allow-list input |
| Path/directory traversal | `../` in a file name escapes the intended folder | Canonicalise the path and check it stays inside the base folder |
| LFI / RFI | App includes a local or remote file chosen by the user | Never include files from user input; use a fixed map |
| XXE | XML parser loads external entities (local files, URLs) | Disable external entities / DTDs in the parser |
| Insecure deserialization | Untrusted data is turned back into objects, which can run code | Do not deserialize untrusted data (e.g. Python `pickle`); use JSON with validation |
| SSRF | Server fetches a URL chosen by the user, reaching internal systems | Allow-list destinations; block internal address ranges |
| Broken authentication | Weak logins, no lockout, exposed session IDs | MFA, rate limiting, secure session handling |
| Session fixation | Attacker sets a session ID before the victim logs in | Issue a **new** session ID at login |
| Clickjacking | Site is shown in an invisible frame to trick clicks | `X-Frame-Options` or CSP `frame-ancestors` |
| Open redirect | `?next=` parameter sends users to any site (used in phishing) | Allow-list redirect targets or use relative paths only |
| IDOR | Changing an ID in the URL shows another user's object | Check on the server that the user owns the object |

### Worked example: path traversal, worked out with path normalisation
An app serves files from `/var/www/files/` and builds the path as `base + filename`. The user asks for `../../../etc/passwd`.

| Step | Path |
|---|---|
| Joined | `/var/www/files/../../../etc/passwd` |
| After 1st `..` | `/var/www/../../etc/passwd` |
| After 2nd `..` | `/var/../etc/passwd` |
| After 3rd `..` | `/etc/passwd` |

The final path is outside the `files` folder. Safe approach (Python):
```python
import os
BASE = os.path.realpath("/var/www/files")
def safe_path(name):
    full = os.path.realpath(os.path.join(BASE, name))
    if os.path.commonpath([full, BASE]) != BASE:
        raise ValueError("outside the allowed folder")
    return full
```
The order matters: **first** turn the path into its real, final form (canonicalise), **then** check it. Checking the raw string for `../` is not enough, because attackers use encodings like `%2e%2e%2f` or absolute paths.

### Worked example: IDOR
`/invoice?id=105` shows Ahmed's invoice. Ahmed changes it to `id=106` and sees someone else's invoice. The server checked **that** he was logged in (authentication) but not **whether invoice 106 is his** (authorisation). Fix: on every request, check on the server that the logged-in user owns or may view that object. Making IDs random or hard to guess helps a little, but it is not a fix on its own.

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

### Why does the list look like this?
OWASP (the Open Worldwide Application Security Project) ranks risks using data from real applications. Two changes from the 2017 list are often asked:
- **Broken Access Control** moved up to **number 1** because it was found in the most tested applications.
- **XSS was merged into Injection** (A03), since both are about untrusted data being treated as code.

### Mapping examples to categories
| Scenario | OWASP 2021 category |
|---|---|
| Changing `?id=106` shows another user's data (IDOR) | A01 Broken Access Control |
| Passwords stored with MD5 and no salt; site uses plain HTTP | A02 Cryptographic Failures |
| SQL injection, command injection, XSS | A03 Injection |
| Password reset that relies only on "security questions" by design | A04 Insecure Design |
| Default admin password, debug pages and stack traces shown in production | A05 Security Misconfiguration |
| App uses a library version with a known CVE | A06 Vulnerable and Outdated Components |
| No limit on login attempts; session not ended at logout | A07 Identification and Authentication Failures |
| Auto-update downloads code without checking its signature; insecure deserialization | A08 Software and Data Integrity Failures |
| Failed logins are not logged, so an attack goes unnoticed | A09 Security Logging and Monitoring Failures |
| A "fetch this URL" feature can reach internal servers | A10 SSRF |

## 7.5 Race Conditions
- **TOCTOU** (Time-Of-Check to Time-Of-Use): state changes between checking a condition and using it.
- Mitigation: atomic operations, locks, avoid separate check-then-use sequences.

### Worked example: a TOCTOU timeline
A wallet app lets a user withdraw if their balance is enough. Two withdrawal requests for Rs 800 arrive at almost the same time; the balance is Rs 1,000.

| Time | Request A | Request B | Balance |
|---|---|---|---|
| t1 | Check: 1000 >= 800? Yes | | 1000 |
| t2 | | Check: 1000 >= 800? Yes | 1000 |
| t3 | Use: balance = 1000 - 800 | | 200 |
| t4 | | Use: balance = 200 - 800 | **-600** |

Both checks passed because each looked at the balance **before** either one changed it. Rs 1,600 was paid out of a Rs 1,000 balance.

Fix: make check and update one **atomic** step, e.g. a lock around both, or a single database statement:
```sql
UPDATE wallet SET balance = balance - 800
WHERE id = 7 AND balance >= 800;
```
If the row was already reduced, the condition fails and 0 rows are updated. The check and the use can no longer be separated.

The classic file version: a privileged program checks `access("file")` (is the user allowed?) and then calls `open("file")`. Between the two calls, the attacker swaps the file for a link to a protected file. Fix: open the file once and check permissions on the opened file handle, or drop privileges before opening.

### Analogy: the parking spot
You see a free parking spot (check), drive around to reverse into it (time passes), and someone else takes it (state changed). The only fix is to "claim" it at the same moment you check it.

## 7.6 Other Concepts
- **Backdoor**, **trapdoor**, **logic bomb**, **covert channel**.
- **Privilege escalation** via software flaws.
- **Zero-day**, **N-day**, **patch management**.
- **CVE** (Common Vulnerabilities and Exposures) identifies a vulnerability; **CVSS** scores severity from 0 to 10; **NVD** is the US vulnerability database.
- **Penetration testing**, **vulnerability scanning**, **fuzzing**, **SAST** (static) vs **DAST** (dynamic) testing.

### What the terms mean
| Term | Meaning |
|---|---|
| **Backdoor / trapdoor** | A hidden way into a system that skips normal authentication (e.g. a hard-coded master password). "Trapdoor" is an older name, often for one left by a developer for testing |
| **Logic bomb** | Code that does harm when a condition is met (a date, or an employee's name removed from payroll) |
| **Covert channel** | Passing information through a path not meant for communication (e.g. timing, CPU load) |
| **Privilege escalation** | Gaining more rights than given. **Vertical**: normal user to admin. **Horizontal**: one user to another user of the same level (IDOR is horizontal) |
| **Zero-day** | A vulnerability the vendor does not yet know about, or has had "zero days" to fix: no patch exists |
| **N-day** | A vulnerability that is publicly known and usually has a patch, but systems are still unpatched |
| **Patch management** | Finding, testing, prioritising and installing updates on time |

### CVE vs CVSS vs NVD
| Name | What it is | Example |
|---|---|---|
| **CVE** | A unique ID for one publicly known vulnerability | `CVE-2021-44228` (Log4Shell) |
| **CVSS** | A score from 0.0 to 10.0 for how severe it is | 10.0 |
| **NVD** | The US government database (run by NIST) that lists CVEs with CVSS scores and details | nvd.nist.gov entry |

CVSS v3 severity bands (used by NVD):
| Score | Severity |
|---|---|
| 0.0 | None |
| 0.1 - 3.9 | Low |
| 4.0 - 6.9 | Medium |
| 7.0 - 8.9 | High |
| 9.0 - 10.0 | Critical |

### Worked example: patching by priority
A team has four open findings and can patch two this week:
| Finding | CVSS | Internet-facing? | Exploit public? |
|---|---|---|---|
| Web server RCE | 9.8 | Yes | Yes |
| Internal printer bug | 6.5 | No | No |
| VPN auth bypass | 8.8 | Yes | Yes |
| Old library, local only | 7.8 | No | No |

Patch the web server (Critical, exposed, exploit available) and the VPN (High, exposed, exploit available) first. CVSS gives the base severity, but exposure and whether an exploit exists decide the real urgency.

### Testing methods compared
| Method | How it works | Needs source code? | Runs the app? | Typical finds |
|---|---|---|---|---|
| **SAST** (static) | Reads source/binary code without running it | Yes | No | Unsafe functions, concatenated SQL, hard-coded secrets |
| **DAST** (dynamic) | Attacks the running app from outside (black box) | No | Yes | XSS, SQLi, misconfiguration seen over HTTP |
| **Fuzzing** | Sends huge numbers of random or malformed inputs and watches for crashes | No | Yes | Buffer overflows, crashes, hangs |
| **Vulnerability scanning** | Automated check against a database of **known** issues (versions, settings) | No | Yes | Missing patches, known CVEs |
| **Penetration testing** | Authorised humans try to exploit weaknesses, chaining them like a real attacker | Not always | Yes | Real impact, logic flaws scanners miss |

SAST can run early (even before the code compiles into a working app), so it fits "shift left". DAST needs a running app. A vulnerability scan only **finds** known issues; a pen test also **tries to exploit** them (with permission, in an agreed scope).

## 7.7 Secure Coding Principles
- **Validate all input** (whitelist over blacklist); **sanitise and encode output**.
- Use **least privilege**; handle errors without leaking details.
- Keep dependencies updated; avoid hard-coded secrets.
- Follow a **Secure SDLC** (threat modelling, code review, testing).

### Why whitelist beats blacklist
A **whitelist** (allow-list) says what IS allowed; a **blacklist** (deny-list) tries to list everything that is NOT allowed.

| Input check for a Pakistani mobile number | Approach | Problem |
|---|---|---|
| Block `'`, `;`, `--`, `<script>` | Blacklist | Attackers use characters or encodings you forgot (`<ScRiPt>`, `%27`) |
| Allow only `03` followed by exactly 9 digits | Whitelist | Anything else is rejected, including attacks nobody has invented yet |

You can never list every bad input, but you can describe exactly what a good input looks like.

Validation happens on the **server**. Checks in the browser (JavaScript) improve user experience, but an attacker can skip the browser and send requests directly.

### Why error messages matter
| Bad (leaks details) | Good |
|---|---|
| `SQL error near "' OR 1=1": table users, column pw` | `Something went wrong. Reference #4821.` |
| `User "ali" exists but password is wrong` | `Invalid username or password.` |

Detailed errors go to the **server log**, not to the user. The first bad message helps error-based SQLi; the second tells an attacker which usernames are real.

### Hard-coded secrets
```python
API_KEY = "sk_live_..."          # BAD: anyone with the code (or the git history) has the key
API_KEY = os.environ["API_KEY"]  # BETTER: kept outside the code, in a secret store or environment
```

### Secure SDLC: security in every phase
| Phase | Security activity |
|---|---|
| Requirements | Define security requirements (who may do what) |
| Design | **Threat modelling** (e.g. STRIDE): what can go wrong? |
| Implementation | Secure coding standards, **code review**, SAST |
| Testing | DAST, fuzzing, penetration testing |
| Deployment | Secure configuration, secrets management |
| Maintenance | Patch management, monitoring, dependency updates |

**Why "shift left"?** A flaw found in design costs far less to fix than the same flaw found after release, when code, users and data all depend on it.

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

## 7.9 Common Mistakes to Avoid
1. **Thinking input validation alone stops SQL injection.** It helps, but the primary fix is parameterised queries. Escaping quotes by hand is easy to get wrong.
2. **Calling a WAF or firewall "the fix".** A WAF filters known patterns and can be bypassed; it is an extra layer, not a cure.
3. **Mixing up XSS and CSRF.** XSS runs the attacker's script on the real site; CSRF sends a forged request from another site. Tokens stop CSRF, encoding stops XSS.
4. **Believing HttpOnly prevents XSS.** It only stops scripts reading the cookie; the injected script still runs.
5. **Believing DEP/NX stops all buffer overflow exploits.** Code-reuse (ROP, return-to-libc) gets around it; that is why ASLR and canaries are added.
6. **Forgetting the `'\0'`.** `char buf[8]` holds 7 visible characters, not 8.
7. **Thinking `strncpy` always ends the string.** It does not add `'\0'` when the source is too long.
8. **Writing `printf(user_input)`.** Always use a fixed format: `printf("%s", user_input)`.
9. **Trusting client-side checks.** JavaScript validation can be skipped; repeat every check on the server.
10. **Fixing IDOR by hiding or randomising IDs only.** The real fix is a server-side ownership check on every request.
11. **Checking `../` in the raw string for path traversal.** Canonicalise the path first, then check it stays inside the base folder.
12. **Confusing CVE, CVSS and NVD.** CVE = the ID, CVSS = the score, NVD = the database.
13. **Confusing zero-day and N-day.** Zero-day: no patch yet. N-day: known and usually patched, but not yet applied.
14. **Confusing SAST and DAST.** Static = reads code, no running. Dynamic = tests the running app from outside.
15. **Fixing a race condition with "check again".** A second check has the same gap; only an atomic operation or a lock closes it.

## 7.10 Check Yourself (answers below)
1. A function copies a user name into `char name[10]` with `strcpy`. What is the longest name (in visible characters) that fits safely, and what is the safer function to use?
2. In 32-bit unsigned arithmetic, what is stored when a program computes `count * 8` with `count = 536870913`? Why is this dangerous before `malloc`?
3. A login query is built as `"... WHERE pw = '" + pw + "'"`. The input is `' OR '1'='1`. Explain in one line why every row matches, and give the root fix.
4. A forum shows posts without encoding them, and the session cookie has the `HttpOnly` flag. Can a stored XSS still harm users? Explain.
5. A bank form includes a random hidden token tied to the session. Which attack does this stop, and why can't a malicious site copy the token?
6. A library used by your app has a CVSS score of 7.5 and a public exploit, but no vendor patch yet exists. What severity band is 7.5, and is this a zero-day or an N-day?

**Answers**
1. 9 visible characters, because the tenth byte is needed for the terminating '\0'. Use snprintf(name, sizeof name, "%s", input) or fgets for reading, which never write more than the buffer size.
2. 536,870,913 x 8 = 4,294,967,304, which is 2^32 + 8, so it wraps to 8. malloc(8) returns a tiny block, and the program then writes far more data into it, causing a heap overflow.
3. The WHERE clause becomes (pw = '') OR ('1' = '1'), and '1' = '1' is true for every row, so the whole condition is true. Root fix: parameterised queries, so input is always data and never changes the query structure.
4. Yes. HttpOnly only stops JavaScript from reading the cookie. The injected script still runs on the real site, so it can change the page, show a fake login form, or send requests in the user's session. The fix is output encoding (plus CSP).
5. It stops CSRF. The browser's same-origin policy prevents the malicious site from reading the bank's pages, so it cannot learn the secret token to put in its forged request.
6. 7.5 is High (7.0 to 8.9). Since no patch exists yet, it is treated as a zero-day; it would become an N-day once a patch is released but not yet applied everywhere.

## 7.11 Quick Revision Box
| Topic | Remember this |
|---|---|
| Root cause | Trusting input. Validate (allow-list) in, encode out |
| Buffer overflow | Data past the end of a buffer; stack overflow hits the return address |
| Unsafe C | `gets`, `strcpy`, `strcat`, `sprintf`, `scanf("%s")` |
| Safer C | `fgets`, `strncpy` (add '\0'), `snprintf`, width in `scanf("%15s")` |
| `char buf[N]` | Holds N - 1 visible characters + '\0' |
| Integer overflow | Wraps around (e.g. 2^32 + 4 becomes 4) and gives tiny buffer sizes |
| Format string | Never `printf(user)`; always `printf("%s", user)`. `%x` leaks, `%n` writes |
| Pointer bugs | Use-after-free, double free, dangling pointer: set pointer to NULL after free |
| Canary | Random value before return address; checked before return |
| DEP / NX | Data memory cannot run as code; bypassed by ROP / return-to-libc |
| ASLR | Random addresses; defeated if an address leaks |
| SQLi | Fix = parameterised queries; least privilege limits damage |
| SQLi types | In-band (error/union), blind (boolean/time), out-of-band |
| XSS | Stored, reflected, DOM-based; fix = output encoding + CSP; HttpOnly protects cookies |
| CSRF | Forged request using the victim's cookies; fix = anti-CSRF token, SameSite, re-auth |
| IDOR | Change ID in URL; fix = server-side ownership check (OWASP A01) |
| Path traversal | `../`; canonicalise then check the base folder |
| OWASP 2021 #1 | Broken Access Control (XSS now inside A03 Injection; SSRF is A10) |
| TOCTOU | Check and use separated; fix = atomic operation or lock |
| CVE / CVSS / NVD | ID / severity score 0-10 / NIST database |
| CVSS bands | Low 0.1-3.9, Medium 4.0-6.9, High 7.0-8.9, Critical 9.0-10.0 |
| Zero-day vs N-day | No patch yet vs known, patch usually exists but not applied |
| SAST vs DAST | Reads code without running vs tests running app from outside |
| Secure SDLC | Threat model in design, review + SAST in coding, DAST/fuzz/pentest in testing |

---

# 8. Malware

> **The Big Idea:** every piece of malware can be described by answering three questions: **How does it get in and spread?** (it needs a host file and a user, or it spreads by itself, or it tricks you into installing it), **What does it do once inside?** (encrypt, spy, hide, give remote control, mine coins, wait for a trigger) and **How do we stop or catch it?** (patching, least privilege, backups, signatures, behaviour monitoring). NSCT questions almost always give you a short story and ask you to name the malware, the stage of the attack, the detection method or the best control. If you can pull those three answers out of a story, you can answer most questions in seconds.

> **How to study this chapter:** for each scenario below, cover the answer and ask yourself: *how did it spread, what did it do, and what would have stopped it?* Then check.

## 8.1 Definition
**Malware** (malicious software) is software designed to damage, disrupt or gain unauthorised access to systems or data.

### Why is the definition about intent, not about code?
The same few lines of code that encrypt files can be a backup tool or ransomware. What makes software malware is **what it is designed to do** and whether the owner agreed to it. A remote-desktop tool you install for IT support is legitimate; the same remote control hidden inside a "free game" is a Trojan.

### Analogy: guests and burglars
Think of your computer as a house. Normal software is a guest you invited. Malware is anyone who gets in without your real consent: some break a window (worms using a vulnerability), some ride in on something you carried in (viruses in files), and some are invited because they wore a disguise (Trojans).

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

### Two separate questions: how it spreads and what it does
Students mix these types up because the table mixes two kinds of label. Some names describe **how the malware spreads**; others describe **what its payload does**. One sample can carry one label of each kind.

| Label describes... | Types |
|---|---|
| **How it spreads or gets in** | Virus (host file + user action), worm (by itself over the network), Trojan (disguise; user installs it), dropper/downloader (brings in other malware), drive-by download (see 8.4) |
| **What it does once inside** | Ransomware (encrypt/lock), spyware and keylogger (steal information), adware (ads), cryptojacking (mine coins), RAT and backdoor (remote access), rootkit (hide), logic/time bomb (wait for a trigger), bot (take orders from C&C), scareware (scare into paying) |

**Example:** WannaCry was **ransomware** (what it did) with a **worm** component (how it spread). A "free PDF tool" that installs a keylogger is a **Trojan** (how it got in) carrying a **keylogger** (what it does).

### Virus vs worm vs Trojan: the three-question test
These three are the most tested. Ask:

| Question | Virus | Worm | Trojan |
|---|---|---|---|
| Does it copy itself? | Yes | Yes | **No** |
| Does it need a host file? | **Yes** | No | No (it is the whole program) |
| Does it need a user action to spread? | **Yes** (someone runs the file) | **No** | Yes (someone installs it) |

### Worked example: name the malware
| Story | Spreads by | Payload | Answer |
|---|---|---|---|
| Code inserts itself into other .exe files on a shared drive; reaches a new PC only when someone runs an infected file | Host file + user | Infect more files | **Virus** |
| 40 unpatched servers infected in an hour; nobody clicked anything | Network, by itself | Spread | **Worm** |
| "Free video converter" works, but also gives a stranger full control; never copies itself | Disguise | Remote control | **Trojan / RAT** |
| Laptop CPU at 95% when idle; tab connected to a mining pool | (any) | Mining | **Cryptojacking** |
| Pop-up: "37 viruses found! Buy CleanerPro now!" but no infection | (any) | Fake alarm | **Scareware** |
| Admin's script deletes payroll tables if their account is ever disabled | Planted by insider | Wait for condition | **Logic bomb** |
| Same script, but set to fire on 1 January | Planted by insider | Wait for a date | **Time bomb** |
| Router firmware has a secret maintenance password that skips login | Built in | Hidden access | **Backdoor** |
| Thousands of routers contact one domain every 5 minutes for orders | (any) | Take commands | **Bots in a botnet** (C&C) |
| No malicious file on disk; a registry key starts PowerShell that loads code into memory | (any) | Runs from memory | **Fileless malware** |
| Tiny attachment does nothing except download a bigger program | Email | Fetch next stage | **Dropper / downloader** |

### Why do rootkits and fileless malware worry defenders so much?
Most defences assume that the operating system tells the truth and that malware is a file.
- A **rootkit** breaks the first assumption. It changes the OS (often in the kernel) so that tools like Task Manager or the antivirus are told "nothing here". The fix is to look from **outside** the infected OS, for example by booting from a clean USB drive and scanning the disk.
- **Fileless malware** breaks the second assumption. There is no malicious file to scan or hash. It uses trusted tools that are already there (PowerShell, WMI), so the defence is to watch **behaviour** (which process started which, with what command).

### Botnets: a quick capacity calculation
A botnet's power comes from numbers. Suppose **20,000 bots** each send **2 Mbps** at a website whose link is **10 Gbps**.
1. Total = 20,000 × 2 Mbps = 40,000 Mbps.
2. 1 Gbps = 1,000 Mbps, so 40,000 Mbps = **40 Gbps**.
3. 40 ÷ 10 = **4 times** the link capacity. The link is full, so real users are blocked: an **availability** attack (DDoS).

### Cryptojacking costs real money
Cryptojacking touches no data, so people think it is harmless. Work it out for **200 PCs**, each drawing an extra **60 W**, 24 hours a day for **30 days**, with electricity at **Rs 50 per kWh**:

| Step | Working | Result |
|---|---|---|
| Total extra power | 200 × 60 W = 12,000 W | 12 kW |
| Hours | 24 × 30 | 720 h |
| Energy | 12 kW × 720 h | 8,640 kWh |
| Cost | 8,640 × Rs 50 | **Rs 432,000** |

Common slip: forgetting to divide watts by 1,000 gives 8,640,000 "kWh", which is 1,000 times too big.

## 8.3 Virus Types
- **File infector**, **boot sector virus**, **macro virus** (Office documents), **multipartite**, **polymorphic** (changes its code/signature each infection), **metamorphic** (rewrites itself entirely), **stealth**, **companion**.
- Virus life cycle: **dormant → propagation → triggering → execution**.

### Each virus type in one line
| Type | Where it lives / what it does | Clue in a question |
|---|---|---|
| **File infector** | Inserts itself into executable programs | ".exe files grew in size / were modified" |
| **Boot sector** | Infects the disk's start-up code; runs before the OS | "infects USB/disk boot sector", "runs at start-up" |
| **Macro** | Lives in document macros (Word, Excel) | ".docm", "Enable Content", "Normal template" |
| **Multipartite** | Infects **more than one** kind of target (e.g. boot sector **and** files) | "both boot sector and .exe" |
| **Polymorphic** | Re-encrypts its body with a new key and mutates its small decryptor each time; **the decrypted core stays the same** | "different on disk, same code after decryption" |
| **Metamorphic** | **Rewrites its whole code** each time (reorders, swaps registers, adds junk); no constant core | "entire code rewritten, no encrypted part" |
| **Stealth** | Intercepts system calls and shows scanners the clean original file | "antivirus reads the file and sees clean bytes" |
| **Companion** | Does not change the real program; creates a look-alike file that runs first (e.g. notepad.com beside notepad.exe in old DOS/Windows) | "real file untouched, extra file with same name" |

### Polymorphic vs metamorphic: why the difference matters
- A **polymorphic** virus is like a person who wears a **different disguise** every day. Underneath, it is the same person. Scanners that let the decryptor run (emulation) and then look in memory can still recognise the real code.
- A **metamorphic** virus is like a person who has **plastic surgery** every day. There is no unchanged face underneath. Even memory scanning finds no fixed pattern, so defenders rely on behaviour.

### Worked example: why exact-hash signatures fail against variants (Python)
A simple signature scanner stores hashes of known-bad files. This sketch uses harmless byte strings to stand in for samples:

```python
import hashlib
known_bad = {hashlib.sha256(b"PAYLOAD-v1").hexdigest()}
samples = [b"PAYLOAD-v1", b"PAYLOAD-v2", b"PAYLOAD-v1 "]
for s in samples:
    print(s, hashlib.sha256(s).hexdigest() in known_bad)
```
Output:
```
b'PAYLOAD-v1' True
b'PAYLOAD-v2' False
b'PAYLOAD-v1 ' False
```
Trace: only the first sample is byte-for-byte identical to the stored one. Changing one character, or adding one space, gives a completely different SHA-256 hash. A polymorphic virus changes its bytes on every copy, so an exact-hash signature catches only the one copy it was made from.

### The virus life cycle, step by step
| Phase | What happens | Why it is in this order |
|---|---|---|
| **Dormant** | The virus sits quietly; nothing visible happens | Staying quiet avoids early detection |
| **Propagation** | It copies itself into other files or disks | Spreading **before** acting reaches more hosts |
| **Triggering** | An event activates it (a date, a count, an action) | The trigger ends the waiting period |
| **Execution** | The payload runs (deletes, displays, steals) | This is the visible damage, so it comes last |

Memory aid: **"Don't Panic, Then Explode"** (Dormant, Propagation, Triggering, Execution).

## 8.4 Infection Vectors
Email attachments and links, malicious websites (**drive-by downloads**), infected USB drives, pirated software, software vulnerabilities, **supply chain attacks**, malvertising, social engineering.

### Why each vector works
| Vector | Why it works | Main defence |
|---|---|---|
| Email attachments and links | Users trust messages that look normal | Email filtering, macro blocking, training |
| Drive-by download | Just loading a page runs exploit code against an unpatched browser; **no click needed** | Patch browsers and plugins, block risky scripts |
| Malvertising | A malicious advert is served through a **legitimate** site's ad network | Patch browsers, ad/script blocking |
| Infected USB drives | Removable media crosses even an air gap | Disable autorun, control removable media |
| Pirated software | Cracked tools often carry bundled malware | Licensed software from official sources |
| Software vulnerabilities | Worms and exploits need no user at all | Patching, segmentation |
| Supply chain attack | The trusted vendor's own update is tampered with, so it carries a **genuine signature** | Vendor security, monitoring update behaviour |
| Social engineering | People are persuaded to run or allow the malware | Awareness training, verification steps |

### Worked example: why a signed update can still be malware
In a supply chain attack (the 2020 SolarWinds incident is the famous case), attackers broke into the vendor's build system and added a backdoor to a routine update. The vendor's build process then **signed** that update with its real key.
1. Customers' systems check the signature. It is valid, because the vendor really signed it.
2. So the update installs everywhere.

**Lesson:** a code signature proves **who released** the code and that it was not changed afterwards. It does **not** prove the code is safe.

## 8.5 Advanced Persistent Threat (APT)
Long-term, targeted, stealthy intrusion, typically by well-resourced actors (nation-states). Example: **Stuxnet** (targeted industrial control systems, spread via USB and Windows zero-days).

### Reading the name
- **Advanced**: custom tools, zero-days, skilled operators.
- **Persistent**: stays for months or years, and comes back if pushed out.
- **Threat**: a determined, organised adversary with a goal, not random malware.

### Worked example: how did Stuxnet reach an air-gapped plant?
The plant's control network had **no internet connection**, so email, web and adverts were all ruled out.
1. Infected **USB drives** were carried in by people.
2. Windows **zero-day** vulnerabilities let the malware run from the USB drives without the user doing anything special.
3. It then searched for the specific industrial control systems it was built for and quietly changed how they worked.

**Lesson:** an air gap blocks network attacks, not people carrying media. Removable-media control matters most on isolated networks.

## 8.6 Cyber Kill Chain (Lockheed Martin)
Reconnaissance → Weaponisation → Delivery → Exploitation → Installation → Command & Control → Actions on Objectives.

### Why model an attack as a chain?
Each stage depends on the one before it. If defenders break **any** link, the attack fails. This turns "stop all attackers" into seven smaller jobs, and it shows that controls early in the chain stop attacks before damage is done.

| Stage | What the attacker does | Example defence that breaks it |
|---|---|---|
| Reconnaissance | Researches the target (staff names, software versions) | Limit public information |
| Weaponisation | Combines an exploit with a payload (e.g. crafted PDF + backdoor) | (Happens on attacker's side; threat intelligence) |
| Delivery | Sends it (email, USB, website) | Email gateway, web filtering |
| Exploitation | The exploit runs on the victim and abuses a flaw | Patching, exploit protection |
| Installation | Malware sets up persistence (scheduled task, startup entry, service) | Least privilege, application whitelisting |
| Command & Control | Malware contacts the attacker for orders | DNS/egress filtering, blocking C&C domains |
| Actions on Objectives | Steal, encrypt, destroy | Data loss prevention, backups, monitoring |

### Worked example: one ransomware attack through the chain
| Step in the story | Stage |
|---|---|
| Attacker reads the firm's job adverts and learns it uses an old PDF reader | Reconnaissance |
| Attacker builds a PDF that exploits that reader and carries a downloader | Weaponisation |
| PDF is emailed to the accounts team as "Invoice_March.pdf" | Delivery |
| A clerk opens it; the reader flaw lets the code run | Exploitation |
| Downloader fetches the ransomware and adds a scheduled task so it survives reboot | Installation |
| Ransomware contacts its server to get an encryption key | Command & Control |
| Files on the shared drive are encrypted and a ransom note appears | Actions on Objectives |

If the email gateway had stripped the PDF, the chain would have broken at **Delivery**. If a DNS firewall had blocked the C&C domain, it would have broken at **Command & Control** (some ransomware can encrypt without C&C, so this is not a complete defence on its own).

## 8.7 Detection Techniques

| Method | Description | Weakness |
|---|---|---|
| **Signature-based** | Matches known patterns/hashes | Misses new/polymorphic malware |
| **Heuristic** | Looks for suspicious code traits | Can produce false positives |
| **Behaviour-based** | Monitors runtime activity | May detect late |
| **Sandboxing** | Runs sample in isolated environment | Malware may detect the sandbox |
| **Machine learning / EDR** | Analyses patterns and telemetry | Needs good data |
| **Integrity checking** | Compares file hashes to a baseline | Only detects change |

### Why each weakness follows from how the method works
- **Signature-based:** a signature can only be written after someone has seen the sample, so brand-new (zero-day) or polymorphic samples slip through.
- **Heuristic:** it scores **traits** (packed, writes a startup key, calls crypto functions). Legitimate admin tools have some of those traits too, so false positives happen.
- **Behaviour-based:** it must wait for the program to **do** something bad, so some damage may already be done (for example, a few files encrypted before the process is stopped).
- **Sandboxing:** the sample is watched for a few minutes in a virtual machine. Evasive malware checks for VM drivers or just waits longer than the watch window.
- **ML / EDR:** a model is only as good as the examples it learned from.
- **Integrity checking:** a planned patch and an attack both change hashes; the tool sees only "changed".

### Worked example: a heuristic score (Python)
```python
weights = {"packed": 3, "writes_startup_key": 4,
           "signed_by_vendor": -5, "calls_crypto_api": 2}
traits = ["packed", "writes_startup_key", "calls_crypto_api"]
score = sum(weights[t] for t in traits)
print(score, "FLAG" if score >= 8 else "allow")   # 9 FLAG
```
Trace: only listed traits count: 3 + 4 + 2 = 9. The file is not vendor-signed, so −5 is not used. 9 ≥ 8, so it is flagged. A legitimate packed installer that writes a startup key would score 7 and just pass; add one more trait and it would be a false positive.

### Worked example: integrity checking (Python)
```python
baseline = {"login.exe": "a1f3", "kernel.dll": "9bc2", "notes.txt": "77de"}
current  = {"login.exe": "a1f3", "kernel.dll": "4e10",
            "notes.txt": "77de", "svc.exe": "c0aa"}
changed = [f for f in current if f in baseline and current[f] != baseline[f]]
added   = [f for f in current if f not in baseline]
print(changed, added)   # ['kernel.dll'] ['svc.exe']
```
(The hashes are shortened to four characters to keep the example readable.)

| File | In baseline? | Same hash? | Result |
|---|---|---|---|
| login.exe | Yes | Yes | unchanged |
| kernel.dll | Yes | No (9bc2 → 4e10) | **changed** |
| notes.txt | Yes | Yes | unchanged |
| svc.exe | No | — | **added** |

Integrity checking is the best fit when files **should not change** (a public web server's fixed pages, system binaries between patches), because any unplanned change is suspicious.

### Worked example: is that alert real? (detection numbers)
A machine-learning detector is tested on **1,000 files**: 100 malicious, 900 clean. It flags **90** malicious files and **45** clean ones.

| Measure | Formula | Working | Result |
|---|---|---|---|
| Detection rate (recall) | TP ÷ all malware | 90 ÷ 100 | 90% |
| False positive rate | FP ÷ all clean | 45 ÷ 900 | 5% |
| Precision (share of alerts that are real) | TP ÷ (TP + FP) | 90 ÷ 135 | about 67% |
| Accuracy | (TP + TN) ÷ all | (90 + 855) ÷ 1,000 | 94.5% |

**Lesson:** a "5% false positive rate" sounds small, but because clean files far outnumber malware, one alert in three is a false alarm here.

**Comparing two engines** on 500 malware and 50,000 clean files:

| Engine | True alerts | False alerts | Total alerts |
|---|---|---|---|
| A: 98% detection, 2% FP | 0.98 × 500 = 490 | 0.02 × 50,000 = 1,000 | 1,490 |
| B: 95% detection, 0.1% FP | 0.95 × 500 = 475 | 0.001 × 50,000 = 50 | 525 |

A catches 15 more samples but gives analysts almost three times as many alerts. Which is "better" depends on how many alerts the team can actually investigate.

### Worked example: why packed files look random (entropy, Python)
Packed or encrypted code looks like random bytes. **Shannon entropy** measures this, from 0 (one repeated byte) to 8 bits per byte (perfectly random):
```python
import math
from collections import Counter
def entropy(data):
    n = len(data)
    return -sum(c / n * math.log2(c / n) for c in Counter(data).values())
print(round(entropy(b"AAAABBBB"), 2))         # 1.0
print(round(entropy(bytes(range(256))), 2))   # 8.0
```
Trace: "AAAABBBB" has two symbols, each with probability 0.5, so −(0.5 × log2 0.5 + 0.5 × log2 0.5) = −(0.5 × −1 + 0.5 × −1) = 1.0. With all 256 byte values equally likely, each term is (1/256) × log2(1/256) = (1/256) × (−8), and 256 such terms give 8.0. A file section near 8 is a hint (not proof) that it is packed or encrypted, which static analysis cannot read.

## 8.8 Prevention and Response
- Keep OS and software **patched**; install and update **anti-malware/EDR**.
- Use **least privilege**, **application whitelisting**, **email filtering**, **network segmentation**.
- **Regular offline backups** (3-2-1 rule: 3 copies, 2 media types, 1 offsite).
- **User awareness training**.
- Incident response: **Preparation → Identification → Containment → Eradication → Recovery → Lessons learned**.

### Matching the control to the problem
| Problem in the story | Best control | Why |
|---|---|---|
| Worm exploits an unpatched service | **Patching** | Removes the hole the worm needs |
| Users run unknown .exe tools from the internet | **Application whitelisting** | Only approved programs can run at all |
| Malware installs drivers because users are admins | **Least privilege** | Malware runs with the user's rights; standard users cannot install drivers |
| Office infection spreads to factory controllers | **Network segmentation** | Removes the network path between zones |
| Malicious attachments reach inboxes | **Email filtering** | Breaks the chain at Delivery |
| Keylogger steals typed passwords | **MFA** with one-time codes | A captured password alone is not enough |
| Ransomware encrypts everything | **Offline, tested backups** | Restore without paying |

**Why training does not stop a worm:** a worm needs no user action, so there is no human decision to improve. Training helps against phishing, macros and Trojans.

### Why the backup must be offline
Ransomware runs with the rights of the infected user and encrypts **everything that account can write to**. A "backup" folder on a mapped network drive is just another folder to it. A backup survives only if the ransomware **cannot reach or change it**: disconnected (offline), write-once (immutable), or offsite.

### Worked example: checking the 3-2-1 rule
A shop keeps: (1) the original on a file server, (2) a nightly copy on a USB disk on the same desk, (3) a second copy in another folder on the same server.

| Part of the rule | Check | Pass? |
|---|---|---|
| 3 copies | Original + USB + second folder = 3 | Yes |
| 2 media types | Server disk + USB disk | Yes |
| 1 offsite | All in the same room | **No** |

A fire, theft or ransomware attack in that room takes every copy. The same check in Python:
```python
copies = [("disk", "office"), ("tape", "office"),
          ("cloud", "offsite"), ("disk", "office")]
media = {m for m, _ in copies}
ok = len(copies) >= 3 and len(media) >= 2 and any(l == "offsite" for _, l in copies)
print(len(copies), len(media), ok)   # 4 3 True
```
The set removes the repeated "disk", so there are 3 media types; the cloud copy is offsite, so the rule passes.

### Worked example: how much work is lost?
Offline backups run every night at **01:00**. Ransomware hits at **15:30** the next afternoon. Restoring from the 01:00 backup loses everything saved since then: 15:30 − 01:00 = **14 hours 30 minutes**. Backing up more often shrinks this gap.

### Incident response, phase by phase
| Phase | What happens | Example action |
|---|---|---|
| **Preparation** | Plans, tools, contacts and backups ready before anything happens | Write the IR plan, test backups |
| **Identification** | Detect and confirm the incident | EDR alert; analyst confirms ransomware |
| **Containment** | Stop the spread and limit damage | Unplug the PC or move its port to a quarantine VLAN |
| **Eradication** | Remove the malware and close the hole it used | Wipe/reimage, patch the exploited flaw, reset stolen passwords |
| **Recovery** | Restore systems and return to service, with close monitoring | Restore from clean backup, watch for reinfection |
| **Lessons learned** | Review what happened and improve | Meeting, update plan and controls |

**Why this order?** If you restore (recovery) before removing the malware (eradication), the restored system is reinfected. If you start cleaning before containing, the malware keeps spreading while you work.

### Pay the ransom or restore?
Security guidance advises against paying: there is **no guarantee** the criminals will hand over a working key, they may demand more or leak stolen data anyway, and every payment funds further attacks. Paying also does **not** remove the malware or close the entry point; eradication is needed either way. Tested offline backups are what make "don't pay" a realistic choice.

## 8.9 Analysis
- **Static analysis**: examine code without running it. **Dynamic analysis**: run it in a controlled environment.
- **Reverse engineering**, **IOCs** (Indicators of Compromise).

### Static vs dynamic
| | Static analysis | Dynamic analysis |
|---|---|---|
| Runs the sample? | No | Yes, in an isolated sandbox or lab |
| Looks at | Strings, imports, headers, disassembled code | Files created, registry changes, processes, network traffic |
| Safe? | Very (nothing runs) | Safe only if properly isolated |
| Defeated by | Packing/encryption (code is unreadable) | Sandbox detection, long delays |

**Worked example:** static analysis shows mostly random-looking data with almost no readable strings. That suggests the sample is **packed** (see the entropy example in 8.7). The sensible next step is **dynamic analysis in an isolated sandbox**, where it unpacks itself and its behaviour can be seen. Never run it on a real staff machine, and never treat "no strings" as "harmless".

### Indicators of Compromise (IOCs)
An IOC is **technical evidence** that a system has been compromised: malicious file hashes, IP addresses, domain names, registry keys, unusual scheduled tasks. Organisations share IOCs so others can block them and search their logs.

**Worked example: matching logs against IOCs (Python)**
```python
iocs = {"185.220.101.7", "evil-update.example"}
log = ["10.0.0.5 -> 8.8.8.8", "10.0.0.9 -> evil-update.example",
       "10.0.0.5 -> 185.220.101.7", "10.0.0.9 -> evil-update.example"]
hosts = {line.split(" -> ")[0] for line in log if line.split(" -> ")[1] in iocs}
print(len(hosts), sorted(hosts))   # 2 ['10.0.0.5', '10.0.0.9']
```
Three lines match an IOC, but hosts is a **set**, so 10.0.0.9 is stored once: **2** machines to isolate and investigate.

**Worked example: spotting C&C beaconing.** A bot contacts its C&C server on a timer. Contact times (seconds) for one host and one domain: 0, 300, 600, 901, 1200, 1500. The gaps are 300, 300, 301, 299, 300: a spread of only 2 seconds around 5 minutes. People do not browse that regularly, so this points to automated beaconing.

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

## 8.11 Common Mistakes to Avoid
1. **Calling every malware a "virus".** A virus specifically needs a host file and a user action. Something that spreads by itself over the network is a worm; something that never copies itself is not a virus at all.
2. **Thinking a Trojan replicates.** A Trojan relies on disguise; the user installs it. It does not copy itself to other files or machines.
3. **Mixing up "how it spreads" and "what it does".** WannaCry is ransomware **and** has a worm component. Answer the question that is asked.
4. **Confusing polymorphic and metamorphic.** Polymorphic re-encrypts a fixed core (same code after decryption); metamorphic rewrites the whole code.
5. **Confusing a logic bomb with a time bomb.** A time bomb is a logic bomb whose trigger is a date or time. "If my account is disabled" is a logic bomb, not a time bomb.
6. **Believing a valid code signature means safe software.** In a supply chain attack the vendor itself signs the malicious update.
7. **Keeping backups online.** A backup on a mapped drive that the user can write to is encrypted along with everything else. Backups must be offline, immutable or offsite.
8. **Restoring before eradicating.** Recovery before eradication brings the malware straight back. Order: contain, eradicate, recover.
9. **Expecting user training to stop a worm.** Worms need no user action; patching and segmentation stop them.
10. **Treating "no strings found" as proof of safety.** It usually means the sample is packed. Move to sandboxed dynamic analysis.
11. **Reading the false positive rate as the share of false alerts.** 5% of 900 clean files is 45 false alerts against 90 real ones, so a third of alerts are false.
12. **Unit slips in calculations.** 1 Gbps = 1,000 Mbps; 1 kW = 1,000 W. Check units before multiplying.

## 8.12 Check Yourself (answers below)
1. Malware copies itself to every unpatched server on a network within an hour, and nobody clicked anything. Name the type and the best preventive control.
2. A worm doubles the number of infected hosts every minute, starting from 1. There are 500 vulnerable hosts. After how many minutes are they all infected?
3. A detector flags 90 of 100 malicious files and 45 of 900 clean files. What is its precision?
4. Every copy of a virus looks different on disk, but after decryption the code in memory is the same. Polymorphic or metamorphic?
5. An email gateway blocks a malicious attachment. At which kill chain stage was the attack stopped? And which stage is disrupted if a DNS firewall blocks the malware's control domain?
6. A firm's only backup is a folder on a mapped network drive. Why did ransomware encrypt it too, and what should change?

**Answers:**

1. A worm. Patching the vulnerability it exploits (network segmentation limits how far it spreads).
2. 2^8 = 256 is not enough; 2^9 = 512 is, so 9 minutes.
3. 90 ÷ (90 + 45) = 90 ÷ 135, about 67%.
4. Polymorphic (a metamorphic virus has no constant code even after decryption).
5. Delivery. Command and Control.
6. The ransomware ran with the user's rights and could write to that drive, so it was just another target. Keep backups offline or immutable, follow 3-2-1 with one copy offsite, and test restores.

## 8.13 Quick Revision Box
- **Malware** = software designed to damage, disrupt or gain unauthorised access.
- **Virus**: host file + user action, replicates. **Worm**: self-replicates over networks, no user action. **Trojan**: disguised, does not replicate.
- Payload types: ransomware (encrypt/lock), spyware, keylogger, adware, rootkit (hides, user/kernel/firmware), backdoor (bypass authentication), bot + C&C = botnet, logic bomb (condition), time bomb (date/time), RAT (remote control), fileless (memory, PowerShell/WMI), cryptojacking (mines on your CPU), scareware (fake alerts), dropper/downloader (brings in more malware).
- Virus types: file infector, boot sector, macro (.docm, Enable Content), multipartite (boot sector **and** files), polymorphic (new disguise, same core), metamorphic (rewrites itself), stealth (shows scanner clean bytes), companion (look-alike file runs first).
- Virus life cycle: **dormant → propagation → triggering → execution**.
- Vectors: email, drive-by downloads (no click), USB (crosses air gaps), pirated software, vulnerabilities, supply chain (genuinely signed), malvertising, social engineering.
- **APT**: long-term, targeted, stealthy, well resourced. **Stuxnet**: industrial control systems, USB + Windows zero-days.
- **Kill chain**: Reconnaissance → Weaponisation → Delivery → Exploitation → Installation → C&C → Actions on Objectives. Break any link to stop the attack.
- Detection: signature (misses new/polymorphic), heuristic (false positives), behaviour (may be late), sandbox (can be detected), ML/EDR (needs good data), integrity checking (only detects change). Fileless → behaviour/EDR.
- Prevention: patching, anti-malware/EDR, least privilege, application whitelisting, email filtering, segmentation, offline backups (**3-2-1**: 3 copies, 2 media, 1 offsite), awareness training.
- **IR**: Preparation → Identification → Containment → Eradication → Recovery → Lessons learned.
- Analysis: static (no run; beaten by packing) vs dynamic (run in sandbox; beaten by VM detection). IOCs = hashes, IPs, domains, registry keys.
- Numbers: precision = TP ÷ (TP + FP); Gbps = Mbps ÷ 1,000; kWh = kW × hours; worm doubling = 2^t.

---

# 9. Network Security and Firewalls

## 9.1 The Big Idea
A network is a set of roads. Packets are the cars, and every car carries a number plate (the source address), a destination address, and a "door number" at the destination (the port). Network security is about three questions:

1. **Who is on the road?** Attackers can listen to traffic, fake their number plate, or block the road with a flood of junk.
2. **Who is allowed through the gate?** A **firewall** is the security guard at the gate. It checks each packet against a written list of rules and lets it in or keeps it out.
3. **How do we travel safely on roads we do not control?** **Encryption** (TLS, IPsec VPNs, SSH) puts each car inside an armoured truck so nobody on the way can read or change what is inside.

Almost every NSCT question on this topic is one of four kinds: match an attack to its defence, pick the right firewall type, trace a packet through a rule list, or pick the secure protocol and port. This chapter shows you how to do each one by hand.

> **How to study this chapter:** for every rule table below, cover the answer, push each packet through the rules on paper, then check. Tracing rules top to bottom is the skill the test measures most often.

## 9.2 Network Threats and Attacks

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

### Why does each defence work?
A defence works when it removes the one thing the attack depends on. Learn the attack's "weak point" and the defence follows:

| Attack depends on... | So the defence... |
|---|---|
| Traffic being readable (sniffing) | makes it unreadable: encryption |
| Nobody checking the source address (IP spoofing) | checks it at the edge: ingress/egress filtering |
| Hosts trusting any ARP reply (ARP poisoning) | lets the switch check replies against a trusted table: Dynamic ARP Inspection |
| Resolvers trusting any DNS answer (cache poisoning) | adds a digital signature to DNS records: DNSSEC |
| Nobody checking who is at the other end (MITM) | checks the server's certificate: TLS with certificate validation |
| A captured message still being valid later (replay) | makes every message unique and fresh: nonce, timestamp, sequence number |
| The server holding memory for every half-open connection (SYN flood) | stops holding memory until the handshake completes: SYN cookies |
| Routers forwarding pings to a whole subnet (Smurf) | turns that forwarding off: disable directed broadcasts |

### Worked example 1: following a SYN flood step by step
A normal TCP connection uses a three-way handshake:

| Step | Client sends | Server does |
|---|---|---|
| 1 | SYN | Stores a "half-open" entry in its backlog queue, replies SYN-ACK |
| 2 | (waits for SYN-ACK) | Waits for the final ACK |
| 3 | ACK | Moves the entry to "established" and frees the backlog slot |

In a SYN flood the attacker sends step 1 thousands of times, often from spoofed addresses, and never sends step 3. Each fake SYN holds one backlog slot until a timeout.

**Calculation.** A server has a backlog of 1024 half-open slots, and each slot is held for 30 seconds before timing out. How many SYNs per second keep the backlog full?

1. Each slot is busy for 30 s.
2. To keep all 1024 slots busy, the attacker must refill 1024 slots every 30 s.
3. Rate = 1024 / 30 ≈ **34 SYN packets per second**.

That is tiny. A home connection can send that. This is why SYN floods are so cheap, and why the fix is to stop storing state (SYN cookies) rather than to buy a bigger queue.

**How SYN cookies help:** the server encodes the connection details into the sequence number of its SYN-ACK and stores nothing. Only when a real client returns the final ACK (which carries that number back) does the server rebuild the entry. Fake SYNs that never return cost no memory.

### Worked example 2: Smurf amplification
In a Smurf attack the attacker sends ICMP echo requests (pings) to a subnet's **broadcast address**, with the **victim's address as the forged source**. Every host on that subnet replies to the victim.

Suppose 200 hosts answer, and the attacker sends 50 pings per second, each 1000 bytes.

| Quantity | Working | Result |
|---|---|---|
| Attacker's upload | 50 × 1000 bytes × 8 bits | 400,000 bit/s = 400 kbit/s |
| Replies per second at victim | 200 hosts × 50 pings | 10,000 replies/s |
| Victim's incoming traffic | 10,000 × 1000 × 8 | 80,000,000 bit/s = 80 Mbit/s |
| Amplification | 80 Mbit/s ÷ 400 kbit/s | 200 times |

The amplification factor equals the number of replying hosts. Disabling **directed broadcasts** on the router stops the ping from reaching all 200 hosts, so the factor drops to zero.

### Worked example 3: is it a DoS or a DDoS problem?
A botnet of 5000 machines each sends 2 Mbit/s at a server whose internet link is 1 Gbit/s.

- Total attack = 5000 × 2 Mbit/s = 10,000 Mbit/s = **10 Gbit/s**.
- That is 10 times the link capacity, so the link is full **before** traffic even reaches your firewall.

Lesson: a firewall rule on your own side cannot fix a full pipe. Volumetric DDoS needs help **upstream**: the ISP's scrubbing centre, a CDN, or blackholing.

### Analogy: the fake delivery orders
A SYN flood is like a prank caller who orders 1000 pizzas to fake addresses. The shop wastes ovens and drivers on orders nobody will collect. SYN cookies are the shop saying, "we only start cooking when you pay at the door."

### Where each attack lives (OSI layers)
| Layer | Attacks | Typical defence |
|---|---|---|
| 2 Data Link | ARP poisoning, MAC flooding, VLAN hopping, evil twin | Dynamic ARP Inspection, port security, 802.1X, disable DTP, WPA3 |
| 3 Network | IP spoofing, Smurf, ping of death, teardrop | Ingress/egress filtering, disable directed broadcasts, patching, IPsec |
| 4 Transport | SYN flood, port scanning | SYN cookies, rate limits, firewall, IDS |
| 7 Application | DNS spoofing, phishing, session hijacking, SQLi, XSS | DNSSEC, awareness, secure cookies, WAF |

## 9.3 Firewalls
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

### Why "default deny"?
With **default allow**, you must list every bad thing to block. You will always miss one, and a new service you forgot about is open to the world. With **default deny**, you list only the few things you need. Anything new or forgotten is closed by default. A mistake in a default-deny list breaks a service (people complain, you fix it). A mistake in a default-allow list opens a hole (nobody complains, an attacker walks in).

### Why does a stateless filter struggle with replies?
When an internal PC (10.0.0.20) opens a web page, the packets look like this:

| Direction | Source | Destination |
|---|---|---|
| Request (out) | 10.0.0.20 : 51514 | 93.184.216.34 : 443 |
| Reply (in) | 93.184.216.34 : 443 | 10.0.0.20 : 51514 |

The client's port 51514 is an **ephemeral port**, picked at random from the high range (1024–65535). A **stateless** packet filter has no memory, so to let replies in it needs a broad inbound rule such as "allow TCP from source port 443 to any port 1024–65535". An attacker can now send packets **with source port 443** to any high port on your network, and the filter lets them through.

A **stateful** firewall instead writes the outgoing request into its **state table**:

| Inside | Outside | Protocol | State |
|---|---|---|---|
| 10.0.0.20:51514 | 93.184.216.34:443 | TCP | ESTABLISHED |

An incoming packet is allowed only if it matches an entry. A packet from the same server to port 51514 matches; a random packet "from port 443" to port 60000 does not.

### Choosing the right firewall: a decision table
| Need | Best fit | Why not the others |
|---|---|---|
| Very fast, simple filtering on a router | Packet filter (ACL) | Stateful/NGFW are heavier than needed |
| Allow replies to inside users without opening high ports | Stateful inspection | A packet filter needs broad inbound rules |
| Block one application (e.g. a file-sharing app) even when it uses port 443 | NGFW (application awareness) | Port-based rules only see "443" |
| Stop SQL injection in form fields of a web app | WAF | L3–L4 firewalls never read the HTTP body |
| Hide internal clients and inspect HTTP content | Application proxy | A packet filter forwards the client's own connection |
| Protect one laptop on hotel Wi-Fi | Host-based firewall | The office perimeter firewall is not on that path |

### Analogy: guards at a building
- **Packet filter:** a guard who reads only the envelope (from, to, room number) and has no memory.
- **Stateful firewall:** the same guard with a visitor log. "You are bringing a reply to someone in Room 51514 who just sent a letter out? Go ahead."
- **Proxy / application gateway:** a receptionist who opens each letter, reads it, and re-sends it in her own name, so outsiders never meet the staff.
- **NGFW:** a guard with a scanner, a list of employees, and a list of known bad parcels.
- **WAF:** a specialist who only checks letters going to the web department, and knows the tricks used in web forms.

## 9.4 Firewall Rules
- Rules processed **top to bottom**; first match applies; usually an **implicit deny** at the end.
- Rule elements: source, destination, port, protocol, action (allow/deny/drop).
- **Drop** silently discards; **reject** discards and informs the sender.

### Why does order matter?
The firewall stops at the **first** rule that matches. Rules below it are never read for that packet. So:
- A **broad rule above a narrow rule** hides (shadows) the narrow rule. The narrow rule is dead code.
- Put **specific rules first**, general rules later, and the catch-all deny last.

### Worked example 4: tracing packets through a rule list
```
#  Action  Proto  Source          Destination     Dest port
1  allow   TCP    any             203.0.113.10    443
2  allow   TCP    any             203.0.113.10    80
3  deny    TCP    any             any             22
4  allow   TCP    10.0.0.5        203.0.113.10    22
5  allow   UDP    10.0.0.0/24     8.8.8.8         53
6  deny    any    any             any             any
```
Push each packet through the rules, one row at a time, and stop at the first match:

| Packet | Rule 1 | Rule 2 | Rule 3 | Rule 4 | Rule 5 | Rule 6 | Result |
|---|---|---|---|---|---|---|---|
| A: TCP 198.51.100.7 → 203.0.113.10 : 443 | **match** | | | | | | allow (rule 1) |
| B: TCP 10.0.0.5 → 203.0.113.10 : 22 | port no | port no | **match** | | | | deny (rule 3) |
| C: UDP 10.0.0.9 → 8.8.8.8 : 53 | proto no | proto no | proto no | proto no | **match** | | allow (rule 5) |
| D: UDP 10.0.1.9 → 8.8.8.8 : 53 | proto no | proto no | proto no | proto no | source no | **match** | deny (rule 6) |
| E: TCP 198.51.100.7 → 203.0.113.10 : 8080 | port no | port no | port no | source no | proto no | **match** | deny (rule 6) |

Points to notice:
- **Packet B** is the administrator's SSH session. Rule 4 was written to allow it, but rule 3 ("deny all SSH") is above it and matches first. Rule 4 is **shadowed** and never used. **Fix:** move rule 4 above rule 3. After the swap, packet B matches the allow rule and the general SSH deny still blocks everyone else.
- **Packet D** fails because 10.0.1.9 is **not** inside 10.0.0.0/24 (that range is 10.0.0.0 to 10.0.0.255; the third number must be 0).
- **Packet E** reaches rule 6. Even without rule 6, the **implicit deny** at the end would block it.

### How to check if an address is in a CIDR range
`/24` means the first 24 bits (the first three numbers) must match. `/16` means the first two numbers must match. `/32` means one single host. `0.0.0.0/0` means "any".

| Range | Covers | 10.0.0.77 inside? | 10.0.1.77 inside? |
|---|---|---|---|
| 10.0.0.0/24 | 10.0.0.0 – 10.0.0.255 | yes | no |
| 10.0.0.0/16 | 10.0.0.0 – 10.0.255.255 | yes | yes |
| 10.0.0.77/32 | only 10.0.0.77 | yes | no |

A short Python check (Python is used here only as a calculator):
```python
import ipaddress
net = ipaddress.ip_network("10.0.0.0/24")
print(ipaddress.ip_address("10.0.0.77") in net)   # True
print(ipaddress.ip_address("10.0.1.77") in net)   # False
```

### Worked example 5: first-match logic as a program
```python
rules = [("deny", 23), ("allow", 80), ("allow", 443)]   # (action, port)
def check(port):
    for action, p in rules:
        if p == port:
            return action          # stop at the FIRST match
    return "deny"                  # implicit deny at the end
for port in [80, 23, 22]:
    print(port, check(port))
```
Trace:

| port | rule ("deny",23) | rule ("allow",80) | rule ("allow",443) | returned |
|---|---|---|---|---|
| 80 | no | **match** | not read | allow |
| 23 | **match** | not read | not read | deny |
| 22 | no | no | no | deny (implicit) |

### Drop or reject?
| Action | What the sender sees | Good for |
|---|---|---|
| **Drop** | Nothing; the connection just times out | Internet-facing rules: gives scanners no information and slows them down (Nmap reports the port as "filtered") |
| **Reject** | A TCP RST or ICMP "unreachable" at once | Internal rules: users get a fast, clear failure instead of a long timeout |

### Ingress and egress filtering
- **Ingress filtering** checks packets **coming in**. A packet arriving from the internet that claims a source address from your own internal range (e.g. 192.168.1.10) must be spoofed, so drop it.
- **Egress filtering** checks packets **going out**. A packet leaving your network with a source address that is **not** yours must be spoofed by something inside, so drop it. Egress rules also stop malware "calling home" and data being sent out on odd ports.

### Firewall Limitations
Cannot stop insider threats, encrypted malicious traffic (without inspection), traffic bypassing it, social engineering, or malware brought in by other channels.

| Incident | Does a perimeter firewall stop it? | Why |
|---|---|---|
| Employee copies files to a USB stick | No | The traffic never crosses the firewall |
| User is phished and types a password on a fake site over HTTPS | No | It looks like normal outbound web traffic |
| Malware talks to its server over port 443 | Not without TLS inspection | The content is encrypted |
| An outsider tries to reach RDP on port 3389 | Yes | No allow rule, so default deny blocks it |
| A user connects a 4G modem to a desktop | No | The traffic bypasses the firewall completely |

## 9.5 Network Architectures
- **DMZ (Demilitarised Zone)**: a separate subnet for public-facing servers (web, mail, DNS) between the internet and the internal network.
- **Screened subnet** (two firewalls) is more secure than a single **screened host**.
- **Bastion host**: hardened server exposed to the internet.
- **Network segmentation / VLANs**: limit lateral movement.
- **NAT**: hides internal addresses (not a security control on its own).
- **Zero Trust**: "never trust, always verify".
- **Proxy server**, **reverse proxy**, **load balancer**.

### Why a DMZ?
Public servers are the machines most likely to be hacked, because everyone on the internet can reach them. A DMZ puts them in their own room. If the web server is taken over, the attacker is in the DMZ, and the inner firewall still stands between them and the internal network.

### Worked example 6: rules for a screened subnet
```
Internet ──[Outer firewall]── DMZ (web 172.16.1.10, mail 172.16.1.20) ──[Inner firewall]── Internal LAN (DB 10.1.1.50)
```
| Firewall | Rule | Reason |
|---|---|---|
| Outer | allow TCP any → 172.16.1.10 : 443 | Public HTTPS to the web server |
| Outer | allow TCP any → 172.16.1.20 : 25 | Mail from other mail servers |
| Outer | deny any → any | Everything else from the internet |
| Inner | allow TCP 172.16.1.10 → 10.1.1.50 : 3306 | Only the web server may query the database, only on the database port |
| Inner | deny 172.16.1.0/24 → 10.0.0.0/8 | Nothing else from the DMZ may enter the LAN |
| Inner | deny any → any | Catch-all |

Notice: the internet can **never** start a connection straight to the LAN. Each hop is limited to one host and one port.

### Screened host vs screened subnet
| Design | Layout | Weakness |
|---|---|---|
| Screened host | One filtering router + one bastion host in front of the LAN | If the bastion is taken over, it sits right next to the LAN |
| Screened subnet | Two firewalls with a DMZ between them | An attacker must break through two separate firewalls |

### Why NAT is not a security control on its own
NAT changes private addresses into one public address. It happens to block unsolicited inbound connections, because the router has no mapping for them. But NAT does **not** inspect content, does **not** block outbound connections from malware, and once a mapping exists, replies flow freely. Treat NAT as an address-saving tool and add a real firewall.

### Zero Trust in one sentence
The perimeter model says "inside is safe". Zero Trust says "nobody is trusted just for being inside": every request is authenticated, authorised and checked, and networks are segmented so a phished laptop cannot reach everything.

## 9.6 VPN and Secure Protocols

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

### IPsec: transport vs tunnel, AH vs ESP
| Mode | What is protected | Typical use |
|---|---|---|
| Transport | Only the payload; the original IP header stays visible | Host-to-host |
| Tunnel | The **whole original packet** is wrapped inside a new IP packet | Site-to-site VPN between two gateways |

| Protocol | Confidentiality | Integrity / authentication | Works through NAT? |
|---|---|---|---|
| AH | No | Yes, including the outer IP header | No: NAT changes the header, so the check fails |
| ESP | Yes | Yes (of the ESP part) | Yes, with NAT traversal (UDP 4500) |

**Why AH breaks with NAT:** AH's integrity check covers the source address in the IP header. NAT rewrites that address on the way, so at the far end the check no longer matches and the packet is thrown away. ESP does not cover the outer header, so it survives NAT.

**Rule of thumb:** for a site-to-site VPN that must keep data secret, use **ESP in tunnel mode**, with **IKE** setting up the keys.

### Analogy: the armoured truck
Transport mode puts the goods in a locked box, but the truck still shows its real start and end address. Tunnel mode puts the whole truck inside a bigger truck that only shows the two depot addresses.

## 9.7 Insecure vs Secure Protocols (Common Ports)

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

### Memory tricks
- **SFTP runs inside SSH**, so it uses SSH's port **22**. FTPS is FTP plus TLS, so it has its own port **990**. Do not mix them up.
- The mail "S" ports end in nines and fives: IMAPS **993**, POP3S **995**, SMTPS **465**, submission **587**.
- **LDAPS 636** sounds like "LDAP, sixty-three-six".
- **RDP 3389** has no "secure port": put it behind a VPN and use NLA, and never expose it straight to the internet.

### Worked example 7: auditing a server's open ports
A scan of an internet-facing server shows: 21, 22, 23, 443, 3389.

| Port | Service | Verdict | Action |
|---|---|---|---|
| 21 | FTP | Plain-text login | Replace with SFTP (22) or FTPS (990) |
| 22 | SSH | Encrypted | Keep; allow only admin addresses |
| 23 | Telnet | Plain-text login | Turn off; use SSH |
| 443 | HTTPS | Encrypted | Keep |
| 3389 | RDP | Encrypted, but a top target for password guessing | Close to the internet; reach it through a VPN |

## 9.8 Network Devices and Concepts
- **Hub** (broadcasts), **switch** (MAC-based), **router** (IP-based).
- **Port security** on switches limits MAC addresses.
- **802.1X** port-based network access control.
- **NAC** (Network Access Control), **honeypot/honeynet**.
- **OSI model** layers: Physical, Data Link, Network, Transport, Session, Presentation, Application. Know which attack/defense belongs to which layer.

### Why does a hub help a sniffer?
A hub repeats every frame out of every port, so any PC on a hub can capture everyone's traffic. A switch learns which MAC address is on which port and sends each frame only where it belongs. That is why attackers on switched networks turn to **ARP poisoning** (to trick hosts into sending traffic to them) or **MAC flooding** (to fill the switch's table so it falls back to hub-like flooding). **Port security** (limit each port to one or two MAC addresses) blocks MAC flooding.

### 802.1X step by step
1. A laptop plugs into a switch port. The port allows only authentication traffic.
2. The switch (the **authenticator**) asks the laptop (the **supplicant**) for credentials.
3. The switch passes them to a RADIUS server (the **authentication server**).
4. Only if the server says yes does the switch open the port for normal traffic.

### Why a honeypot works
A honeypot is a decoy with no real users. So **any** connection to it is suspicious by definition. That gives very few false alarms and lets defenders study the attacker's tools.

## 9.9 Common Mistakes to Avoid
1. **Thinking the bottom rule wins.** Firewalls use the **first** match, top to bottom. A broad deny above a specific allow kills the allow.
2. **Forgetting the implicit deny.** If no rule matches, the packet is denied, even when no "deny all" line is written.
3. **Mixing up drop and reject.** Drop is silent; reject sends back an error.
4. **Calling NAT a firewall.** NAT hides addresses but inspects nothing.
5. **Thinking AH encrypts.** AH gives integrity and authentication only; ESP gives encryption.
6. **Thinking DNSSEC hides DNS queries.** DNSSEC proves records are genuine; it does not encrypt them (that is DNS over TLS/HTTPS).
7. **Mixing up SFTP and FTPS ports.** SFTP uses 22 (SSH); FTPS uses 990.
8. **Using a WAF for network attacks, or a packet filter for SQL injection.** Match the layer to the attack.
9. **Believing a firewall stops everything.** Insiders, phishing, USB malware and encrypted traffic slip past.
10. **Reading 10.0.1.5 as inside 10.0.0.0/24.** With /24 the first three numbers must match exactly.
11. **Thinking a bigger SYN queue fixes a SYN flood.** Attackers fill any queue cheaply; SYN cookies remove the need to store state.
12. **Fixing a 10 Gbit/s DDoS with a local firewall rule.** If the link is already full, filtering has to happen upstream.

## 9.10 Check Yourself (answers below)
1. Rules: (1) allow TCP any → any 80, (2) deny TCP 10.0.0.66 → any 80, (3) deny any. Is HTTP from 10.0.0.66 allowed? How do you fix the rule set if it should be blocked?
2. A scanner gets no reply at all from port 3389, but an immediate RST from port 8080. Which action is used on each port?
3. A server's backlog holds 512 half-open connections with a 20-second timeout. Roughly how many SYNs per second keep it full?
4. Which IPsec protocol and mode would you choose for an encrypted site-to-site VPN through a NAT router?
5. A packet arrives on the internet interface with source address 10.20.30.40, which is in your internal range. What should the firewall do and why?
6. Which firewall type can stop a SQL injection hidden in a login form, and why can a stateful firewall not?

**Answers:**

1. Allowed: it matches rule 1 first, so rule 2 is shadowed. Fix: move the deny for 10.0.0.66 above the general allow.
2. Port 3389 uses drop (silent, Nmap shows "filtered"). Port 8080 uses reject, or the port is simply closed on the host, which also answers with RST.
3. 512 / 20 = 25.6, so about 26 SYNs per second.
4. ESP in tunnel mode (with NAT traversal). AH fails because NAT changes the header that AH protects.
5. Drop it. It is spoofed: a genuine internal address cannot arrive from the internet. This is ingress filtering.
6. A WAF (or an NGFW/proxy that reads HTTP). A stateful firewall only checks addresses, ports and connection state, never the text inside the HTTP request.

## 9.11 Practice MCQs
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

## 9.12 Quick Revision Box
- Firewall rules: **top to bottom, first match wins, implicit deny at the end**. Specific rules above general ones.
- **Default deny** is best practice. **Drop** = silent; **reject** = tells the sender.
- Packet filter = stateless L3–L4; stateful = state table, allows replies; proxy = L7, hides hosts; circuit-level = L5 handshakes; NGFW = L3–L7 + app awareness + IPS + user identity; WAF = L7 HTTP (SQLi, XSS).
- Ingress filtering drops incoming packets with internal source addresses; egress filtering drops outgoing packets with foreign source addresses and stops call-home traffic.
- DMZ holds public servers; screened subnet (two firewalls) beats screened host; bastion host = hardened, exposed server; NAT alone is not security; Zero Trust = never trust, always verify.
- IPsec: AH = integrity, no encryption, breaks with NAT; ESP = encryption + integrity; tunnel mode for site-to-site; IKE negotiates keys.
- DNSSEC = authenticity, not confidentiality. WPA3 uses SAE; WEP is broken; PPTP is weak.
- Ports: SSH 22, Telnet 23, HTTP 80, HTTPS 443, FTP 21, SFTP 22, FTPS 990, SMTP 25, SMTPS 465, submission 587, POP3 110/995, IMAP 143/993, DNS 53, DoT 853, LDAP 389/636, RDP 3389.
- SYN flood → SYN cookies; Smurf → disable directed broadcasts; ARP poisoning → DAI; replay → nonce/timestamp/sequence number; MITM → TLS with certificate checks.
- Firewalls cannot stop insiders, phishing, bypass links, USB malware, or encrypted malicious traffic without inspection.

---

# 10. Intrusion Detection

## 10.0 The Big Idea
Firewalls, passwords and patches try to **keep attackers out**. No wall is perfect, so we also need something that **notices when an attack is happening**. That is intrusion detection.

Think of a bank. The vault door is the firewall (prevention). The CCTV cameras and the alarm are the IDS (detection). The guard who can lock the door when the alarm rings is the IPS (prevention that reacts to detection). After a robbery, the bank also needs a plan: who to call, what to lock, how to recover. That is incident response.

Almost every NSCT question on this chapter is one of four questions in disguise:
1. **Does it only watch (IDS) or can it block (IPS)?** This depends on where it is connected.
2. **Where does it look: the network (NIDS) or one machine (HIDS)?**
3. **How does it decide: known patterns (signature) or "different from normal" (anomaly)?**
4. **Was the alert right?** True/false positive/negative, and the numbers built from them (precision, recall, false-positive rate).

> **How to study this chapter:** for every scenario, ask "what can this tool actually see?" A tool cannot detect what it cannot see: a NIDS cannot read encrypted payloads, a HIDS cannot see other machines, and a signature cannot match an attack nobody has written a rule for.

## 10.1 Basics
- **Intrusion**: an attempt to compromise confidentiality, integrity or availability, or bypass security.
- **IDS (Intrusion Detection System)**: monitors and **alerts** (passive; detective control).
- **IPS (Intrusion Prevention System)**: monitors and **blocks** (active, inline; preventive control).

| | IDS | IPS |
|---|---|---|
| Position | Out-of-band (via tap/span port) | **Inline** |
| Action | Alert/log | Block/drop/reset |
| Failure impact | No traffic disruption | Can disrupt traffic if it fails or false-positives |

### Why does it work like this?
To **block** a packet, a device must be **in the path** the packet travels, so the packet has to pass through it first. That is what "inline" means.

An IDS gets only a **copy** of the traffic, from a **SPAN port** (a switch port set to mirror other ports) or a **network tap** (a small device on the cable that copies the signal). By the time the IDS sees the copy, the real packet has already arrived. So an IDS can shout, but it cannot stop anything.

This one difference explains the whole table:
- An IDS that crashes or makes a mistake affects **nothing**: traffic keeps flowing.
- An IPS that makes a mistake (a **false positive**) **drops real customer traffic**. An IPS that crashes can cut the network, depending on its failure setting.

### Fail open vs fail closed
An inline device must be told what to do if it breaks.

| Setting | When the IPS fails... | Keeps | Loses |
|---|---|---|---|
| **Fail open** | Traffic passes through uninspected | Availability | Protection |
| **Fail closed** (fail secure) | No traffic passes at all | Protection | Availability (outage) |

A hospital's device network would choose fail open, or a passive IDS. A bank's payment gateway might prefer fail closed.

### Analogy: CCTV vs a security guard
- **IDS = CCTV camera.** It records and raises the alarm, but it cannot grab the thief. If the camera breaks, the doors still open.
- **IPS = guard at the door.** The guard can stop someone. But if the guard wrongly stops an honest customer (false positive), the customer is turned away. If the guard faints in the doorway (fail closed), nobody gets in.

### Worked example: which device, and which control type?
| Scenario | IDS or IPS? | Control type |
|---|---|---|
| A sensor on a SPAN port emails analysts on a known exploit | IDS | Detective |
| A device between router and server drops packets matching a rule | IPS | Preventive |
| A Snort sensor on a tap writes alerts to a log file | IDS | Detective |
| Snort running inline with `drop` rules | IPS | Preventive |

The test is always: **does it see the real packet before it is delivered?** Only then can it prevent.

## 10.2 Types by Location

| Type | Description | Pros/Cons |
|---|---|---|
| **NIDS** (Network-based) | Monitors network traffic at strategic points (e.g. Snort, Suricata, Zeek) | Covers many hosts; cannot see inside encrypted traffic |
| **HIDS** (Host-based) | Monitors a single host: logs, file integrity, system calls (e.g. OSSEC, Tripwire, Wazuh) | Sees local activity; per-host overhead |
| **Hybrid** | Combines both | |
| **Wireless IDS** | Detects rogue APs and Wi-Fi attacks | |

### Why does it work like this?
Each type can only see what passes in front of it.
- A **NIDS** reads packets on the wire. One sensor at a choke point covers many hosts. But if the payload is **encrypted** (HTTPS, SSH, VPN), it sees only random-looking bytes, so content signatures cannot match. It also never sees things that happen **inside** a machine, such as a file being edited.
- A **HIDS** runs as an agent **on the host**. It reads that host's logs, running processes, system calls and file hashes. Traffic is already **decrypted** by the time it reaches the application, so a HIDS can see what a NIDS cannot. The cost: one agent per host, some CPU use on each, and it sees nothing about other machines.
- A **wireless IDS (WIDS)** listens to the radio. A rogue access point, or an "evil twin" that copies the company SSID, never touches the wired network, so only a WIDS can hear it.

### Worked example: choose the right sensor
| What you want to see | Best choice | Reason |
|---|---|---|
| Port scans against 200 servers | NIDS | One sensor sees all traffic at the choke point |
| Which commands ran on the payment server | HIDS on that server | Commands are local; never readable on the wire |
| Exploits inside end-to-end TLS to a server | HIDS on that server | The NIDS sees only ciphertext |
| A fake access point in the car park | WIDS | It is radio, not cable |
| `/etc/passwd` was edited | HIDS (file integrity) | File changes are local events |

### Worked example: why a new NIDS sees nothing
A new NIDS is plugged into an ordinary switch port. It sees only broadcasts and its own packets. Why?

1. A switch learns which MAC address is behind which port.
2. It forwards each unicast frame **only** to the port of its destination.
3. So the NIDS port receives only broadcasts and traffic addressed to the NIDS itself.

**Fix:** configure a **SPAN** session (port mirroring) to copy the wanted ports to the sensor's port, or put a **tap** on the link.

**Capacity check:** mirroring is not free. Six ports, each averaging 400 Mbps, mirrored onto one 1 Gbps SPAN port, need 6 x 0.4 = **2.4 Gbps**. The SPAN port can carry only 1 Gbps, so the switch silently **drops** the extra copies, and the NIDS may miss attacks. Mirror fewer ports, use a 10 Gbps monitor port, or use a tap aggregator.

### Analogy
A NIDS is a guard watching the corridor: they see everyone walking between rooms, but not what happens inside a room with the door shut. A HIDS is a guard inside one room: they see everything in that room, but nothing in the corridor or other rooms.

## 10.3 Detection Methods

| Method | How it works | Strength | Weakness |
|---|---|---|---|
| **Signature-based (misuse)** | Matches known attack patterns | Accurate for known attacks, few false positives | Cannot detect **new/zero-day** attacks; needs updates |
| **Anomaly-based** | Compares activity with a learned **normal baseline** | Can detect unknown attacks | **High false positives**; needs training |
| **Stateful protocol analysis** | Compares behaviour with protocol standards | Detects protocol misuse | Resource-heavy |
| **Heuristic / behaviour** | Rules based on suspicious behaviours | | |

### Why does it work like this?
- **Signature** detection is like antivirus: "does this traffic contain pattern X?" It only knows patterns someone has already written. A **zero-day** has no pattern yet, so even a fully up-to-date signature IDS misses it. But when a known pattern matches, it is very likely a real attack, so false positives are low.
- **Anomaly** detection asks a different question: "is this **different from normal**?" It first learns a **baseline** during a training period (for example, normal logins per hour). It can catch new attacks because they usually look unusual. But lots of harmless things are unusual too (a big backup, a new app, month-end reports), so false positives are high. If the training period already contained an attack, the attack becomes part of "normal".
- **Stateful protocol analysis** knows the rules of each protocol (for example HTTP or FTP) and tracks each session's state. A 9,000-character HTTP method or commands in an illegal order break the standard even if no signature exists. Tracking every session costs memory and CPU.
- **Heuristic/behaviour** rules describe suspicious actions, such as "a Word document starts PowerShell" or "one process encrypts hundreds of files in a minute".

### Worked example: anomaly detection with a z-score (Python)
A simple anomaly detector learns the mean and standard deviation of "logins per hour", then flags any hour that is more than 3 standard deviations away.

```python
baseline = [100, 104, 96, 102, 98]
mean = sum(baseline) / len(baseline)
std = (sum((x - mean) ** 2 for x in baseline) / len(baseline)) ** 0.5
print("mean", mean, "std", round(std, 2))
for count in [103, 107, 109, 90]:
    z = (count - mean) / std
    print(count, round(z, 2), "ALERT" if abs(z) > 3 else "ok")
```

Trace:

| Step | Working | Value |
|---|---|---|
| mean | (100 + 104 + 96 + 102 + 98) / 5 = 500 / 5 | 100.0 |
| squared deviations | 0, 16, 16, 4, 4 | sum = 40 |
| variance | 40 / 5 | 8 |
| std | square root of 8 | 2.83 |
| count 103 | (103 - 100) / 2.83 | z = 1.06, ok |
| count 107 | 7 / 2.83 | z = 2.47, ok |
| count 109 | 9 / 2.83 | z = 3.18, ALERT |
| count 90 | -10 / 2.83 | z = -3.54, ALERT (abs) |

Output:
```
mean 100.0 std 2.83
103 1.06 ok
107 2.47 ok
109 3.18 ALERT
90 -3.54 ALERT
```

Note the `abs()`: an unusually **low** count can also matter (for example, a log source that suddenly goes silent because an attacker stopped it).

### Worked example: which method fits?
| Scenario | Best method | Why |
|---|---|---|
| A well-known worm with a published exploit string | Signature | Known pattern, few false positives |
| A clerk downloads 50x more records than usual | Anomaly | Valid login, no pattern, only the volume is odd |
| An FTP session sends commands in an illegal order | Stateful protocol analysis | Breaks the protocol standard |
| Excel spawns a command shell | Heuristic/behaviour | Suspicious action, whatever the file is |

### Analogy
Signature detection is a guard with a book of **wanted posters**: excellent at spotting known criminals, useless against a new face. Anomaly detection is a guard who knows **everyone's normal routine**: they notice when something is off, but they also question the cleaner who came in early for once.

## 10.4 Alert Outcomes

| | Attack occurs | No attack |
|---|---|---|
| **Alert raised** | **True Positive** (correct) | **False Positive** (false alarm) |
| **No alert** | **False Negative** (missed attack, most dangerous) | **True Negative** (correct) |

- Too many false positives cause **alert fatigue**.
- Tuning thresholds trades off false positives and false negatives.

### How to read the four names
Read each name as two words:
- The **second word** says what the IDS **did**: positive = it raised an alert, negative = it stayed silent.
- The **first word** says whether that was **right**: true = correct, false = wrong.

So a **false negative** = "stayed silent, and that was wrong" = a missed attack. It is the most dangerous outcome because nobody knows they should respond. A **false positive** = "raised an alert, and that was wrong" = a false alarm.

### The numbers built from the four counts
| Metric | Formula | Plain question it answers |
|---|---|---|
| **Detection rate** (recall, true positive rate, TPR) | TP / (TP + FN) | Of all real attacks, how many did we catch? |
| **Miss rate** (false negative rate) | FN / (TP + FN) = 1 - recall | Of all real attacks, how many did we miss? |
| **False-positive rate** (FPR) | FP / (FP + TN) | Of all harmless events, how many raised an alarm? |
| **Precision** | TP / (TP + FP) | Of all alerts, how many were real? |
| **Accuracy** | (TP + TN) / total | Of everything, how much was classed correctly? |
| **F1 score** | 2 x P x R / (P + R) | One number balancing precision and recall |

**Memory trick:** look at the **denominator**. Recall divides by **attacks**. FPR divides by **benign events**. Precision divides by **alerts**.

### Worked example 1: building the confusion matrix
A test has 1,000 events, of which 50 are attacks. The IDS raises 60 alerts, and 45 of them are real attacks.

| Step | Working | Value |
|---|---|---|
| TP | alerts that were real | 45 |
| FP | 60 alerts - 45 real | 15 |
| FN | 50 attacks - 45 caught | 5 |
| TN | 950 benign - 15 false alarms | 935 |
| Recall | 45 / 50 | 90% |
| Precision | 45 / 60 | 75% |
| FPR | 15 / 950 | 1.58% |
| Accuracy | (45 + 935) / 1,000 | 98% |

The same calculation in Python:
```python
def metrics(tp, fp, fn, tn):
    return {
        "precision": round(tp / (tp + fp), 3),
        "recall": round(tp / (tp + fn), 3),
        "fpr": round(fp / (fp + tn), 4),
        "accuracy": round((tp + tn) / (tp + fp + fn + tn), 3),
    }
print(metrics(45, 15, 5, 935))
```
Output: `{'precision': 0.75, 'recall': 0.9, 'fpr': 0.0158, 'accuracy': 0.98}`

### Worked example 2: the base-rate fallacy
Why do real IDSs produce so many false alarms even when they sound "99% accurate"? Because attacks are **rare**.

A network has 1,000,000 events a day. Only 0.01% are attacks. The IDS has TPR = 99% and FPR = 1%.

| Step | Working | Value |
|---|---|---|
| Attacks | 1,000,000 x 0.0001 | 100 |
| Benign | 1,000,000 - 100 | 999,900 |
| TP | 100 x 0.99 | 99 |
| FP | 999,900 x 0.01 | 9,999 |
| Total alerts | 99 + 9,999 | 10,098 |
| Precision | 99 / 10,098 | about 0.98% (about 1%) |

So only about **1 alert in 100 is real**. The 1% false-positive rate is applied to a huge number of benign events, and it swamps the 99 real alerts.

**Which upgrade helps more?** If TPR rises to 100%, TP = 100 and precision is still about 0.99%. If FPR falls to 0.1%, FP = 999.9 and precision becomes 99 / 1,098.9 = about 9%. With rare attacks, **cutting the false-positive rate matters far more** than catching the last few attacks.

### Worked example 3: the accuracy paradox
10,000 events contain 10 attacks. A broken IDS **never** alerts.
- TN = 9,990, FN = 10, TP = 0, FP = 0.
- Accuracy = 9,990 / 10,000 = **99.9%**.
- Recall = 0 / 10 = **0%**.

High accuracy, total failure. That is why accuracy alone is a poor measure for an IDS; always ask for recall and the false-positive rate.

### Worked example 4: tuning a threshold
An anomaly IDS gives each event a score and alerts when score >= t.
Normal scores: 10, 12, 15, 18, 22, 25, 30, 35, 41, 48. Attack scores: 33, 45, 52, 60, 75.

| Threshold t | FP (normal >= t) | FN (attack < t) | Total errors |
|---|---|---|---|
| 20 | 6 | 0 | 6 |
| 30 | 4 | 0 | 4 |
| 40 | 2 | 1 | 3 |
| 50 | 0 | 2 | 2 |

As t rises, false positives fall and false negatives rise. Fewest total errors is not always the goal: if a missed attack costs far more than a false alarm, choose a lower threshold.

### Worked example 5: comparing two IDSs by cost
A missed attack costs Rs 50,000; a false alarm costs Rs 20 of analyst time.
- IDS A: 10 misses, 500 false alarms: 10 x 50,000 + 500 x 20 = Rs 510,000.
- IDS B: 2 misses, 3,000 false alarms: 2 x 50,000 + 3,000 x 20 = Rs 160,000.

B is cheaper by Rs 350,000 even though it raises six times more false alarms.

### Worked example 6: alert fatigue in numbers
One analyst is on duty around the clock and needs 4 minutes per alert. Capacity = 24 x 60 / 4 = 360 alerts a day. If the IDS raises 600 a day, 240 are never looked at, and real attacks hide among them. Tuning out false positives is often worth more than adding new rules.

### Analogy
A smoke alarm that goes off every time you make toast (false positives) soon gets its battery removed (alert fatigue). A smoke alarm that stays silent during a real fire (false negative) is worse.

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

### Worked example: reading a Snort rule
```
alert tcp $EXTERNAL_NET any -> $HOME_NET 80 (msg:"Possible SQL injection"; content:"UNION SELECT"; nocase; sid:1000001; rev:1;)
```

| Part | Value | Meaning |
|---|---|---|
| Action | `alert` | Report a match (`drop` would block it in inline mode; `log` and `pass` also exist) |
| Protocol | `tcp` | Only TCP packets |
| Source IP, port | `$EXTERNAL_NET any` | From outside, any source port |
| Direction | `->` | From source to destination (`<>` means both ways) |
| Destination IP, port | `$HOME_NET 80` | To our hosts, web port 80 |
| `msg` | "Possible SQL injection" | Text shown to the analyst |
| `content` | "UNION SELECT" | Bytes the payload must contain (`|FF|` style for hex bytes) |
| `nocase` | | Match regardless of upper/lower case |
| `sid` | 1000001 | Rule ID; local rules use 1,000,000 and above |
| `rev` | 1 | Revision number of the rule |

Everything before the brackets is the **header**; everything inside is the **options**.

**Two classic rule bugs:**
1. **Wrong direction.** `$HOME_NET any -> $EXTERNAL_NET 80` matches our users browsing other websites, not attacks on our servers.
2. **Missing `nocase`.** Content matching is case-sensitive by default, so `content:"union select"` misses `UNION SELECT`. SQL does not care about case, so attackers just change it.

### Honeypot, honeynet, honeytoken
| Decoy | What it is | Example |
|---|---|---|
| Honeypot | A whole decoy system | A fake SSH server in the DMZ |
| Honeynet | A network of honeypots | A fake subnet of "servers" |
| Honeytoken | A single piece of fake data | An `admin_backup` account nobody uses; a fake credit-card record |

**Why so few false positives?** A decoy has no real users and no production role, so **any** contact is unexpected. **Main risk:** a **high-interaction** honeypot is a real system; if an attacker takes it over, they can use it to attack real systems, so it must be isolated with strict outbound controls. A **low-interaction** honeypot only imitates services, which is safer but teaches you less.

### Worked example: what only a SIEM can see
Within ten minutes:
1. The firewall logs five failed VPN logins for user sara.
2. The file server logs a successful login by sara.
3. The proxy logs a 3 GB upload from sara's PC.

Each event alone looks normal, and each sits in a different log. A **SIEM** collects all three sources, normalises them (same time format, same user names) and runs a **correlation rule**: "failed logins, then success, then large upload, same user, within 10 minutes". A single NIDS or HIDS sees only one piece. Another typical SIEM rule is **impossible travel**: a VPN login from abroad minutes after the same user's badge was used in the office.

**SOC** is the team that watches the SIEM and responds. **EDR** records detailed activity on each endpoint and can isolate a host with one click; **XDR** extends this by correlating endpoint, email, network and cloud data.

### Worked example: why logs need NTP and protection
The firewall shows an attacker's connection at **10:02**. The web server shows the exploit at **09:57**, five minutes **before** the connection that carried it. That is impossible, so the server's clock must be about five minutes **behind**. Without **time synchronisation (NTP)**, events from different devices cannot be put in the right order.

Logs must also be **protected**: an attacker with root often deletes local logs. Forwarding logs in real time to a separate central server (which the attacker does not control) keeps the evidence.

### Worked example: file integrity monitoring (Python)
FIM stores a hash of every important file (the **baseline**) and later compares.
```python
import hashlib
def sha(data):
    return hashlib.sha256(data).hexdigest()[:12]
baseline = {"config.ini": sha(b"debug=false"), "app.py": sha(b"print('hi')")}
today    = {"config.ini": b"debug=true",     "app.py": b"print('hi')"}
for name in today:
    status = "OK" if sha(today[name]) == baseline[name] else "MODIFIED"
    print(name, status)
```
Output:
```
config.ini MODIFIED
app.py OK
```
Changing one word changes the whole SHA-256 hash (avalanche effect), so any edit is caught. **But** the baseline must be stored where the attacker cannot rewrite it (off the host, read-only media, or signed). If an attacker with root can "update the baseline", the bad file becomes the trusted one.

### Packet capture vs NetFlow
- **pcap** keeps every byte of every packet: perfect for forensics but huge. A 1 Gbps link averaging 30% use carries 0.3 x 10^9 x 86,400 / 8 = **3.24 x 10^12 bytes, about 3.2 TB a day**.
- **NetFlow** keeps only a summary of each conversation (who, to whom, which port, how many bytes, when). It is small enough to keep for months.

### Threat intelligence and IOCs
An **IOC** (indicator of compromise) is evidence of an attack: a malware file hash, a C2 domain, an attacker IP. File hashes are the easiest IOC for attackers to change: recompile the malware or change one byte, and the SHA-256 is completely different. Domains, IPs and especially **behaviour** are harder to change.

### Evasion techniques, worked through
| Technique | How it fools the IDS | Defence |
|---|---|---|
| Fragmentation | The pattern is split across packets, so no single packet matches | Reassemble fragments and TCP streams before matching |
| Encryption | The payload is unreadable to a NIDS | HIDS on the endpoint; inspect after TLS termination at a proxy you control |
| Obfuscation | `%55NION` is URL-encoded `UNION`; the server decodes it, a literal signature does not | Normalise and decode (as the server will) before matching |
| Low-and-slow | Events are spread out so no per-window count crosses the threshold | Longer windows, per-account limits, SIEM correlation over days |

**Fragmentation in Python:**
```python
rule = "cmd.exe"
packets = ["GET /scripts/..%c0%af../winnt/system32/cm", "d.exe?/c+dir"]
print([rule in p for p in packets])
print(rule in "".join(packets))
```
Output:
```
[False, False]
True
```
Each packet alone misses the rule; the reassembled stream matches.

**Low-and-slow in numbers:** a rule alerts on more than 10 failed logins per minute from one IP. An attacker who sends exactly 10 per minute never triggers it, yet makes 10 x 60 = 600 guesses an hour and 14,400 a day.

## 10.6 Incident Response Cycle (NIST)
**Preparation → Detection & Analysis → Containment, Eradication & Recovery → Post-Incident Activity.**

### Why this order?
- **Preparation** comes first because you cannot write a plan, buy tools or train people in the middle of an attack.
- **Detection & Analysis**: confirm that the alerts are a real incident and find its scope. Acting on a false alarm wastes effort and may cut off healthy systems.
- **Containment** before **eradication**: stop the spread first. Cleaning one machine while the malware keeps spreading to others is pointless.
- **Recovery**: restore systems from clean backups and watch them closely.
- **Post-Incident Activity**: the lessons-learned meeting; update playbooks, rules and controls so it does not happen again. The cycle then feeds back into Preparation.

### Worked example: put the actions in phase order
| Action | Phase |
|---|---|
| Write the incident playbook and set up contact lists | Preparation |
| SIEM alert; analyst confirms the server is infected | Detection & Analysis |
| Isolate the server from the network, keep it powered on | Containment |
| Remove the malware / reimage the server | Eradication |
| Restore data from clean backups, bring it back online | Recovery |
| Lessons-learned meeting two weeks later | Post-Incident Activity |

**Evidence matters.** Isolating a host from the network (for example with EDR's isolate feature) stops the attacker but keeps the machine running, so memory evidence (running processes, network connections, keys) survives. Powering it off destroys that memory, and reimaging destroys everything. Take evidence first, then eradicate.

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

## 10.8 Common Mistakes to Avoid
1. **"An IDS blocks attacks."** An IDS only alerts. Blocking needs an inline IPS (or another device the IDS tells to block).
2. **"An IPS on a SPAN port can block."** A SPAN port or tap gives only a copy. Blocking needs inline placement.
3. **"A false positive is a missed attack."** No. False positive = false alarm. False negative = missed attack (the most dangerous).
4. **"An up-to-date signature IDS catches zero-days."** A zero-day has no signature yet. Anomaly or behaviour detection is needed.
5. **"Anomaly detection has few false positives."** It is the opposite: many harmless events are unusual. Signature detection has few false positives.
6. **"A NIDS can read HTTPS."** It sees only ciphertext unless TLS is terminated somewhere it can inspect. Use a HIDS on the server, or a sensor behind a TLS-terminating proxy.
7. **"Precision and recall are the same thing."** Recall divides by real attacks; precision divides by alerts. False-positive rate divides by benign events.
8. **"99% accurate means 99% of alerts are real."** With rare attacks, precision can be about 1% (base-rate fallacy), and a silent IDS can still score 99.9% accuracy.
9. **"Raising the threshold reduces both errors."** It lowers false positives but raises false negatives. One threshold trades one error for the other.
10. **"Fail closed means traffic keeps flowing."** Fail closed stops all traffic; fail open lets it pass uninspected.
11. **"Snort content matching ignores case."** It is case-sensitive unless you add `nocase`.
12. **"A honeytoken is a decoy server."** A honeytoken is fake **data** (an account, a record). The decoy server is a honeypot; many honeypots make a honeynet.
13. **"Wipe the infected machine straight away."** Contain first (isolate), keep evidence, then eradicate.
14. **"Clock differences between logs don't matter."** Without NTP, events cannot be correlated or put in order.

## 10.9 Check Yourself
1. An IDS is tested on 50 attacks and 5,000 benign events. It catches 45 attacks and raises 100 false alarms. Find the recall, the false-positive rate and the precision.
2. A network has 500,000 events a day, 0.02% of them attacks. The IDS catches every attack (TPR 100%) and has an FPR of 0.5%. About what share of alerts are real?
3. For each case, pick NIDS, HIDS or WIDS: (a) a fake access point copying the company SSID, (b) commands run on a server reached only over SSH, (c) a port scan against the whole server subnet.
4. In the rule `alert tcp $HOME_NET any -> $EXTERNAL_NET 443 (msg:"x"; content:"secret"; sid:1000050;)`, what is the header, and which direction of traffic does it watch?
5. Put in NIST order: restore from backup, write the playbook, confirm the alert is real, lessons-learned meeting, unplug the infected PC.
6. A rule alerts on more than 10 failed logins per minute from one IP. How many guesses a day can an attacker make at an even pace without any alert?

**Answers:**
1. Recall = 45 / 50 = 90%. FPR = 100 / 5,000 = 2%. Precision = 45 / (45 + 100) = 45 / 145 = about 31%.
2. Attacks = 500,000 x 0.0002 = 100, so benign = 499,900. TP = 100. FP = 499,900 x 0.005 = about 2,500. Precision = 100 / 2,600 = about 3.8%. Only about 1 alert in 26 is real.
3. (a) WIDS, because it is radio traffic. (b) HIDS, because SSH is encrypted and the commands are local. (c) NIDS, because one sensor sees the scan across many hosts.
4. The header is `alert tcp $HOME_NET any -> $EXTERNAL_NET 443`. It watches traffic going **out** from our network to outside servers on port 443. (Since port 443 is usually HTTPS, the content "secret" would normally be encrypted, so this rule would rarely match.)
5. Write the playbook (Preparation), confirm the alert is real (Detection and Analysis), unplug the infected PC (Containment), restore from backup (Recovery), lessons-learned meeting (Post-Incident Activity).
6. 10 per minute x 60 minutes x 24 hours = 14,400 guesses a day with no alert. This is a low-and-slow attack.

## 10.10 Quick Revision Box
- **IDS** = passive, out-of-band (tap/SPAN), alerts, **detective**; failure does not affect traffic. **IPS** = **inline**, blocks/drops/resets, **preventive**; false positives drop real traffic. **Fail open** = traffic flows uninspected; **fail closed** = all traffic stops.
- **NIDS** (Snort, Suricata, Zeek): many hosts, blind to encrypted payloads and local events. **HIDS** (OSSEC, Wazuh, Tripwire): logs, file integrity, system calls on one host; sees decrypted data. **WIDS**: rogue/evil-twin APs. **Hybrid**: both.
- Switches send unicast only to the destination port: a sensor needs **SPAN** or a **tap**; watch SPAN oversubscription.
- **Signature** = known patterns, few false positives, misses zero-days, needs updates. **Anomaly** = learned baseline, catches unknown attacks, many false positives, needs clean training. **Stateful protocol analysis** = checks protocol rules, resource-heavy. **Heuristic** = suspicious-behaviour rules.
- **TP** alert + attack; **FP** false alarm; **FN** missed attack (most dangerous); **TN** correct silence. Too many FPs = **alert fatigue**. Raising a threshold: fewer FPs, more FNs.
- **Recall** = TP / (TP + FN); **FPR** = FP / (FP + TN); **precision** = TP / (TP + FP); **accuracy** = (TP + TN) / total; **F1** = 2PR / (P + R).
- **Base-rate fallacy**: rare attacks + small FPR = mostly false alarms (1,000,000 events, 0.01% attacks, TPR 99%, FPR 1% gives precision about 1%). Lowering FPR helps precision far more than raising TPR.
- **Snort rule** = header (action, protocol, source IP/port, direction, destination IP/port) + options (msg, content, nocase, sid, rev). `alert` reports, `drop` blocks inline. Content is case-sensitive without `nocase`. Local SIDs are 1,000,000 and up.
- **Honeypot** (decoy system), **honeynet** (network of them), **honeytoken** (fake data). Few false positives; high-interaction honeypots must be isolated.
- **SIEM** correlates logs from many sources; **SOC** is the team; **EDR/XDR** watch endpoints / everything. Logs: central, protected, **NTP**-synchronised. **FIM** = hash baseline kept where attackers cannot change it. **pcap** = full packets (huge); **NetFlow** = summaries. **IOCs** = hashes, IPs, domains (hashes are easiest to evade).
- **Evasion**: fragmentation (reassemble), encryption (inspect at endpoint/after TLS ends), obfuscation (normalise/decode), low-and-slow (longer windows, correlation).
- **NIST IR**: Preparation → Detection & Analysis → Containment, Eradication & Recovery → Post-Incident Activity. Contain before you eradicate; isolate but keep powered on to save memory evidence.

---

# 11. Risk Assessment

> **The Big Idea:** no organisation can protect everything perfectly, because money, time and staff are limited. Risk assessment is how you decide **where to spend**. You list what you own, ask what could go wrong and how weak you are, then estimate **how likely** each problem is and **how much it would hurt**. The biggest risks get treated first, and a control is worth buying only if it saves more than it costs. NSCT questions on this topic are mostly short calculations (SLE, ALE, control value), "which treatment is this?", "which STRIDE threat is this?", backup and recovery scenarios, and matching a document or standard to its job.

> **How to study this chapter:** do every calculation on paper before you read the answer. Write the formula first, then put the numbers in. Most wrong answers in this topic come from using the wrong formula (SLE instead of ALE) or the wrong form of a number (40 instead of 0.4).

## 11.1 Core Formula and Terms
- **Risk = Threat × Vulnerability × Impact** (or **Likelihood × Impact**).
- **Asset**: what you protect. **Threat**: what could go wrong. **Vulnerability**: weakness. **Likelihood/Probability**, **Impact/Consequence**.
- **Inherent risk**: before controls. **Residual risk**: remaining **after** controls. **Risk appetite/tolerance**: how much risk the organisation will accept.

### Why multiply and not add?
Multiplying means that if **any one part is zero, the risk is zero**. A threat with no vulnerability to use cannot hurt you. A weakness that no threat will ever use is not a risk. A likely event that causes no harm does not matter. Adding would wrongly give a risk score even when one part is missing.

### Analogy: a house in the rain
- **Asset:** the furniture inside the house.
- **Threat:** heavy rain.
- **Vulnerability:** a hole in the roof.
- **Impact:** the furniture is ruined.
- No rain (no threat) or no hole (no vulnerability) means no damage. Fixing the roof (a **control**) lowers the likelihood. Putting the furniture on a raised platform lowers the impact. Whatever risk is left after both fixes is the **residual risk**.

### Worked example: label each part of a story
"An unpatched web server holds the customer database. A ransomware gang scans the internet for that unpatched version. If it gets in, the shop cannot take orders for days."

| Part of the story | Term |
|---|---|
| Customer database and web server | Asset |
| Ransomware gang | Threat (threat agent) |
| Missing patch | Vulnerability |
| Shop cannot take orders for days | Impact |
| Chance that the gang finds and uses the hole | Likelihood |

### Worked example: inherent vs residual risk on a 1 to 5 scale
A risk has likelihood **4** and impact **5**. Score = 4 × 5 = **20** (this is the inherent risk, before controls).
Patching lowers the likelihood to **2**. New score = 2 × 5 = **10** (the residual risk).
If the risk appetite says "scores above 8 must be treated further", then 10 is still too high: add another control, or a named manager must formally accept it.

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

### Why this order?
- You cannot judge a threat until you know **what you are protecting** and **what it is worth** (steps 1 and 2).
- **Analysis** measures each risk (how likely, how bad). **Evaluation** compares those results with the criteria set in step 1 and puts them in order. Students often mix these two up: analysis gives the number, evaluation decides what the number means.
- Treatment comes only after evaluation, so money goes to the biggest risks first.
- Monitoring never stops, because new threats appear and controls get old. The results are written in a **risk register** (risks, owners, ratings, planned treatments).

### Analogy: a doctor's visit
Context = why you came. Assets = your body. Threats and vulnerabilities = germs and a weak immune system. Analysis = tests that measure how serious it is. Evaluation = the doctor decides which problem is most urgent. Treatment = medicine. Monitoring = the follow-up visit.

## 11.3 Qualitative vs Quantitative

| | Qualitative | Quantitative |
|---|---|---|
| Scale | High / Medium / Low, risk matrix | Monetary values |
| Basis | Judgement, experience | Data and calculations |
| Pros | Quick, easy | Objective, supports cost–benefit analysis |
| Cons | Subjective | Needs accurate data; time-consuming |
| Examples | Risk matrix, Delphi technique | SLE, ARO, ALE |

### Which one should you pick?
- **No reliable loss data, need a quick ranking** (a small start-up, a first assessment) → qualitative.
- **Management wants a rupee figure to justify a budget**, and past incident data exists → quantitative.
- Many organisations use both: a qualitative matrix to find the top risks, then quantitative maths on those few.

**Delphi technique:** experts give their opinions **anonymously** in several rounds. After each round they see a summary of the others' answers and may change theirs, until the group agrees. Anonymity stops a senior person from pushing everyone else into agreeing. It is a qualitative method because it is based on judgement, not data.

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

### Why does it work like this?
- **SLE** answers "how much do we lose **each time** it happens?" So it uses only the asset value and the share lost.
- **ARO** answers "how many times **per year**?" "Once every 5 years" means 1 ÷ 5 = **0.2** per year. "Three times a year" means ARO = **3**. ARO can be bigger than 1.
- **ALE** spreads the loss over a year so that it can be compared with a **yearly** control cost. That is why the control cost must also be per year.

### Analogy: a phone that keeps cracking
Your phone is worth Rs 100,000. Each time you drop it, the screen repair costs 20% of its value: SLE = Rs 20,000. You drop it about twice a year: ARO = 2, so ALE = Rs 40,000 a year. A Rs 5,000 case that cuts drops to once every two years (ARO = 0.5) gives a new ALE of Rs 10,000. Value of the case = 40,000 − 10,000 − 5,000 = **Rs 25,000 a year**. Buy the case.

### Worked example: from "once every N years" to ALE
A database server is worth Rs 4,000,000. A disk-and-controller failure would damage 30% of it (EF = 0.3). It is expected once every 4 years.

| Step | Formula | Working | Result |
|---|---|---|---|
| 1 | ARO = 1 ÷ years | 1 ÷ 4 | 0.25 |
| 2 | SLE = AV × EF | 4,000,000 × 0.3 | Rs 1,200,000 |
| 3 | ALE = SLE × ARO | 1,200,000 × 0.25 | Rs 300,000 per year |

### Worked example: working backwards
- **Find EF:** SLE = Rs 750,000 and AV = Rs 2,500,000. EF = SLE ÷ AV = 750,000 ÷ 2,500,000 = **0.3 (30%)**.
- **Find ARO:** ALE = Rs 90,000 and SLE = Rs 450,000. ARO = ALE ÷ SLE = **0.2**, which is once every 5 years.

### Worked example: is the control worth it? (a control that lowers ARO)
SLE = Rs 400,000. Without the control the event happens once every 2 years (ARO 0.5). The control costs Rs 120,000 a year and lowers ARO to 0.1.

| Quantity | Working | Result |
|---|---|---|
| ALE before | 400,000 × 0.5 | Rs 200,000 |
| ALE after | 400,000 × 0.1 | Rs 40,000 |
| Control value | 200,000 − 40,000 − 120,000 | **Rs 40,000** (positive, so worth it) |

A **positive** value means the control saves more than it costs. A **negative** value means it costs more than it saves. Zero is the break-even point, so the **most** you should pay for a control each year is ALE before − ALE after.

### Worked example: return on security investment (ROSI)
Some exams ask for ROSI, a percentage. A common form is:

**ROSI = (ALE before − ALE after − annual cost) ÷ annual cost**

ALE before = Rs 500,000, ALE after = Rs 100,000, cost = Rs 160,000 a year.
ROSI = (500,000 − 100,000 − 160,000) ÷ 160,000 = 240,000 ÷ 160,000 = **1.5 = 150%**.

### Worked example: a control with a one-off price
A control costs Rs 300,000 to buy and lasts 3 years, plus Rs 20,000 a year to maintain. Annual cost = 300,000 ÷ 3 + 20,000 = **Rs 120,000**. Always turn a one-off price into a yearly cost before you compare it with ALE.

## 11.5 Risk Treatment Options

| Option | Meaning | Example |
|---|---|---|
| **Avoid** | Eliminate the activity | Do not store card data |
| **Mitigate / Reduce** | Apply controls | Install firewall, patch |
| **Transfer / Share** | Shift to a third party | Cyber insurance, outsourcing |
| **Accept / Retain** | Live with the risk | Low-impact risk, cost of control exceeds loss |
| **Ignoring/denying** a risk is **not** valid treatment |

### Why is accepting a risk different from ignoring it?
**Acceptance** is a decision: someone with authority looks at the risk, writes it in the register, agrees it is within the risk appetite, and keeps watching it. **Ignoring** means nobody decided anything and nobody owns it. If the loss happens, acceptance was a planned choice; ignoring was negligence.

### Transfer moves the money, not the responsibility
Insurance pays for the loss, but the organisation still owns the data and is still blamed by customers and regulators. Outsourcing card payments to a PCI DSS compliant provider moves the technical work, but you still must check the provider (due diligence).

### Treatments can be combined
A shop patches its servers (mitigate) and then buys cyber insurance for whatever risk is left (transfer the residual risk). This is normal.

### Mitigation can lower likelihood or impact
| Control | Which factor it lowers | Why |
|---|---|---|
| Patching a server | Likelihood | The hole is closed, so the attack is less likely to work |
| Backup generator | Impact | The power cut still happens, but the business keeps running |
| Off-site backups | Impact | Ransomware may still hit, but data can be restored |
| Staff phishing training | Likelihood | Fewer people click the link |

## 11.6 Risk Matrix (Qualitative)

| Likelihood ↓ / Impact → | Low | Medium | High |
|---|---|---|---|
| **High** | Medium | High | **Critical** |
| **Medium** | Low | Medium | High |
| **Low** | Low | Low | Medium |

### How to read it
Find the **row** for likelihood and the **column** for impact; the cell is the rating. Example: likelihood Medium, impact High → **High**. Likelihood Low, impact High → **Medium** (a rare disaster still deserves attention).

### Worked example: ranking risks with scores
On a 1 to 5 scale, score = likelihood × impact.

| Risk | Likelihood | Impact | Score | Order |
|---|---|---|---|---|
| Phishing | 4 | 3 | 12 | 1st |
| Insider leak | 2 | 4 | 8 | 2nd |
| Flood | 1 | 5 | 5 | 3rd |

The flood has the worst impact but the lowest score, because it is so unlikely. The matrix makes this comparison quick.

The same ranking in Python:
```python
risks = {"phishing": (4, 3), "insider": (2, 4), "flood": (1, 5)}
scores = {name: l * i for name, (l, i) in risks.items()}
print(sorted(scores, key=scores.get, reverse=True))  # ['phishing', 'insider', 'flood']
```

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

### Why is STRIDE useful?
Each letter is the **opposite** of a security property. So if you know which property a story breaks, you know the STRIDE letter. Teams walk through a **data flow diagram** (processes, data stores, data flows, trust boundaries) and ask the six STRIDE questions at each element.

### Worked example: name the STRIDE threat
| Story | STRIDE threat | Property broken |
|---|---|---|
| An email forges the CEO's address to ask for a transfer | Spoofing | Authentication |
| A user edits a hidden price field in a web form from 5,000 to 50 | Tampering | Integrity |
| A customer says "I never placed that order", and there are no logs | Repudiation | Non-repudiation |
| An error page shows the database password in a stack trace | Information disclosure | Confidentiality |
| A botnet floods the login page so real users cannot log in | Denial of service | Availability |
| A bug in a root-owned program gives a normal user a root shell | Elevation of privilege | Authorization |

### Worked example: a DREAD score
Each factor is scored 0 to 10 and the average is the rating. Threat X: Damage 8, Reproducibility 10, Exploitability 7, Affected users 10, Discoverability 5.
Total = 8 + 10 + 7 + 10 + 5 = 40. Average = 40 ÷ 5 = **8.0** (high priority).

**Attack trees:** the attacker's goal is the root; each branch is one way to reach it (for example "steal data" ← "phish an admin" or "exploit unpatched VPN"). It shows which branch is cheapest for the attacker, so you defend that first.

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

### How to remember them
- **27001** = the **management system** you get certified for. **27002** = the **list of controls** that help you meet it. **27005** = **risk** for information security. **31000** = risk for **anything** (not only IT).
- **NIST 800-30** = how to **do** a risk assessment. **800-53** = a catalogue of **controls**.
- **NIST CSF functions in a timeline:** know your assets (Identify) → put up defences (Protect) → notice an attack (Detect) → contain it (Respond) → restore and learn (Recover). Govern (v2.0) sits over all of them: strategy, roles, policy.

| Activity | NIST CSF function |
|---|---|
| Keeping an asset inventory | Identify |
| MFA and staff training | Protect |
| IDS alerts and log monitoring | Detect |
| Isolating an infected laptop | Respond |
| Restoring from backups, updating the plan with lessons learned | Recover |

## 11.9 Business Continuity and Disaster Recovery
- **BIA** (Business Impact Analysis): identifies critical functions and impact of downtime.
- **BCP** (Business Continuity Plan): keeps operations running.
- **DRP** (Disaster Recovery Plan): restores IT systems after a disaster.
- **RTO** (Recovery Time Objective): maximum acceptable downtime.
- **RPO** (Recovery Point Objective): maximum acceptable **data loss** measured in time.
- **MTD/MTTR/MTBF**: maximum tolerable downtime / mean time to repair / mean time between failures.
- **Backup types:** **Full**, **Incremental** (changes since last backup of any type), **Differential** (changes since last full).
- **Site types:** **Hot** (ready, minimal downtime), **Warm** (partially ready), **Cold** (empty space, longest recovery).

### Why does the BIA come first?
The BIA tells you which functions matter most and how long each can be down (the **MTD**). Only then can you set an **RTO** for each system, and the RTO must be **no longer than the MTD**. If the business dies after 8 hours, a plan that needs 10 hours to recover has failed before it starts.

### RPO vs RTO on a timeline
```
 last good backup        disaster              service back
       |-------- RPO --------|-------- RTO --------|
   (data lost in this gap)       (downtime in this gap)
```
- RPO looks **backwards** from the disaster: how much data (in time) can we lose? Backups every 6 hours means up to **6 hours** of data can be lost.
- RTO looks **forwards**: how long until the service is back?

### Worked example: does the backup schedule meet the RPO?
Backups run every 6 hours. The RPO is 4 hours. Worst case: the disaster happens just before the next backup, so almost 6 hours of data are lost. 6 > 4, so the schedule **does not** meet the RPO. Backups must run at least every 4 hours.

### Worked example: availability from MTBF and MTTR
Availability = MTBF ÷ (MTBF + MTTR). A server runs 990 hours between failures on average (MTBF) and takes 10 hours to repair (MTTR): 990 ÷ (990 + 10) = 990 ÷ 1,000 = **0.99 = 99%**. Faster repairs (smaller MTTR) raise availability.

### Worked example: which backups do I restore?
Full backup on Sunday night. The server fails on Thursday morning, before Thursday's backup.

| Scheme | Sets to restore | Count |
|---|---|---|
| Full + **incremental** each night | Sunday full, Monday inc, Tuesday inc, Wednesday inc | 4 |
| Full + **differential** each night | Sunday full, Wednesday differential | 2 |

Why: each incremental holds only one day's changes, so you need all of them in order. Each differential holds **everything since the full**, so only the newest one is needed.

### Worked example: how big is each backup?
After the Sunday full, 2 GB of new files change each day (different files each day).

| Day | Incremental size | Differential size |
|---|---|---|
| Monday | 2 GB | 2 GB |
| Tuesday | 2 GB | 4 GB |
| Wednesday | 2 GB | 6 GB |
| Thursday | 2 GB | 8 GB |

Trade-off: incremental = **fastest, smallest backups, slowest restore**. Differential = backups grow each day, but restore needs only **two** sets. Full every night = **fastest restore, most storage**.

### Analogy: site types as places to live
- **Hot site:** a furnished flat with your clothes already in the cupboard. Move in tonight.
- **Warm site:** a flat with furniture but no clothes. Move in after a day or two of unpacking.
- **Cold site:** an empty room with power and walls. You must buy everything first.

## 11.10 Security Policies and Governance
- **Policy** (high-level, mandatory) → **Standard** (specific requirements) → **Procedure** (step-by-step) → **Guideline** (recommendations).
- **Security audit**, **compliance**, **penetration test** (authorised simulated attack), **vulnerability assessment** (identify weaknesses only).
- **Due care** (doing the right thing) vs **due diligence** (investigating and verifying).
- Roles: **Data owner**, **data custodian**, **data user**, **CISO**.
- **Data classification:** Public, Internal, Confidential, Restricted/Secret.

### Worked example: label each document
| Sentence | Type |
|---|---|
| "All company data must be protected according to its classification." | Policy |
| "Passwords must be at least 12 characters long." | Standard |
| "Step 1: open the admin console. Step 2: click Reset. Step 3: ..." | Procedure |
| "Consider using a passphrase that is easy for you to remember." | Guideline |

Words like **must** point to policy or standard (mandatory). **Should / consider** points to a guideline. Numbered steps point to a procedure.

### Data owner vs data custodian
- The **data owner** (usually a business manager, such as the HR head) decides the classification and who may access the data, and is **accountable** for it.
- The **data custodian** (usually IT, such as the DBA) does the daily work the owner asks for: backups, applying access rights, keeping the system running.
- The **data user** uses the data for work and follows the rules.

### Penetration test vs vulnerability assessment
A vulnerability assessment **lists** weaknesses (like a doctor's check-up list). A penetration test **tries to exploit** them, with written permission, to show what an attacker could really do.

### Due diligence vs due care
**Due diligence** = finding out (checking a cloud vendor's security reports before signing). **Due care** = acting on what you found (actually applying the patches, actually enforcing the policy).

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

### Why should a policy be technology neutral?
Technology changes every few years, but the goal does not. If the policy says "use SMS codes", it must be rewritten when SMS codes become weak. If it says "strong authentication", only the standard below it changes. The policy stays stable and approved.

### Why do Bell LaPadula and Biba look like mirror images?
- **Bell LaPadula protects secrets.** A Secret-cleared user may not **read up** (Top Secret is above them). They also may not **write down** (copying Secret text into a Confidential file would leak it to people with lower clearance). Writing **up** and reading **down** are allowed.
- **Biba protects correctness.** A Medium-integrity user may not **read down** (low-quality data could corrupt their work). They may not **write up** (they could spoil trusted High-integrity data). Reading **up** and writing **down** are allowed.

### Worked example: which actions are allowed?
Subject at level **Secret / Medium**, with three objects above, at and below.

| Action on an object one level higher | Bell LaPadula | Biba |
|---|---|---|
| Read up | Denied | Allowed |
| Write up | Allowed | Denied |

| Action on an object one level lower | Bell LaPadula | Biba |
|---|---|---|
| Read down | Allowed | Denied |
| Write down | Denied | Allowed |

### Worked example: name the model
| Story | Model |
|---|---|
| A clerk can create a vendor but a different person must approve its payment; all changes go through a controlled program | Clark Wilson |
| A consultant who advised Bank A may not open Bank B's files | Chinese Wall (Brewer Nash) |
| A Secret user cannot paste text into an Unclassified memo | Bell LaPadula |

### Worked example: the exceptions process
A legacy lab machine cannot run MFA. Correct handling: write the exception down, set an end date (for example 6 months), have a named manager accept the risk, and add a compensating control (for example, put the machine on an isolated network). Simply turning MFA off "until someone complains" is not an exception process; it is ignoring the risk.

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

## 11.13 Common Mistakes to Avoid
- **Giving the SLE when the question asks for the ALE.** SLE is one incident; ALE is per year. Read the last line of the question again.
- **Using EF as a whole number.** 40% is 0.4. Multiplying by 40 makes the answer 100 times too big.
- **Turning "once every 5 years" into ARO = 5.** It is 1 ÷ 5 = 0.2. ARO = 5 would mean five times a year.
- **Forgetting that ARO can be more than 1.** "Twelve phishing incidents a year" is ARO = 12.
- **Comparing a one-off price with a yearly ALE.** Spread the price over the control's life first.
- **Forgetting to subtract the control's cost.** Control value = ALE before − ALE after − annual cost. A control that cuts ALE by Rs 50,000 but costs Rs 80,000 a year loses Rs 30,000.
- **Calling "ignoring a risk" acceptance.** Acceptance is a documented decision by someone with authority.
- **Thinking insurance removes the risk.** It transfers the money loss; the data, the reputation and the legal duty stay with you.
- **Mixing up RPO and RTO.** RPO = data loss (look back to the last backup). RTO = downtime (look forward to recovery).
- **Restoring only the last incremental.** Incremental restores need the full backup plus every incremental after it, in order.
- **Mixing up Bell LaPadula and Biba.** BLP = confidentiality (no read up, no write down). Biba = integrity (no read down, no write up).
- **Calling a vulnerability scan a penetration test.** A scan finds weaknesses; a pen test tries to exploit them, with permission.
- **Mixing up analysis and evaluation.** Analysis measures the risk; evaluation compares it with the criteria and sets priorities.

## 11.14 Check Yourself (answers below)
1. A laptop fleet is worth Rs 3,000,000. One theft incident loses 10% of it, and thefts happen twice a year. What are the SLE and the ALE?
2. A control costs Rs 90,000 a year and lowers ALE from Rs 200,000 to Rs 40,000. What is its value, and is it worth buying?
3. Full backup on Sunday, differential every night. The server fails on Friday before that night's backup. Which backups do you restore?
4. A user claims "I never approved that payment", and the system kept no logs. Which STRIDE threat is this, and which property is missing?
5. Backups run every 12 hours and the RPO is 8 hours. Does the schedule meet the RPO?
6. A subject cleared for Secret wants to copy text into an Unclassified file. What does Bell LaPadula say, and why?

**Answers:**

1. SLE = 3,000,000 × 0.1 = Rs 300,000. ALE = 300,000 × 2 = Rs 600,000 per year.
2. Value = 200,000 − 40,000 − 90,000 = Rs 70,000 per year. It is positive, so the control is worth buying.
3. The Sunday full backup and Thursday's differential (two sets), because each differential holds all changes since the full.
4. Repudiation. The missing property is non-repudiation (logs or digital signatures would provide it).
5. No. Up to 12 hours of data can be lost, and 12 is more than the 8 hours allowed.
6. Denied. It is a write down (no write down, the star property), which could leak Secret information to people with lower clearance.

## 11.15 Quick Revision Box
- **Risk = Likelihood × Impact** (or Threat × Vulnerability × Impact). Any part zero → no risk.
- **Inherent** = before controls. **Residual** = after controls. **Appetite** = how much risk is acceptable.
- Process: context → assets → threats → vulnerabilities → **analysis** (measure) → **evaluation** (prioritise) → treatment → monitor → communicate.
- Qualitative = H/M/L matrix, Delphi, quick but subjective. Quantitative = rupees (SLE, ARO, ALE), objective but needs data.
- **SLE = AV × EF. ALE = SLE × ARO.** "Once every N years" → ARO = 1/N. EF 40% → 0.4.
- **Control value = ALE before − ALE after − annual cost.** Positive → worth it. Max yearly spend = ALE before − ALE after. **ROSI = value ÷ cost.**
- Treatment: **Avoid** (stop the activity), **Mitigate** (controls), **Transfer** (insurance, outsourcing), **Accept** (documented decision). Ignoring is not a treatment.
- Matrix: Medium likelihood + High impact → High; Low + High → Medium; High + High → Critical.
- **STRIDE:** Spoofing (authentication), Tampering (integrity), Repudiation (non-repudiation), Information disclosure (confidentiality), Denial of service (availability), Elevation of privilege (authorization). **DREAD** = average of five 0–10 scores.
- Standards: 27001 ISMS (certifiable), 27002 controls, 27005 IS risk, 31000 general risk, NIST 800-30 risk assessment, 800-53 controls, CSF = Identify, Protect, Detect, Respond, Recover (+ Govern), PCI DSS = card data.
- BIA → MTD → RTO (RTO ≤ MTD). **RPO = data loss in time, RTO = downtime.** Availability = MTBF ÷ (MTBF + MTTR).
- Backups: full (fast restore, big), incremental (since last backup; restore full + all incrementals), differential (since last full; restore full + latest differential). Sites: hot (minutes), warm (days), cold (longest).
- Policy (what, mandatory) → standard (specific must) → procedure (steps) → guideline (should). Due diligence = investigate; due care = act.
- Owner decides and is accountable; custodian does the daily work; user follows rules.
- Pen test = exploit with permission; vulnerability assessment = list weaknesses.
- Policy types: enterprise, issue-specific (AUP, BYOD), system-specific. Needs management approval and consequences to be enforceable. Exceptions: documented, time-limited, accepted by a named manager.
- Models: **Bell LaPadula** (confidentiality: no read up, no write down), **Biba** (integrity: no read down, no write up), **Clark Wilson** (well-formed transactions + separation of duties), **Chinese Wall** (conflict of interest).

---

# 12. Law, Ethics and Privacy

## 12.0 The Big Idea
Every other chapter in this guide asks **"can we protect it?"** This chapter asks three different questions:
1. **Law:** what does the law *forbid* or *require*? (Breaking it means fines or prison.)
2. **Ethics:** what *should* a professional do, even when the law is silent? (Breaking it costs trust, jobs and reputation.)
3. **Privacy:** what are people's rights over data *about them*, and how must organisations use that data?

A useful way to keep them apart:

| Question | Answered by | Example |
|---|---|---|
| Is it allowed? | **Law** (PECA, GDPR, HIPAA...) | Logging in to someone's account without permission is a crime |
| Is it right? | **Ethics** (ACM, IEEE, (ISC)² codes) | Telling a client about a flaw you found, even if they did not ask |
| Is the data used fairly? | **Privacy** principles and rights | Not using delivery addresses for advertising without consent |

> **How to study this chapter:** for every scenario, ask (1) *Who is involved and where?* (that picks the law), (2) *Was there permission?* (that separates crime from testing, and white hat from black or grey hat), and (3) *What was the data collected for?* (that decides most privacy questions). Most NSCT questions here are short scenarios built on those three questions.

## 12.1 Cybercrime Categories
- **Computer-focused crimes**: hacking, malware, DoS, unauthorised access, data theft.
- **Computer-assisted crimes**: fraud, identity theft, phishing, cyberstalking, cyberbullying, child exploitation, online harassment, cyberterrorism.
- Evidence handling: **digital forensics**, **chain of custody**, **hash verification of evidence**, **order of volatility** (RAM before disk), **write blockers**.

### Why two categories?
The split asks one question: **is the computer the target, or the tool?**
- **Computer-focused (computer as target):** the crime could not exist without computers. The attack is *on* the system: breaking in, crashing it, infecting it.
- **Computer-assisted (computer as tool):** the crime is an old crime (fraud, stalking, theft of identity) done *with* a computer. Without computers it would still exist, just in another form, like a forged letter or a stalker following someone on the street.

### Analogy: the car
A thief who steals a car commits a crime **against the car** (computer-focused). A thief who uses a car as the getaway vehicle in a bank robbery commits a crime **with the car** (computer-assisted).

### Worked example: classify each case
| Case | Target or tool? | Category |
|---|---|---|
| A student floods the university portal with traffic so nobody can log in during results day | The portal itself is attacked | Computer-focused (DoS) |
| A gang sends fake "your bank account is blocked" SMS messages to collect PINs | Computer/phone used to trick people | Computer-assisted (phishing, fraud) |
| Ransomware encrypts a hospital's file server | The server is attacked | Computer-focused (malware) |
| Someone repeatedly sends threatening messages to a classmate on social media | Platform used to harass a person | Computer-assisted (cyberstalking/harassment) |
| An insider copies the customer database to a USB drive and sells it | Data taken from the system | Computer-focused (data theft) |
| A criminal opens loans using a stolen CNIC copy found online | Stolen data used to pretend to be someone | Computer-assisted (identity theft) |

**Tip:** many real incidents are both. A phishing email (computer-assisted) may deliver malware (computer-focused). Exam questions usually point to one main act; classify by that act.

### Why evidence handling matters
A court can only punish what can be **proved**, and digital evidence is easy to change, often without anyone noticing (even opening a file can change its "last accessed" time). The evidence-handling tools exist to prove that the evidence shown in court is exactly what was found:
- **Write blocker:** a hardware or software device that lets an examiner *read* a disk but blocks every *write*, so the original is never changed.
- **Hash verification:** the examiner hashes the original disk and the copy (for example with SHA-256). Equal hashes prove the copy is bit-for-bit identical; the analysis is then done on the copy.
- **Chain of custody:** a written log of who held the evidence, when, and why. A gap in the log lets the defence argue that someone could have tampered with it.
- **Order of volatility:** collect the evidence that disappears fastest first (RAM is lost at power-off; disk data stays).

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

### Why are there so many laws and bodies?
Each one answers a different need:
- **PECA 2016** says what is a **crime** online and gives investigators their powers.
- **ETO 2002** makes electronic **documents and signatures legally valid**, so online contracts and e-commerce can work. It is about *recognition*, not punishment.
- **FIA's NCCIA** **investigates** cybercrime; **PTA** **regulates** telecom services and content. One investigates crimes, the other regulates the network.
- **Copyright Ordinance 1962 / IPO Pakistan** protect **creative and intellectual works**.
- **SBP regulations** set rules for **banks and payment systems**.

### Analogy: the road system
PECA is the list of traffic offences. ETO is the rule that says a digital driving licence counts as a real licence. The NCCIA is the police who investigate offences. PTA is the road authority that decides which roads are open.

### Worked example: which law or body?
| Scenario in Pakistan | Law or body | Why |
|---|---|---|
| A business wants to know if a contract signed with a digital signature is valid in court | **ETO 2002** | It gives legal recognition to electronic signatures and documents |
| A man creates a fake social media profile of a woman to harass her | **PECA 2016** | Identity misuse, cyberstalking and offences against dignity are PECA offences |
| A victim of online financial fraud wants the crime investigated | **FIA – NCCIA** | The federal cybercrime investigation agency |
| A website must be blocked under telecom/content rules | **PTA** | The telecom regulator blocks and regulates content and services |
| A software company finds its program being copied and sold | **Copyright Ordinance 1962 / IPO Pakistan** | Software code is protected by copyright |
| A bank must meet cyber-resilience rules for its payment systems | **SBP regulations** | State Bank rules for payments and banks |
| A person secretly reads someone's emails by breaking into their account | **PECA 2016** | Unauthorised access to data/system |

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

### Why does GDPR reach companies outside Europe?
GDPR follows the **people**, not the company's address. If a company in Lahore offers services to people in the EU, or monitors their behaviour, and processes their personal data, GDPR applies to that processing. That is why a Pakistani app with users in Germany must care about GDPR.

### Memory hook for the US laws
Match each law to **one kind of data or one kind of act**:

| Kind of data / act | Law | Hook |
|---|---|---|
| Health records | HIPAA | **H** for health |
| Public company accounts | SOX | the Enron and WorldCom scandals led to it |
| Bank and finance customer data | GLBA | finance |
| Student records | FERPA | **E**ducation |
| Children online (under 13) | COPPA | **C** for children |
| California residents | CCPA/CPRA | **C**alifornia |
| Card payments | PCI DSS | a contract rule set by the card brands, **not a law** |
| Hacking (unauthorised access) | CFAA | **F**raud and **A**buse |
| Copyright and anti-circumvention | DMCA | **M**illennium **C**opyright |

### Worked example: the GDPR fine ceiling
The guide's rule: up to **€20 million or 4% of global annual turnover**. For the most serious breaches the ceiling is **whichever of the two is higher**.

| Company's global annual turnover | 4% of turnover | Higher of (€20M, 4%) = ceiling |
|---|---|---|
| €100 million | €4 million | **€20 million** |
| €500 million | €20 million | **€20 million** (both equal) |
| €600 million | €24 million | **€24 million** |
| €2 billion | €80 million | **€80 million** |

**Why "whichever is higher"?** A fixed €20 million would be pocket change for a giant company, and 4% alone would be tiny for a small one. Taking the higher of the two keeps the threat serious for everyone. These are *maximums*; the actual fine depends on how serious the breach was.

### Worked example: which law applies?
| Scenario | Law/standard |
|---|---|
| A US clinic's patient records leak | HIPAA |
| A US public company's CFO changes revenue figures in the annual report | SOX |
| A US online game collects names and locations of 10-year-olds without parental consent | COPPA |
| An online shop stores customers' card numbers in plain text | PCI DSS (industry standard) |
| A Pakistani e-commerce site sells to customers in France | GDPR |
| A company exports strong encryption software and must check export controls | Wassenaar Arrangement |
| Countries cooperate on investigating cross-border cybercrime | Budapest Convention (2001) |
| A US student breaks into a company's server | CFAA |

## 12.4 Intellectual Property

| Type | Protects | Duration/Notes |
|---|---|---|
| **Copyright** | Original works (software code, books, music) | Automatic upon creation; long duration (typically life of author + decades) |
| **Patent** | Inventions/processes | Typically 20 years; must be novel, useful, non-obvious |
| **Trademark** | Brand names, logos | Renewable; identifies source of goods |
| **Trade secret** | Confidential business information | Lasts as long as secrecy is maintained |
| **License types** | Proprietary, open source (GPL, MIT, Apache), freeware, shareware, EULA | |

- **Software piracy** and **plagiarism** are violations of IP rights and ethical codes.

### Why does each type work differently?
- **Copyright protects the expression, not the idea.** Your exact code is protected, but anyone may write their own sorting program that does the same job in their own words. It is automatic because writing something original is enough.
- **A patent protects the invention itself**, even if someone writes different code for it. In return for this strong protection, the inventor must **publish** how it works, and the protection ends after about 20 years.
- **A trademark protects the name or logo** so customers are not confused about who made a product. It can be renewed for as long as it is used.
- **A trade secret has no registration at all.** It is protected only by keeping it secret (NDAs, access control). If it leaks or someone works it out honestly (reverse engineering), the protection is gone. Its advantage is that it never expires while it stays secret.

### Analogy: a restaurant
The restaurant's **name and logo** are trademarks. The **recipe book** written by the chef is copyrighted text. A brand-new **cooking machine** the owner invented could be patented. The **secret sauce recipe** that only two people know is a trade secret.

### Worked example: which protection fits?
| What needs protecting | Best fit | Reasoning |
|---|---|---|
| The source code of your mobile app | Copyright | Original written work; automatic |
| A new method for compressing video that you invented | Patent | A novel, useful, non-obvious process; competitors could otherwise re-code it |
| Your company's name "EduSoft" and its logo | Trademark | Identifies the source of goods |
| The customer-ranking formula only three staff know | Trade secret | Valuable while secret; a patent would publish it |

### Licences in practice
| Licence | Can you use, change and share it? | Main condition |
|---|---|---|
| **Proprietary / EULA** | Use only as the licence allows; usually no source code | Follow the End User License Agreement |
| **GPL** (copyleft) | Yes | If you **distribute** a modified version, you must release it **under the GPL** with its source code |
| **MIT** (permissive) | Yes, even inside closed-source products | Keep the copyright and licence notice |
| **Apache 2.0** (permissive) | Yes, even inside closed-source products | Keep notices and state changes; it also gives an explicit **patent licence** |
| **Freeware** | Free to use | Usually no source code; free price does not mean you may modify or resell |
| **Shareware** | Try before you buy | Pay after the trial period |

**Free price is not the same as free to change.** Freeware costs nothing but is usually still proprietary. Open source is about the right to see, change and share the code.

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

### Why is permission the whole difference?
A penetration tester and a criminal may run **exactly the same tools**. The only thing that makes one legal and the other a crime is **authorisation**: written permission from someone who has the right to give it, with a clear **scope** (which systems) and **rules of engagement** (what is allowed, when, and how). Testing a system outside the scope, even by accident, is no longer authorised.

### Analogy: the locksmith
A locksmith who opens your door because you called them is doing a job. The same locksmith opening your neighbour's door "just to show them it is weak" is breaking in, however good the intention. That second locksmith is the **grey hat**.

### Worked example: name the hacker type
| Scenario | Type | Key clue |
|---|---|---|
| A bank hires a firm, signs a scope document, and the firm tests the online banking site | White hat | Authorised |
| A teenager downloads a ready-made DoS tool and runs it against a school site without understanding it | Script kiddie | Uses existing tools, little skill |
| A group defaces a ministry website with a political message | Hacktivist | Political/social motive |
| Someone breaks into a shop's website without permission, then emails the owner to warn them | Grey hat | Unauthorised but not malicious |
| A government-backed group quietly stays inside a defence network for months | State-sponsored / APT | Government-backed, long-term |
| A sacked employee uses an old password to delete company files | Insider threat | Insider access misused |
| Criminals steal card numbers and sell them | Black hat | Malicious and unauthorised |

### Worked example: responsible disclosure, step by step
1. A researcher finds a flaw in a university's exam portal **during a bug bounty programme** (so testing was authorised by the programme's rules).
2. They collect only the minimum proof needed (for example, showing they *could* read one record, not downloading all records).
3. They report it **privately** to the university's security contact with the details needed to fix it.
4. They give the vendor **reasonable time** to fix it (a common practice is a deadline agreed with the vendor, often around 90 days).
5. After the fix, the details may be published so others can learn. Publishing *before* a fix (full public disclosure) would hand attackers a weapon.

### Ethical theories applied to one dilemma
**Dilemma:** a security analyst finds that their company is secretly selling customer location data, which breaks the company's own privacy policy.

| Theory | Question it asks | What it suggests |
|---|---|---|
| **Utilitarianism** | Which action gives the greatest good for the greatest number? | Thousands of customers are harmed; reporting it is likely the better outcome overall |
| **Deontology** | What is my duty? Which rule applies? | There is a duty to be honest and keep promises (the privacy policy); reporting follows the rule |
| **Virtue ethics** | What would a person of good character do? | An honest, courageous professional would raise it |
| **Rights-based** | Whose rights are being violated? | Customers' right to privacy is violated, so it must stop |

Here all four theories agree. Exam questions often describe the *reasoning* ("she chose the option that helped the most people") and ask which theory it is.

**What to do in practice:** raise it internally first through proper channels; if that fails and the activity is illegal, **whistleblowing** to the right authority is the ethical step. Leaking the customer data itself to the press would harm the very customers you want to protect.

### Policies that turn ethics into rules
- **AUP (Acceptable Use Policy):** what users may and may not do with company systems (for example, no personal crypto mining on work servers).
- **NDA (Non-Disclosure Agreement):** a contract to keep information secret, often signed by pen testers and contractors.
- **Code of conduct:** the organisation's expected behaviour for staff.

## 12.6 Privacy
- **Privacy**: an individual's right to control collection, use and sharing of their personal data.
- **PII** (Personally Identifiable Information): name, CNIC, phone, email, biometrics, address, IP address (in many laws).
- **Sensitive personal data**: health, religion, biometrics, financial data, political opinions.
- **Privacy vs security**: security protects data; privacy governs **how data is used**. Good security supports privacy, but privacy also covers consent and purpose.

### Why is privacy not the same as security?
A hospital could store patient records with perfect encryption (strong **security**) and still sell them to an insurance company without asking (a **privacy** violation). Security answers *"can outsiders get in?"*; privacy answers *"is the organisation itself using the data fairly?"* You cannot have privacy without security, but security alone is not enough.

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

### The principles in plain words
| Principle | Plain meaning | Broken when... |
|---|---|---|
| Lawfulness, fairness, transparency | Have a legal reason, be fair, tell people what you do | Hidden tracking with no notice |
| Purpose limitation | Use data only for the purpose you collected it for | Delivery addresses reused for unrelated marketing |
| Data minimisation | Collect only what you need | A newsletter form asks for CNIC and date of birth |
| Accuracy | Keep it correct and up to date | A wrong address keeps being used after the customer corrected it |
| Storage limitation | Keep it only as long as needed | CVs of rejected applicants kept forever "just in case" |
| Integrity and confidentiality | Protect it with security | Customer database left open on the internet |
| Accountability | Be able to show you follow the rules | No records of consent or processing |

### Worked example: which right is the person using?
| Request | Right |
|---|---|
| "Send me a copy of all the data you hold about me." | Right to access |
| "My date of birth is wrong in your system; fix it." | Right to rectification |
| "Delete my account and all my data." | Right to erasure ("right to be forgotten") |
| "Give me my playlists in a standard file so I can move to another service." | Data portability |
| "Stop using my data for direct marketing." | Right to object |

### Worked example: controller or processor?
A clothing shop in Berlin uses a Karachi company to run its payroll. The shop decides *why* employee data is processed (to pay salaries) and *how* (which data, which bank). The Karachi company only follows the shop's instructions.
- **Controller:** the Berlin shop (decides purpose and means).
- **Processor:** the Karachi payroll company (processes on the controller's behalf).
- If the Karachi company started using the employee data for its *own* purposes (for example, selling loan offers to the employees), it would be deciding the purpose itself and would be acting as a controller for that use, without a legal basis.

### Worked example: the 72-hour clock
Under GDPR, a breach must be reported to the supervisory authority **within 72 hours of becoming aware of it** (unless it is unlikely to put people at risk). Count hours, not working days:

| Became aware | + 72 hours | Deadline |
|---|---|---|
| Monday 9 March, 16:30 | 3 days x 24 h | **Thursday 12 March, 16:30** |
| Friday 10:00 | weekend hours count too | **Monday 10:00** |

**Why so fast?** Stolen data is used quickly. The sooner the authority and the affected people know, the sooner passwords can be changed and cards blocked.

### Privacy by design vs by default
- **By design:** privacy is built in from the first design meeting (encryption, minimisation, short retention), not added after a breach.
- **By default:** the settings a new user gets are the **most private** ones. For example, a new profile is private until the user chooses to make it public, and optional tracking is **off** until the user turns it on.

### Privacy Techniques and Threats
- **Anonymisation**, **pseudonymisation**, **encryption**, **data masking**, **tokenisation**, **differential privacy**, **k-anonymity**.
- **Tracking**: cookies, **third-party cookies**, browser fingerprinting, supercookies; **cookie consent**.
- **Surveillance**, **metadata collection**, **data brokers**, **profiling**.
- **Anonymity tools**: **VPN**, **Tor** (onion routing: layered encryption through multiple relays).
- **Social media risks**: oversharing, location tagging, doxxing.
- **Identity theft** and **social engineering** prevention.
- **Re-identification** risk: combining datasets can identify anonymised individuals.

### The techniques compared
| Technique | What it does | Can it be reversed? |
|---|---|---|
| **Anonymisation** | Removes identity so people can no longer be identified | No (if done properly); truly anonymous data is outside GDPR |
| **Pseudonymisation** | Replaces names/IDs with codes; a separate key links them back | Yes, with the key; still personal data under GDPR |
| **Encryption** | Scrambles data so only key holders can read it | Yes, with the key |
| **Data masking** | Hides part of a value, e.g. showing only the last 4 digits | The shown copy cannot be reversed; the original is kept elsewhere |
| **Tokenisation** | Swaps a sensitive value (e.g. a card number) for a random token; the real value stays in a secure vault | Only by looking the token up in the vault |
| **Differential privacy** | Adds carefully measured random noise to results so no single person's data changes the answer much | Individual values are protected; only overall statistics come out |
| **k-anonymity** | Each record looks the same as at least k-1 others on the quasi-identifiers (age, ZIP, gender) | It is a property to check, not a reversible transform |

### Worked example: masking and pseudonymising (Python)
```python
cnic = "35202-1234567-1"
masked = "*" * (len(cnic) - 4) + cnic[-4:]
print(masked)            # ***********67-1
```
- The string has 15 characters. 15 - 4 = 11 stars, then the last 4 characters `67-1`.

```python
import hmac, hashlib
key = b"kept-by-the-data-team"
def pseudo(name):
    return hmac.new(key, name.encode(), hashlib.sha256).hexdigest()[:8]
print(pseudo("Ayesha") == pseudo("Ayesha"))   # True
print(pseudo("Ayesha") == pseudo("Bilal"))    # False
```
- The same person always gets the same code, so analysts can still count visits per patient without seeing names.
- Whoever holds the key can recompute the codes for known names, which is why pseudonymised data is **still personal data**.

### Worked example: finding k in k-anonymity
A released table keeps only these quasi-identifiers:

| Age band | City | Gender |
|---|---|---|
| 20-29 | Lahore | F |
| 20-29 | Lahore | F |
| 20-29 | Lahore | F |
| 30-39 | Karachi | M |
| 30-39 | Karachi | M |
| 40-49 | Multan | F |

Group identical rows: (20-29, Lahore, F) has 3 rows, (30-39, Karachi, M) has 2 rows, (40-49, Multan, F) has **1** row. k is the size of the **smallest** group, so **k = 1**. The woman aged 40-49 from Multan is unique and can be re-identified by anyone who knows her. To reach k = 2, generalise (for example, widen the age band or replace the city with the province) or suppress that row.

### Why does re-identification happen?
Removing names is not enough. A few ordinary facts together (date of birth, gender, postcode) are unique for most people. Join an "anonymised" hospital file with a public voter list on those columns and names can come back. That is why proper anonymisation looks at **combinations** of columns, not just the obvious identifiers.

### Tracking and anonymity tools in short
- **First-party cookie:** set by the site you visit (keeps you logged in). **Third-party cookie:** set by another domain embedded in many sites (an ad network), so it can follow you **across sites**.
- **Browser fingerprinting:** identifies your browser from its settings (screen size, fonts, plugins) **without storing anything**, so deleting cookies does not stop it.
- **Supercookies:** tracking data stored in places that survive normal cookie clearing.
- **Metadata:** data about communication (who, when, how long, where), not the content. It can reveal a lot even without reading a single message.
- **Data brokers** collect and sell profiles; **profiling** uses data to predict or judge a person.
- **VPN:** hides your traffic from the local network and your ISP, but the **VPN provider** can now see it. It moves trust, it does not remove it.
- **Tor:** your traffic passes through (usually) three relays, wrapped in three layers of encryption like an onion. Each relay peels one layer and knows only the hop before and after it, so no single relay knows both who you are and where you are going. The **exit relay** can see traffic that is not itself encrypted (plain HTTP).

### Analogy: onion routing
You put a letter in three envelopes, each addressed to the next post office. Each post office opens one envelope and sees only the next address. Only the last office sees the final address, and only the first office saw where it came from.

## 12.7 Digital Forensics and Legal Process
- **Phases**: Identification → Preservation → Collection → Examination → Analysis → Presentation.
- **Chain of custody**: documented record of who handled evidence and when.
- **Order of volatility**: CPU registers/cache → RAM → network state → disk → remote logs/backups.
- **Admissibility**: evidence must be authentic, complete and collected lawfully.

### Why this order of phases?
You must know **what** evidence exists (identification) and stop it from changing (preservation) **before** you take it (collection). You study the copy (examination), work out what it means (analysis), and only then explain it to a court (presentation). Skipping preservation is the classic mistake: if the suspect's laptop keeps running and syncing, evidence can be overwritten.

### Worked example: a seized laptop, step by step
| Step | Action | Principle |
|---|---|---|
| 1 | Photograph the screen and note the laptop is **on** | Identification; record the scene |
| 2 | Capture **RAM** first (running processes, open chats, encryption keys) | Order of volatility |
| 3 | Record network connections and then power down | RAM → network state → disk |
| 4 | Connect the disk through a **write blocker** and make a bit-for-bit image | Preservation; no writes to the original |
| 5 | Hash the original and the image with SHA-256; record both values | Hash verification |
| 6 | Seal the original in an evidence bag; log the time and your name | Chain of custody |
| 7 | Examine and analyse **the image**, never the original | Original stays untouched |
| 8 | Re-hash the image before court; equal hashes prove nothing changed | Authenticity |
| 9 | Write the report and present findings | Presentation |

**Hash check in Python:**
```python
import hashlib
original = b"disk image v1"
copy     = b"disk image v1!"
print(hashlib.sha256(original).hexdigest() == hashlib.sha256(copy).hexdigest())   # False
```
One extra byte gives a completely different hash, so the comparison prints `False`. In a real case this would show that the copy is **not** an exact image and cannot be relied on.

### Why is RAM collected before the disk?
RAM loses everything the moment the power goes. The disk keeps its data after shutdown. So "pulling the plug" first would protect the disk but destroy the RAM evidence for ever. Backups and remote logs change slowest, so they come last.

### Admissibility in short
Evidence a court will accept must be:
- **Authentic:** it is what you say it is (hashes, chain of custody).
- **Complete:** the whole story, not only the parts that suit one side.
- **Collected lawfully:** with proper legal authority (for example, a warrant or the owner's consent). Evidence gathered by hacking into the suspect's account yourself may be thrown out, and you may have committed a crime.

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

## 12.9 Common Mistakes to Avoid
1. **"ETO 2002 is Pakistan's cybercrime law."** No. ETO gives legal recognition to electronic documents and signatures. The main cybercrime law is **PECA 2016**.
2. **"PTA investigates cybercrime."** PTA is the telecom **regulator** (it blocks and regulates content and services). Investigation is done by the **FIA's NCCIA**.
3. **"GDPR only applies to EU companies."** It applies to anyone processing personal data of people in the EU, including a Pakistani company with EU customers.
4. **"PCI DSS is a law."** It is an **industry standard** set by the card brands and enforced by contract.
5. **"The 72 hours means three working days."** It is 72 clock hours from becoming aware of the breach; weekends count.
6. **"The GDPR ceiling is always €20 million."** For the most serious breaches it is €20 million **or 4% of global annual turnover, whichever is higher**.
7. **"Good intentions make hacking legal."** Without authorisation it is still unauthorised access. Grey hats are legally at risk.
8. **"Copyright protects my idea."** Copyright protects the **expression** (the code), not the idea. Ideas and inventions need a patent.
9. **"Patent your secret formula to keep it secret."** A patent **publishes** the invention and expires (about 20 years). A trade secret stays protected only while it is secret.
10. **"Freeware is open source."** Free price does not give you the source code or the right to modify it.
11. **"MIT and GPL code are the same in a closed product."** MIT code may go into closed products if notices are kept. Distributing a modified GPL program requires releasing it under the GPL with source.
12. **"Pseudonymised data is anonymous."** It can be linked back with the key, so it is **still personal data**.
13. **"Deleting names anonymises a dataset."** Combinations of quasi-identifiers can re-identify people; check k-anonymity.
14. **"Strong security means good privacy."** Security protects data from outsiders; privacy also covers consent, purpose and how the organisation itself uses data.
15. **"A VPN makes me anonymous."** It hides your traffic from the local network and ISP, but the VPN provider can see it.
16. **"Pull the plug first to preserve evidence."** That destroys RAM. Collect the most volatile evidence first, then image the disk through a write blocker.
17. **"Analyse the original disk."** Always analyse a verified copy; the original stays sealed with its chain of custody.

## 12.10 Check Yourself
1. A Pakistani startup runs an online store that sells to customers in Italy. Which law governs how it handles those customers' personal data, and why?
2. A company's global annual turnover is €1.5 billion. What is the GDPR fine ceiling for a most-serious breach?
3. A company discovers a breach on Saturday at 11:00. By when must it notify the supervisory authority under GDPR?
4. A released dataset has groups of sizes 4, 6, 2 and 5 on its quasi-identifiers. What is k?
5. Kamran logs in to his former employer's server with an old password "to check if they fixed security", then emails them. What kind of hacker is he, and is it legal?
6. Arrange in collection order: remote backup, RAM, hard disk, CPU cache.

**Answers:**
1. GDPR. It applies to any organisation processing personal data of people in the EU, wherever the organisation is based.
2. 4% of €1.5 billion = €60 million, which is higher than €20 million, so the ceiling is €60 million.
3. Within 72 hours: by Tuesday at 11:00 (Saturday 11:00 + 24 h = Sunday, + 48 h = Monday, + 72 h = Tuesday 11:00). Weekend hours count.
4. k is the smallest group size, so k = 2.
5. Grey hat at best (unauthorised but not malicious). It is still unauthorised access, which is an offence under PECA 2016; good intentions do not give permission. Logging in as a former employee could also make him an insider threat.
6. CPU cache → RAM → hard disk → remote backup.

## 12.11 Quick Revision Box
- **Cybercrime:** computer as **target** = computer-focused (hacking, malware, DoS, data theft); computer as **tool** = computer-assisted (fraud, phishing, identity theft, cyberstalking).
- **Pakistan:** **PECA 2016** = main cybercrime law (amended 2025); **ETO 2002** = legal recognition of e-documents and e-signatures; **FIA NCCIA** investigates (replaced the Cyber Crime Wing / NR3C); **PTA** regulates telecom and content; Copyright Ordinance 1962 + IPO Pakistan = IP; SBP = payments; data protection law still a draft (check status).
- **International:** GDPR (EU, 2018, follows the data subject, up to €20M or 4% turnover, 72-hour breach notice); HIPAA health; SOX company accounts; GLBA finance; FERPA students; COPPA children; CCPA/CPRA California; PCI DSS cards (standard, not law); CFAA hacking; DMCA copyright; Budapest Convention 2001 first cybercrime treaty; Wassenaar export controls on crypto.
- **IP:** copyright = expression, automatic, long; patent = invention, ~20 years, novel/useful/non-obvious, published; trademark = brand, renewable; trade secret = lasts while secret. GPL copyleft; MIT/Apache permissive (Apache adds a patent grant); freeware ≠ open source.
- **Ethics:** permission + scope + rules of engagement = ethical hacking. White/black/grey hat, script kiddie, hacktivist, APT, insider; red attack, blue defend, purple together. Responsible disclosure = private report, time to fix, then publish. Codes: ACM, IEEE, (ISC)², ISACA. Theories: utilitarian (most good), deontology (duty), virtue (character), rights.
- **Privacy:** controlling your own data; PII vs sensitive data; privacy ≠ security. Seven principles: lawful/fair/transparent, purpose limitation, minimisation, accuracy, storage limitation, integrity/confidentiality, accountability. Rights: access, rectification, erasure, portability, object. Controller decides, processor follows; DPO. Privacy by design and by default.
- **Techniques:** anonymised (irreversible) vs pseudonymised (still personal data); masking, tokenisation, encryption, differential privacy (noise), k-anonymity (k = smallest group). Third-party cookies and fingerprinting track across sites; VPN shifts trust; Tor = layered encryption over relays.
- **Forensics:** Identification → Preservation → Collection → Examination → Analysis → Presentation. Registers/cache → RAM → network → disk → remote logs/backups. Write blocker, hash original and copy, chain of custody, analyse the copy. Admissible = authentic, complete, lawful.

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
