# EchoLens NSCT Prep: Computer Networks (Full Course Pack)

**Course code:** CN
**Contents:** full revision notes + question bank of 80 questions (B-CN-021 to B-CN-100)
**Combined with the free tier:** the 20 free practice questions (S-CN-01 to S-CN-20) plus this bank give **100 questions** for this course.
**Level mix:** Analyze 18, Apply 26, Evaluate 10, Understand 26
**Answer key spread:** A 20, B 20, C 20, D 20

## Seeding notes (for Claude Code)

- Same question format as the free tier file. Question headings match `^#### B-[A-Z]+-[0-9]+$`.
- `B-` means paid **question bank**: store with `set_type = 'bank'`, locked to Single Course (CN), Complete Pack and Pro plans.
- Everything between `### Full Notes` and `### Question Bank` is the paid notes for this course. Split it into topics at each `###` heading (the numbered sections, then the revision checklist and common traps) and store each as a locked topic (`is_free = false`). The free sample topic stays as it is.
- Each question's `Topic` field is a finer label than the notes sections; store it for topic filters.
- Fail loudly if the count of B- questions is not 80.

---

## Course: Computer Networks

### Full Notes


### 1. Networks and Layered Models

**Analogy: sending a parcel through a courier company.** You write a letter (application), put it in an envelope with a tracking number (transport), add the city address (network), hand it to the local van for one stretch of road (data link), and the road carries it (physical). Each layer does one job and trusts the layers below.

| OSI layer | TCP and IP model | Unit | Example protocols and devices |
|---|---|---|---|
| 7 Application, 6 Presentation, 5 Session | Application | Message (data) | HTTP, DNS, SMTP, FTP |
| 4 Transport | Transport | Segment | TCP, UDP (ports) |
| 3 Network | Internet | Packet | IP, ICMP, routers |
| 2 Data link | Link | Frame | Ethernet, Wi-Fi, switches, MAC |
| 1 Physical | Link | Bits | Cables, radio, hubs |

**Encapsulation:** each layer adds its own header on the way down (data → segment → packet → frame → bits) and removes it on the way up.

**Overhead example:** 1,000 bytes of data + TCP 20 + IP 20 + Ethernet 18 = 1,058 bytes, so efficiency ≈ 94.5%.

#### Circuit versus packet switching

| | Circuit switching | Packet switching |
|---|---|---|
| Path | Reserved for the whole session | Each packet travels independently |
| Capacity | Guaranteed, but wasted during silence | Shared on demand (statistical multiplexing) |
| Example | Traditional phone calls | The internet |

Packet switching serves more users because they are rarely all active at once.

#### Topologies
- **Star:** everything connects to a central switch. One cable failure affects one device; a switch failure affects everyone.
- **Bus, ring, mesh:** mostly historical or special purpose. A full mesh is very reliable but expensive.

### 2. Performance

| Measure | Formula or meaning |
|---|---|
| Transmission delay | Packet bits ÷ link rate (1,500 bytes on 10 Mbps = 1.2 ms) |
| Propagation delay | Distance ÷ signal speed (about 2 × 10⁸ m/s in fibre; 2,000 km = 10 ms) |
| Queuing delay | Time waiting in router buffers; it grows sharply as traffic intensity nears 1 |
| Processing delay | Header checks and lookups, usually tiny |
| Throughput | Limited by the **bottleneck** (slowest) link |
| Bandwidth delay product | Rate × RTT = bits "in flight" (100 Mbps × 20 ms = 2 × 10⁶ bits) |
| Jitter | Variation in delay; fixed with a playout buffer |

**Store and forward:** each router receives the whole packet before sending it on. With L links, the transmission delay is paid L times.

**Latency versus bandwidth:** many small requests (web pages, games) are limited by **round trips**, not by bandwidth. A high bandwidth satellite link with a 600 ms RTT is poor for gaming.

**Transfer time:** request RTT + file bits ÷ rate. For 2 MB at 8 Mbps with a 100 ms RTT: 0.1 + 2 = 2.1 s.

### 3. Physical Layer

- **Media:** twisted pair (Cat5e and Cat6, about 100 m for Ethernet), coaxial cable, **optical fibre** (kilometres, immune to electrical interference), wireless.
- **Nyquist (noiseless):** maximum rate = 2B log₂ L. For 3 kHz with 4 levels: 12 kbps.
- **Shannon (noisy):** C = B log₂(1 + SNR). For 1 MHz with SNR 63: 6 Mbps.
- **Decibels:** dB = 10 log₁₀(ratio). 30 dB = 1,000 and 20 dB = 100.
- **Baud versus bit rate:** bit rate = symbols per second × bits per symbol (2,400 baud × 4 = 9,600 bps).
- **Manchester encoding:** a transition in every bit keeps the clocks in sync, at the cost of double the signal rate.

### 4. Data Link Layer

#### Framing and error control
- **Parity:** one bit makes the count of 1s even (or odd). It detects any **odd** number of bit errors and misses even numbers of errors.
- **Hamming distance:** the number of differing bit positions. A code with minimum distance d detects d − 1 errors and corrects ⌊(d − 1) ÷ 2⌋.
- **CRC:** append r zeros, divide by the generator using XOR, and send the remainder. Data 1101 with generator 1011 gives a CRC of 001, so 1101001 is sent. CRC catches all burst errors up to r bits.

#### Reliable delivery on a link (also used by TCP)

| Protocol | Behaviour | Efficiency |
|---|---|---|
| Stop and wait | Send one frame, wait for its ACK | Low on long links: Tt ÷ (Tt + 2Tp) |
| Go Back N | Window of N; on a loss, resend from the lost frame onward | Better, but wastes resends |
| Selective Repeat | Resend only the lost frames; the receiver buffers out of order frames | Best use of bandwidth |

Stop and wait example: Tt = 1 ms and Tp = 9.5 ms give 1 ÷ 20 = 5% utilisation.

#### MAC addresses, ARP and switches
- **MAC address:** 48 bits, burned into the network card. It is used only on the **local link**, and changes at every hop.
- **ARP:** turns an IP address into a MAC address on the LAN by broadcasting a question. **ARP spoofing** lets an attacker in the same LAN become a man in the middle.
- **Switch learning:** the switch records the source MAC → port. Unknown destinations are **flooded**.
- **Domains:**

| Device | Collision domains | Broadcast domains |
|---|---|---|
| Hub (any number of ports) | 1 | 1 |
| 24 port switch | 24 | 1 |
| Router with 3 interfaces | Not applicable | 3 |

- **VLANs:** split one switch into separate broadcast domains. **Trunk** links carry several VLANs using 802.1Q tags.
- **Spanning Tree Protocol:** blocks redundant switch links to prevent **broadcast storms**, and reopens them if the main path fails.
- **Hubs versus switches:** a hub repeats every frame to every port; a switch forwards only to the right port.

### 5. Multiple Access

| Method | Idea | Efficiency or use |
|---|---|---|
| Pure ALOHA | Send whenever ready | Maximum about 18% |
| Slotted ALOHA | Send only at slot starts | Maximum about 37% (1 ÷ e) |
| CSMA with collision detection | Listen first; stop when a collision is heard (classic Ethernet) | Minimum frame must last one RTT: 10 Mbps × 51.2 µs = 512 bits = **64 bytes** |
| CSMA with collision avoidance | Listen, random back off, then ACKs (Wi-Fi) | Used because radios cannot hear collisions while sending |

**Hidden terminal problem:** two stations both reach the access point but cannot hear each other. RTS and CTS messages reserve the channel.

### 6. Wireless

- **2.4 GHz:** longer range, but only 3 non overlapping channels and crowded.
- **5 GHz:** faster, with many more channels, but shorter range. Best for dense hostels and offices.
- Wi-Fi security: use WPA2 or WPA3; never run open networks for staff.

### 7. Network Layer: IP

#### IPv4 and subnetting (see the free lesson for the basics)
- Usable hosts = 2^(32 − prefix) − 2.
- Block size = 256 − the last non zero mask number.
- **Sizing:** 25 hosts need a /27 (30 usable). A /24 splits into 8 /27s.
- **Host range:** 10.1.1.32/28 runs from network .32 to broadcast .47, so the usable hosts are .33 to .46.
- **/23 and /22 blocks** cross third octet boundaries. 172.16.4.0/23 runs to 172.16.5.255, which is the broadcast address, while 172.16.4.255 is a normal host.
- **CIDR aggregation:** two adjacent /24s combine into one /23.
- **Private ranges:** 10.0.0.0/8, 172.16.0.0 to 172.31.255.255, and 192.168.0.0/16.

