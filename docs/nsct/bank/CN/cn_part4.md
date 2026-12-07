# EchoLens NSCT Prep: Core Bank CN, Part 4 (Wave 1): subtopic 4

**Course:** Computer Networks (CN)
**Wave:** 1
**Holds:** new items for subtopic 4 (IPv4 and IPv6 addressing)
**Seeding:** upsert by `item_id`, `set_type = 'bank'`, `wave = 1`.

## Self-check

- **Items in this part:** 35, from `0290` to `0324` with no gaps, all in subtopic 4.
- **Style:** 0 em dashes, 0 banned phrases, 0 code blocks over 15 lines (1 code block in this part), 0 long keys (no key is more than 15% longer than the longest distractor).
- **Running totals, wave 1 so far (existing B items + new items in parts 2 to 4):**

| Subtopic | U | Ap | An | E | Wave 1 so far (B + new) | Wave 1 plan | Whole bank target (U, Ap, An, E) |
|---|---|---|---|---|---|---|---|
| 1 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 32, 28 (144) |
| 2 | 12 | 13 | 10 | 8 | 43 | 43 | 40, 44, 32, 28 (144) |
| 3 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 31, 29 (144) |
| 4 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 31, 29 (144) |

- Each subtopic's level split matches its wave 1 plan in Part 1, and all its items are used in the Part 9 rosters.

---

#### EL-I-CN-04-0290
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Classful addressing
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** Under the old classful scheme, which default mask belonged to the address 150.20.4.9, a class B address?

**A.** 255.0.0.0
**B.** 255.255.255.0
**C.** 255.255.255.252
**D.** 255.255.0.0

**Answer:** D

**Explanation:** Class B covered first octets 128 to 191 and used a default /16 mask, 255.255.0.0. Classful addressing wasted space and was replaced by CIDR, but the terms still appear in exams and old documents.

**Why the other options are wrong:**
- **A.** That is the class A default mask.
- **B.** That is the class C default mask.
- **C.** That is a /30 mask used for point to point links.

---

#### EL-I-CN-04-0291
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** IPv6 link local addresses
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** Every IPv6 interface on a lab PC has an address starting with fe80::, even with no router or DHCP server present. What is this address for?

**A.** Reaching servers anywhere on the internet
**B.** Receiving traffic for every host at once
**C.** Talking to neighbours on the same link only
**D.** Testing the PC's own network software

**Answer:** C

**Explanation:** IPv6 link local addresses (fe80::/10) are created automatically on every interface. They are used for neighbour discovery and router messages on the local link, and routers never forward them.

**Why the other options are wrong:**
- **A.** Link local addresses are never routed beyond the link.
- **B.** That describes multicast, not link local unicast.
- **D.** That is the loopback address, ::1.

---

#### EL-I-CN-04-0292
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** IPv6 and broadcast
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** IPv4 uses broadcasts for jobs such as ARP. What does IPv6 use instead?

**A.** Multicast to selected groups of hosts
**B.** Broadcast, the same as IPv4
**C.** Unicast to every host one at a time
**D.** Anycast to every router on the internet

**Answer:** A

**Explanation:** IPv6 removed broadcast. Jobs like address resolution use multicast groups, so only the hosts that need a message process it. Neighbour Discovery replaces ARP this way.

**Why the other options are wrong:**
- **B.** IPv6 has no broadcast addresses.
- **C.** That would be slow and needs addresses already known.
- **D.** Anycast reaches the nearest member of a group, not everyone.

---

#### EL-I-CN-04-0293
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** ICMP messages
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A router receives a packet for a network that is not in its routing table and has no default route. What does it send back to the source?

**A.** A DHCP offer with a new address
**B.** An ARP reply with its own MAC address
**C.** A TCP reset to the source host
**D.** An ICMP destination unreachable message

**Answer:** D

**Explanation:** ICMP carries error and diagnostic messages for IP. When a router cannot forward a packet, it drops it and returns a destination unreachable message to the sender.

