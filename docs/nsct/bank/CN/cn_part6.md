# EchoLens NSCT Prep: Core Bank CN, Part 6 (Wave 1): subtopic 6

**Course:** Computer Networks (CN)
**Wave:** 1
**Holds:** new items for subtopic 6 (Routing protocols)
**Seeding:** upsert by `item_id`, `set_type = 'bank'`, `wave = 1`.

## Self-check

- **Items in this part:** 35, from `0364` to `0398` with no gaps, all in subtopic 6.
- **Style:** 0 em dashes, 0 banned phrases, 0 code blocks over 15 lines (1 code block in this part), 0 long keys (no key is more than 15% longer than the longest distractor).
- **Running totals, wave 1 so far (existing B items + new items in parts 2 to 6):**

| Subtopic | U | Ap | An | E | Wave 1 so far (B + new) | Wave 1 plan | Whole bank target (U, Ap, An, E) |
|---|---|---|---|---|---|---|---|
| 1 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 32, 28 (144) |
| 2 | 12 | 13 | 10 | 8 | 43 | 43 | 40, 44, 32, 28 (144) |
| 3 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 31, 29 (144) |
| 4 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 31, 29 (144) |
| 5 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 31, 29 (144) |
| 6 | 12 | 13 | 10 | 9 | 44 | 44 | 40, 44, 31, 29 (144) |

- Each subtopic's level split matches its wave 1 plan in Part 1, and all its items are used in the Part 9 rosters.

---

#### EL-I-CN-06-0364
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Default routes
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** What does the route 0.0.0.0/0 in a router's table mean?

**A.** Drop every packet that arrives
**B.** Use it for packets with no better match
**C.** Send packets only to the 0.0.0.0 host
**D.** Broadcast packets to all interfaces

**Answer:** B

**Explanation:** 0.0.0.0/0 matches every destination, but with the shortest possible prefix. Longest prefix match picks it only when nothing more specific matches, so it acts as the route of last resort.

**Why the other options are wrong:**
- **A.** A default route forwards traffic; it does not drop it.
- **C.** 0.0.0.0/0 matches every address.
- **D.** Routers do not broadcast unknown traffic.

---

#### EL-I-CN-06-0365
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Autonomous systems
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** In internet routing, what is an autonomous system?

**A.** A router that needs no configuration
**B.** A single computer with a public IP address
**C.** A wireless network that runs without access points
**D.** A network under one admin with one routing policy

**Answer:** D

**Explanation:** An autonomous system is a set of networks run by one organisation, such as an ISP or a large university, with a shared routing policy. Each has a number, and BGP runs between them.

**Why the other options are wrong:**
- **A.** The term refers to a whole network, not a device.
- **B.** One host is not an autonomous system.
- **C.** That is ad hoc Wi-Fi.

---

#### EL-I-CN-06-0366
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Interior and exterior protocols
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A university runs OSPF inside its campus and BGP with its two internet providers. How are these protocols classed?

**A.** OSPF is interior; BGP is exterior
**B.** OSPF is exterior; BGP is interior
**C.** Both are exterior protocols
**D.** Both are interior protocols

**Answer:** A

**Explanation:** Interior gateway protocols such as OSPF and RIP route within one autonomous system. BGP is the exterior gateway protocol that exchanges routes between autonomous systems.

**Why the other options are wrong:**
- **B.** The roles are reversed.
- **C.** OSPF works inside one organisation.
- **D.** BGP works between organisations.

---

#### EL-I-CN-06-0367
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** OSPF hello messages
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** OSPF routers send small hello messages to their neighbours every few seconds. What are these for?

**A.** To carry user data between routers
**B.** To give IP addresses to neighbouring routers
**C.** To flood the full routing table every time
**D.** To find neighbours and notice when one fails

**Answer:** D

**Explanation:** Hellos form and keep neighbour relationships. If hellos stop arriving for the dead interval, the router declares the neighbour down and floods the change.

