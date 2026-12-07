# EchoLens NSCT Prep: Core Bank CN, Part 8 (Wave 1): subtopic 8

**Course:** Computer Networks (CN)
**Wave:** 1
**Holds:** new items for subtopic 8 (Application layer protocols)
**Seeding:** upsert by `item_id`, `set_type = 'bank'`, `wave = 1`.

## Self-check

- **Items in this part:** 34, from `0432` to `0465` with no gaps, all in subtopic 8.
- **Style:** 0 em dashes, 0 banned phrases, 0 code blocks over 15 lines (1 code block in this part), 0 long keys (no key is more than 15% longer than the longest distractor).
- **Running totals, wave 1 so far (existing B items + new items in parts 2 to 8):**

| Subtopic | U | Ap | An | E | Wave 1 so far (B + new) | Wave 1 plan | Whole bank target (U, Ap, An, E) |
|---|---|---|---|---|---|---|---|
| 1 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 32, 28 (144) |
| 2 | 12 | 13 | 10 | 8 | 43 | 43 | 40, 44, 32, 28 (144) |
| 3 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 31, 29 (144) |
| 4 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 31, 29 (144) |
| 5 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 31, 29 (144) |
| 6 | 12 | 13 | 10 | 9 | 44 | 44 | 40, 44, 31, 29 (144) |
| 7 | 12 | 14 | 9 | 8 | 43 | 43 | 40, 43, 31, 29 (143) |
| 8 | 12 | 13 | 10 | 8 | 43 | 43 | 40, 43, 31, 29 (143) |

- Each subtopic's level split matches its wave 1 plan in Part 1, and all its items are used in the Part 9 rosters.

---

#### EL-I-CN-08-0432
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** DNS record types
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A mail server elsewhere wants to deliver email to someone at uet.edu.pk. Which DNS record does it look up to find the university's mail server?

**A.** A record
**B.** CNAME record
**C.** PTR record
**D.** MX record

**Answer:** D

**Explanation:** MX (mail exchanger) records list the mail servers for a domain, with priorities. The sending server then looks up the A or AAAA record of the chosen mail server to get its address.

**Why the other options are wrong:**
- **A.** An A record maps a name to an IPv4 address; MX names the mail server.
- **B.** A CNAME is an alias for another name.
- **C.** A PTR record maps an address back to a name.

---

#### EL-I-CN-08-0433
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** CNAME records
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A university wants www.uni.edu.pk to point to whatever name its hosting provider uses, so the provider can change server addresses freely. Which DNS record fits?

**A.** An MX record pointing to the provider
**B.** An A record with the provider's current address
**C.** A PTR record for the provider's address
**D.** A CNAME record pointing to the provider's name

**Answer:** D

**Explanation:** A CNAME makes one name an alias of another. Resolvers follow it to the provider's name and then look up that name's current address, so changes on the provider's side need no edit.

**Why the other options are wrong:**
- **A.** MX records are for mail.
- **B.** That breaks whenever the provider changes addresses.
- **C.** PTR records are for reverse lookups.

---

#### EL-I-CN-08-0434
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Recursive resolution
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A student's laptop asks the campus DNS resolver for lms.nust.edu.pk, and the resolver returns the final address after querying other servers. What kind of query did the laptop send?

**A.** An iterative query, so the laptop did the work
**B.** A reverse query, mapping an address to a name
**C.** A recursive query, so the resolver did the work
**D.** A zone transfer, copying the whole zone

**Answer:** C

**Explanation:** In a recursive query, the resolver takes full responsibility for finding the answer. It usually asks root, top level domain and authoritative servers iteratively, then caches and returns the result.

**Why the other options are wrong:**
- **A.** The laptop got a final answer from one server.
- **B.** The laptop asked for an address.
- **D.** Zone transfers are between DNS servers.

---

#### EL-I-CN-08-0435
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** HTTP statelessness
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** HTTP is stateless. How does an online shop still remember what is in a logged in user's cart between page loads?

**A.** The TCP connection stays open for the whole day
**B.** A cookie with a session ID sent on each request
**C.** The user's IP address is used as the login
**D.** HTTP stores the cart inside every URL by default

**Answer:** B

**Explanation:** The server sets a cookie holding a session ID. The browser sends it back with every request, and the server uses it to look up the user's session and cart.

**Why the other options are wrong:**
- **A.** Connections close; state is kept another way.
- **C.** IP addresses change and are shared through NAT.
- **D.** HTTP has no built in cart storage.