**Why the other options are wrong:**
- **A.** DHCP does not report routing failures.
- **B.** ARP is only for local address resolution.
- **C.** Routers report network errors with ICMP.

---

#### EL-I-CN-04-0294
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** DHCP lease renewal
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A laptop has a DHCP lease. What does it normally do when half of the lease time has passed?

**A.** Gives up its address and starts again with a Discover
**B.** Asks the same server to renew the lease
**C.** Keeps using the address forever with no contact
**D.** Picks a random address from the subnet

**Answer:** B

**Explanation:** At half the lease time, the client sends a Request directly to its server to renew. If that fails, it tries any server later, and only if the lease expires does it start again from Discover.

**Why the other options are wrong:**
- **A.** It tries to keep its address first.
- **C.** Leases must be renewed or they expire.
- **D.** Hosts do not choose addresses at random under DHCP.

---

#### EL-I-CN-04-0295
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Default gateway
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** What is the role of the default gateway set on a PC?

**A.** It hands out IP addresses to the PC
**B.** It turns domain names into IP addresses
**C.** It is where the PC sends packets for other subnets
**D.** It is the switch port the PC is plugged into

**Answer:** C

**Explanation:** For a destination in its own subnet, a PC delivers directly. For anything else, it sends the packet to the default gateway, a router on its subnet, which forwards it onwards.

**Why the other options are wrong:**
- **A.** That is the DHCP server's job.
- **B.** That is the DNS server's job.
- **D.** A switch port is not an IP gateway.

---

#### EL-I-CN-04-0296
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** IPv6 fragmentation
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** How does fragmentation in IPv6 differ from IPv4?

**A.** IPv6 routers fragment more often than IPv4 routers
**B.** Only the sending host fragments, not the routers
**C.** IPv6 packets can never be fragmented by anyone
**D.** IPv6 fragments every packet into 8 byte pieces

**Answer:** B

**Explanation:** IPv6 routers drop packets that are too big and send an ICMPv6 message back. The source learns the path MTU and fragments itself if needed. This keeps routers simpler and faster.

**Why the other options are wrong:**
- **A.** IPv6 routers never fragment.
- **C.** The source can fragment using an extension header.
- **D.** Offsets are in 8 byte units, but fragments are not 8 bytes.

---

#### EL-I-CN-04-0297
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Dual stack
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** During the move to IPv6, a university's servers run IPv4 and IPv6 at the same time, each with its own address. What is this approach called?

**A.** Dual stack
**B.** Network address translation
**C.** Subnetting
**D.** Supernetting

**Answer:** A

**Explanation:** In dual stack, hosts and routers run both protocols together. Clients use IPv6 where possible and fall back to IPv4, so both kinds of client keep working.

**Why the other options are wrong:**
- **B.** NAT rewrites addresses; it does not run two protocols.
- **C.** Subnetting divides one address block.
- **D.** Supernetting combines address blocks.

---

#### EL-I-CN-04-0298
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Private addresses on the internet
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** Why can a PC with the address 192.168.1.25 not be reached directly from the internet?

**A.** Private addresses are not routed on the public internet
**B.** Addresses starting with 192 are reserved for DNS servers
**C.** The address is a broadcast address
**D.** The address belongs to the IPv6 range

**Answer:** A

**Explanation:** Private ranges such as 192.168.0.0/16 can be reused by any organisation, so internet routers do not carry routes to them. A NAT router translates them to a public address on the way out.

**Why the other options are wrong:**
- **B.** There is no such rule.
- **C.** .25 is an ordinary host address here.
- **D.** 192.168.1.25 is an IPv4 address.

---

#### EL-I-CN-04-0299
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Fragment offsets
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** A 2,400 byte IPv4 packet with a 20 byte header must cross a link with an MTU of 1,000 bytes. What is the fragment offset field of the third fragment? (Offsets are counted in units of 8 bytes.)

**A.** 1,952
**B.** 122
**C.** 244
**D.** 245

**Answer:** C

