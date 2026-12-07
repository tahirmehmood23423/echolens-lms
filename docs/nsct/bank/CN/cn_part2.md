# EchoLens NSCT Prep: Core Bank CN, Part 2 (Wave 1): subtopics 1 and 2

**Course:** Computer Networks (CN)
**Wave:** 1
**Holds:** new items for subtopic 1 (Layered architecture, OSI and TCP/IP, topologies) and subtopic 2 (Physical and data link layers, MAC, multiple access)
**Seeding:** upsert by `item_id`, `set_type = 'bank'`, `wave = 1`.

## Self-check

- **Items in this part:** 54, from `0201` to `0254` with no gaps (subtopic 1: 30, subtopic 2: 24).
- **Style:** 0 em dashes, 0 banned phrases, 0 code blocks over 15 lines (3 code blocks in this part), 0 long keys (no key is more than 15% longer than the longest distractor).
- **Running totals, wave 1 so far (existing B items + new items in part 2):**

| Subtopic | U | Ap | An | E | Wave 1 so far (B + new) | Wave 1 plan | Whole bank target (U, Ap, An, E) |
|---|---|---|---|---|---|---|---|
| 1 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 32, 28 (144) |
| 2 | 12 | 13 | 10 | 8 | 43 | 43 | 40, 44, 32, 28 (144) |

- Each subtopic's level split matches its wave 1 plan in Part 1, and all its items are used in the Part 9 rosters.

---

#### EL-I-CN-01-0201
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** OSI presentation layer
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A banking app must convert data into a common format, compress it and encrypt it before it is handed to the transport layer. In the seven layer OSI model, which layer is responsible for these jobs?

**A.** Session layer
**B.** Network layer
**C.** Application layer
**D.** Presentation layer

**Answer:** D

**Explanation:** In the OSI model, the presentation layer deals with how data is represented: translation between formats, compression and encryption. In the TCP and IP model these jobs are folded into the application layer.

**Why the other options are wrong:**
- **A.** The session layer manages dialogues, checkpoints and recovery, not data format.
- **B.** The network layer handles logical addressing and routing.
- **C.** In OSI, format conversion sits in its own layer below the application layer.

---

#### EL-I-CN-01-0202
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Peer layer communication
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** In a layered network, the transport layer on a laptop in Multan adds a header that only the transport layer on the server in Lahore will read. What does this show about layering?

**A.** Each layer talks only to the layer directly above it
**B.** Routers read and rewrite every header along the path
**C.** The transport header is removed by the first switch
**D.** Each layer talks logically to its peer on the other host

**Answer:** D

**Explanation:** Each layer adds a header meant for its peer layer on the other end. The transport header travels inside the packet and is read only by the receiving host's transport layer. This peer to peer logic is the core idea of layering.

**Why the other options are wrong:**
- **A.** Layers serve the layer above, but their headers are meant for the matching layer at the far end.
- **B.** Routers work up to layer 3 and do not process transport headers.
- **C.** Switches work at layer 2 and leave the transport header untouched.

---

#### EL-I-CN-01-0203
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Bus topology
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** An old computer lab uses a bus topology, with every PC tapped onto one shared backbone cable. The backbone cable is cut in the middle. What is the most likely result?

**A.** Only the PC nearest the cut loses its connection
**B.** Traffic reroutes automatically along a second path
**C.** The whole segment fails, since the shared cable is broken
**D.** Only broadcast traffic stops, while unicast continues

**Answer:** C

**Explanation:** In a bus, every device shares one cable. A break also leaves the cable ends unterminated, so signals reflect and the segment fails. This single point of failure is a main reason buses were replaced by switched star networks.

**Why the other options are wrong:**
- **A.** A bus has no separate links; every PC depends on the one backbone.
- **B.** A bus has only one path, so there is nothing to reroute to.
- **D.** All traffic uses the same cable, so all of it is affected.

---

#### EL-I-CN-01-0204
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** OSI and TCP and IP models
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** The OSI model has separate session and presentation layers, but the TCP and IP model does not. Where are these functions handled in the TCP and IP model?

**A.** In the application layer, by the app itself
**B.** Inside the transport layer, by TCP
**C.** Inside the internet layer, by IP
**D.** They are not needed, so no layer performs them

**Answer:** A

**Explanation:** The TCP and IP model has four layers: link, internet, transport and application. Jobs such as encryption, formatting and session management are done by the application or its libraries, for example TLS inside a web browser.

**Why the other options are wrong:**
- **B.** TCP handles reliable delivery and ports, not data formats or sessions.
- **C.** IP handles addressing and routing only.
- **D.** Apps still need encryption and session handling; they just do it themselves.

---

#### EL-I-CN-01-0205
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Why layering
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A university upgrades its campus from Wi-Fi 5 to Wi-Fi 6. The web portal, TCP and IP all keep working with no changes. Which benefit of a layered design does this show?

**A.** One layer can change without changing the others
**B.** Layering makes every packet smaller and faster
**C.** Layering removes the need for any error checking
**D.** Layering lets one protocol do every job alone

**Answer:** A

**Explanation:** Each layer offers a service to the layer above through a fixed interface. As long as the interface stays the same, the technology inside a layer, here the wireless link, can be replaced without touching higher layers.

**Why the other options are wrong:**
- **B.** Layering adds headers, so packets get slightly larger.
- **C.** Several layers still check for errors.
- **D.** Layering does the opposite, giving each layer one job.

---

#### EL-I-CN-01-0206
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Components of delay
- **Level:** Understand
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** Of the four parts of nodal delay (processing, queuing, transmission and propagation), which one changes most from moment to moment with the amount of traffic at a router?

**A.** Propagation delay
**B.** Transmission delay
**C.** Queuing delay
**D.** Processing delay

**Answer:** C