**Why the other options are wrong:**
- **A.** Hellos are control messages, not user traffic.
- **B.** DHCP assigns addresses, not OSPF.
- **C.** Hellos are tiny; link state updates carry topology.

---

#### EL-I-CN-06-0368
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** OSPF areas
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A large network divides its OSPF routers into several areas joined by a backbone area. What is the main benefit?

**A.** Each area can use a different routing protocol
**B.** Areas let routers skip Dijkstra completely
**C.** Areas remove the need for IP subnets
**D.** Link state flooding and databases stay smaller

**Answer:** D

**Explanation:** Without areas, every router floods and stores the whole topology. Areas keep detailed link state inside each area and pass on only summaries, which saves memory, CPU and bandwidth.

**Why the other options are wrong:**
- **A.** All areas still run OSPF.
- **B.** Routers still run Dijkstra within their area.
- **C.** Subnets are still needed.

---

#### EL-I-CN-06-0369
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Routing and forwarding
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** What is the difference between routing and forwarding in a router?

**A.** Routing moves packets; forwarding builds tables
**B.** Routing builds the table; forwarding uses it
**C.** Routing is for IPv4; forwarding is for IPv6
**D.** They mean exactly the same thing

**Answer:** B

**Explanation:** Routing is the control plane: protocols exchange information and build the routing table. Forwarding is the data plane: each arriving packet is looked up and sent out of the right interface, many times a second.

**Why the other options are wrong:**
- **A.** The roles are reversed.
- **C.** Both versions need both functions.
- **D.** They are separate jobs.

---

#### EL-I-CN-06-0370
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Convergence
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** After a link fails, network engineers say the routers have "converged". What does this mean?

**A.** Every router agrees on the new set of routes
**B.** All routers have restarted
**C.** All traffic now uses one single link
**D.** All routers share one routing table file

**Answer:** A

**Explanation:** Convergence is the point where every router has updated its table after a change and their views are consistent. During convergence, packets may be lost or loop.

**Why the other options are wrong:**
- **B.** Convergence does not need restarts.
- **C.** Routes may still use many links.
- **D.** Each router keeps its own table.

---

#### EL-I-CN-06-0371
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Equal cost multipath
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A router finds two paths to a data centre with exactly the same OSPF cost. What can it do with equal cost multipath?

**A.** Use one path and delete the other
**B.** Share traffic across both paths
**C.** Send each packet twice, once per path
**D.** Ask the admin to choose one path

**Answer:** B

**Explanation:** With ECMP, equal cost routes are installed together and traffic is spread across them, usually per flow. This adds capacity and gives fast failover.

**Why the other options are wrong:**
- **A.** ECMP keeps both paths in use.
- **C.** That would duplicate traffic.
- **D.** ECMP works automatically.

---

#### EL-I-CN-06-0372
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Dijkstra's algorithm
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** Link costs are A to B 2, A to C 5, B to C 1, B to D 7 and C to D 3. Using link state routing, what is the cheapest path from A to D?

**A.** A, C, D with cost 8
**B.** A, B, D with cost 9
**C.** A, B, C, D with cost 6
**D.** A, C, B, D with cost 13

**Answer:** C

**Explanation:** Dijkstra from A: B = 2, then C = min(5, 2 + 1) = 3, then D = min(2 + 7, 3 + 3) = 6. The best path is A, B, C, D.

**Why the other options are wrong:**
- **A.** Going through B to reach C is cheaper than the direct A to C link.
- **B.** The B to D link is expensive.
- **D.** This takes the costly A to C and B to D links.

---

#### EL-I-CN-06-0373
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Longest prefix match
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** A router has 172.16.0.0/16 to R1, 172.16.32.0/20 to R2, 172.16.40.0/22 to R3, and a default route to R4. Where does it send a packet for 172.16.44.9?

**A.** R1
**B.** R3
**C.** R4
**D.** R2

**Answer:** D