#### Other network layer tools
- **DHCP:** Discover, Offer, Request, Acknowledge (DORA).
- **NAT:** many private addresses share one public IP, tracked by port. Hosting a server behind NAT needs **port forwarding**.
- **ICMP:** error and diagnostic messages, used by ping and traceroute. Traceroute sends packets with rising **TTL** values and reads the "time exceeded" replies.
- **TTL:** each router subtracts 1; at 0 the packet is dropped (64 − 5 hops = 59).
- **Fragmentation:** data per fragment = MTU − 20 (header), rounded down to a multiple of 8. A 4,000 byte packet (3,980 bytes of data) over a 1,500 MTU link becomes 3 fragments.

#### IPv6
- 128 bit addresses, created because IPv4 addresses ran out.
- **Shortening:** drop leading zeros in each group, and replace one run of zero groups with ::. For example: 2001:db8::1.

### 8. Routing

- **Longest prefix match:** the most specific matching route wins. With 10.0.0.0/8, 10.1.0.0/16 and 10.1.2.0/24 in the table, 10.1.2.9 uses /24 and 10.1.9.9 uses /16.

| Type | How it works | Example | Notes |
|---|---|---|---|
| Static | Typed in by an admin | Small offices | Does not adapt to failures |
| Distance vector | Share distance tables with neighbours (Bellman Ford) | **RIP** (hop count, maximum 15) | Count to infinity; fixed with split horizon and poison reverse |
| Link state | Flood link information; each router runs Dijkstra | **OSPF** | Fast convergence; suits large internal networks |
| Path vector | Policy based routing between autonomous systems | **BGP** | The routing protocol of the internet |

**Distance vector update:** distance via a neighbour = link cost + the neighbour's reported distance. Take the minimum: via B 2 + 7 = 9, via C 5 + 3 = 8, so choose C.

**SDN:** a central controller (control plane) programs simple switches (data plane).

### 9. Transport Layer

| | TCP | UDP |
|---|---|---|
| Connection | Yes (three way handshake: SYN, SYN ACK, ACK) | No |
| Reliability and order | Yes | No |
| Overhead | Higher | Low |
| Used by | Web, email, banking, file transfer | DNS lookups, live video and voice, games |

- **Ports:** 0 to 1023 are well known (HTTP 80, HTTPS 443, SSH 22, DNS 53, SMTP 25, FTP 20 and 21). Clients use high temporary ports.
- **A connection is identified by** source IP, source port, destination IP and destination port. This is how two tabs to the same server stay separate.
- **Sequence and ACK numbers:** the ACK is the next byte expected (sequence 1,000 + 500 bytes gives ACK 1,500).
- **Closing:** FIN and ACK in each direction (four steps).

#### Flow control versus congestion control
- **Flow control** protects the **receiver**, using the receive window.
- **Congestion control** protects the **network**, using the congestion window:
  - **Slow start:** the window doubles every RTT (1, 2, 4, 8, 16).
  - **Congestion avoidance:** +1 segment per RTT once the threshold is reached.
  - **Timeout (Tahoe and Reno):** threshold = window ÷ 2; window = 1.
  - **Three duplicate ACKs (Reno):** the window halves (fast recovery). This is **AIMD**: additive increase, multiplicative decrease.
- **Throughput limit:** window ÷ RTT (64 KB over 100 ms gives 5.12 Mbps).

### 10. Application Layer

| Protocol | Purpose | Notes |
|---|---|---|
| DNS | Names to IP addresses | Usually UDP 53; answers are **cached for their TTL**, so migrations can lag |
| HTTP and HTTPS | Web pages | HTTPS = HTTP over **TLS** (encryption plus server identity) |
| SMTP | Sending email | Push to and between servers |
| IMAP and POP3 | Reading email | IMAP syncs across devices |
| FTP | File transfer | Separate **control (21)** and **data** connections |
| DHCP | Automatic IP setup | DORA |

- **HTTP status codes:** 200 OK, 301 moved permanently, 404 not found, 500 server error.
- **Persistent HTTP** reuses one TCP connection. Non persistent HTTP needs one per object (11 objects means 11 connections).
- **CDN:** copies content to servers near users, cutting latency and backbone load.

### 11. Troubleshooting Patterns

| Symptom | Likely cause |
|---|---|
| Ping to an IP works, a name fails | DNS |
| Ping works, a port times out | Firewall rule or the service is down |
| Two PCs on one switch cannot talk | Different subnets, or the wrong mask |
| Old server still reached after a move | DNS cache TTL |
| LAN dies after adding a backup cable | Loop without STP (broadcast storm) |
| Choppy voice with fine bandwidth | Jitter |

### Quick Revision Checklist

- [ ] I can name the layer, unit and devices for each part of the stack.
- [ ] I can compute transmission, propagation and total delay, plus throughput and the bandwidth delay product.
- [ ] I can apply the Nyquist and Shannon formulas and convert dB.
- [ ] I can compute parity, Hamming distance and a small CRC.
- [ ] I can count collision and broadcast domains.
- [ ] I can subnet, find host ranges, broadcast addresses and the best prefix.
- [ ] I can apply longest prefix match and distance vector updates.
- [ ] I can trace TCP sequence numbers, Go Back N resends and congestion window changes.
- [ ] I can match application protocols to their uses and ports.

### Common Traps

1. Forgetting to convert bytes to bits (× 8).
2. Treating the network and broadcast addresses as usable hosts.
3. Thinking more bandwidth always means faster pages; latency often dominates.
4. Mixing up flow control (receiver) and congestion control (network).
5. Thinking MAC addresses stay the same end to end.
6. Thinking a /24 boundary always ends at .255; /23 and /22 blocks cross the third octet.

---

### Question Bank

#### B-CN-021
- **Course:** Computer Networks
- **Topic:** Layered models
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** Which layer makes sure data arrives completely and in order between the two end applications, for example by resending lost segments?

**A.** Network layer
**B.** Data link layer
**C.** Transport layer
**D.** Physical layer

**Answer:** C

**Explanation:** End to end reliability, ordering and ports belong to the transport layer (TCP). Lower layers deliver hop by hop.

**Why the other options are wrong:**
- **A.** The network layer routes packets but does not resend them.
- **B.** The data link layer works on one link at a time.
- **D.** The physical layer only sends bits.

---
#### B-CN-022
- **Course:** Computer Networks
- **Topic:** Encapsulation
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** As data moves down the stack from an application to the wire, in what order is it wrapped?

**A.** Data, packet, segment, frame, bits
**B.** Data, frame, packet, segment, bits
**C.** Bits, frame, packet, segment, data
**D.** Data, segment, packet, frame, bits

**Answer:** D

**Explanation:** Transport adds a header to make a segment, network makes a packet, data link makes a frame, and the physical layer sends bits.

**Why the other options are wrong:**
- **A.** Segments are made before packets.
- **B.** The frame is the outermost wrapper, added near the bottom.
- **C.** This is the receiving order, bottom up.

---
#### B-CN-023
- **Course:** Computer Networks
- **Topic:** Protocol overhead
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** An app sends 1,000 bytes of data. TCP adds 20 bytes, IP adds 20 bytes and Ethernet adds 18 bytes. What share of the frame is useful data?

**A.** About 90%
**B.** Exactly 100%
**C.** About 98%
**D.** About 94.5%

**Answer:** D

**Explanation:** Total = 1,000 + 20 + 20 + 18 = 1,058 bytes. Efficiency = 1,000 ÷ 1,058 ≈ 94.5%.

**Why the other options are wrong:**
- **A.** This overestimates the headers.
- **B.** Headers always add some overhead.
- **C.** This counts only one header.

---
#### B-CN-024
- **Course:** Computer Networks
- **Topic:** Delay
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A 1,500 byte packet crosses one 10 Mbps link that is 2,000 km long, with a signal speed of 2 × 10⁸ m/s. Ignoring queuing and processing, what is the total delay?

**A.** 1.2 ms
**B.** 10 ms
**C.** 11.2 ms
**D.** 21.2 ms

**Answer:** C

**Explanation:** Transmission = 12,000 bits ÷ 10⁷ bps = 1.2 ms. Propagation = 2 × 10⁶ m ÷ 2 × 10⁸ m/s = 10 ms. Total = 11.2 ms.

**Why the other options are wrong:**
- **A.** This is only the transmission delay.
- **B.** This is only the propagation delay.
- **D.** This counts the propagation delay twice.