**Explanation:** Queuing delay depends on how many packets are already waiting in the buffer. It can be near zero when the link is quiet and very large when traffic is heavy. The other three parts are set by the packet size, the link and the hardware.

**Why the other options are wrong:**
- **A.** Propagation depends only on distance and signal speed.
- **B.** Transmission depends on packet size and link rate, which stay fixed.
- **D.** Processing is a small, roughly fixed time to check headers.

---

#### EL-I-CN-01-0207
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Network types
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A courier company links its offices in Lahore, Karachi and Quetta through lines leased from a telecom carrier. What type of network is this?

**A.** A local area network (LAN)
**B.** A personal area network (PAN)
**C.** A campus area network
**D.** A wide area network (WAN)

**Answer:** D

**Explanation:** A WAN spans cities or countries and usually runs over links provided by a carrier. LANs and campus networks are owned and run on a single site.

**Why the other options are wrong:**
- **A.** A LAN covers one building or campus.
- **B.** A PAN covers a few metres around one person.
- **C.** A campus network covers nearby buildings on one site.

---

#### EL-I-CN-01-0208
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Datagram and virtual circuit
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** How does a virtual circuit packet network differ from a datagram packet network?

**A.** Each packet chooses its own route independently
**B.** Bandwidth is reserved as a fixed circuit for the call
**C.** A path is set up first and all packets follow it
**D.** Packets carry no addresses or labels of any kind

**Answer:** C

**Explanation:** In a virtual circuit network, a connection is set up before data flows and each switch keeps state for it. Packets then carry a short label and follow the same path. In a datagram network, every packet carries the full destination address and is routed on its own.

**Why the other options are wrong:**
- **A.** That describes a datagram network such as IP.
- **B.** That describes circuit switching, not virtual circuits.
- **D.** Virtual circuits use a circuit label in each packet.

---

#### EL-I-CN-01-0209
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Full mesh links
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** A bank wants to connect 6 regional offices in a full mesh, with a direct link between every pair of offices. How many links are needed?

**A.** 15
**B.** 6
**C.** 30
**D.** 36

**Answer:** A

**Explanation:** A full mesh needs n(n − 1) ÷ 2 links. For 6 offices: 6 × 5 ÷ 2 = 15. The count grows quickly, which is why large networks rarely use a full mesh.

**Why the other options are wrong:**
- **B.** That gives one link per office, which is a ring, not a mesh.
- **C.** This counts each link twice, once from each end.
- **D.** This is 6 × 6, which also counts self links.

---

#### EL-I-CN-01-0210
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Transmission delay
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** A sensor gateway in a Faisalabad mill sends a 4,000 byte packet over a 2 Mbps link. What is the transmission delay?

**A.** 2 ms
**B.** 16 ms
**C.** 8 ms
**D.** 0.5 ms

**Answer:** B

**Explanation:** Transmission delay = packet size in bits ÷ link rate = 4,000 × 8 ÷ (2 × 10⁶) = 32,000 ÷ 2,000,000 = 0.016 s = 16 ms.

**Why the other options are wrong:**
- **A.** This forgets to convert bytes to bits.
- **C.** This uses 4 bits per byte instead of 8.
- **D.** This divides the link rate by the packet size.

---

#### EL-I-CN-01-0211
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Pipelining packets
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A file is split into 4 packets of 1,000 bytes. They travel from a host through 2 store and forward routers to a server, over 3 links of 8 Mbps each. Ignoring propagation, queuing and processing, when does the last packet arrive?

**A.** 12 ms
**B.** 6 ms
**C.** 4 ms
**D.** 3 ms

**Answer:** B

**Explanation:** One packet takes 8,000 ÷ (8 × 10⁶) = 1 ms per link. Packets are pipelined: the first arrives after 3 ms, and each later packet arrives 1 ms after the one before. Total = (N + L − 1) × 1 ms = (4 + 3 − 1) × 1 = 6 ms.

**Why the other options are wrong:**
- **A.** This sends each packet across all three links before starting the next one.
- **C.** This counts only the time to put the 4 packets on the first link.
- **D.** This is the time for a single packet across all three links.

---

#### EL-I-CN-01-0212
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Total delay
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A 10,000 byte packet crosses a single 100 Mbps fibre link 300 km long. Signals travel at 2 × 10⁸ metres per second. Ignoring queuing and processing, what is the total delay?

**A.** 1.5 ms
**B.** 0.8 ms
**C.** 9.5 ms
**D.** 2.3 ms

**Answer:** D

**Explanation:** Transmission = 80,000 bits ÷ 10⁸ bps = 0.8 ms. Propagation = 3 × 10⁵ m ÷ 2 × 10⁸ = 1.5 ms. Total = 0.8 + 1.5 = 2.3 ms.

**Why the other options are wrong:**
- **A.** This is only the propagation delay.
- **B.** This is only the transmission delay.
- **C.** This uses 10 Mbps instead of 100 Mbps for the transmission.

---

#### EL-I-CN-01-0213
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Choosing a path tracing tool
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** Students in Peshawar say the LMS feels slow, and the admin wants to find which hop on the path to the data centre adds most of the delay. Which class of tool fits, and what is its main limit?

**A.** A packet sniffer on the server; it sees only the last hop
**B.** A path tracer; some routers do not answer its probes
**C.** A port scanner; it only lists open ports on each router
**D.** A speed test site; it shows the delay of every hop

**Answer:** B

**Explanation:** A path tracer such as traceroute sends probes with rising TTL values and times each reply, so a jump in delay points to a hop. Its limit is that some routers rate limit or ignore these probes, so a missing or slow reply is not always the real problem.

**Why the other options are wrong:**
- **A.** A sniffer on one machine cannot show per hop delays across the path.
- **C.** Port scanning finds services, not where delay builds up.
- **D.** A speed test gives one end to end figure, not per hop data.

---