---

#### EL-I-CN-08-0436
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** HTTP methods
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** An admission form sends a student's details to the server to create a new application. Which HTTP method is normally used?

**A.** GET
**B.** HEAD
**C.** POST
**D.** OPTIONS

**Answer:** C

**Explanation:** POST sends data in the request body to create or process something. GET should not change data on the server, and its URL parameters can end up in logs and history.

**Why the other options are wrong:**
- **A.** GET is for fetching data and puts parameters in the URL.
- **B.** HEAD fetches only headers.
- **D.** OPTIONS asks which methods a resource supports.

---

#### EL-I-CN-08-0437
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** HTTP status codes
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** During result day, the results site returns HTTP status 503 to many students. What does 503 mean?

**A.** The page could not be found
**B.** The request has succeeded
**C.** The page has moved permanently
**D.** The service is unavailable for now

**Answer:** D

**Explanation:** 503 Service Unavailable means the server cannot handle the request right now, usually from overload or maintenance. Clients may try again later.

**Why the other options are wrong:**
- **A.** That is 404.
- **B.** That is 200.
- **C.** That is 301.

---

#### EL-I-CN-08-0438
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Secure remote login
- **Level:** Understand
- **GA:** GA2
- **Competency:** Secure engineering
- **Difficulty:** Easy

**Question:** An admin needs to log in to a remote Linux server to manage it. Which protocol should be used instead of Telnet, and why?

**A.** SSH, as it encrypts the whole session
**B.** FTP, because it uses two connections
**C.** Telnet on port 22, as it is the same
**D.** HTTP, as it is easier to use

**Answer:** A

**Explanation:** Telnet sends everything, including passwords, as plain text. SSH, on port 22, encrypts the session and verifies the server's identity.

**Why the other options are wrong:**
- **B.** FTP is for files and is not encrypted.
- **C.** Telnet is plain text on port 23.
- **D.** HTTP is not a remote shell protocol.

---

#### EL-I-CN-08-0439
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Root DNS servers
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A resolver with an empty cache is looking up www.pta.gov.pk. What does a root DNS server give it?

**A.** The final IP address of www.pta.gov.pk
**B.** A referral to the .pk domain's servers
**C.** The MAC address of the web server
**D.** A list of every website in Pakistan

**Answer:** B

**Explanation:** Root servers know where each top level domain is served. They refer the resolver to the .pk servers, which refer it onwards until it reaches the authoritative server for pta.gov.pk.

**Why the other options are wrong:**
- **A.** Root servers do not hold every record.
- **C.** DNS does not return MAC addresses.
- **D.** Root servers only point to top level domain servers.

---

#### EL-I-CN-08-0440
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** DNS lookup time
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A laptop's round trip to its campus resolver is 5 ms. The resolver's cache is empty, and its round trips to the root, the top level domain server and the authoritative server are 30 ms each. How long does the lookup take?

**A.** 90 ms
**B.** 35 ms
**C.** 120 ms
**D.** 95 ms

**Answer:** D

**Explanation:** The resolver makes three iterative queries: 3 × 30 = 90 ms. Adding the laptop's 5 ms round trip to the resolver gives 95 ms. Caching cuts this for later lookups.

**Why the other options are wrong:**
- **A.** This forgets the laptop's own round trip to the resolver.
- **B.** This counts only one of the three servers.
- **C.** This adds the 5 ms trip to every server query.

---

#### EL-I-CN-08-0441
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Persistent HTTP timing
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A page has an HTML file and 4 small images on one server, with a 50 ms round trip time. Ignoring transmission time, how long does persistent HTTP take if each request waits for the previous reply?

**A.** 500 ms
**B.** 300 ms
**C.** 250 ms
**D.** 150 ms

**Answer:** B

**Explanation:** One round trip sets up the TCP connection. Then 5 objects are fetched one after another at 1 round trip each. Total = 6 × 50 = 300 ms. Non persistent HTTP needs 2 round trips per object: 500 ms.

**Why the other options are wrong:**
- **A.** That is non persistent HTTP, with a new connection per object.
- **C.** This forgets the round trip for the TCP handshake.
- **D.** That would need all images requested at once.

---

#### EL-I-CN-08-0442
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Service ports
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A firewall must allow remote admin logins, secure web traffic and DNS lookups to a server. Which server ports must be opened?