---
#### B-CN-025
- **Course:** Computer Networks
- **Topic:** Store and forward
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A 1,500 byte packet travels from a host through 2 routers to a server: 3 links, each 10 Mbps. Each router must receive the whole packet before forwarding it. Ignoring propagation and queuing, what is the total delay?

**A.** 1.2 ms
**B.** 2.4 ms
**C.** 4.8 ms
**D.** 3.6 ms

**Answer:** D

**Explanation:** Each link needs 1.2 ms of transmission, and store and forward repeats it on every link: 3 × 1.2 = 3.6 ms.

**Why the other options are wrong:**
- **A.** This counts only one link.
- **B.** This counts two links, but there are three.
- **C.** This counts four links.

---
#### B-CN-026
- **Course:** Computer Networks
- **Topic:** Throughput
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** A download passes through links of 100 Mbps, 10 Mbps and 50 Mbps. What is the maximum end to end throughput?

**A.** 160 Mbps
**B.** 50 Mbps
**C.** 100 Mbps
**D.** 10 Mbps

**Answer:** D

**Explanation:** The slowest link, the bottleneck, limits the whole path to 10 Mbps.

**Why the other options are wrong:**
- **A.** Link speeds do not add up along a path.
- **B.** The 10 Mbps link is slower than this.
- **C.** The fastest link does not decide the path speed.

---
#### B-CN-027
- **Course:** Computer Networks
- **Topic:** Queuing delay
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** Packets arrive at a router at 12 Mbps on average, but its outgoing link sends only 10 Mbps. What happens over time?

**A.** The queue stays small and steady
**B.** Packets are automatically compressed to fit
**C.** The link speeds up to match the demand
**D.** The queue grows until packets are dropped

**Answer:** D

**Explanation:** When traffic intensity (arrival rate ÷ link rate) is above 1, the queue keeps growing. The buffer fills and packets are lost.

**Why the other options are wrong:**
- **A.** Arrivals exceed the service rate, so the queue cannot stay steady.
- **B.** Routers do not compress traffic to cope.
- **C.** Link speed is fixed.

---
#### B-CN-028
- **Course:** Computer Networks
- **Topic:** Latency and bandwidth
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A satellite link offers 100 Mbps but has a 600 ms round trip time. A fibre link offers 20 Mbps with a 20 ms round trip. Which suits online gaming better?

**A.** Satellite, because its bandwidth is higher
**B.** Satellite, because data travels at light speed
**C.** Both are the same, as bandwidth is all that matters
**D.** Fibre, because its latency is far lower

**Answer:** D

**Explanation:** Games send small, frequent messages, so delay matters far more than raw capacity. 600 ms makes the game feel unplayable.

**Why the other options are wrong:**
- **A.** High bandwidth does not help small, time sensitive messages.
- **B.** Satellite paths are very long, which is what makes the delay high.
- **C.** Latency strongly affects interactive apps.

---
#### B-CN-029
- **Course:** Computer Networks
- **Topic:** Channel capacity
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A noiseless channel has a bandwidth of 3 kHz and uses 4 signal levels. Using Nyquist's formula, what is the maximum bit rate?

**A.** 6 kbps
**B.** 24 kbps
**C.** 3 kbps
**D.** 12 kbps

**Answer:** D

**Explanation:** Nyquist: rate = 2 × B × log₂ L = 2 × 3,000 × 2 = 12,000 bps = 12 kbps.

**Why the other options are wrong:**
- **A.** This forgets the log₂ 4 = 2 factor.
- **B.** This uses 4 instead of log₂ 4.
- **C.** This ignores both the factor 2 and the levels.

---
#### B-CN-030
- **Course:** Computer Networks
- **Topic:** Channel capacity
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A noisy channel has a bandwidth of 1 MHz and a signal to noise ratio of 63. Using Shannon's formula, what is its capacity?

**A.** 63 Mbps
**B.** 64 Mbps
**C.** 1 Mbps
**D.** 6 Mbps

**Answer:** D

**Explanation:** Shannon: C = B × log₂(1 + SNR) = 10⁶ × log₂ 64 = 10⁶ × 6 = 6 Mbps.

**Why the other options are wrong:**
- **A.** This uses SNR directly instead of log₂(1 + SNR).
- **B.** This uses 1 + SNR without taking the log.
- **C.** This ignores the log term.

---
#### B-CN-031
- **Course:** Computer Networks
- **Topic:** Decibels
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A link's signal to noise ratio is given as 30 dB. What is the ratio as a plain number?

**A.** 30
**B.** 100
**C.** 3,000
**D.** 1,000

**Answer:** D

**Explanation:** dB = 10 × log₁₀(ratio). 30 dB means log₁₀(ratio) = 3, so the ratio is 10³ = 1,000.

**Why the other options are wrong:**
- **A.** dB is a log scale, not the ratio itself.
- **B.** 100 is 20 dB.
- **C.** This does not follow the formula.

---
#### B-CN-032
- **Course:** Computer Networks
- **Topic:** Transmission media
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** A textile factory with heavy electric motors keeps losing network data on its copper cables because of interference. Which medium fixes this best?

**A.** Unshielded twisted pair
**B.** Longer copper cables
**C.** Optical fibre
**D.** A wireless hotspot near the motors

**Answer:** C

**Explanation:** Fibre carries light, so electromagnetic interference from motors does not affect it.

**Why the other options are wrong:**
- **A.** Unshielded copper is the most sensitive to interference.
- **B.** Longer copper picks up even more noise.
- **D.** Motors also disturb radio signals.

---
#### B-CN-033
- **Course:** Computer Networks
- **Topic:** Line coding
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** Why does Manchester encoding put a signal transition in the middle of every bit?

**A.** To double the data rate of the link
**B.** To remove the need for error detection
**C.** To encrypt the data on the wire
**D.** To keep the receiver's clock in sync

**Answer:** D

**Explanation:** A regular transition in every bit lets the receiver recover the timing even during long runs of 0s or 1s. The cost is that it needs twice the signal rate.

**Why the other options are wrong:**
- **A.** It actually uses more bandwidth per bit.
- **B.** Errors still need checking.
- **C.** Encoding is not encryption.

---
#### B-CN-034
- **Course:** Computer Networks
- **Topic:** Baud and bit rate
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** easy

**Question:** A modem sends 2,400 symbols per second, and each symbol carries 4 bits. What is its bit rate?

**A.** 600 bps
**B.** 2,400 bps
**C.** 4,800 bps
**D.** 9,600 bps

**Answer:** D

**Explanation:** Bit rate = baud × bits per symbol = 2,400 × 4 = 9,600 bps.

**Why the other options are wrong:**
- **A.** This divides instead of multiplying.
- **B.** This is the symbol rate, not the bit rate.
- **C.** This uses 2 bits per symbol.

---
#### B-CN-035
- **Course:** Computer Networks
- **Topic:** Topologies
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** In an office with a star topology, what happens if the central switch fails?

**A.** Only one PC loses its connection
**B.** Traffic reroutes around a ring
**C.** The whole network stops communicating
**D.** Nothing, because star networks are fully meshed

**Answer:** C

**Explanation:** Every device connects through the central switch, so it is a single point of failure. A single broken cable, by contrast, affects only one PC.

**Why the other options are wrong:**
- **A.** That describes a single cable failure.
- **B.** A star has no ring path.
- **D.** A star is not a mesh.

---
#### B-CN-036
- **Course:** Computer Networks
- **Topic:** Switching
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** Which is a property of circuit switching, as in a traditional phone call?

**A.** A dedicated path is reserved for the call
**B.** Each packet may take a different route
**C.** Bandwidth is shared on demand with others
**D.** Data is broken into frames with MAC addresses

**Answer:** A

**Explanation:** Circuit switching sets up and reserves a path before talking begins. Capacity is guaranteed, but it is wasted during silences.

**Why the other options are wrong:**
- **B.** That describes packet switching.
- **C.** That describes packet switching.
- **D.** That is data link framing, not circuit switching.

---
#### B-CN-037
- **Course:** Computer Networks
- **Topic:** Choosing media
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** Two campus buildings 3 km apart need a 1 Gbps link. Which medium fits?

**A.** Cat6 twisted pair cable
**B.** USB extension cables
**C.** Coaxial TV cable
**D.** Optical fibre

**Answer:** D

**Explanation:** Fibre carries gigabit speeds over many kilometres. Twisted pair Ethernet is limited to about 100 m.

**Why the other options are wrong:**
- **A.** Cat6 Ethernet is limited to about 100 m.
- **B.** USB works only over a few metres.
- **C.** Coax is not a gigabit choice over 3 km.