#### EL-I-CN-01-0214
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Checking AI generated calculations
- **Level:** Apply
- **GA:** GA5
- **Competency:** Performance and capacity estimation
- **Difficulty:** Easy

**Question:** An AI assistant says a 50 MB video upload over a 20 Mbps link takes 2.5 seconds. Assuming 1 MB = 10⁶ bytes and no overheads, what is the correct time?

**A.** 20 seconds
**B.** 2.5 seconds
**C.** 0.4 seconds
**D.** 25 seconds

**Answer:** A

**Explanation:** 50 MB = 50 × 8 = 400 megabits. Time = 400 ÷ 20 = 20 seconds. The AI divided megabytes by megabits per second, which is a common unit error.

**Why the other options are wrong:**
- **B.** This is the AI's answer, which forgot to convert bytes to bits.
- **C.** This divides the link rate by the file size.
- **D.** This uses 10 bits per byte.

---

#### EL-I-CN-01-0215
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Choosing a packet capture tool
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A lecturer wants students to see the Ethernet, IP and TCP headers wrapped around real web traffic in the lab. Which class of tool fits, and what is its key limit?

**A.** A ping utility; it shows only ICMP headers
**B.** A packet analyser; encrypted payloads stay unreadable
**C.** A bandwidth meter; it hides the IP header fields
**D.** A DNS lookup tool; it cannot show TCP ports

**Answer:** B

**Explanation:** A packet analyser captures frames and decodes each layer's header, which shows encapsulation clearly. With HTTPS, the application data is encrypted by TLS, so the tool shows headers but not the page content.

**Why the other options are wrong:**
- **A.** Ping sends test packets but does not show headers of other traffic.
- **C.** A bandwidth meter counts traffic and shows no headers at all.
- **D.** DNS tools only query name records.

---

#### EL-I-CN-01-0216
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Checking AI generated tables
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** An AI tool produced this mapping for a lab handout: HTTP is application, TCP is transport, IP is network, and Ethernet is physical only. Which correction should be made?

**A.** HTTP belongs in the transport layer
**B.** Ethernet is also a data link protocol
**C.** TCP belongs in the network layer
**D.** IP belongs in the data link layer

**Answer:** B

**Explanation:** Ethernet defines both the physical signalling and the data link frame format with MAC addresses. Calling it physical only misses framing, addressing and error detection, which are data link jobs.

**Why the other options are wrong:**
- **A.** HTTP is an application layer protocol.
- **C.** TCP is a transport layer protocol.
- **D.** IP is the network layer protocol.

---

#### EL-I-CN-01-0217
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Finding a bottleneck
- **Level:** Apply
- **GA:** GA5
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A home user in Sialkot pays for a 50 Mbps plan but downloads at about 8 Mbps over Wi-Fi. Which test best separates a Wi-Fi problem from an ISP problem, and what is its limit?

**A.** Repeat a speed test on a wired PC; it shows that moment only
**B.** Ping the router many times; it measures the plan speed
**C.** Run a DNS lookup tool; it shows the ISP link rate
**D.** Read the router's admin page; it proves the real speed

**Answer:** A

**Explanation:** If a wired PC gets close to 50 Mbps, the Wi-Fi link is the bottleneck. If it also gets 8 Mbps, the ISP side is limiting. A speed test reflects that moment and that test server, so repeat it at different times.

**Why the other options are wrong:**
- **B.** Ping measures delay, not throughput.
- **C.** DNS tools do not measure speed at all.
- **D.** The admin page shows the configured rate, not the delivered rate.

---

#### EL-I-CN-01-0218
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Traffic intensity
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** Router R1's outgoing link runs at 50% of its capacity on average, and router R2's at 95%. Both have the same link rate and packet size. How do their average queuing delays compare?

**A.** R2's delay is about twice R1's, since load nearly doubles
**B.** Both are about the same, since neither link is full
**C.** R1's delay is larger, as its link sits idle more often
**D.** R2's delay is many times larger than R1's

**Answer:** D

**Explanation:** Average queuing delay grows roughly like ρ ÷ (1 − ρ), where ρ is traffic intensity. At 0.5 this is 1; at 0.95 it is 19. So R2's queues are far longer even though it never exceeds capacity.

**Why the other options are wrong:**
- **A.** Queuing delay is not linear; it rises steeply near full load.
- **B.** Delay grows sharply well before a link is full.
- **C.** An idle link means shorter queues, not longer.

---

#### EL-I-CN-01-0219
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Packet size and pipelining
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A 1 MB file is sent across 4 store and forward links. In design X it goes as one 1 MB packet; in design Y it is split into 1,000 packets of 1,000 bytes. Ignoring headers and propagation, why does Y finish much sooner?

**A.** Smaller packets travel faster through fibre
**B.** Each router reads small packets with less processing
**C.** Small packets avoid queuing completely at routers
**D.** Small packets let all links send at once, like a pipeline

**Answer:** D

**Explanation:** With one big packet, each router must receive all of it before forwarding, so the transmission time is paid 4 times. With small packets, while packet 2 is on link 1, packet 1 is already on link 2. Total time becomes about one file time plus 3 small packet times. Headers on every packet are the cost of this gain.

**Why the other options are wrong:**
- **A.** Signal speed in fibre does not depend on packet size.
- **B.** Processing is a minor part; the gain comes from overlap.
- **C.** Queuing can still happen; that is not why Y is faster.

---

#### EL-I-CN-01-0220
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Circuit setup cost
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A point of sale terminal sends a 500 byte card authorisation and gets a short reply. Option A sets up a dedicated circuit first, which takes 300 ms. Option B sends packets straight away over a 20 ms round trip path. Why does B finish far sooner?

**A.** Circuits can only send at very low bit rates
**B.** The setup time dwarfs the tiny data transfer
**C.** Packets need no headers, so they are smaller
**D.** Circuit switching resends every lost packet