**Explanation:** The /22 covers 172.16.40.0 to 172.16.43.255, so 44 is outside it. The /20 covers 32 to 47, which includes 44. The /20 is the longest matching prefix, so the packet goes to R2.

**Why the other options are wrong:**
- **A.** /16 matches, but /20 is more specific.
- **B.** 172.16.40.0/22 covers only 40 to 43 in the third octet.
- **C.** The default is used only when nothing else matches.

---

#### EL-I-CN-06-0374
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Distance vector updates
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** Router A has neighbours B (link cost 1), C (link cost 4) and D (link cost 2). They report distances to network X of 6, 2 and 5. What is A's best route to X?

**A.** Cost 6 via C
**B.** Cost 7 via B
**C.** Cost 2 via C
**D.** Cost 7 via D

**Answer:** A

**Explanation:** Bellman Ford: via B 1 + 6 = 7, via C 4 + 2 = 6, via D 2 + 5 = 7. The minimum is 6, through C.

**Why the other options are wrong:**
- **B.** 1 + 6 = 7 is more than 4 + 2.
- **C.** This forgets the cost of the link to C.
- **D.** 2 + 5 = 7 is more than 6.

---

#### EL-I-CN-06-0375
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** OSPF cost
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** OSPF cost is 100 Mbps divided by link speed. Path P has two links of 100 Mbps and 10 Mbps. Path Q has three links of 100 Mbps. Which path does OSPF choose?

**A.** Q, with cost 3
**B.** P, with cost 11
**C.** P, with cost 2
**D.** Q, with cost 300

**Answer:** A

**Explanation:** P costs 1 + 10 = 11. Q costs 1 + 1 + 1 = 3. OSPF picks the lower total cost, Q, even though it has more hops. RIP, which counts hops, would choose P.

**Why the other options are wrong:**
- **B.** 11 is higher than 3.
- **C.** OSPF counts cost, not hops.
- **D.** Each 100 Mbps link costs 1, not 100.

---

#### EL-I-CN-06-0376
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Default route lookup
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A branch router's table has 10.0.0.0/8 to the head office, 172.16.0.0/12 to a partner, and 0.0.0.0/0 to the ISP. Where does it send a packet for 8.8.8.8?

**A.** To the head office, as the /8 matches it
**B.** To the partner, as the /12 is bigger
**C.** To the ISP, by the default route
**D.** It drops the packet

**Answer:** C

**Explanation:** 8.8.8.8 matches neither specific prefix, so only 0.0.0.0/0 matches. The packet goes to the ISP.

**Why the other options are wrong:**
- **A.** 10.0.0.0/8 needs a first octet of 10.
- **B.** 8.8.8.8 is not in 172.16.0.0/12.
- **D.** A default route exists.

---

#### EL-I-CN-06-0377
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Static routes
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** R1 and R2 share the link 10.0.0.0/30, where R1 is 10.0.0.1 and R2 is 10.0.0.2. The LAN 192.168.50.0/24 sits behind R2. Which static route should be added on R1?

**A.** 192.168.50.0/24 with next hop 10.0.0.1
**B.** 192.168.50.0/24 with next hop 192.168.50.1
**C.** 10.0.0.0/30 with next hop 10.0.0.2
**D.** 192.168.50.0/24 with next hop 10.0.0.2

**Answer:** D

**Explanation:** The next hop must be a neighbour address on a network R1 is directly connected to. R2's address on the shared link, 10.0.0.2, is the right next hop.

**Why the other options are wrong:**
- **A.** 10.0.0.1 is R1's own address.
- **B.** R1 cannot reach that address directly.
- **C.** The link is already directly connected.

---

#### EL-I-CN-06-0378
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Choosing a route checking tool
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** An engineer wants to confirm which route a core router will actually use for 10.30.4.20 after a change. Which method fits, and what is its limit?

**A.** A ping from a laptop; it lists every router's table
**B.** A route lookup on that router; it shows one router's view
**C.** A DNS lookup; it shows the route to the address
**D.** A cable tester; it shows the chosen next hop