**A.** 23, 443 and 53
**B.** 22, 443 and 53
**C.** 22, 80 and 53
**D.** 22, 443 and 25

**Answer:** B

**Explanation:** SSH uses 22, HTTPS uses 443 and DNS uses 53. Opening only what is needed keeps the attack surface small.

**Why the other options are wrong:**
- **A.** 23 is Telnet, which should not be used.
- **C.** 80 is plain HTTP, not secure web traffic.
- **D.** 25 is SMTP, not DNS.

---

#### EL-I-CN-08-0443
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** DNS cache expiry
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A resolver cached the address of exams.uni.edu.pk at 9:30 with a TTL of 3,600 seconds. The admin moved the site to a new address at 10:00. Until when can this resolver keep giving out the old address?

**A.** 10:00
**B.** 11:00
**C.** 10:01
**D.** 10:30

**Answer:** D

**Explanation:** 3,600 seconds is one hour from 9:30, so the cached record expires at 10:30. Until then, the resolver answers from its cache. Lowering the TTL before a move avoids this.

**Why the other options are wrong:**
- **A.** The cache does not know about the change.
- **B.** The TTL counts from when it was cached, not from the change.
- **C.** The full TTL applies.

---

#### EL-I-CN-08-0444
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Conditional requests
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A browser has a cached copy of a lecture PDF and sends a conditional GET asking whether it has changed. It has not changed. What does the server send?

**A.** 200 OK, with the full file again
**B.** 304 Not Modified, with no file body
**C.** 404 Not Found, as the file is cached
**D.** 500 Internal Server Error

**Answer:** B

**Explanation:** A 304 reply tells the browser its cached copy is still good, so the file is not sent again. This saves bandwidth for files that rarely change.

**Why the other options are wrong:**
- **A.** That wastes bandwidth when the copy is current.
- **C.** The file still exists on the server.
- **D.** Nothing has gone wrong.

---

#### EL-I-CN-08-0445
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Counting DNS lookups
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A web page loads its HTML from portal.uni.edu.pk, images from cdn.uni.edu.pk and fonts from fonts.example.com. With empty caches, how many different names must the browser resolve?

**A.** 1
**B.** 2
**C.** 3
**D.** 6

**Answer:** C

**Explanation:** Every distinct host name needs its own DNS lookup the first time. Using fewer host names cuts lookups and their delay.

**Why the other options are wrong:**
- **A.** Each different host name needs its own lookup.
- **B.** The two university names are still different names.
- **D.** Each name is resolved once and then cached.

---

#### EL-I-CN-08-0446
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** SMTP dialogue
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A mail client hands an email to its SMTP server. In what order are these commands sent?

**A.** MAIL FROM, EHLO, DATA, RCPT TO
**B.** DATA, RCPT TO, MAIL FROM, EHLO
**C.** EHLO, MAIL FROM, RCPT TO, DATA
**D.** EHLO, RCPT TO, DATA, MAIL FROM

**Answer:** C

**Explanation:** The client greets the server, names the sender, names each recipient, then sends the message after DATA, ending with a line holding a single dot.

**Why the other options are wrong:**
- **A.** The greeting comes first and recipients before data.
- **B.** This reverses the order.
- **D.** The sender is named before the recipients.

---

#### EL-I-CN-08-0447
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Email attachment size
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A lecturer emails a 3 MB PDF. Email encodes attachments as text using base64, which turns every 3 bytes into 4 characters. About how large is the attachment as sent?

**A.** About 3 MB
**B.** About 6 MB
**C.** About 2.25 MB
**D.** About 4 MB

**Answer:** D

**Explanation:** Base64 maps 3 bytes to 4 characters, so size grows by 4 ÷ 3. 3 MB × 4 ÷ 3 ≈ 4 MB. This is why a mailbox limit is reached sooner than file sizes suggest.

**Why the other options are wrong:**
- **A.** Encoding adds about a third.
- **B.** The growth is 4 ÷ 3, not double.
- **C.** Encoding makes data larger, not smaller.

---

#### EL-I-CN-08-0448
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Choosing a DNS query tool
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** After moving a site, an admin wants to see exactly which address and remaining TTL the campus resolver gives for its name. Which class of tool fits, and what is its limit?

**A.** A path tracer; it shows the TTL of DNS records
**B.** A cable tester; it shows cached DNS records
**C.** A DNS query tool; it shows one resolver's answer
**D.** A port scanner; it lists every DNS answer worldwide