**Answer:** B

**Explanation:** For a short exchange, a 300 ms setup is many times larger than the 20 ms round trip and the tiny transmission time. Circuit setup pays off only for long, steady flows such as a phone call.

**Why the other options are wrong:**
- **A.** Circuits can be fast; the problem is the setup time.
- **C.** Packets carry headers; that is not the reason.
- **D.** Retransmission is not part of circuit setup.

---

#### EL-I-CN-01-0221
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Header overhead
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A VoIP app sends 20 bytes of voice in each packet, wrapped in an RTP header of 12 bytes, a UDP header of 8 bytes and an IP header of 20 bytes. Ignoring the link header, what share of each packet is voice?

**A.** About 50%
**B.** About 67%
**C.** About 33%
**D.** About 71%

**Answer:** C

**Explanation:** Packet = 20 + 12 + 8 + 20 = 60 bytes. Voice share = 20 ÷ 60 ≈ 33%. Very small payloads waste most of the link on headers, which is why header compression exists for voice.

**Why the other options are wrong:**
- **A.** This counts only the IP header as overhead.
- **B.** This is the share taken by headers.
- **D.** This counts only the UDP header as overhead.

---

#### EL-I-CN-01-0222
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Layer by layer troubleshooting
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A PC in the exam cell shows "network cable unplugged" and its port light is off, while other PCs on the same switch work. At which layer should the fault be looked for first?

**A.** Physical layer
**B.** Network layer
**C.** Transport layer
**D.** Application layer

**Answer:** A

**Explanation:** No link light means no signal between the network card and the switch port: a cable, port or card fault. That is a physical layer problem, and higher layers cannot work until it is fixed.

**Why the other options are wrong:**
- **B.** IP settings do not affect the link light.
- **C.** Ports and sessions cannot work without a link.
- **D.** Applications sit far above a missing link.

---

#### EL-I-CN-01-0223
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Shared bottleneck
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** Ten students download from the same LMS server at once. Each student's own access link is 50 Mbps, but the server's uplink is 100 Mbps and is shared fairly. Ignoring other traffic, about what rate does each student get?

**A.** 50 Mbps
**B.** 10 Mbps
**C.** 100 Mbps
**D.** 5 Mbps

**Answer:** B

**Explanation:** Each path's throughput is limited by its slowest link. The server link is shared by 10 flows, so each gets 100 ÷ 10 = 10 Mbps, which is less than the 50 Mbps access links. Here the shared link is the bottleneck.

**Why the other options are wrong:**
- **A.** The shared server link cannot give every student 50 Mbps at once.
- **C.** That is the whole server link, not one student's share.
- **D.** This divides 50 Mbps by ten instead of the shared link.

---

#### EL-I-CN-01-0224
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Choosing a topology
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A bank is linking 30 branches. A consultant proposes a full mesh of leased links between every pair of branches. What is the best judgement?

**A.** Good, since a full mesh gives the cheapest network
**B.** Too costly; use a star to head office with a backup link
**C.** Good, since mesh is the only fault tolerant option
**D.** Too costly; use a bus to join all the branches

**Answer:** B

**Explanation:** A full mesh of 30 sites needs 30 × 29 ÷ 2 = 435 links, which is very expensive to lease and manage. A star to head office plus a backup link per branch gives redundancy with about 60 links.

**Why the other options are wrong:**
- **A.** A full mesh needs the most links of any design.
- **C.** A star with backup links also tolerates single failures.
- **D.** A bus is a single shared cable and does not suit distant branches.

---

#### EL-I-CN-01-0225
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Reserved capacity
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Hard

**Question:** A hospital streams a live surgery video between two of its campuses at a steady 20 Mbps for hours, and stalls are not acceptable. The shared internet link between campuses is often busy. Which option fits best?

**A.** The shared internet link with a larger player buffer
**B.** A dedicated link with 20 Mbps reserved for the stream
**C.** The shared link, since packet switching always wins
**D.** Sending the video as email attachments after the surgery

**Answer:** B

**Explanation:** Packet switching is efficient for bursty traffic, but it gives no guaranteed rate. A long, steady, critical stream benefits from reserved capacity, such as a dedicated circuit or a link with guaranteed bandwidth.

**Why the other options are wrong:**
- **A.** A buffer cannot cover hours of congestion on a busy link.
- **C.** Statistical sharing gives no guarantee when the link is busy.
- **D.** Emailing later does not support a live stream.

---

#### EL-I-CN-01-0226
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Reducing delay
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A Karachi fintech's API sends 2 KB messages to a server in Islamabad, about 1,200 km away. Team A wants to upgrade the 100 Mbps link to 1 Gbps; team B wants a replica server in Karachi. Which change cuts delay more?

**A.** Team A, since ten times the bandwidth means ten times faster
**B.** Team A, since bandwidth also cuts propagation delay
**C.** Team B, since propagation is the main delay
**D.** Both cut delay by the same amount

**Answer:** C

**Explanation:** At 100 Mbps, 2 KB takes 16,000 ÷ 10⁸ = 0.16 ms to send, while the one way propagation is about 1.2 × 10⁶ ÷ 2 × 10⁸ = 6 ms. Only moving the server closer shrinks that 6 ms.

**Why the other options are wrong:**
- **A.** Transmission of 2 KB is already tiny, so bandwidth barely matters.
- **B.** Propagation depends on distance, not link rate.
- **D.** The gains are very different in size.

---

#### EL-I-CN-01-0227
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Small office topology
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Easy

**Question:** A clinic with 8 PCs is choosing between a star around one switch and a daisy chain where each PC connects to the next. Which is the better choice?

**A.** Star, since a fault in one cable affects only one PC
**B.** Daisy chain, since it needs no switch at all
**C.** Daisy chain, since every PC gets equal bandwidth
**D.** Star, since a switch failure never affects any PC