**Answer:** B

**Explanation:** Asking the router to look up the destination shows the matching route and next hop. Other routers may choose differently, so a path tracer or lookups on each hop are needed for the full path.

**Why the other options are wrong:**
- **A.** Ping shows only whether replies come back.
- **C.** DNS maps names to addresses.
- **D.** Cable testers check the physical cable.

---

#### EL-I-CN-06-0379
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Reviewing AI generated code
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** An AI assistant wrote this helper for a Dijkstra simulator, to pick the next node to finalise. What is wrong?

```python
def next_node(dist, visited):
    best = None
    for n, d in dist.items():
        if n in visited:
            continue
        if best is None or d > dist[best]:
            best = n
    return best
```

**A.** It should include visited nodes again
**B.** It should return the distance, not the node
**C.** Nothing, since Dijkstra picks the farthest node
**D.** It picks the largest distance; it should use <

**Answer:** D

**Explanation:** Dijkstra finalises the unvisited node with the smallest known distance. The comparison d > dist[best] picks the largest instead, so the paths found would be wrong. Changing it to d < dist[best] fixes it.

**Why the other options are wrong:**
- **A.** Finalised nodes must not be picked again.
- **B.** The caller needs the node to finalise.
- **C.** Dijkstra always picks the closest unvisited node.

---

#### EL-I-CN-06-0380
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Checking AI routing calculations
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** Router A has neighbours B (link cost 3) and C (link cost 1). B reports distance 2 to network Z and C reports 5. An AI assistant says A's best distance to Z is 2. What is the correct answer?

**A.** 2, via B
**B.** 6, via C
**C.** 5, via B
**D.** 1, via C

**Answer:** C

**Explanation:** Distance via a neighbour = link cost + reported distance. Via B: 3 + 2 = 5. Via C: 1 + 5 = 6. The AI ignored the link costs.

**Why the other options are wrong:**
- **A.** This ignores the cost of the link to B.
- **B.** 1 + 5 = 6 is more than 3 + 2.
- **D.** This uses only the link cost to C.

---

#### EL-I-CN-06-0381
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Choosing a test environment
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** Before changing OSPF costs on 40 production routers, a team wants to see the effect safely. Which class of tool fits, and what is its main limit?

**A.** A network emulator; it may not match real hardware or load
**B.** A speed test site; it predicts the new routes
**C.** A packet analyser on one PC; it simulates all routers
**D.** A DNS checker; it shows how routes will change

**Answer:** A

**Explanation:** An emulator runs virtual routers with the same protocols, so the new costs can be tested first. It may not reproduce real traffic levels, hardware limits or software versions, so roll out carefully.

**Why the other options are wrong:**
- **B.** Speed tests measure throughput only.
- **C.** A packet analyser captures traffic; it does not run routers.
- **D.** DNS does not handle routing.

---

#### EL-I-CN-06-0382
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Routing loops
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A traceroute shows hop 3 as R3, hop 4 as R4, hop 5 as R3, hop 6 as R4, and so on until it ends. What is happening?

**A.** The destination is down, but the path is fine
**B.** R3 and R4 are load balancing correctly
**C.** R3 and R4 send the traffic back and forth in a loop
**D.** Traceroute always shows repeated hops

**Answer:** C

**Explanation:** Each router's route for this destination points at the other, often from bad static routes or during convergence. Packets bounce until their TTL reaches zero.

**Why the other options are wrong:**
- **A.** The path itself is looping.
- **B.** Load balancing does not send packets back to the previous router.
- **D.** Repeated alternating hops are not normal.

---

#### EL-I-CN-06-0383
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Link state convergence
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** Why does a link state protocol such as OSPF usually recover from a link failure faster than a distance vector protocol such as RIP?

**A.** OSPF links are physically faster than RIP links
**B.** OSPF never has to recompute any routes
**C.** The failure is flooded and all routers recompute
**D.** RIP has no way to learn about failures at all

**Answer:** C