**Explanation:** Each fragment can carry 1,000 − 20 = 980 bytes, rounded down to 976, a multiple of 8. The 2,380 data bytes split into 976, 976 and 428. The third fragment starts at byte 1,952, so its offset is 1,952 ÷ 8 = 244.

**Why the other options are wrong:**
- **A.** This is the offset in bytes; the field uses 8 byte units.
- **B.** This is the offset of the second fragment.
- **D.** This uses 980 bytes per fragment, which is not a multiple of 8.

---

#### EL-I-CN-04-0300
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Expanding IPv6 addresses
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** What is the full, uncompressed form of 2001:db8:a::12?

**A.** 2001:0db8:a000:0000:0000:0000:0000:1200
**B.** 2001:0db8:000a:0000:0012
**C.** 2001:0db8:000a:0000:0000:0000:0000:0012
**D.** 2001:db80:000a:0000:0000:0000:0000:0012

**Answer:** C

**Explanation:** Four groups are written, so :: stands for 8 − 4 = 4 zero groups. Each group is padded to 4 hex digits on the left: 2001:0db8:000a:0000:0000:0000:0000:0012.

**Why the other options are wrong:**
- **A.** Leading zeros are added on the left of each group, not the right.
- **B.** A full IPv6 address always has 8 groups.
- **D.** Padding goes at the front: db8 becomes 0db8.

---

#### EL-I-CN-04-0301
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Port address translation
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A NAT router maps the inside connection 192.168.1.10 port 51000 to the outside address 203.0.113.5 port 62001. A reply arrives for 203.0.113.5 port 62001. Where does the router send it?

**A.** To 192.168.1.10, port 62001
**B.** To 192.168.1.10, port 51000
**C.** To 203.0.113.5, port 443
**D.** To every host on the inside LAN

**Answer:** B

**Explanation:** NAT keeps a table of inside address and port against outside address and port. The reply matches the entry, so the router rewrites the destination back to 192.168.1.10 port 51000.

**Why the other options are wrong:**
- **A.** The router restores the original inside port as well.
- **C.** That is the router's own public address.
- **D.** The table gives one exact match, so nothing is flooded.

---

#### EL-I-CN-04-0302
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Address counts
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** How many IPv4 addresses in total are in the private block 10.0.0.0/8?

**A.** 16,777,214
**B.** 65,536
**C.** 256
**D.** 16,777,216

**Answer:** D

**Explanation:** A /8 leaves 32 − 8 = 24 host bits. 2²⁴ = 16,777,216 addresses. This is why 10.0.0.0/8 suits very large organisations.

**Why the other options are wrong:**
- **A.** That is the usable host count if the block were one subnet.
- **B.** That is the size of a /16.
- **C.** That is the size of a /24.

---

#### EL-I-CN-04-0303
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Reading traceroute
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A traceroute from a lab PC to the HEC portal lists the portal's own address as hop 9. How many routers lie between the PC and the portal?

**A.** 9
**B.** 10
**C.** 7
**D.** 8

**Answer:** D

**Explanation:** Each line of traceroute is one device that replied. Hops 1 to 8 are routers, and hop 9 is the destination, so 8 routers sit on the path.

**Why the other options are wrong:**
- **A.** The last hop listed is the portal itself, not a router.
- **B.** The PC itself is not a hop.
- **C.** Every hop before the last is a router, so there are 8.

---

#### EL-I-CN-04-0304
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** DHCP lease timers
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A café's DHCP server gives 8 hour leases. With the usual timers, when does a laptop first try to renew its lease?

**A.** After 8 hours
**B.** After 4 hours
**C.** After 7 hours
**D.** After 1 hour

**Answer:** B

**Explanation:** The renewal timer T1 is normally 50% of the lease: 4 hours. The rebinding timer T2 is 87.5%: 7 hours. The lease expires at 8 hours.

**Why the other options are wrong:**
- **A.** That is when the lease expires.
- **C.** That is the second timer, when any server may be asked.
- **D.** The first renewal is at half the lease.

---