**Answer:** A

**Explanation:** In a star, each PC has its own cable to the switch, so one bad cable isolates only that PC and faults are easy to find. In a daisy chain, one break cuts off every PC beyond it.

**Why the other options are wrong:**
- **B.** Saving one switch is not worth a design where one fault cuts off many PCs.
- **C.** PCs in a chain forward each other's traffic, so bandwidth is not equal.
- **D.** A switch failure affects all PCs; the advantage is fault isolation per cable.

---

#### EL-I-CN-01-0228
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Judging AI explanations
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** An AI tutor tells students that every internet packet carries seven separate headers, one for each OSI layer. What is the best judgement?

**A.** Correct, since the OSI model defines the internet
**B.** Correct, but only for encrypted HTTPS traffic
**C.** Wrong: the internet runs TCP and IP, OSI is a reference
**D.** Wrong, since packets carry no headers at all

**Answer:** C

**Explanation:** The OSI model is a teaching and reference model. Real internet traffic typically carries a link header, an IP header and a TCP or UDP header, with application data inside. There are no separate session or presentation headers.

**Why the other options are wrong:**
- **A.** The internet was built on the TCP and IP suite, not on OSI protocols.
- **B.** Encryption does not add OSI headers.
- **D.** Packets do carry headers, typically link, IP and TCP or UDP.

---

#### EL-I-CN-01-0229
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Reviewing AI generated code
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** An AI assistant wrote this Python helper for a capacity planning sheet. For a 1,500 byte packet on a 10 Mbps link it returns 0.15 ms. What is the best review comment?

```python
def tx_delay_ms(size_bytes, rate_mbps):
    bits_per_sec = rate_mbps * 10**6
    return size_bytes / bits_per_sec * 1000
```

**A.** It forgets to multiply bytes by 8; the answer is 1.2 ms
**B.** It is correct, since rates are given in bytes per second
**C.** It should multiply by 10**3, not 10**6, for megabits
**D.** It should divide by 1000 instead of multiplying by 1000

**Answer:** A

**Explanation:** The function divides bytes by bits per second. The fix is to multiply the size by 8 first: 1,500 × 8 = 12,000 bits, and 12,000 ÷ 10⁷ × 1000 = 1.2 ms. Unit mistakes like this are common in generated code, so check one value by hand.

**Why the other options are wrong:**
- **B.** Link rates in Mbps are bits per second.
- **C.** Mega means 10⁶ for link rates.
- **D.** Multiplying by 1000 correctly converts seconds to milliseconds.

---

#### EL-I-CN-01-0230
- **Course:** Computer Networks
- **Subtopic:** 1. Layered architecture, OSI and TCP/IP, topologies
- **Topic:** Judging AI advice on buffers
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** Video calls through a campus router stutter during busy hours. An AI assistant suggests making the router's buffers ten times larger "so no packet is ever dropped". What is the best judgement?

**A.** Good, since dropped packets are the only cause of stutter
**B.** Risky: huge buffers add queuing delay that hurts calls
**C.** Good, since larger buffers also raise the link rate
**D.** Pointless, since routers cannot buffer any packets

**Answer:** B

**Explanation:** Oversized buffers fill up under load, so packets wait a long time and delay and jitter rise. This is called bufferbloat. Live calls are better served by queue management or giving call traffic priority than by bigger buffers.

**Why the other options are wrong:**
- **A.** Long delays and jitter also ruin live calls.
- **C.** Buffer size does not change the link rate.
- **D.** Routers do buffer packets; that is what creates queues.

---

#### EL-I-CN-02-0231
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** MAC address structure
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** An admin sees the MAC address 3C:52:82:1A:9F:04 in a switch table and wants to know which company made the network card. Which part of the address tells this?

**A.** The last 24 bits, the device serial part
**B.** The first 24 bits, the organisation identifier
**C.** The first 8 bits, the network class
**D.** The whole 48 bits, which a lookup maps to the maker

**Answer:** B

**Explanation:** A MAC address is 48 bits. The first 24 bits are the organisationally unique identifier given to the manufacturer, and the last 24 bits are a number the manufacturer assigns to each card.

**Why the other options are wrong:**
- **A.** The last half is assigned by the maker to each card.
- **C.** MAC addresses have no network classes.
- **D.** Only the first half identifies the maker.

---

#### EL-I-CN-02-0232
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Broadcast MAC address
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A PC sends an ARP request asking which device owns 192.168.10.1. Which destination MAC address does the request frame use?

**A.** 00:00:00:00:00:00
**B.** The MAC address of 192.168.10.1
**C.** FF:FF:FF:FF:FF:FF
**D.** The MAC address of the sender itself

**Answer:** C

**Explanation:** An ARP request is a layer 2 broadcast, sent to the all ones address FF:FF:FF:FF:FF:FF so every device on the LAN receives it. Only the owner of the IP address replies, and it replies directly to the sender.

**Why the other options are wrong:**
- **A.** All zeros is not the broadcast address.
- **B.** The sender does not know that MAC yet; that is why it asks.
- **D.** Sending to itself would reach no one else.

---

#### EL-I-CN-02-0233
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Byte stuffing
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A link protocol marks the start and end of each frame with a special flag byte. What problem does byte stuffing solve?

**A.** Frames might be too short for the link
**B.** The flag byte might also appear inside the data
**C.** The receiver's clock might drift
**D.** Two senders might transmit at the same time

**Answer:** B

**Explanation:** If the flag pattern occurs in the data, the receiver would think the frame had ended. Byte stuffing inserts an escape byte before any flag or escape byte in the data, and the receiver removes it.

**Why the other options are wrong:**
- **A.** Padding, not stuffing, handles short frames.
- **C.** Clock recovery is handled by line coding.
- **D.** That is a multiple access problem.

---