**Explanation:** In link state routing, the router next to the failure floods a new link state message within moments, and every router reruns Dijkstra. Distance vector routers learn only from neighbours' periodic updates, so bad news spreads slowly.

**Why the other options are wrong:**
- **A.** The protocol does not change link speed.
- **B.** It recomputes after every change.
- **D.** RIP learns slowly through periodic updates.

---

#### EL-I-CN-06-0384
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Slow RIP convergence
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** RIP sends updates every 30 seconds and treats 16 hops as unreachable. After a network goes down, two routers count up towards 16 by 1 each round. Roughly how long could this take?

**A.** Under one second
**B.** Several minutes
**C.** About 30 seconds
**D.** Several days

**Answer:** B

**Explanation:** Each round can take up to one 30 second update period, and the count may need over a dozen rounds to reach 16. That can take several minutes. Split horizon, poison reverse and triggered updates shorten this.

**Why the other options are wrong:**
- **A.** Each round waits for a periodic update.
- **C.** One round is not enough to reach 16.
- **D.** 16 is reached much sooner.

---

#### EL-I-CN-06-0385
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Asymmetric routing
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** A company has two ISP links. Outgoing traffic leaves through ISP A, but some replies come back through ISP B, and the stateful firewall on the B side drops them. Why?

**A.** ISP B blocks all incoming traffic
**B.** Replies must use the same physical cable
**C.** The firewall cannot handle two ISPs at all
**D.** That firewall never saw the flow's request

**Answer:** D

**Explanation:** A stateful firewall allows replies only for connections it has seen start. If the request left through A's side and the reply returns through B's side, B's firewall has no record and drops it. Keeping paths symmetric or sharing state fixes it.

**Why the other options are wrong:**
- **A.** Other traffic arrives through B normally.
- **B.** Routing allows different paths.
- **C.** The issue is flow state, not the number of ISPs.

---

#### EL-I-CN-06-0386
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Static route failure
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A branch uses a static route to head office through its main link. A backup link exists, but when the main link fails, traffic to head office stops. Why?

**A.** Static routes switch to backups automatically
**B.** The backup link is too slow for any traffic
**C.** Head office stops accepting branch traffic
**D.** The static route does not move to the backup

**Answer:** D

**Explanation:** A static route stays in place whatever happens to the path, unless the outgoing interface goes down and a backup route exists. Here nothing redirects traffic, so it goes into a dead link. A backup static route or a dynamic protocol fixes this.

**Why the other options are wrong:**
- **A.** They only change if someone edits them or sets a backup route.
- **B.** Even a slow link would carry some traffic.
- **C.** The branch's own route is the problem.

---

#### EL-I-CN-06-0387
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Prefix hijacking
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Secure engineering
- **Difficulty:** Hard

**Question:** A bank announces 203.0.112.0/22 with BGP. Another network wrongly announces 203.0.113.0/24. Much of the internet now sends traffic for 203.0.113.x to the wrong network. Why?

**A.** The /24 was announced more recently
**B.** BGP always picks the network with more hops
**C.** Routers prefer the more specific /24 route
**D.** The bank's /22 is invalid in BGP

**Answer:** C

**Explanation:** Longest prefix match beats any other preference. A more specific announcement inside someone's block attracts the traffic, which is how many hijacks and leaks work. Route filtering and origin validation help prevent it.

**Why the other options are wrong:**
- **A.** Recency does not decide; prefix length does.
- **B.** BGP prefers shorter AS paths, and longest prefix match comes first.
- **D.** /22 announcements are normal.

---

#### EL-I-CN-06-0388
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Load balancing and reordering
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A router spreads packets across two equal cost paths one packet at a time. One path has slightly more delay, and TCP transfers become slower. Why?

**A.** Two paths always halve the total bandwidth
**B.** TCP cannot work over more than one link
**C.** The router encrypts packets on the second path
**D.** Out of order packets look like losses to TCP

**Answer:** D