**Answer:** C

**Explanation:** A DNS query tool sends a query to a chosen resolver and prints the records and their remaining TTLs. Other resolvers may still hold different cached answers.

**Why the other options are wrong:**
- **A.** Its TTL is the IP hop limit, not the DNS TTL.
- **B.** Cable testers check cables.
- **D.** Scanners find open ports.

---

#### EL-I-CN-08-0449
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Reviewing AI generated code
- **Level:** Apply
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Easy

**Question:** An AI assistant wrote this login code for a student portal client. What is the main problem?

```python
from urllib import request, parse
data = parse.urlencode({"user": u, "pin": pin}).encode()
resp = request.urlopen(
    "http://portal.example.edu.pk/login", data)
```

**A.** POST data cannot be sent with urlopen
**B.** The PIN should go in the URL instead
**C.** Port 80 is blocked on all networks
**D.** The PIN is sent in plain text; use https

**Answer:** D

**Explanation:** http sends the request without encryption, so anyone on the same Wi-Fi or path can read the PIN. Using https protects it with TLS and verifies the server's identity.

**Why the other options are wrong:**
- **A.** urlopen sends POST when data is given.
- **B.** URLs end up in logs and history.
- **C.** Port 80 is widely open; the problem is security.

---

#### EL-I-CN-08-0450
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Choosing a page timing tool
- **Level:** Apply
- **GA:** GA5
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A university homepage takes 8 seconds to load, and the developer wants to see which files are slow and why. Which class of tool fits, and what is its limit?

**A.** A cable tester; it times each web file sent
**B.** The browser's network view; it shows one client
**C.** A DNS query tool; it times image downloads
**D.** A port scanner; it measures every request

**Answer:** B

**Explanation:** The browser's developer tools show each request with its DNS, connect, wait and download times, so slow files stand out. Results depend on that client's network and location, so test from several places.

**Why the other options are wrong:**
- **A.** Cable testers check cables only.
- **C.** DNS tools only time lookups.
- **D.** Scanners find open ports.

---

#### EL-I-CN-08-0451
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Checking AI generated DNS records
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** An AI tool generated these DNS records: mail.uni.edu.pk A 203.0.113.25 and uni.edu.pk MX 10 203.0.113.25. Mail to the university starts failing. Which fix is correct?

**A.** Make the MX record name mail.uni.edu.pk
**B.** Change the MX record to a CNAME
**C.** Raise the MX priority to 100
**D.** Delete the A record for mail.uni.edu.pk

**Answer:** A

**Explanation:** An MX record must point to a host name, not an IP address. The fix is uni.edu.pk MX 10 mail.uni.edu.pk, which then resolves through the A record.

**Why the other options are wrong:**
- **B.** A CNAME cannot replace the MX role.
- **C.** Priority does not fix the bad target.
- **D.** The MX target needs that A record.

---

#### EL-I-CN-08-0452
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Caching effects
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** A student opens a news site, and it takes 3 seconds. Reloading it a minute later takes 1 second, with nothing changed on the network. What explains the difference?

**A.** DNS and browser caches skip repeated work
**B.** The server's CPU became faster
**C.** The Wi-Fi switched to a faster band
**D.** The site was moved to a nearer server

**Answer:** A

**Explanation:** On the second visit, the name is already resolved and many files are in the browser cache. Fewer lookups and downloads mean a faster load.

**Why the other options are wrong:**
- **B.** Server hardware did not change.
- **C.** Nothing changed on the network.
- **D.** Nothing changed on the server side.

---

#### EL-I-CN-08-0453
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Email spoofing
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** Students receive an email that shows its sender as exams@uni.edu.pk, but it came from an outside server. Why could the attacker set that sender address?

**A.** The attacker broke the university's encryption
**B.** DNS automatically adds sender addresses
**C.** IMAP lets anyone send as any user
**D.** Plain SMTP does not check the sender address

**Answer:** D

**Explanation:** The original SMTP design trusts whatever sender address the client gives. Domain checks such as SPF, DKIM and DMARC let receiving servers detect mail that does not really come from the domain.

**Why the other options are wrong:**
- **A.** No encryption needs breaking.
- **B.** DNS does not write email headers.
- **C.** IMAP is for reading mail.

---

#### EL-I-CN-08-0454
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Certificate warnings
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** A lab's internal site has a valid certificate for lms.lab.edu.pk. Users who type its IP address into the browser see a security warning. Why?