#### EL-I-CN-02-0234
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Frame check sequence
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** An Ethernet switch receives a frame whose CRC in the frame check sequence does not match the data. What does it normally do?

**A.** Corrects the bad bits and forwards the frame
**B.** Asks the sender to resend the frame at once
**C.** Forwards it with a warning flag set
**D.** Drops the frame without telling the sender

**Answer:** D

**Explanation:** Ethernet uses the CRC only to detect errors. A bad frame is discarded silently. If the data mattered, a higher layer such as TCP notices the gap and resends.

**Why the other options are wrong:**
- **A.** A CRC detects errors; it cannot correct them.
- **B.** Ethernet has no link layer retransmission request.
- **C.** Frames that fail the check are not forwarded.

---

#### EL-I-CN-02-0235
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Attenuation
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A copper Ethernet run in a warehouse is stretched to 180 m, and the link keeps failing. Which physical effect is the main cause?

**A.** Encryption overhead on long cables
**B.** Broadcast storms caused by long cables
**C.** Attenuation of the signal over distance
**D.** Too many MAC addresses on the cable

**Answer:** C

**Explanation:** Signals lose strength as they travel. Twisted pair Ethernet is specified for about 100 m, beyond which the signal is too weak and distorted to read reliably. A switch in the middle or a fibre link fixes it.

**Why the other options are wrong:**
- **A.** Cables do not encrypt anything.
- **B.** Storms come from switching loops, not cable length.
- **D.** Cable length does not change addressing.

---

#### EL-I-CN-02-0236
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Full duplex Ethernet
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A modern switch port and a PC both run Ethernet in full duplex mode. Why is CSMA with collision detection not needed on this link?

**A.** Full duplex links send only one frame per second
**B.** Each direction has its own path, so nothing can collide
**C.** The switch encrypts frames so collisions are hidden
**D.** Collisions are detected later by the TCP layer instead

**Answer:** B

**Explanation:** In full duplex, the PC and the switch can transmit at the same time on separate pairs or channels. With only two devices and separate directions, there is nothing to collide with, so the collision detection rules are switched off.

**Why the other options are wrong:**
- **A.** Full duplex links run at full speed in both directions.
- **C.** Encryption has nothing to do with collisions.
- **D.** TCP does not deal with link collisions.

---

#### EL-I-CN-02-0237
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Hamming code size
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A Hamming code must protect 11 data bits so that any single bit error can be corrected. How many parity bits are needed?

**A.** 3
**B.** 5
**C.** 11
**D.** 4

**Answer:** D

**Explanation:** The number of parity bits r must satisfy 2^r ≥ m + r + 1, where m is the number of data bits. For m = 11: r = 4 gives 16 ≥ 16, which works. So the codeword is 15 bits.

**Why the other options are wrong:**
- **A.** With 3 parity bits, 2³ = 8 is less than 11 + 3 + 1 = 15.
- **B.** Fewer bits already satisfy the rule.
- **C.** That repeats every data bit, far more than needed.

---

#### EL-I-CN-02-0238
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Slotted ALOHA throughput
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A shared 50 kbps radio channel uses slotted ALOHA with 1,000 bit frames. At its best possible load, about how many frames per second get through successfully?

**A.** About 9
**B.** About 18
**C.** About 50
**D.** About 37

**Answer:** B

**Explanation:** Slots per second = 50,000 ÷ 1,000 = 50. Slotted ALOHA's best efficiency is 1 ÷ e ≈ 37%, so about 0.37 × 50 ≈ 18 frames per second succeed.

**Why the other options are wrong:**
- **A.** This uses pure ALOHA's 18% efficiency.
- **C.** That is the number of slots, assuming no collisions.
- **D.** This treats the 37% efficiency as frames per second.

---

#### EL-I-CN-02-0239
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Nyquist signal levels
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A noiseless channel has a bandwidth of 4 kHz. How many signal levels are needed to reach 32 kbps?

**A.** 4
**B.** 8
**C.** 16
**D.** 32

**Answer:** C

**Explanation:** Nyquist: rate = 2B log₂ L. So 32,000 = 2 × 4,000 × log₂ L, giving log₂ L = 4 and L = 16.

**Why the other options are wrong:**
- **A.** 4 levels give only 2 bits per symbol, so 16 kbps.
- **B.** 8 levels give 3 bits per symbol, so 24 kbps.
- **D.** 32 levels give 5 bits per symbol, more than needed.

---

#### EL-I-CN-02-0240
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Reviewing AI generated code
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** An AI assistant wrote this helper to compute an even parity bit. For the data 1101, what does it return, and what is the fix?

```python
def even_parity_bit(bits):
    ones = bits.count("1")
    return 1 if ones % 2 == 0 else 0
```

**A.** It returns 1, which is already correct
**B.** It returns 3; it should return a single bit
**C.** It returns 0, which is already correct
**D.** It returns 0; it should return ones % 2

**Answer:** D

**Explanation:** 1101 has three 1s, so ones % 2 is 1 and the function returns 0. Even parity needs a bit that makes the total even, which here is 1. The rule is inverted; returning ones % 2 fixes it.

**Why the other options are wrong:**
- **A.** The function returns 0 here, and 0 is wrong.
- **B.** The function returns 0 or 1, never the count.
- **C.** With three 1s, even parity needs a 1.

---

#### EL-I-CN-02-0241
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Choosing a cable tester
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A 90 m cable run between two labs suddenly stops working, and the technician wants to know how far along the cable the fault is. Which class of tool fits, and what is its limit?

**A.** A ping utility; it reports the distance to the cable break
**B.** A cable tester; it cannot check the switch port settings
**C.** A packet analyser; it shows the length of every cable
**D.** A Wi-Fi analyser; it maps faults in copper cable runs

**Answer:** B