**Explanation:** With per packet balancing, packets of one flow take paths with different delays and arrive out of order. TCP may treat the gaps as loss, send duplicate ACKs and cut its window. Balancing per flow keeps each flow on one path.

**Why the other options are wrong:**
- **A.** Two paths add capacity.
- **B.** TCP works over any path.
- **C.** Load balancing does not encrypt.

---

#### EL-I-CN-06-0389
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Poison reverse
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** With poison reverse, router B advertises a route back to router A with a distance of infinity, because B learned that route from A. What does this prevent?

**A.** A thinking B has a path to the network
**B.** B ever learning the route from A
**C.** A from sending any of its updates to B
**D.** All routing loops of every length

**Answer:** A

**Explanation:** If A loses the network, it must not think B still has a path that actually runs through A. Advertising infinity back to A rules this out and speeds up convergence. Loops through three or more routers can still form.

**Why the other options are wrong:**
- **B.** B still learns and uses the route.
- **C.** Updates still flow both ways.
- **D.** It mainly stops loops between two routers.

---

#### EL-I-CN-06-0390
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Stub networks
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A small branch has one LAN and one link to head office, and nothing else. Why is a single default route enough at the branch?

**A.** All non local traffic must leave by the one link
**B.** Branches cannot run routing protocols at all
**C.** Default routes are faster than any other route
**D.** The branch has no IP addresses to route

**Answer:** A

**Explanation:** A stub network has only one way out. Whatever the destination, the packet must go over the uplink, so one default route does the job with no need for a dynamic protocol.

**Why the other options are wrong:**
- **B.** They can; it is just not needed here.
- **C.** The benefit is simplicity, not speed.
- **D.** It still has addresses on its LAN.

---

#### EL-I-CN-06-0391
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Multihoming
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A university has its own address block and connects to two different ISPs for resilience. It wants traffic to shift automatically if one ISP fails. What should it run with the ISPs?

**A.** BGP with each ISP
**B.** RIP with each ISP
**C.** A static default route to one ISP only
**D.** OSPF shared across both ISPs' networks

**Answer:** A

**Explanation:** BGP exchanges routes between autonomous systems. With BGP to both ISPs, the university advertises its block through both, and if one fails, the internet routes through the other.

**Why the other options are wrong:**
- **B.** RIP is an interior protocol and does not suit ISP links.
- **C.** That gives no failover.
- **D.** ISPs do not share interior protocols with customers.

---

#### EL-I-CN-06-0392
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Routing in small offices
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Easy

**Question:** A clinic has one router, one LAN and one internet link. Which routing setup is best?

**A.** OSPF with many areas
**B.** A static default route to the ISP
**C.** BGP with the ISP
**D.** RIP with a short update timer

**Answer:** B

**Explanation:** With only one way out, a static default route is simple, uses no resources and has no protocol to fail. Dynamic routing pays off only when there are choices to make.

**Why the other options are wrong:**
- **A.** OSPF adds complexity with nothing to choose between.
- **C.** BGP is for multihomed networks with their own addresses.
- **D.** There are no other routers to talk to.

---

#### EL-I-CN-06-0393
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** OSPF design
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Hard

**Question:** A national retailer has 300 OSPF routers in one area. Routers in small shops have high CPU use whenever any link flaps anywhere. Which change fits best?

**A.** Switch every router to RIP
**B.** Split into areas around a backbone area
**C.** Replace OSPF with static routes everywhere
**D.** Make every link cost the same

**Answer:** B

**Explanation:** In one area, every flap is flooded to all 300 routers and each reruns Dijkstra. Areas contain flooding, and shop routers in small areas can use summary or default routes into the backbone.

**Why the other options are wrong:**
- **A.** RIP cannot handle a network of this size well.
- **C.** Static routes cannot adapt to failures.
- **D.** Equal costs do not reduce flooding.

---

#### EL-I-CN-06-0394
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Protocol limits
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A provincial network has paths up to 20 routers long between its furthest sites. An engineer proposes RIP because it is simple. What is the best judgement?