#### EL-I-CN-04-0305
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Choosing an address tracking tool
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A growing college keeps losing track of which IP ranges are assigned to which labs and offices. Which class of tool fits, and what is its main limit?

**A.** A packet analyser; it lists every assignment in the college
**B.** A path tracer; it records every subnet in use
**C.** An address management tool; it is only as current as its updates
**D.** A speed test; it reveals which ranges are free

**Answer:** C

**Explanation:** An IP address management tool records subnets, allocations and owners, and can scan to find addresses in use. If staff assign addresses without updating it, or scans miss devices that are switched off, its records drift.

**Why the other options are wrong:**
- **A.** It shows traffic, not planned allocations.
- **B.** It shows the hops on one path only.
- **D.** Speed tests measure throughput.

---

#### EL-I-CN-04-0306
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Reviewing AI generated code
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** An AI assistant wrote this check for private IPv4 addresses. For which address does it give a wrong result?

```python
def is_private(ip):
    return (ip.startswith("10.")
            or ip.startswith("192.168.")
            or ip.startswith("172."))
```

**A.** 172.16.5.5
**B.** 10.200.1.1
**C.** 172.40.1.1
**D.** 192.168.100.1

**Answer:** C

**Explanation:** Only 172.16.0.0 to 172.31.255.255 is private. The check treats every 172 address as private, so the public 172.40.1.1 is wrongly flagged. A library function that knows the real ranges is safer.

**Why the other options are wrong:**
- **A.** It is private, and the code says so.
- **B.** It is private, and the code says so.
- **D.** It is private, and the code says so.

---

#### EL-I-CN-04-0307
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Checking AI generated IPv6 notation
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** An AI tool shortened 2001:db8:0:0:1:0:0:1 to 2001:db8::1::1. Using the standard rule that only one run of zeros is replaced, and the first when two runs are equal, what is the correct short form?

**A.** 2001:db8::1::1
**B.** 2001:db8::1:0:0:1
**C.** 2001:db8:0:0:1::1
**D.** 2001:db8::1:1

**Answer:** B

**Explanation:** The address has two runs of two zero groups. Only one can become ::, and the standard picks the first. The other zeros are written as single 0 groups: 2001:db8::1:0:0:1.

**Why the other options are wrong:**
- **A.** :: can appear only once, or the address is ambiguous.
- **C.** This compresses the second run; the rule picks the first.
- **D.** This drops zero groups, which changes the address.

---

#### EL-I-CN-04-0308
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Finding who holds an address
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** An admin needs to find which laptop held 10.5.20.77 yesterday afternoon. Which source fits, and what is its limit?

**A.** The DHCP lease log; it misses statically set devices
**B.** The DNS cache of the admin's PC; it lists every device
**C.** The switch's spanning tree table; it maps IPs to laptops
**D.** A ping to the address now; it shows yesterday's holder

**Answer:** A

**Explanation:** DHCP logs record which MAC address held which IP and when. A device configured with a static address never appears there, so those must be found another way.

**Why the other options are wrong:**
- **B.** A DNS cache holds names looked up recently by that PC.
- **C.** Spanning tree tracks switch links, not IP addresses.
- **D.** Ping shows only who answers now.

---

#### EL-I-CN-04-0309
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Fragment loss
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A 6,000 byte UDP datagram is split into 5 IPv4 fragments, and one fragment is lost. What happens at the receiver?

**A.** The whole datagram is discarded
**B.** The other 4 fragments are passed up as a short datagram
**C.** The router that fragmented it resends the lost piece
**D.** The receiver fills the gap with zeros

**Answer:** A

**Explanation:** The receiver waits a short time to reassemble all fragments. If one is missing, the whole datagram is dropped, and UDP itself never resends. This is one reason fragmentation is best avoided.

**Why the other options are wrong:**
- **B.** IP does not deliver incomplete datagrams.
- **C.** Routers keep no copy to resend.
- **D.** IP never invents data.

---

#### EL-I-CN-04-0310
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Duplicate addresses
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** Two office PCs keep losing their connection in turns: when one works, the other stops. Both are set by hand to 192.168.10.40. What is happening?