**A.** The certificate does not name the IP they typed
**B.** The certificate has expired for everyone
**C.** Browsers block every internal site
**D.** Typing an IP address turns off encryption

**Answer:** A

**Explanation:** Browsers check that the name in the address bar matches a name in the certificate. The certificate covers lms.lab.edu.pk, not the bare IP address, so the identity check fails.

**Why the other options are wrong:**
- **B.** Users of the name see no warning.
- **C.** The name works without warnings.
- **D.** TLS still runs; the name check fails.

---

#### EL-I-CN-08-0455
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Many small requests
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A page loads 120 tiny icon files, each in its own request, from a server 100 ms away. Combining them into one image file makes the page much faster. Why?

**A.** One large file is compressed by TCP
**B.** Per request waiting dominates tiny files
**C.** Many files use up the client's IP addresses
**D.** Tiny files are sent at a lower link rate

**Answer:** B

**Explanation:** Each request has headers and must wait for its reply, so 120 tiny files mean many round trips with almost no data. One combined file needs a single request, so the delay is paid once.

**Why the other options are wrong:**
- **A.** TCP does not compress.
- **C.** Requests do not consume addresses.
- **D.** The link rate is the same for all files.

---

#### EL-I-CN-08-0456
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** DNS amplification
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Secure engineering
- **Difficulty:** Hard

**Question:** Attackers send small DNS queries with a victim's forged source address to thousands of open resolvers, asking for very large answers. The victim's link is flooded. Why does this work so well?

**A.** Small spoofed queries trigger far larger replies
**B.** DNS replies are encrypted, so firewalls miss them
**C.** The resolvers are infected with malware
**D.** TCP handshakes make the replies larger

**Answer:** A

**Explanation:** UDP lets the attacker forge the source address, and a 60 byte query can produce a reply many times larger. Thousands of open resolvers multiply the traffic. Resolvers should answer only their own users.

**Why the other options are wrong:**
- **B.** Ordinary DNS replies are not encrypted.
- **C.** They are working as designed but left open.
- **D.** These queries use UDP, with no handshake.

---

#### EL-I-CN-08-0457
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Session hijacking
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** A site uses HTTPS for its login page but sends the session cookie over plain HTTP on other pages. An attacker on café Wi-Fi takes over a logged in user's account. How?

**A.** The attacker broke TLS on the login page
**B.** The attacker guessed the user's password
**C.** The attacker changed the user's IP address
**D.** The session cookie was read in transit

**Answer:** D

**Explanation:** The cookie travels unencrypted on HTTP pages, so anyone on the network can copy it and use the session. The whole site should use HTTPS, with cookies marked secure.

**Why the other options are wrong:**
- **A.** The login page itself was protected.
- **B.** No password was needed.
- **C.** The cookie is what proves the session.

---

#### EL-I-CN-08-0458
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Stale CDN content
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** A university updates timetable.js on its origin server, but many students still get the old file for hours from the content delivery network. Why?

**A.** The CDN cannot store JavaScript files
**B.** DNS still points to the old origin server
**C.** Students' laptops are on the wrong subnet
**D.** Edge servers keep copies until they expire

**Answer:** D

**Explanation:** CDN edges and browsers cache files for the set lifetime. Purging the CDN cache, or giving each new version a new file name, makes clients fetch the update.

**Why the other options are wrong:**
- **A.** CDNs cache all kinds of static files.
- **B.** The origin did not move.
- **C.** Addressing is not involved.

---

#### EL-I-CN-08-0459
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Preparing a DNS move
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** A university will move its admissions portal to a new server next Monday. Its DNS records have a 24 hour TTL. What is the best plan?

**A.** Lower the TTL days before, then change the record
**B.** Change the record on Monday and keep the 24 hour TTL
**C.** Set the TTL to 0 for all records permanently
**D.** Ask students to restart their laptops

**Answer:** A

**Explanation:** Cutting the TTL to a few minutes well before the move lets old cached copies expire. After the change, clients pick up the new address quickly, and the TTL can be raised again.

**Why the other options are wrong:**
- **B.** Many users would reach the old server for up to a day.
- **C.** Permanent zero TTLs add load and slow lookups.
- **D.** Caches also sit in resolvers.

---

#### EL-I-CN-08-0460
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Secure file uploads
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Secure engineering
- **Difficulty:** Easy

**Question:** Exam cells upload result files to a central server every day over the internet. Which method fits best?