**Explanation:** A cable tester sends a pulse and times the reflection to find where a break or short is. It tests the copper itself, so a wrong VLAN or a disabled switch port would still need checking separately.

**Why the other options are wrong:**
- **A.** Ping only shows whether a reply came back.
- **C.** A packet analyser decodes traffic, not cable faults.
- **D.** A Wi-Fi tool measures radio signals.

---

#### EL-I-CN-02-0242
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Choosing an ARP monitoring tool
- **Level:** Apply
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** A university suspects that someone in a student lab is spoofing the gateway's ARP entry. Which class of tool helps detect this, and what is its main limit?

**A.** A port scanner; it blocks fake ARP replies
**B.** A speed test; it shows which PC sent the replies
**C.** A DNS checker; it fixes poisoned ARP caches
**D.** An ARP monitor; it alerts only after spoofing starts

**Answer:** D

**Explanation:** An ARP monitor watches IP to MAC pairs and raises an alert when the gateway's MAC suddenly changes. It detects rather than prevents; switch features such as dynamic ARP inspection are needed to block the replies.

**Why the other options are wrong:**
- **A.** A port scanner lists open ports and blocks nothing.
- **B.** Speed tests measure throughput only.
- **C.** DNS tools work with names, not ARP tables.

---

#### EL-I-CN-02-0243
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Checking AI claims on capacity
- **Level:** Apply
- **GA:** GA5
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A 1 MHz channel has a signal to noise ratio of 15. An AI assistant says that raising the SNR to 31 will double the capacity to 8 Mbps. Using Shannon's formula, what is the capacity at SNR 31?

**A.** 5 Mbps
**B.** 8 Mbps
**C.** 31 Mbps
**D.** 4 Mbps

**Answer:** A

**Explanation:** At SNR 15: 10⁶ × log₂ 16 = 4 Mbps. At SNR 31: 10⁶ × log₂ 32 = 5 Mbps. Doubling the SNR adds only about one bit per hertz, so the AI's claim is wrong.

**Why the other options are wrong:**
- **B.** Capacity grows with the log of SNR, not in proportion to it.
- **C.** This uses SNR directly instead of log₂(1 + SNR).
- **D.** That is the capacity at the old SNR of 15.

---

#### EL-I-CN-02-0244
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Collision detection at higher speeds
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** Classic Ethernet kept a 64 byte minimum frame so a sender would still be transmitting when a collision came back. If the speed rises from 10 Mbps to 100 Mbps with the same minimum frame, what must change for collision detection to work?

**A.** The maximum cable span must shrink about tenfold
**B.** The minimum frame can drop to 6.4 bytes
**C.** Nothing, as speed does not affect detection
**D.** The cable span can grow about tenfold

**Answer:** A

**Explanation:** 512 bits last 51.2 µs at 10 Mbps but only 5.12 µs at 100 Mbps. The round trip must fit inside the frame time, so the network span must be about ten times smaller, or the minimum frame ten times larger.

**Why the other options are wrong:**
- **B.** A faster link makes the frame shorter in time, so it needs to be longer, not shorter.
- **C.** The frame's duration shrinks tenfold, which matters.
- **D.** A shorter frame time allows only a shorter round trip.

---

#### EL-I-CN-02-0245
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Hamming distance limits
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** A code has a minimum Hamming distance of 4. A received word differs from valid codeword P in 2 bits and from valid codeword Q in 2 bits. What can the receiver do?

**A.** Detect the error, but not correct it reliably
**B.** Correct it to P, the first codeword checked
**C.** Correct it to Q, the last codeword checked
**D.** Accept it as valid, since 2 errors are allowed

**Answer:** A

**Explanation:** With d = 4, the code detects up to 3 errors and corrects ⌊3 ÷ 2⌋ = 1. A word 2 bits from two codewords is clearly in error, but it lies halfway between them, so correction would be a guess.

**Why the other options are wrong:**
- **B.** P and Q are equally close, so neither is a safe choice.
- **C.** Q is no closer than P, so picking it is a guess.
- **D.** A word that is not a codeword is never valid.

---

#### EL-I-CN-02-0246
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Two dimensional parity
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** Data is sent as a grid of bits with an even parity bit for every row and every column. One bit flips in transit. Why can the receiver correct it?

**A.** Row parity alone shows exactly which bit failed
**B.** The receiver asks for the frame again
**C.** Two dimensional parity can correct any number of errors
**D.** The failing row and column cross at the flipped bit

**Answer:** D

**Explanation:** A single flip makes exactly one row check and one column check fail. Their crossing point is the bad bit, which the receiver inverts. Some patterns of 4 flips can still go unnoticed.

**Why the other options are wrong:**
- **A.** One row parity shows the row, not the column.
- **B.** That is retransmission, not correction.
- **C.** Several errors can cancel out or hide each other.

---

#### EL-I-CN-02-0247
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Sliding window utilisation
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A 10 Mbps link sends 10,000 bit frames with a 20 ms round trip time, and ACKs are tiny. A sliding window protocol allows 7 unacknowledged frames. What is the link utilisation?

**A.** About 5%
**B.** About 33%
**C.** About 70%
**D.** 100%

**Answer:** B

**Explanation:** One frame takes 1 ms to send. Its ACK returns after 1 + 20 = 21 ms, so 21 frames are needed to keep the link busy. With 7 frames: 7 ÷ 21 ≈ 33%.

**Why the other options are wrong:**
- **A.** That is stop and wait, with a window of 1.
- **C.** This divides 7 by 10 instead of by the frames per cycle.
- **D.** A window of 7 is too small to fill this link.

---

#### EL-I-CN-02-0248
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Shannon and Nyquist limits
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A 3 kHz telephone channel has an SNR of 255. An engineer plans 64 signal levels, which by Nyquist gives 36 kbps. Why will this fail in practice?