---
#### B-CN-038
- **Course:** Computer Networks
- **Topic:** Transfer time
- **Level:** Apply
- **GA:** GA2
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A client asks for a 2 MB file over an 8 Mbps link with a 100 ms round trip time. One round trip is spent on the request. Ignoring other overheads, how long does it take to receive the whole file?

**A.** 0.25 s
**B.** 16.1 s
**C.** 2.0 s
**D.** 2.1 s

**Answer:** D

**Explanation:** 2 MB = 16 megabits, and 16 ÷ 8 = 2 s of transmission. Add 0.1 s for the request round trip: 2.1 s.

**Why the other options are wrong:**
- **A.** This forgets to convert bytes to bits.
- **B.** This forgets to divide by the link speed.
- **C.** This ignores the request round trip.

---
#### B-CN-039
- **Course:** Computer Networks
- **Topic:** Jitter
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A VoIP call has a low average delay, but the voice sounds choppy because packets arrive at uneven intervals. What is the problem, and what is the usual fix?

**A.** Packet loss; switch to TCP
**B.** Low bandwidth; compress the audio more
**C.** Jitter; use a playout buffer
**D.** DNS delay; cache the server address

**Answer:** C

**Explanation:** Jitter is variation in delay. A small playout (jitter) buffer holds packets briefly and plays them at a steady rate.

**Why the other options are wrong:**
- **A.** TCP retransmissions would add more delay.
- **B.** The issue is uneven timing, not capacity.
- **D.** DNS is used only when the call is set up.

---
#### B-CN-040
- **Course:** Computer Networks
- **Topic:** Judging AI advice
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** performance and capacity estimation
- **Difficulty:** medium

**Question:** A web app loads each page using 40 small requests, one after another, over a 200 ms round trip link. An AI assistant says that upgrading bandwidth from 10 to 100 Mbps will make pages 10 times faster. What is the best judgement?

**A.** Correct, since speed grows with bandwidth
**B.** Wrong, since bandwidth has no effect on any app
**C.** Correct, as long as the server is also upgraded
**D.** Wrong: latency limits it, so cut round trips

**Answer:** D

**Explanation:** 40 round trips × 200 ms = 8 seconds, almost all of it waiting. Extra bandwidth barely helps. Cutting requests, caching or a CDN close to users helps far more.

**Why the other options are wrong:**
- **A.** Small requests are limited by latency, not bandwidth.
- **B.** Bandwidth matters for large transfers.
- **C.** Server upgrades do not shorten network round trips.

---
#### B-CN-041
- **Course:** Computer Networks
- **Topic:** Error detection: parity
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** Using even parity, which parity bit is added to the data 1011001?

**A.** 0
**B.** 1
**C.** 2
**D.** 4

**Answer:** A

**Explanation:** The data already has four 1s, which is even, so the parity bit is 0 to keep the total even.

**Why the other options are wrong:**
- **B.** Adding 1 would make the count of 1s odd.
- **C.** A parity bit is a single bit: 0 or 1.
- **D.** 4 is the count of 1s, not the parity bit.

---
#### B-CN-042
- **Course:** Computer Networks
- **Topic:** Error detection: parity
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A frame protected by a single even parity bit has exactly two of its bits flipped by noise. What happens?

**A.** The error is detected and corrected
**B.** The error is detected but not corrected
**C.** The error goes unnoticed
**D.** The frame is automatically dropped

**Answer:** C

**Explanation:** Two flips keep the count of 1s even, so the parity check passes. Single parity catches only an odd number of bit errors.

**Why the other options are wrong:**
- **A.** Parity cannot correct errors at all.
- **B.** An even number of flips is not detected.
- **D.** Nothing triggers a drop, since the check passes.

---
#### B-CN-043
- **Course:** Computer Networks
- **Topic:** Error detection: CRC
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** hard

**Question:** The data bits 1101 are protected with CRC using the generator 1011 (x³ + x + 1). What are the 3 CRC bits appended?

**A.** 011
**B.** 100
**C.** 001
**D.** 110

**Answer:** C

**Explanation:** Append three 0s to get 1101000, then divide by 1011 using XOR. The remainder is 001, so 1101001 is sent.

**Why the other options are wrong:**
- **A.** Recheck the XOR steps; the remainder is 001.
- **B.** This is not the remainder of the division.
- **D.** This is not the remainder of the division.

---
#### B-CN-044
- **Course:** Computer Networks
- **Topic:** Error correction
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A code has a minimum Hamming distance of 3 between valid codewords. What can it do?

**A.** Correct any single bit error
**B.** Correct any two bit error
**C.** Detect errors only, never correct them
**D.** Correct any number of bit errors

**Answer:** A

**Explanation:** With distance d, a code can correct ⌊(d − 1) ÷ 2⌋ errors. For d = 3, that is 1 bit, or it can detect up to 2 bit errors.

**Why the other options are wrong:**
- **B.** Correcting 2 errors needs a distance of 5.
- **C.** Distance 3 does allow single bit correction.
- **D.** No code corrects unlimited errors.

---
#### B-CN-045
- **Course:** Computer Networks
- **Topic:** Hamming distance
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** What is the Hamming distance between 10110 and 11011?

**A.** 2
**B.** 4
**C.** 3
**D.** 5

**Answer:** C

**Explanation:** Compare position by position: same, different, different, same, different. That is 3 differences.

**Why the other options are wrong:**
- **A.** Count again: three positions differ.
- **B.** Only three positions differ.
- **D.** Two positions are the same.

---
#### B-CN-046
- **Course:** Computer Networks
- **Topic:** ARP
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** A PC knows the IP address of another PC on the same LAN but needs its MAC address to send a frame. Which protocol does it use?

**A.** DNS
**B.** ICMP
**C.** DHCP
**D.** ARP

**Answer:** D

**Explanation:** ARP broadcasts "who has this IP?", and the owner replies with its MAC address.

**Why the other options are wrong:**
- **A.** DNS maps names to IP addresses.
- **B.** ICMP carries errors and pings.
- **C.** DHCP gives out IP addresses.

---
#### B-CN-047
- **Course:** Computer Networks
- **Topic:** ARP security
- **Level:** Analyze
- **GA:** GA3
- **Competency:** secure engineering
- **Difficulty:** medium

**Question:** On a café Wi-Fi network, an attacker sends fake ARP replies saying "the gateway's IP is at my MAC". What can the attacker now do?

**A.** Read or change traffic as a man in the middle
**B.** Break the router's encryption keys
**C.** Change the IP addresses of other users at will
**D.** Stop DNS working all over the internet

**Answer:** A

**Explanation:** ARP spoofing poisons victims' ARP caches, so their traffic to the gateway flows through the attacker. HTTPS and dynamic ARP inspection help.

**Why the other options are wrong:**
- **B.** ARP spoofing does not break encryption.
- **C.** IP addresses stay the same; only the IP to MAC mapping is poisoned.
- **D.** The attack is limited to the local network.

---
#### B-CN-048
- **Course:** Computer Networks
- **Topic:** Switch learning
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A switch receives a frame for a MAC address that is not in its table yet. What does it do?

**A.** Drops the frame
**B.** Sends it back to the sender
**C.** Floods it out of all other ports
**D.** Asks the router for the MAC address

**Answer:** C

**Explanation:** Unknown destinations are flooded. When the destination replies, the switch learns its port from the source MAC address and forwards directly next time.

**Why the other options are wrong:**
- **A.** Switches do not drop unknown unicast frames.
- **B.** Sending it back would never reach the destination.
- **D.** Switches learn MAC addresses themselves.

---
#### B-CN-049
- **Course:** Computer Networks
- **Topic:** Collision and broadcast domains
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A 24 port switch connects 24 PCs, with no VLANs. How many collision domains and broadcast domains are there?

**A.** 24 collision domains, 1 broadcast domain
**B.** 1 collision domain, 24 broadcast domains
**C.** 1 collision domain, 1 broadcast domain
**D.** 24 collision domains, 24 broadcast domains

**Answer:** A

**Explanation:** Each switch port is its own collision domain. Broadcasts reach every port, so there is a single broadcast domain until VLANs or routers divide it.

**Why the other options are wrong:**
- **B.** This reverses the two.
- **C.** That describes a hub.
- **D.** Switches do not split broadcast domains.

---
#### B-CN-050
- **Course:** Computer Networks
- **Topic:** Collision and broadcast domains
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A router has three interfaces, each connected to a separate switch. How many broadcast domains are there?