**A.** The switch is too slow to serve both PCs at once
**B.** DHCP keeps changing both of the PCs' addresses
**C.** A duplicate address flips other hosts' ARP entries
**D.** The two PCs are in different VLANs on the switch

**Answer:** C

**Explanation:** Other devices map 192.168.10.40 to whichever MAC replied most recently. Traffic flips between the two PCs, so each loses connections in turn. Each host needs a unique address.

**Why the other options are wrong:**
- **A.** The switch is not the problem.
- **B.** The addresses were set by hand.
- **D.** Different VLANs would not cause this pattern.

---

#### EL-I-CN-04-0311
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** DHCP pool exhaustion
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** A busy café uses a /24 DHCP pool with 7 day leases. Thousands of different customers visit each week, and after a few days new customers cannot get an address. What is the cause?

**A.** The /24 mask allows only 24 devices to connect
**B.** DHCP cannot hand out addresses to phones
**C.** The DNS server has run out of names to give
**D.** Long leases hold addresses for people who left

**Answer:** D

**Explanation:** Each visitor holds an address for 7 days even after leaving, so the 254 addresses run out. Shorter leases, such as an hour or two, or a larger pool, fix it.

**Why the other options are wrong:**
- **A.** A /24 has 254 usable addresses.
- **B.** Phones use DHCP like any other device.
- **C.** DNS is unrelated to address assignment.

---

#### EL-I-CN-04-0312
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** NAT port exhaustion
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** A university puts 3,000 students behind a single public IPv4 address with NAT. At peak times each student has about 30 connections open, and new connections start failing. What is the likely limit?

**A.** NAT can translate only one host at a time
**B.** Private addresses cannot open more than 30 connections
**C.** The single public address has too few ports for all flows
**D.** The DNS server cannot resolve that many names

**Answer:** C

**Explanation:** Each translation uses a port on the public address, and there are only about 64,500 usable ports. 3,000 × 30 = 90,000 flows exceeds that. Adding more public addresses to the NAT pool fixes it.

**Why the other options are wrong:**
- **A.** NAT tracks many hosts at once.
- **B.** There is no such limit on private hosts.
- **D.** DNS load is not the limit described.

---

#### EL-I-CN-04-0313
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Silent hops in traceroute
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A traceroute shows replies at hops 1 to 4, stars (* * *) at hop 5, and then normal replies from hops 6 to 11, where the server answers. What does this show?

**A.** Hop 5 ignores probes but still forwards traffic
**B.** The path is broken at hop 5
**C.** The server is unreachable
**D.** Hop 5 is a switch, which traceroute cannot see

**Answer:** A

**Explanation:** Traceroute depends on routers sending ICMP Time Exceeded replies. Some routers are set not to reply, but still forward packets. Since later hops answer, the path is working.

**Why the other options are wrong:**
- **B.** Later hops reply, so packets pass hop 5.
- **C.** The server answers at hop 11.
- **D.** Switches never appear as hops at all.

---

#### EL-I-CN-04-0314
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** IPv6 only clients
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** A mobile network gives its phones IPv6 addresses only. A phone tries to open a news site that has only an IPv4 address. Why can the phone still reach the site?

**A.** IPv6 phones can send packets directly to IPv4 addresses
**B.** IPv6 addresses contain the IPv4 address of every site
**C.** The site upgrades itself to IPv6 automatically
**D.** The network translates between IPv6 and IPv4 for it

**Answer:** D

**Explanation:** IPv4 and IPv6 cannot talk directly. Networks that give out IPv6 only usually run a translator, such as NAT64 with DNS64, which maps IPv4 sites into IPv6 space and converts the packets.

**Why the other options are wrong:**
- **A.** The packet formats are different and not compatible.
- **B.** Ordinary IPv6 addresses do not embed IPv4 addresses.
- **C.** Sites need explicit IPv6 setup.

---