**A.** Suitable, since RIP has no hop limit
**B.** Suitable, if the update timer is shortened
**C.** Unsuitable, since RIP treats 16 hops as unreachable
**D.** Unsuitable, since RIP cannot carry IPv4 routes

**Answer:** C

**Explanation:** RIP's metric stops at 15, so distant sites would appear unreachable. A link state protocol such as OSPF has no such hop limit and converges faster.

**Why the other options are wrong:**
- **A.** RIP's maximum is 15 hops.
- **B.** A shorter timer does not change the hop limit.
- **D.** RIP carries IPv4 routes.

---

#### EL-I-CN-06-0395
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Judging AI routing advice
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A college has 50 routers with redundant links. An AI assistant suggests static routes on all of them "because static routes never fail". What is the best judgement?

**A.** Good, since static routes are always fastest
**B.** Good, since dynamic protocols are insecure
**C.** Poor: static routes do not adapt when links fail
**D.** Poor, since static routes cannot use subnets

**Answer:** C

**Explanation:** Static routes do not change when a link fails, so redundancy goes unused and outages last until someone edits them. With 50 routers, manual routes are also error prone. A dynamic protocol suits this network.

**Why the other options are wrong:**
- **A.** Speed is not the issue; adapting to failures is.
- **B.** Dynamic protocols can be secured with authentication.
- **D.** Static routes work with any prefix.

---

#### EL-I-CN-06-0396
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Judging AI advice on RIP timers
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** To speed up convergence, an AI assistant suggests cutting RIP's update timer from 30 seconds to 1 second on a busy network. What is the best judgement?

**A.** Good, since faster updates fix count to infinity
**B.** Poor: more update load, and RIP's limits remain
**C.** Good, since timers do not affect bandwidth
**D.** Poor, since RIP has no timers

**Answer:** B

**Explanation:** Updates every second multiply routing traffic and router load, while RIP still has its 15 hop limit and count to infinity. A link state protocol is the real fix.

**Why the other options are wrong:**
- **A.** The hop limit and slow spreading of bad news remain.
- **C.** Thirty times more updates use more bandwidth and CPU.
- **D.** RIP relies on timers.

---

#### EL-I-CN-06-0397
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Checking AI static route plans
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** An AI tool generated static routes: R1 sends 0.0.0.0/0 to R2, and R2 sends 0.0.0.0/0 to R1. Neither router has an internet link. What is the best judgement?

**A.** Correct, since two default routes give redundancy
**B.** Correct, if TTL is set to 255
**C.** Wrong: unknown traffic will loop until TTL expires
**D.** Wrong, since default routes are not allowed on two routers

**Answer:** C

**Explanation:** Any packet with no specific match goes from R1 to R2 and back again until TTL runs out. The default routes must point towards the real internet link.

**Why the other options are wrong:**
- **A.** They point at each other, so nothing reaches the internet.
- **B.** A higher TTL just makes the loop last longer.
- **D.** Many routers can have default routes.

---

#### EL-I-CN-06-0398
- **Course:** Computer Networks
- **Subtopic:** 6. Routing protocols
- **Topic:** Judging AI advice on BGP
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Hard

**Question:** An AI assistant suggests that an ISP should accept every route its customers announce over BGP, without filters, "to avoid blocking valid networks". What is the best judgement?

**A.** Dangerous: bad routes could be spread to the internet
**B.** Good, since customers never make mistakes
**C.** Good, since BGP checks every route itself
**D.** Dangerous, since BGP cannot carry customer routes

**Answer:** A

**Explanation:** Without filters, a customer's mistake or attack, such as announcing someone else's prefix, would spread through the ISP. ISPs should accept only prefixes each customer is registered to use, and check route origins.

**Why the other options are wrong:**
- **B.** Mistakes and hijacks happen often.
- **C.** Plain BGP does not verify route ownership.
- **D.** BGP carries customer routes all the time.

---

# END OF PART 6