**A.** 1
**B.** 2
**C.** 3
**D.** 6

**Answer:** C

**Explanation:** Routers do not forward broadcasts, so each interface is its own broadcast domain.

**Why the other options are wrong:**
- **A.** Routers separate broadcast domains.
- **B.** Each of the three interfaces counts.
- **D.** The switches do not add broadcast domains.

---
#### B-CN-051
- **Course:** Computer Networks
- **Topic:** Multiple access: ALOHA
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** What is the maximum efficiency of slotted ALOHA, and how does it compare with pure ALOHA?

**A.** About 37%, double that of pure ALOHA
**B.** About 18%, half that of pure ALOHA
**C.** 100%, the same as pure ALOHA
**D.** About 50%, double that of pure ALOHA

**Answer:** A

**Explanation:** Slotted ALOHA peaks at 1 ÷ e ≈ 37%. Pure ALOHA peaks at about 18%, because frames can overlap partway.

**Why the other options are wrong:**
- **B.** 18% is pure ALOHA's maximum.
- **C.** Collisions always waste some capacity.
- **D.** The real maximum is about 37%.

---
#### B-CN-052
- **Course:** Computer Networks
- **Topic:** CSMA with collision detection
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** hard

**Question:** In classic 10 Mbps Ethernet, the longest round trip on the cable is 51.2 µs. What is the minimum frame size so that a sender can always detect a collision while still sending?

**A.** 51 bytes
**B.** 128 bytes
**C.** 512 bytes
**D.** 64 bytes

**Answer:** D

**Explanation:** The frame must last at least one round trip: 10⁷ bps × 51.2 × 10⁻⁶ s = 512 bits = 64 bytes.

**Why the other options are wrong:**
- **A.** This mixes up microseconds and bytes.
- **B.** This is twice the requirement.
- **C.** 512 is the number of bits, not bytes.

---
#### B-CN-053
- **Course:** Computer Networks
- **Topic:** MAC addresses
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** How long is an Ethernet MAC address?

**A.** 32 bits
**B.** 64 bits
**C.** 48 bits
**D.** 128 bits

**Answer:** C

**Explanation:** A MAC address is 48 bits, usually written as 6 pairs of hex digits, such as 3C:52:82:1A:9F:04.

**Why the other options are wrong:**
- **A.** 32 bits is an IPv4 address.
- **B.** 64 bits is an IPv6 interface ID.
- **D.** 128 bits is a full IPv6 address.

---
#### B-CN-054
- **Course:** Computer Networks
- **Topic:** Wireless access
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** Two laptops in a hostel can both reach the access point but cannot hear each other, so their transmissions collide at the access point. What is this called, and what helps?

**A.** Exposed terminal; increase transmit power
**B.** Fragmentation; send larger frames
**C.** Jitter; add a playout buffer
**D.** Hidden terminal; use RTS and CTS

**Answer:** D

**Explanation:** In the hidden terminal problem, a sender cannot sense the other sender. With RTS and CTS, the access point announces who may send, so the hidden station waits.

**Why the other options are wrong:**
- **A.** Exposed terminal is the opposite situation.
- **B.** Larger frames make collisions more costly.
- **C.** Jitter is uneven delay.

---
#### B-CN-055
- **Course:** Computer Networks
- **Topic:** Wi-Fi bands
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A busy hostel floor has dozens of overlapping Wi-Fi networks, and speeds are poor. Rooms are close to the access points. Which change helps most?

**A.** Move clients to the 5 GHz band
**B.** Use only the 2.4 GHz band
**C.** Increase every access point to maximum power
**D.** Turn off WPA security

**Answer:** A

**Explanation:** 5 GHz has many more non overlapping channels and less crowding. Its shorter range is acceptable at close distance.

**Why the other options are wrong:**
- **B.** 2.4 GHz has only 3 non overlapping channels and is crowded.
- **C.** More power adds interference for everyone.
- **D.** Security does not reduce interference.

---
#### B-CN-056
- **Course:** Computer Networks
- **Topic:** VLANs
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** What is a link between two switches that carries traffic for several VLANs, with each frame tagged by its VLAN ID, called?

**A.** An access link
**B.** A loopback link
**C.** A trunk link
**D.** A crossover link

**Answer:** C

**Explanation:** Trunk links carry many VLANs, using 802.1Q tags to mark each frame's VLAN.

**Why the other options are wrong:**
- **A.** An access port carries a single VLAN to an end device.
- **B.** Loopback is an internal test interface.
- **D.** Crossover describes cable wiring, not VLAN carrying.

---
#### B-CN-057
- **Course:** Computer Networks
- **Topic:** Spanning tree
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** An admin adds a second cable between two switches for backup. Soon a broadcast storm brings down the LAN. Which protocol prevents this?

**A.** OSPF
**B.** ARP
**C.** DHCP snooping on access ports
**D.** Spanning Tree Protocol

**Answer:** D

**Explanation:** Redundant switch links create loops where broadcasts circulate forever. STP blocks extra links and reactivates them if the main path fails.

**Why the other options are wrong:**
- **A.** OSPF routes between networks at layer 3.
- **B.** ARP resolves MAC addresses.
- **C.** DHCP snooping blocks fake DHCP servers.

---
#### B-CN-058
- **Course:** Computer Networks
- **Topic:** Addressing across hops
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A packet travels from a PC in Lahore through several routers to a server in Karachi, with no NAT on the path. Which addresses change at each hop?

**A.** The source and destination IP addresses
**B.** The TCP source and destination port numbers
**C.** The source and destination MAC addresses
**D.** Nothing changes along the path

**Answer:** C

**Explanation:** MAC addresses are for one local link, so each router rewrites them for the next hop. The IP addresses stay the same end to end.

**Why the other options are wrong:**
- **A.** IP addresses stay the same without NAT.
- **B.** Ports belong to the end applications.
- **D.** The frames are rewritten at each hop.

---
#### B-CN-059
- **Course:** Computer Networks
- **Topic:** Stop and wait
- **Level:** Analyze
- **GA:** GA3
- **Competency:** performance and capacity estimation
- **Difficulty:** hard

**Question:** A stop and wait protocol sends 1,000 bit frames over a 1 Mbps link with a one way propagation delay of 9.5 ms. ACKs are tiny. What is the link utilisation?

**A.** About 50%
**B.** About 95%
**C.** About 5%
**D.** About 10%

**Answer:** C

**Explanation:** Sending a frame takes 1 ms. Each cycle is 1 + 2 × 9.5 = 20 ms. Utilisation = 1 ÷ 20 = 5%. Sliding windows fix this.

**Why the other options are wrong:**
- **A.** This ignores most of the waiting time.
- **B.** This is the idle share.
- **D.** This uses only the one way delay.

---
#### B-CN-060
- **Course:** Computer Networks
- **Topic:** Network devices
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** To save money, a lab plans to connect 40 PCs using hubs instead of switches. What is the main problem?

**A.** Hubs cannot carry IP traffic
**B.** All PCs share bandwidth and collide
**C.** Hubs need a router on every port
**D.** Hubs only work with optical fibre cabling

**Answer:** B

**Explanation:** A hub repeats every frame to every port, so all 40 PCs share one collision domain. Performance drops badly under load. Switches give each port its own capacity.

**Why the other options are wrong:**
- **A.** Hubs pass any traffic; they just do it badly.
- **C.** Hubs need no routers.
- **D.** Hubs use copper ports.

---
#### B-CN-061
- **Course:** Computer Networks
- **Topic:** Subnetting
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** 192.168.5.0/24 must be split into equal subnets for 6 departments, each with up to 25 hosts. Which subnet mask works?

**A.** 255.255.255.192
**B.** 255.255.255.224
**C.** 255.255.255.240
**D.** 255.255.255.248

**Answer:** B

**Explanation:** 25 hosts need 5 host bits (30 usable addresses), which gives /27 = 255.255.255.224. A /24 contains 8 such subnets, enough for 6 departments.

**Why the other options are wrong:**
- **A.** /26 gives only 4 subnets.
- **C.** /28 gives only 14 hosts per subnet.
- **D.** /29 gives only 6 hosts per subnet.

---
#### B-CN-062
- **Course:** Computer Networks
- **Topic:** Subnetting
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** What is the usable host range of 10.1.1.32/28?

**A.** 10.1.1.33 to 10.1.1.46
**B.** 10.1.1.32 to 10.1.1.47
**C.** 10.1.1.33 to 10.1.1.62
**D.** 10.1.1.31 to 10.1.1.46