#### EL-I-CN-04-0315
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Wrong gateway
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A lab PC can ping other PCs in 172.16.4.0/24 but cannot reach anything outside. Its gateway is set to 172.16.5.1, while the router's interface is 172.16.4.1. What is the fault?

**A.** The gateway is outside the PC's own subnet
**B.** The PC's subnet mask is too small
**C.** DNS is not configured on the PC
**D.** The router has no route to the internet

**Answer:** A

**Explanation:** The PC can only reach a gateway on its own subnet. 172.16.5.1 is not in 172.16.4.0/24, so off subnet traffic has nowhere to go. Setting the gateway to 172.16.4.1 fixes it.

**Why the other options are wrong:**
- **B.** The mask works for local traffic.
- **C.** Pings by address fail outside, so DNS is not the issue.
- **D.** Other PCs using 172.16.4.1 would show this too.

---

#### EL-I-CN-04-0316
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Addressing a campus
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Easy

**Question:** A campus adds 500 student laptops that come and go every day. How should they get IP addresses?

**A.** Set by hand on every laptop by IT staff
**B.** Public addresses bought for every laptop
**C.** All laptops share one static address
**D.** From DHCP pools on each student subnet

**Answer:** D

**Explanation:** DHCP assigns, tracks and reclaims addresses automatically, which suits devices that come and go. Static addresses are kept for servers and network devices.

**Why the other options are wrong:**
- **A.** Manual setup is slow and error prone at this scale.
- **B.** Public IPv4 addresses are scarce and not needed for clients.
- **C.** Shared addresses cause conflicts.

---

#### EL-I-CN-04-0317
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Choosing lease times
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A hotel's guest Wi-Fi serves visitors who stay about a day, while the staff network has the same PCs all year. Which lease plan fits best?

**A.** Long leases for guests, short leases for staff
**B.** The same 30 day lease for both networks
**C.** Short leases for guests, long leases for staff
**D.** No DHCP at all on either network

**Answer:** C

**Explanation:** Short guest leases return addresses quickly as visitors leave. Long staff leases cut renewal traffic and keep addresses stable for fixed PCs.

**Why the other options are wrong:**
- **A.** Guests leave, so long leases waste their addresses.
- **B.** Guest addresses would run out.
- **D.** Manual setup does not suit guests.

---

#### EL-I-CN-04-0318
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Planning for IPv6
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A Lahore startup is launching a mobile app backend. Many local mobile users now get IPv6 addresses. How should the backend be set up?

**A.** Dual stack, reachable over both IPv4 and IPv6
**B.** IPv4 only, since IPv6 is still experimental
**C.** IPv6 only, dropping IPv4 users
**D.** IPv4 only, telling users to switch networks

**Answer:** A

**Explanation:** Dual stack serves both groups directly. IPv6 users avoid translation in their carrier's network, and IPv4 users still connect normally.

**Why the other options are wrong:**
- **B.** IPv6 is in wide production use.
- **C.** Many users and networks still need IPv4.
- **D.** Asking users to change networks loses them.

---

#### EL-I-CN-04-0319
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Choosing a private range
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A hospital group plans one private network for about 40,000 devices across many sites, with room to grow and one subnet per ward. Which private range fits best?

**A.** 10.0.0.0/8
**B.** 192.168.0.0/16
**C.** 172.16.0.0/16
**D.** 169.254.0.0/16

**Answer:** A

**Explanation:** 10.0.0.0/8 offers about 16.7 million addresses, leaving plenty of room for one subnet per ward, site summaries and growth. Smaller ranges would force awkward, tightly packed plans.

**Why the other options are wrong:**
- **B.** It holds only 65,536 addresses, tight for many subnets.
- **C.** A single /16 offers the same tight space.
- **D.** That range is for link local use, not planned networks.

---

#### EL-I-CN-04-0320
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** MTU problems in tunnels
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** After a site to site VPN is set up, small web pages load but large downloads stall. The tunnel adds about 60 bytes of headers, and the firewall blocks all ICMP. Which fix is best?