**A.** Plain FTP with one shared password
**B.** Telnet with a file copy command
**C.** SFTP over SSH, with full encryption
**D.** Email attachments to a shared inbox

**Answer:** C

**Explanation:** SFTP runs over SSH, encrypting both login and file data and verifying the server. Plain FTP exposes credentials and results to anyone on the path.

**Why the other options are wrong:**
- **A.** FTP sends passwords and files in plain text.
- **B.** Telnet is unencrypted and not a file service.
- **D.** Email is not a controlled transfer channel.

---

#### EL-I-CN-08-0461
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Protecting email domains
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Secure engineering
- **Difficulty:** Hard

**Question:** Fake emails claiming to be from fees@uni.edu.pk keep reaching parents. What should the university set up?

**A.** A bigger mailbox for the fees office
**B.** A new SMTP port for outgoing mail
**C.** SPF, DKIM and DMARC for its domain
**D.** Longer passwords for staff email

**Answer:** C

**Explanation:** SPF lists the servers allowed to send for the domain, DKIM signs messages, and DMARC tells receivers to reject mail that fails these checks. Together they cut domain spoofing.

**Why the other options are wrong:**
- **A.** Mailbox size does not stop spoofing.
- **B.** Ports do not prove who sent mail.
- **D.** Spoofed mail does not need staff passwords.

---

#### EL-I-CN-08-0462
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** DNS resilience
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A college runs its only authoritative DNS server in its own server room. When that room loses power, its website and email both fail for outsiders. What is the best improvement?

**A.** Raise all TTLs to one year
**B.** A secondary DNS server at another site
**C.** Move the website to a bigger server
**D.** Turn off DNS and share IP addresses

**Answer:** B

**Explanation:** Every domain should have at least two authoritative servers in different places. If one site fails, the other still answers, so the website and email stay reachable.

**Why the other options are wrong:**
- **A.** Old records would block every future change.
- **C.** The website server was not the failure.
- **D.** Users and mail servers rely on names.

---

#### EL-I-CN-08-0463
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Judging AI advice on HTTPS
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Easy

**Question:** An AI assistant suggests using HTTPS only on the payment page of a fee portal and HTTP everywhere else "to save server load". What is the best judgement?

**A.** Good, since only payments need protection
**B.** Poor: logins and cookies need HTTPS too
**C.** Good, since HTTPS doubles server costs
**D.** Poor, since HTTP cannot show forms

**Answer:** B

**Explanation:** Pages served over HTTP expose session cookies and personal data, and can be altered in transit. Serving the whole site over HTTPS is standard and costs little.

**Why the other options are wrong:**
- **A.** Logins and session cookies also need protection.
- **C.** Modern TLS adds little load.
- **D.** HTTP can show forms; it just does not protect them.

---

#### EL-I-CN-08-0464
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Judging AI advice on DNS TTLs
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** An AI assistant suggests setting every DNS record's TTL to 1 second permanently, "so changes always apply at once". What is the best judgement?

**A.** Good, since TTL has no effect on performance
**B.** Poor: lookups multiply, adding load and delay
**C.** Good, since caches are a security risk
**D.** Poor, since TTLs must be exactly one day

**Answer:** B

**Explanation:** With a 1 second TTL, resolvers can barely cache anything, so almost every visit needs fresh lookups to the authoritative servers. A moderate TTL, lowered only before planned changes, is the usual practice.

**Why the other options are wrong:**
- **A.** Short TTLs force constant fresh lookups.
- **C.** Caching is normal and useful.
- **D.** TTLs can be set to suit the need.

---

#### EL-I-CN-08-0465
- **Course:** Computer Networks
- **Subtopic:** 8. Application layer protocols
- **Topic:** Judging AI advice on mail relays
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** An AI assistant suggests letting the college mail server relay email from any sender on the internet, "so staff can send from anywhere". What is the best judgement?

**A.** Dangerous: spammers would abuse the open relay
**B.** Good, since relaying is how all email works
**C.** Good, since spam filters stop all abuse
**D.** Dangerous, since relays cannot reach other domains

**Answer:** A

**Explanation:** An open relay sends mail for anyone, so spammers use it and the college's server soon appears on block lists. Staff should send through authenticated submission instead.

**Why the other options are wrong:**
- **B.** Relays should accept only allowed senders.
- **C.** The server itself would be sending the spam.
- **D.** Relays can send anywhere; that is the problem.

---

# END OF PART 8