**Answer:** A

**Explanation:** /28 has a block of 16: from .32 (network address) to .47 (broadcast). The usable hosts are .33 to .46.

**Why the other options are wrong:**
- **B.** This includes the network and broadcast addresses.
- **C.** This uses a /27 block.
- **D.** .31 belongs to the previous block.

---
#### B-CN-063
- **Course:** Computer Networks
- **Topic:** Subnetting
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** hard

**Question:** Can 172.16.5.255/23 be assigned to a PC?

**A.** Yes, it is an ordinary host address
**B.** No, it is the broadcast address of 172.16.4.0/23
**C.** No, because .255 is never allowed in any address
**D.** Yes, but only if a router has it

**Answer:** B

**Explanation:** A /23 spans two third octet values: 172.16.4.0 to 172.16.5.255. The last address is the broadcast address.

**Why the other options are wrong:**
- **A.** It is the last address of its block.
- **C.** In larger blocks, an address ending in .255 can be a normal host, for example 172.16.4.255 in this /23.
- **D.** Broadcast addresses cannot be given to any device.

---
#### B-CN-064
- **Course:** Computer Networks
- **Topic:** Private addressing
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** Which of these is a private IPv4 address?

**A.** 172.32.1.1
**B.** 8.8.8.8
**C.** 192.169.1.1
**D.** 172.20.1.1

**Answer:** D

**Explanation:** The private ranges are 10.0.0.0/8, 172.16.0.0 to 172.31.255.255, and 192.168.0.0/16. 172.20.1.1 falls in the middle range.

**Why the other options are wrong:**
- **A.** 172.32 is just outside the 172.16 to 172.31 range.
- **B.** That is a public DNS server.
- **C.** Only 192.168, not 192.169, is private.

---
#### B-CN-065
- **Course:** Computer Networks
- **Topic:** DHCP
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** In what order are the four DHCP messages exchanged when a laptop joins a network?

**A.** Discover, Offer, Request, Acknowledge
**B.** Request, Offer, Discover, Acknowledge
**C.** Offer, Discover, Acknowledge, Request
**D.** Discover, Request, Offer, Acknowledge

**Answer:** A

**Explanation:** The client discovers servers, a server offers an address, the client requests it, and the server acknowledges. This is remembered as DORA.

**Why the other options are wrong:**
- **B.** The client must discover a server first.
- **C.** A server cannot offer before being asked.
- **D.** The offer comes before the request.

---
#### B-CN-066
- **Course:** Computer Networks
- **Topic:** ICMP and traceroute
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** How does traceroute find out which routers lie on the path to a server?

**A.** It asks DNS for the list of routers
**B.** It raises the TTL and reads ICMP replies
**C.** It reads the routing tables of every router
**D.** It uses ARP to find the MAC of each router

**Answer:** B

**Explanation:** A packet with TTL 1 expires at the first router, which sends back an ICMP Time Exceeded message, and so on for TTL 2, 3 and more. Each reply reveals one hop.

**Why the other options are wrong:**
- **A.** DNS does not know routes.
- **C.** Routers do not share their tables with users.
- **D.** ARP works only on the local link.

---
#### B-CN-067
- **Course:** Computer Networks
- **Topic:** TTL
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** A packet leaves a PC with TTL 64 and passes through 5 routers before reaching the server. What is its TTL on arrival?

**A.** 64
**B.** 69
**C.** 59
**D.** 5

**Answer:** C

**Explanation:** Each router decreases the TTL by 1: 64 − 5 = 59. If it reaches 0, the packet is dropped, which prevents endless loops.

**Why the other options are wrong:**
- **A.** Routers do change the TTL.
- **B.** The TTL goes down, not up.
- **D.** That is the number of hops, not the TTL.

---
#### B-CN-068
- **Course:** Computer Networks
- **Topic:** Longest prefix match
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A routing table has 10.0.0.0/8 → R1, 10.1.0.0/16 → R2, 10.1.2.0/24 → R3, and a default route → R4. Where is a packet for 10.1.2.9 sent?

**A.** R1
**B.** R2
**C.** R3
**D.** R4

**Answer:** C

**Explanation:** All three prefixes match, but routers choose the most specific one, which is the longest prefix, /24 → R3.

**Why the other options are wrong:**
- **A.** /8 matches but is the least specific.
- **B.** /16 matches but /24 is more specific.
- **D.** The default route is used only when nothing else matches.

---
#### B-CN-069
- **Course:** Computer Networks
- **Topic:** Longest prefix match
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** Using the same table (10.0.0.0/8 → R1, 10.1.0.0/16 → R2, 10.1.2.0/24 → R3, default → R4), where is a packet for 10.1.9.9 sent?

**A.** R1
**B.** R2
**C.** R3
**D.** R4

**Answer:** B

**Explanation:** 10.1.9.9 does not fall in 10.1.2.0/24, but it does fall in 10.1.0.0/16, which is more specific than /8.

**Why the other options are wrong:**
- **A.** /16 also matches and is longer.
- **C.** 10.1.9.x is outside 10.1.2.0/24.
- **D.** More specific routes match.

---
#### B-CN-070
- **Course:** Computer Networks
- **Topic:** Routing protocols
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** Which statement describes link state routing, as used by OSPF?

**A.** Routers share only distance tables with neighbours
**B.** Routers flood link data and run Dijkstra
**C.** Routes are typed in by hand by the admin
**D.** Routers forward packets to random neighbours

**Answer:** B

**Explanation:** Each router learns the full map of the network from flooded link state advertisements, then computes shortest paths itself.

**Why the other options are wrong:**
- **A.** That describes distance vector routing (RIP).
- **C.** That is static routing.
- **D.** Random forwarding is not a routing protocol.

---
#### B-CN-071
- **Course:** Computer Networks
- **Topic:** Distance vector problems
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** hard

**Question:** After a link fails, two RIP routers keep increasing their distance to an unreachable network by 1 each round, bouncing updates back and forth. What is this, and what reduces it?

**A.** Count to infinity; split horizon
**B.** A broadcast storm; Spanning Tree Protocol
**C.** Congestion; TCP slow start
**D.** ARP poisoning; static ARP entries

**Answer:** A

**Explanation:** In distance vector routing, bad news spreads slowly. Split horizon (do not advertise a route back to where it came from) and poison reverse (advertise it as unreachable) reduce the problem.

**Why the other options are wrong:**
- **B.** Broadcast storms are switch loops at layer 2.
- **C.** Congestion control is a transport layer topic.
- **D.** ARP poisoning is a LAN attack.

---
#### B-CN-072
- **Course:** Computer Networks
- **Topic:** Distance vector routing
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** Router A has neighbours B (link cost 2) and C (link cost 5). B reports a distance of 7 to network D, and C reports 3. What is A's best distance to D, and through which neighbour?

**A.** 9 via B
**B.** 3 via C
**C.** 5 via C
**D.** 8 via C

**Answer:** D

**Explanation:** Via B: 2 + 7 = 9. Via C: 5 + 3 = 8. A picks the smaller total, 8 via C. This is the Bellman Ford update.

**Why the other options are wrong:**
- **A.** The route via C is cheaper.
- **B.** This forgets the cost of the link to C.
- **C.** This uses only the link cost.

---
#### B-CN-073
- **Course:** Computer Networks
- **Topic:** RIP
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** Which metric does RIP use, and what is its limit?

**A.** Bandwidth, with no limit
**B.** Hop count, with a maximum of 15
**C.** Delay, measured in milliseconds
**D.** Cost, set by the admin up to 65,535

**Answer:** B

**Explanation:** RIP counts hops, and 16 means unreachable. This limits RIP to small networks.

**Why the other options are wrong:**
- **A.** RIP ignores bandwidth.
- **C.** RIP does not measure delay.
- **D.** Admin set costs belong to OSPF.

---
#### B-CN-074
- **Course:** Computer Networks
- **Topic:** BGP
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** Which protocol do internet service providers use to exchange routes between their separate networks (autonomous systems)?

**A.** OSPF
**B.** RIP
**C.** BGP
**D.** ARP

**Answer:** C

**Explanation:** BGP is the routing protocol between autonomous systems. It chooses routes based on policies as well as paths.

**Why the other options are wrong:**
- **A.** OSPF routes within one organisation.
- **B.** RIP is for small internal networks.
- **D.** ARP maps IP addresses to MAC addresses locally.

---
#### B-CN-075
- **Course:** Computer Networks
- **Topic:** IPv6 notation
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** What is the shortest valid way to write 2001:0db8:0000:0000:0000:0000:0000:0001?