**A.** Lower the tunnel MTU and allow ICMP too big
**B.** Raise the LAN MTU to well above 1,500 bytes
**C.** Turn off encryption on the VPN tunnel
**D.** Replace TCP with UDP for large downloads

**Answer:** A

**Explanation:** Full size 1,500 byte packets grow too big once tunnel headers are added. With ICMP blocked, senders never learn to send smaller packets, so large transfers stall. Lowering the tunnel MTU and allowing the needed ICMP lets path MTU discovery work.

**Why the other options are wrong:**
- **B.** Bigger packets make the problem worse.
- **C.** Encryption is needed, and the fix is about size.
- **D.** The transport protocol is not the cause.

---

#### EL-I-CN-04-0321
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Judging AI address plans
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** An AI assistant suggests using 11.0.0.0/8 inside a company network "because no one seems to use it". What is the best judgement?

**A.** Wrong: it is public space; use a private range
**B.** Fine, since any unused range is free to take
**C.** Fine, if NAT is used at the edge
**D.** Wrong, since /8 blocks cannot be used internally

**Answer:** A

**Explanation:** 11.0.0.0/8 is allocated public space. Using it internally would make the real owners' services unreachable from inside. Private ranges such as 10.0.0.0/8 exist for this.

**Why the other options are wrong:**
- **B.** Public ranges belong to their registered holders.
- **C.** NAT does not make using someone else's range safe.
- **D.** 10.0.0.0/8 is a /8 and is used internally all the time.

---

#### EL-I-CN-04-0322
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Judging AI firewall advice
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Hard

**Question:** An AI assistant tells a university to block every ICMP message at the firewall "for security". What is the best judgement?

**A.** Too broad: allow vital types such as too big
**B.** Correct, since ICMP is only used for attacks
**C.** Correct, since TCP does not depend on ICMP
**D.** Too broad, so allow all ICMP with no limits

**Answer:** A

**Explanation:** Blocking all ICMP breaks path MTU discovery, error reports and troubleshooting tools. A good policy allows the essential types, rate limits echo requests, and blocks only what is not needed.

**Why the other options are wrong:**
- **B.** ICMP carries error messages that IP needs.
- **C.** Path MTU discovery depends on ICMP.
- **D.** Unlimited ICMP can be abused, for example in floods.

---

#### EL-I-CN-04-0323
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Checking AI generated address plans
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** An AI tool generated an address list for a lab on 192.168.1.0/24 and gave one PC the address 192.168.1.255. What is the best judgement?

**A.** Valid, since any address in the /24 can be used
**B.** Valid, but only for a printer
**C.** Invalid: that is the subnet's broadcast address
**D.** Invalid, since addresses above .200 are reserved

**Answer:** C

**Explanation:** In 192.168.1.0/24, .0 is the network address and .255 the broadcast address. Usable hosts are .1 to .254. Generated plans should always be checked for reserved addresses.

**Why the other options are wrong:**
- **A.** The first and last addresses are reserved.
- **B.** No device can use the broadcast address.
- **D.** There is no such rule.

---

#### EL-I-CN-04-0324
- **Course:** Computer Networks
- **Subtopic:** 4. IPv4 and IPv6 addressing
- **Topic:** Judging AI claims on IPv6 security
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** An AI assistant claims that with IPv6 there is no NAT, so "firewalls are no longer needed". What is the best judgement?

**A.** Correct, since IPv6 encrypts every packet by default
**B.** Correct, since IPv6 addresses cannot be scanned
**C.** Wrong, since IPv6 still requires NAT everywhere
**D.** Wrong: global addresses make firewalls more important

**Answer:** D

**Explanation:** Without NAT, IPv6 hosts can be reached from the internet unless a firewall blocks unwanted inbound traffic. NAT was never a firewall; a stateful firewall policy is still needed.

**Why the other options are wrong:**
- **A.** IPv6 does not encrypt all traffic by default.
- **B.** Large spaces slow scanning, but addresses still leak.
- **C.** IPv6 is designed to work without NAT.

---

# END OF PART 4