**A.** Nyquist allows only 2 signal levels on any channel
**B.** Noise caps the channel at 24 kbps by Shannon
**C.** Shannon allows 36 kbps, but only over fibre
**D.** 64 levels need more bandwidth than 3 kHz

**Answer:** B

**Explanation:** Shannon: C = 3,000 × log₂(1 + 255) = 3,000 × 8 = 24 kbps. That is the most any scheme can carry reliably on this channel. With this much noise, 64 levels are too close together to tell apart.

**Why the other options are wrong:**
- **A.** Nyquist allows any number of levels on a noiseless channel.
- **C.** Shannon's limit depends on bandwidth and SNR, not the medium.
- **D.** Levels change bits per symbol, not the bandwidth.

---

#### EL-I-CN-02-0249
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Error control on long links
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A remote weather station sends data over a satellite link with a round trip time of about 600 ms and frequent small bit errors. Which error control approach fits best?

**A.** Forward error correction at the receiver
**B.** Stop and wait, resending each bad frame
**C.** No error control, since satellites are reliable
**D.** Single parity bits, which correct errors

**Answer:** A

**Explanation:** When round trips are long, every retransmission is expensive. Forward error correction adds redundant bits so the receiver repairs most errors itself. The cost is extra overhead on every frame.

**Why the other options are wrong:**
- **B.** Each resend costs over half a second, wasting the link.
- **C.** Errors are frequent here.
- **D.** A single parity bit can detect but not correct.

---

#### EL-I-CN-02-0250
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Choosing an access method
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Hard

**Question:** A Faisalabad mill has 200 sensors on one shared radio channel. Each sends one short reading per second, and every reading must arrive within a fixed time. Which access method fits best?

**A.** Pure ALOHA, so sensors send whenever ready
**B.** CSMA with collision detection over radio
**C.** Fixed time slots for each sensor (TDMA)
**D.** Polling every sensor only once per hour

**Answer:** C

**Explanation:** With predictable, regular traffic, giving each sensor its own slot removes collisions and bounds the delay. Random access methods suit bursty traffic but give no hard timing guarantee.

**Why the other options are wrong:**
- **A.** Random sending causes collisions and no timing guarantee.
- **B.** Radios cannot reliably detect collisions while sending.
- **D.** Hourly polling misses the one second reporting need.

---

#### EL-I-CN-02-0251
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Judging AI advice on error checks
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** An AI assistant suggests turning off CRC checking on the lab switches to "make forwarding faster". What is the best judgement?

**A.** Accept it, since TCP never sees bad frames anyway
**B.** Accept it, since copper links have no bit errors
**C.** Reject it: corrupted frames would be passed on
**D.** Reject it, since CRC checks also encrypt the frames

**Answer:** C

**Explanation:** The CRC check is done in hardware and costs almost nothing. Removing it lets damaged frames through, which wastes capacity and can corrupt data for protocols with weak checks.

**Why the other options are wrong:**
- **A.** Without CRC checks, bad frames reach TCP and other protocols.
- **B.** Copper links do have noise and errors.
- **D.** CRC is error detection, not encryption.

---

#### EL-I-CN-02-0252
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Judging AI claims on MAC filtering
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** An AI assistant suggests that a web server in Lahore should allow only visitors whose laptop MAC addresses are on an approved list. What is the best judgement?

**A.** Good, since MAC addresses are unique and global
**B.** Unworkable: MAC addresses do not cross routers
**C.** Good, since MAC addresses cannot be changed
**D.** Unworkable, since web servers have no MAC address

**Answer:** B

**Explanation:** Each router rewrites the MAC header for the next hop, so the server only ever sees the MAC of its nearest router. Access must be controlled with IP addresses, logins or certificates instead.

**Why the other options are wrong:**
- **A.** The server only sees its own router's MAC, not the visitors'.
- **C.** MAC addresses can be changed in software.
- **D.** The server has a MAC address for its own link.

---

#### EL-I-CN-02-0253
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Reviewing AI generated code
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Hard

**Question:** An AI assistant wrote this function to read the destination MAC address from a raw Ethernet frame. What is the best review comment?

```python
def dest_mac(frame: bytes) -> str:
    return ":".join(f"{b:02x}" for b in frame[6:12])
```

**A.** It reads the source MAC; the destination is frame[0:6]
**B.** It is correct, as the destination follows the source
**C.** It reads the CRC trailer instead of an address
**D.** It reads the EtherType; use frame[12:14] instead

**Answer:** A

**Explanation:** An Ethernet frame starts with the 6 byte destination MAC, then the 6 byte source MAC, then the 2 byte EtherType. Bytes 6 to 11 are the source address, so every result would be wrong.

**Why the other options are wrong:**
- **B.** In Ethernet the destination comes first.
- **C.** The CRC is at the end of the frame.
- **D.** frame[12:14] is the EtherType, not an address.

---

#### EL-I-CN-02-0254
- **Course:** Computer Networks
- **Subtopic:** 2. Physical and data link layers, MAC, multiple access
- **Topic:** Judging AI claims on CRC
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** An AI assistant writes that because Ethernet frames carry a CRC, "attackers cannot change the data without being detected". What is the best judgement?

**A.** Wrong: an attacker can recompute the CRC after editing
**B.** Correct, since CRC is a strong cryptographic hash
**C.** Correct, but only for frames sent over fibre
**D.** Wrong, since Ethernet frames carry no CRC at all

**Answer:** A

**Explanation:** A CRC detects accidental noise. It uses no secret, so anyone who changes the data can compute a new matching CRC. Protection against tampering needs a keyed check such as an HMAC or a digital signature, usually at a higher layer.

**Why the other options are wrong:**
- **B.** CRC has no secret key and is easy to recompute.
- **C.** The medium does not change what CRC protects against.
- **D.** Ethernet frames do carry a CRC in the trailer.

---

# END OF PART 2