**A.** 2001:db8::1
**B.** 2001:db8:0:0::1:0
**C.** 2001::db8::1
**D.** 21:db8::1

**Answer:** A

**Explanation:** Drop the leading zeros in each group, and replace one run of all zero groups with ::.

**Why the other options are wrong:**
- **B.** This adds a wrong extra group.
- **C.** :: may appear only once.
- **D.** Leading zeros can be dropped, but not other digits.

---
#### B-CN-076
- **Course:** Computer Networks
- **Topic:** IP fragmentation
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** hard

**Question:** A 4,000 byte IPv4 packet (with a 20 byte header) must cross a link with an MTU of 1,500 bytes. How many fragments are created?

**A.** 2
**B.** 4
**C.** 3
**D.** 5

**Answer:** C

**Explanation:** Data = 3,980 bytes. Each fragment carries up to 1,480 bytes of data (1,500 − 20). 1,480 + 1,480 + 1,020 = 3,980, so 3 fragments.

**Why the other options are wrong:**
- **A.** Two fragments carry only 2,960 bytes.
- **B.** Three are enough.
- **D.** Far more than needed.

---
#### B-CN-077
- **Course:** Computer Networks
- **Topic:** NAT
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A student hosts a game server on a home PC behind a NAT router. Friends outside cannot connect. What should be configured?

**A.** A static MAC address on the PC
**B.** Port forwarding on the router
**C.** A shorter DHCP lease on the router
**D.** A new DNS server for the PC

**Answer:** B

**Explanation:** NAT blocks new inbound connections by default. Port forwarding maps a public port on the router to the PC's private address and port.

**Why the other options are wrong:**
- **A.** MAC addresses do not affect NAT.
- **C.** Lease length is unrelated.
- **D.** DNS does not open inbound ports.

---
#### B-CN-078
- **Course:** Computer Networks
- **Topic:** IPv6 motivation
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** What is the main reason IPv6 was created?

**A.** IPv4 addresses are running out
**B.** IPv4 cannot carry video traffic
**C.** IPv6 removes the need for routers
**D.** IPv4 works only over copper cables

**Answer:** A

**Explanation:** About 4.3 billion IPv4 addresses are not enough for every device. IPv6 offers 2¹²⁸ addresses.

**Why the other options are wrong:**
- **B.** IPv4 carries video fine.
- **C.** IPv6 still needs routers.
- **D.** IPv4 works over any medium.

---
#### B-CN-079
- **Course:** Computer Networks
- **Topic:** Routing design
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A growing university network has 12 routers with redundant links between buildings. The IT team wants traffic to reroute automatically when a link fails. Which approach fits?

**A.** Static routes typed into each router
**B.** A dynamic protocol such as OSPF
**C.** One default route on every router
**D.** Manual changes whenever a link fails

**Answer:** B

**Explanation:** OSPF detects failures and recomputes paths automatically, which suits redundant networks of this size.

**Why the other options are wrong:**
- **A.** Static routes do not adapt to failures.
- **C.** A single default route cannot use the redundancy.
- **D.** Manual changes are slow and error prone.

---
#### B-CN-080
- **Course:** Computer Networks
- **Topic:** Judging AI advice
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** For simplicity, an AI assistant suggests giving every 20 PC computer lab its own /16 subnet. What is the best judgement?

**A.** Good, since bigger subnets always perform better
**B.** Wasteful: a /27 fits 20 hosts and saves space
**C.** Good, since a /16 blocks broadcasts
**D.** Wasteful, since labs should not have subnets

**Answer:** B

**Explanation:** A /16 holds 65,534 hosts, wasting address space and making the subnets harder to manage and to secure. A /27 (30 hosts) fits 20 PCs with room to grow.

**Why the other options are wrong:**
- **A.** Oversized subnets bring no performance gain.
- **C.** A /16 forms a huge broadcast domain if it is filled.
- **D.** Subnetting labs is good practice.

---
#### B-CN-081
- **Course:** Computer Networks
- **Topic:** Port numbers
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** Which range holds the well known port numbers, such as HTTP 80 and SSH 22?

**A.** 0 to 1023
**B.** 1024 to 49151
**C.** 49152 to 65535
**D.** 65536 and above

**Answer:** A

**Explanation:** Ports 0 to 1023 are reserved for well known services. Clients usually use high, temporary ports.

**Why the other options are wrong:**
- **B.** These are registered ports.
- **C.** These are dynamic (ephemeral) ports.
- **D.** Port numbers are 16 bits, so they stop at 65,535.

---
#### B-CN-082
- **Course:** Computer Networks
- **Topic:** Sockets
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A student opens two browser tabs to the same server on port 443. How does the server tell the two connections apart?

**A.** By the client's MAC address
**B.** By the client's different source ports
**C.** By the server's different IP addresses
**D.** It cannot; the tabs share one connection

**Answer:** B

**Explanation:** A TCP connection is identified by source IP, source port, destination IP and destination port. Each tab uses a different temporary source port.

**Why the other options are wrong:**
- **A.** MAC addresses do not reach the server across routers.
- **C.** The server's IP address is the same for both.
- **D.** The tabs can use separate connections.

---
#### B-CN-083
- **Course:** Computer Networks
- **Topic:** TCP sequence numbers
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** A TCP segment has sequence number 1,000 and carries 500 bytes. What acknowledgment number does the receiver send if the segment arrives correctly?

**A.** 1,000
**B.** 1,500
**C.** 1,499
**D.** 500

**Answer:** B

**Explanation:** TCP ACKs name the next byte expected: 1,000 + 500 = 1,500.

**Why the other options are wrong:**
- **A.** That would acknowledge nothing new.
- **C.** The ACK names the next byte, not the last one received.
- **D.** That is the length, not the next byte number.

---
#### B-CN-084
- **Course:** Computer Networks
- **Topic:** Go Back N
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** Go Back N with a window of 4 sends frames 0, 1, 2 and 3. Frame 1 is lost, but 2 and 3 arrive. Which frames are sent again?

**A.** Only frame 1
**B.** Frames 1, 2 and 3
**C.** Frames 0, 1, 2 and 3
**D.** Only frames 2 and 3

**Answer:** B

**Explanation:** A Go Back N receiver throws away out of order frames, so the sender resends from the lost frame onward: 1, 2 and 3.

**Why the other options are wrong:**
- **A.** That is Selective Repeat behaviour.
- **C.** Frame 0 was acknowledged.
- **D.** Frame 1 itself must be resent.

---
#### B-CN-085
- **Course:** Computer Networks
- **Topic:** Selective Repeat
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** What is the main advantage of Selective Repeat over Go Back N?

**A.** It needs no sequence numbers at all
**B.** It resends only lost frames, buffering the rest
**C.** It never needs acknowledgments from the receiver
**D.** It uses a window size of exactly one

**Answer:** B

**Explanation:** The receiver keeps out of order frames, so only the missing frame is resent. This saves bandwidth on lossy links.

**Why the other options are wrong:**
- **A.** It needs sequence numbers to reorder frames.
- **C.** It still relies on ACKs.
- **D.** A window of one is stop and wait.

---
#### B-CN-086
- **Course:** Computer Networks
- **Topic:** Flow and congestion control
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** What does TCP flow control protect, compared with congestion control?

**A.** Flow control protects the receiver's buffer
**B.** Flow control protects the routers in between
**C.** Both protect only the sender's CPU
**D.** Flow control protects against data being stolen

**Answer:** A

**Explanation:** Flow control uses the receive window so a fast sender does not overflow a slow receiver. Congestion control protects the network in between.

**Why the other options are wrong:**
- **B.** Protecting the routers is congestion control's job.
- **C.** Neither is about the sender's CPU.
- **D.** Encryption, not flow control, protects against theft.

---
#### B-CN-087
- **Course:** Computer Networks
- **Topic:** Congestion control
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A TCP Tahoe connection has a congestion window of 16 segments when a timeout occurs. What are the new threshold and window?

**A.** Threshold 8, window 1
**B.** Threshold 16, window 8
**C.** Threshold 8, window 8
**D.** Threshold 32, window 1

**Answer:** A

**Explanation:** On a timeout, the threshold is set to half the window (8), and the window restarts at 1 in slow start.

**Why the other options are wrong:**
- **B.** The threshold halves; it does not stay at 16.
- **C.** After a timeout, Tahoe restarts the window at 1.
- **D.** The threshold is halved, not doubled.

---
#### B-CN-088
- **Course:** Computer Networks
- **Topic:** Congestion control
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** In TCP Reno, the congestion window is 20 segments when three duplicate ACKs arrive. What is the window after fast recovery begins (ignoring the small temporary increase)?

**A.** 1
**B.** 10
**C.** 20
**D.** 40

**Answer:** B

**Explanation:** Three duplicate ACKs mean only one segment was lost, so Reno halves the window (multiplicative decrease) to 10, instead of restarting at 1.

**Why the other options are wrong:**
- **A.** Restarting at 1 happens on a timeout.
- **C.** Reno reduces the window after a loss.
- **D.** The window never grows on a loss.

---
#### B-CN-089
- **Course:** Computer Networks
- **Topic:** TCP connection teardown
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** How is a TCP connection normally closed?

**A.** Each side sends FIN and gets an ACK
**B.** The client simply stops sending any data
**C.** The server sends a single RST message
**D.** Both sides send SYN messages again

**Answer:** A

**Explanation:** Closing uses a four step exchange: FIN, ACK, FIN, ACK. Each direction is closed separately.

**Why the other options are wrong:**
- **B.** Silence does not close a connection.
- **C.** RST aborts a connection abnormally.
- **D.** SYN opens connections.

---
#### B-CN-090
- **Course:** Computer Networks
- **Topic:** UDP use
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** Why does DNS normally use UDP for ordinary lookups?

**A.** A lookup is one small request and reply
**B.** UDP encrypts all DNS data automatically
**C.** UDP guarantees that the reply arrives
**D.** DNS servers do not support TCP at all

**Answer:** A

**Explanation:** A TCP handshake would add a round trip to a tiny exchange. If a UDP query is lost, the client simply asks again.

**Why the other options are wrong:**
- **B.** UDP has no encryption.
- **C.** UDP does not guarantee delivery.
- **D.** DNS also uses TCP, for example for large responses.

---
#### B-CN-091
- **Course:** Computer Networks
- **Topic:** HTTP
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** A browser receives HTTP status code 404. What does it mean?

**A.** The request succeeded
**B.** The server had an internal error
**C.** The page was not found
**D.** The page moved permanently

**Answer:** C

**Explanation:** 404 means the server has no resource at that URL.

**Why the other options are wrong:**
- **A.** Success is 200.
- **B.** An internal server error is 500.
- **D.** A permanent move is 301.

---
#### B-CN-092
- **Course:** Computer Networks
- **Topic:** HTTP connections
- **Level:** Apply
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A page has an HTML file plus 10 images on the same server. With non persistent HTTP (one TCP connection per object), how many TCP connections are opened?

**A.** 1
**B.** 10
**C.** 11
**D.** 22

**Answer:** C

**Explanation:** Each of the 11 objects (1 HTML file + 10 images) gets its own connection. Persistent HTTP would reuse one connection.

**Why the other options are wrong:**
- **A.** That is persistent HTTP.
- **B.** This forgets the HTML file.
- **D.** This double counts.

---
#### B-CN-093
- **Course:** Computer Networks
- **Topic:** Email protocols
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** easy

**Question:** Which protocol sends email from a mail client to the mail server, and which lets a user read mail kept on the server from several devices?

**A.** SMTP to send, IMAP to read
**B.** IMAP to send, SMTP to read
**C.** HTTP to send, DNS to read
**D.** FTP to send, POP3 to read

**Answer:** A

**Explanation:** SMTP pushes mail to and between servers. IMAP keeps mail on the server and syncs it across devices.

**Why the other options are wrong:**
- **B.** The roles are swapped.
- **C.** DNS does not read mail.
- **D.** FTP transfers files, not email.

---
#### B-CN-094
- **Course:** Computer Networks
- **Topic:** DNS caching
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A university moved its portal to a new server IP address, but some students reach the old server for several hours. What is the most likely reason?

**A.** Their routers lost the new route
**B.** Cached DNS records have not expired yet
**C.** Their MAC addresses changed overnight
**D.** HTTPS certificates block the new IP address

**Answer:** B

**Explanation:** Resolvers cache DNS answers until the record's TTL expires. Lowering the TTL before a migration avoids this.

**Why the other options are wrong:**
- **A.** Routing reaches any valid IP address.
- **C.** MAC addresses do not affect name lookups.
- **D.** Certificates name the domain, not the IP address.

---
#### B-CN-095
- **Course:** Computer Networks
- **Topic:** Secure web traffic
- **Level:** Understand
- **GA:** GA2
- **Competency:** secure engineering
- **Difficulty:** easy

**Question:** What protects a student's portal password while it travels over public Wi-Fi?

**A.** HTTP on port 80
**B.** HTTPS, which is HTTP over TLS
**C.** Using a longer URL
**D.** The Wi-Fi router's MAC address filter

**Answer:** B

**Explanation:** TLS encrypts the traffic and verifies the server's identity, so people on the same Wi-Fi cannot read the password.

**Why the other options are wrong:**
- **A.** Plain HTTP sends data readable by anyone on the path.
- **C.** URL length does not protect anything.
- **D.** MAC filtering does not encrypt traffic.

---
#### B-CN-096
- **Course:** Computer Networks
- **Topic:** Content delivery networks
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** Lecture videos are hosted on one server in Karachi. Students in Gilgit and Quetta complain about slow buffering. Which solution fits best?

**A.** A CDN that caches videos near users
**B.** A faster CPU in the Karachi server
**C.** Making students use 2.4 GHz Wi-Fi
**D.** Moving the website's DNS to a new provider

**Answer:** A

**Explanation:** A content delivery network keeps copies on edge servers close to users, which cuts distance, latency and backbone load.

**Why the other options are wrong:**
- **B.** The bottleneck is the network path, not the CPU.
- **C.** Wi-Fi bands do not fix long distance paths.
- **D.** DNS speed does not affect video streaming.

---
#### B-CN-097
- **Course:** Computer Networks
- **Topic:** Software defined networking
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** What is the key idea of Software Defined Networking (SDN)?

**A.** Every router decides routes completely on its own
**B.** A central controller programs simple switches
**C.** All networking moves to wireless links
**D.** Software replaces every physical cable

**Answer:** B

**Explanation:** SDN separates the control plane (decisions) from the data plane (forwarding). A central program sets rules that the switches follow.

**Why the other options are wrong:**
- **A.** That is traditional distributed routing.
- **C.** SDN works over any links.
- **D.** Physical links still exist.

---
#### B-CN-098
- **Course:** Computer Networks
- **Topic:** FTP
- **Level:** Understand
- **GA:** GA2
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** What is unusual about how FTP uses TCP connections?

**A.** Separate connections for commands and data
**B.** It sends all files over UDP only
**C.** It needs no TCP connection at all
**D.** It opens a brand new connection for every byte

**Answer:** A

**Explanation:** FTP keeps a control connection (port 21) for commands and opens separate data connections for file transfers.

**Why the other options are wrong:**
- **B.** FTP runs over TCP.
- **C.** It needs TCP connections.
- **D.** That would be absurdly wasteful.

---
#### B-CN-099
- **Course:** Computer Networks
- **Topic:** Troubleshooting
- **Level:** Analyze
- **GA:** GA3
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** A web server replies to ping, but browsers time out when connecting to https on port 443. What is the most likely cause?

**A.** The server's network cable is unplugged
**B.** A firewall or a stopped web service
**C.** DNS cannot resolve the server's name
**D.** The server has no IP address assigned

**Answer:** B

**Explanation:** A ping reply proves the network path and IP address work. The failure is specific to port 443, so check firewall rules and whether the web service is running.

**Why the other options are wrong:**
- **A.** Ping would fail too.
- **C.** Ping by name would also fail if DNS were broken.
- **D.** The server answers ping, so it has an address.

---
#### B-CN-100
- **Course:** Computer Networks
- **Topic:** Judging AI advice
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** networking and operations
- **Difficulty:** medium

**Question:** An AI assistant suggests switching a bank's fund transfer API from TCP to UDP "to make it faster". What is the best response?

**A.** Agree, since speed matters more than anything
**B.** Reject: transfers need reliable, ordered TCP
**C.** Agree, if each transfer is sent twice
**D.** Reject, since UDP is blocked on all networks

**Answer:** B

**Explanation:** Money transfers cannot tolerate lost or reordered messages. TCP with TLS gives reliability and security. Speed should come from other improvements.

**Why the other options are wrong:**
- **A.** Correctness is essential for payments.
- **C.** Duplicates could cause double transfers.
- **D.** UDP is not blocked everywhere; the issue is reliability.

---

# END OF FILE
