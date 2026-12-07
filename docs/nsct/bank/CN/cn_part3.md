# EchoLens NSCT Prep: Core Bank CN, Part 3 (Wave 1): subtopic 3

**Course:** Computer Networks (CN)
**Wave:** 1
**Holds:** new items for subtopic 3 (Switching, LANs, wireless)
**Seeding:** upsert by `item_id`, `set_type = 'bank'`, `wave = 1`.

## Self-check

- **Items in this part:** 35, from `0255` to `0289` with no gaps, all in subtopic 3.
- **Style:** 0 em dashes, 0 banned phrases, 0 code blocks over 15 lines (1 code block in this part), 0 long keys (no key is more than 15% longer than the longest distractor).
- **Running totals, wave 1 so far (existing B items + new items in parts 2 to 3):**

| Subtopic | U | Ap | An | E | Wave 1 so far (B + new) | Wave 1 plan | Whole bank target (U, Ap, An, E) |
|---|---|---|---|---|---|---|---|
| 1 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 32, 28 (144) |
| 2 | 12 | 13 | 10 | 8 | 43 | 43 | 40, 44, 32, 28 (144) |
| 3 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 31, 29 (144) |

- Each subtopic's level split matches its wave 1 plan in Part 1, and all its items are used in the Part 9 rosters.

---

#### EL-I-CN-03-0255
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Cut through switching
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A trading firm's switch uses cut through forwarding instead of store and forward. What is the main difference?

**A.** It forwards only after checking the whole frame's CRC
**B.** It forwards once the destination MAC is read
**C.** It forwards using the destination IP address
**D.** It sends every frame out of every port

**Answer:** B

**Explanation:** A cut through switch starts sending a frame as soon as it has read the destination address, which lowers latency. The trade off is that damaged frames may be forwarded, because the CRC at the end has not been checked yet.

**Why the other options are wrong:**
- **A.** That is store and forward switching.
- **C.** Layer 2 switches forward on MAC addresses.
- **D.** That is how a hub behaves.

---

#### EL-I-CN-03-0256
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** MAC table ageing
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** Why does a switch remove a MAC address table entry if no frame has come from that address for a few minutes?

**A.** To force every PC to request a new IP address
**B.** So devices that move or leave are learned afresh
**C.** To stop the switch from ever flooding frames
**D.** To encrypt the table against attackers

**Answer:** B

**Explanation:** Entries age out so the table reflects where devices are now. If a laptop moves to another port, the stale entry would send its frames to the wrong place. After ageing, the switch relearns from the next frame the device sends.

**Why the other options are wrong:**
- **A.** IP addresses are handled by DHCP, not the switch table.
- **C.** Removing entries can cause more flooding, not less.
- **D.** Ageing is not a security or encryption feature.

---

#### EL-I-CN-03-0257
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Routing between VLANs
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** On one switch, the finance PCs are in VLAN 10 and the HR PCs are in VLAN 20. What is needed for a finance PC to reach an HR PC?

**A.** Nothing, since they are on the same physical switch
**B.** A hub connecting the two VLANs together
**C.** A router or layer 3 switch to route between them
**D.** A second switch with no VLANs at all

**Answer:** C

**Explanation:** Each VLAN is its own broadcast domain and normally its own IP subnet. Traffic between them must be routed, by a router or a layer 3 switch, where access rules can also be applied.

**Why the other options are wrong:**
- **A.** VLANs are separate broadcast domains, even on one switch.
- **B.** A hub cannot route between networks.
- **D.** That would join the networks unsafely and defeat the VLANs.

---

#### EL-I-CN-03-0258
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Layer 3 switches
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A campus core uses a layer 3 switch. What can it do that an ordinary layer 2 switch cannot?

**A.** Route traffic between VLANs using IP addresses
**B.** Learn which MAC address is on which port
**C.** Give each port its own collision domain
**D.** Forward frames to the right port by MAC address

**Answer:** A

**Explanation:** A layer 3 switch combines switching with routing in hardware. It can act as the gateway for many VLANs and forward between them quickly, which is why it is common in campus cores.

**Why the other options are wrong:**
- **B.** Every layer 2 switch already does this.
- **C.** Every switch already does this.
- **D.** That is basic layer 2 switching.

---

#### EL-I-CN-03-0259
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** SSID and BSSID
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A library has 12 access points, all broadcasting the network name "Library-WiFi". How does a laptop tell the access points apart?

**A.** Each access point uses a different SSID
**B.** Each access point uses a different password
**C.** The laptop cannot tell them apart at all
**D.** Each radio has its own BSSID, a MAC address

**Answer:** D

**Explanation:** The SSID is the network name shared by all access points. Each access point radio also has a BSSID, which is its MAC address. Laptops use the BSSIDs to pick and roam between access points.

**Why the other options are wrong:**
- **A.** All 12 broadcast the same SSID here.
- **B.** They share one network, so one password.
- **C.** Laptops see each access point separately.

---

#### EL-I-CN-03-0260
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Wi-Fi acknowledgements
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** In Wi-Fi, the receiver sends a link layer ACK for every data frame it gets correctly. Why is this needed?

**A.** The ACK carries the receiver's IP address
**B.** The ACK sets up encryption for the next frame
**C.** TCP does not work over wireless without it
**D.** The sender cannot hear collisions while sending

**Answer:** D

**Explanation:** A radio cannot listen for a collision while it is sending. So the sender treats a missing ACK as a failed frame and retries after a back off. Wired Ethernet does not need this.

**Why the other options are wrong:**
- **A.** ACKs confirm delivery; they do not carry IP addresses.
- **B.** Encryption is set up by the security handshake.
- **C.** TCP works over many links; the ACK is a Wi-Fi need.

---

#### EL-I-CN-03-0261
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Bridges
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** Two LAN segments are joined by a bridge. What does the bridge do?

**A.** Routes packets using IP addresses
**B.** Repeats every bit to every port
**C.** Assigns IP addresses to both segments
**D.** Forwards frames across only when needed

**Answer:** D

**Explanation:** A bridge is a layer 2 device. It learns which MAC addresses are on each side and forwards a frame across only if the destination is on the other segment. A switch is essentially a bridge with many ports.

**Why the other options are wrong:**
- **A.** That is a router's job.
- **B.** That is what a hub or repeater does.
- **C.** That is DHCP.

---

#### EL-I-CN-03-0262
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Repeaters and hubs
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** Which device simply regenerates and repeats electrical signals, without reading any address?

**A.** A layer 2 switch
**B.** An IP router
**C.** A repeater or hub
**D.** A learning bridge

**Answer:** C

**Explanation:** Repeaters and hubs are layer 1 devices. They boost the signal and send it on, so every connected device hears every frame.

**Why the other options are wrong:**
- **A.** A switch reads MAC addresses.
- **B.** A router reads IP addresses.
- **D.** A bridge reads MAC addresses.

---

#### EL-I-CN-03-0263
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Wi-Fi security protocols
- **Level:** Understand
- **GA:** GA2
- **Competency:** Secure engineering
- **Difficulty:** Easy

**Question:** A café owner is setting up Wi-Fi. Which security option should never be used today because it can be cracked within minutes?

**A.** WPA3
**B.** WPA2 with AES
**C.** WEP
**D.** WPA2 Enterprise

**Answer:** C

**Explanation:** WEP has serious design flaws in how it uses its keys, so its keys can be recovered quickly from captured traffic. WPA2 with AES or WPA3 should be used instead.

**Why the other options are wrong:**
- **A.** WPA3 is the current recommended option.
- **B.** WPA2 with AES is still widely accepted.
- **D.** Enterprise mode with personal logins is strong.

---

#### EL-I-CN-03-0264
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Wireless modes
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** Phones and laptops in an office all connect through ceiling access points to reach each other and the internet. What is this Wi-Fi mode called?

**A.** Infrastructure mode
**B.** Ad hoc peer mode
**C.** Monitor only mode
**D.** Wireless bridge mode

**Answer:** A

**Explanation:** In infrastructure mode, every device associates with an access point, which relays traffic. Ad hoc mode connects devices directly without an access point.

**Why the other options are wrong:**
- **B.** In ad hoc mode devices connect directly to each other.
- **C.** Monitor mode only listens to traffic.
- **D.** Bridge mode joins two networks.

---

#### EL-I-CN-03-0265
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Ethernet MTU
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** What is the largest payload a standard Ethernet frame can carry?

**A.** 64 bytes
**B.** 512 bytes
**C.** 65,535 bytes
**D.** 1,500 bytes

**Answer:** D

**Explanation:** Standard Ethernet carries up to 1,500 bytes of payload, called the MTU. Larger IP packets must be fragmented or avoided with path MTU discovery.

**Why the other options are wrong:**
- **A.** That is the minimum frame size.
- **B.** That is the minimum frame size in bits, not the payload limit.
- **C.** That is the maximum size of an IPv4 packet.

---

#### EL-I-CN-03-0266
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Collision and broadcast domains
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** Router R has two interfaces. Interface 1 connects to switch S1, which has 10 PCs. Interface 2 connects to switch S2, which has 4 PCs and one hub; the hub has 5 PCs. There are no VLANs. How many collision domains and broadcast domains are there?

**A.** 21 collision domains, 2 broadcast domains
**B.** 15 collision domains, 2 broadcast domains
**C.** 17 collision domains, 1 broadcast domain
**D.** 17 collision domains, 2 broadcast domains

**Answer:** D

**Explanation:** S1 has 10 PC ports plus its uplink to R: 11. S2 has 4 PC ports, 1 hub port and its uplink: 6. Total 17 collision domains. The router separates 2 broadcast domains.

**Why the other options are wrong:**
- **A.** PCs on the hub share one collision domain.
- **B.** The links from R to each switch are also collision domains.
- **C.** Each router interface is its own broadcast domain.

---

#### EL-I-CN-03-0267
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** VLANs and broadcast domains
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A 48 port switch is split into VLAN 10, VLAN 20 and VLAN 30, with no routing between them. How many broadcast domains does the switch now have?

**A.** 1
**B.** 48
**C.** 3
**D.** 51

**Answer:** C

**Explanation:** Each VLAN is a separate broadcast domain. A broadcast in VLAN 20 reaches only VLAN 20 ports, so there are 3.

**Why the other options are wrong:**
- **A.** VLANs split the switch into separate broadcast domains.
- **B.** Ports in the same VLAN share one broadcast domain.
- **D.** Collision and broadcast domains should not be added together.

---

#### EL-I-CN-03-0268
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Switch learning trace
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A new switch has an empty MAC table. A is on port 1, B on port 2 and C on port 3. Three frames are sent in order: A to B, then B to A, then C to B. Which frames are flooded?

**A.** The first and third frames
**B.** Only the first frame
**C.** All three frames
**D.** The first and second frames

**Answer:** B

**Explanation:** Frame 1: B is unknown, so it is flooded, and A is learned on port 1. Frame 2: A is known, so it goes to port 1, and B is learned on port 2. Frame 3: B is known, so it goes to port 2.

**Why the other options are wrong:**
- **A.** B was learned from the second frame, so the third goes only to port 2.
- **C.** The table fills as frames arrive, so later frames are not flooded.
- **D.** A was learned from the first frame, so the second goes only to port 1.

---

#### EL-I-CN-03-0269
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Channel planning
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** Three 2.4 GHz access points cover neighbouring rooms in a hostel. Which channel plan avoids overlap between them?

**A.** Channels 1, 6 and 11
**B.** Channels 1, 2 and 3
**C.** Channel 6 on all three
**D.** Channels 1, 5 and 9

**Answer:** A

**Explanation:** In 2.4 GHz, 20 MHz channels need to be 5 numbers apart to avoid overlap. Channels 1, 6 and 11 are the only three that do not overlap.

**Why the other options are wrong:**
- **B.** Neighbouring channels overlap heavily.
- **C.** The same channel makes them share and interfere.
- **D.** Channels 4 apart still overlap partly.

---

#### EL-I-CN-03-0270
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Choosing a capture method
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** An admin needs to capture traffic between two servers on the same switch, from a laptop on a third port. Which method works, and what is its limit?

**A.** Plug in and capture normally; the switch sends all frames
**B.** Port mirroring to the laptop; busy links may drop copies
**C.** A ping sweep from the laptop; it shows the servers' traffic
**D.** A path tracer; it records every frame between the servers

**Answer:** B

**Explanation:** A switch sends unicast frames only to the right port, so a laptop sees nothing by default. Port mirroring copies the servers' frames to the laptop's port for capture. If the mirrored traffic exceeds that port's speed, some copies are lost.

**Why the other options are wrong:**
- **A.** A switch forwards frames only to the destination port.
- **C.** Ping only tests reachability.
- **D.** A path tracer shows hops, not frames.

---

#### EL-I-CN-03-0271
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Checking AI generated VLAN plans
- **Level:** Apply
- **GA:** GA5
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** An AI tool drafted a VLAN plan: finance PCs in VLAN 10 and the finance printer in VLAN 20, with no routing between VLANs. What happens when finance staff print?

**A.** Printing fails, as the printer is in another VLAN
**B.** Printing works, since VLANs only affect broadcasts
**C.** Printing works, but only through Wi-Fi
**D.** Printing is slow but still works

**Answer:** A

**Explanation:** Different VLANs are separate networks. Without a router or layer 3 switch between them, a finance PC cannot reach the printer. The plan should put the printer in VLAN 10 or add routing with suitable rules.

**Why the other options are wrong:**
- **B.** Unicast traffic is also kept within each VLAN.
- **C.** The issue is the VLAN split, not the medium.
- **D.** Without routing, no traffic crosses at all.

---

#### EL-I-CN-03-0272
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Choosing a monitoring tool
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** The IT head wants a graph of how busy each switch uplink is over the past month. Which class of tool fits, and what is its main limit?

**A.** A packet analyser on one PC; it sees every uplink at once
**B.** A cable tester; it graphs traffic on each uplink
**C.** Polling port counters; it averages away short bursts
**D.** A ping monitor; it shows how full each uplink is

**Answer:** C

**Explanation:** Network monitoring systems poll each switch's interface counters, often with SNMP, and graph the averages. Because samples are averaged over minutes, a burst lasting a few seconds that fills a link may not show.

**Why the other options are wrong:**
- **A.** A single PC sees only the traffic reaching its own port.
- **B.** A cable tester checks the cable, not traffic.
- **D.** Ping shows reachability and delay, not utilisation.

---

#### EL-I-CN-03-0273
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Reviewing AI generated code
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Hard

**Question:** An AI assistant wrote this MAC learning logic for a switch simulator. Which fix makes it behave like a real switch?

```python
table = {}
def on_frame(src, dst, in_port, ports):
    table[dst] = in_port
    if src in table:
        return [table[src]]
    return [p for p in ports if p != in_port]
```

**A.** Learn table[src] and look up dst
**B.** Flood every frame, so no table is needed
**C.** Also send each frame back out of its arrival port
**D.** Clear the table after every frame

**Answer:** A

**Explanation:** A switch learns the source address on the arrival port, then looks up the destination to choose where to send. The code does both backwards. With the fix, known destinations go to one port and unknown ones are flooded.

**Why the other options are wrong:**
- **B.** That turns the switch into a hub.
- **C.** A switch never sends a frame back where it came from.
- **D.** The table must persist to be useful.

---

#### EL-I-CN-03-0274
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Choosing a DHCP protection feature
- **Level:** Apply
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** A student keeps plugging a home router into a lab socket, and lab PCs get wrong addresses from it. Which switch feature stops this, and what must be set up for it to work?

**A.** Port mirroring, with the student's port as the copy target
**B.** DHCP snooping, with the real server's uplink as trusted
**C.** Spanning tree, with every port set to blocking
**D.** A larger MAC table, with ageing turned off

**Answer:** B

**Explanation:** DHCP snooping drops DHCP server replies arriving on untrusted ports. The uplink towards the real DHCP server must be marked trusted, or legitimate offers will be dropped as well.

**Why the other options are wrong:**
- **A.** Mirroring copies traffic but blocks nothing.
- **C.** Spanning tree prevents loops, not rogue servers.
- **D.** The table size does not affect DHCP offers.

---

#### EL-I-CN-03-0275
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** MAC flooding attack
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** An attacker floods a switch with frames from thousands of fake source MAC addresses. Soon the attacker's laptop starts receiving traffic meant for other PCs. Why?

**A.** The switch crashes and turns into a router
**B.** The fake addresses change other PCs' IP addresses
**C.** The full table makes the switch flood unknown frames
**D.** The attacker's port gains a higher priority

**Answer:** C

**Explanation:** Once the MAC table is full, the switch cannot learn real addresses and floods frames for unknown destinations to every port, like a hub. The attacker can then capture other users' traffic. Port security limits how many addresses a port can learn.

**Why the other options are wrong:**
- **A.** Switches do not change into routers.
- **B.** MAC flooding does not touch IP settings.
- **D.** Switch ports have no such priority for unicast delivery.

---

#### EL-I-CN-03-0276
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Exposed terminal problem
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** Laptop B wants to send to access point A. Laptop C, nearby, is sending to access point D on the far side of C. B hears C and waits, even though its frame would not disturb reception at A. What is this?

**A.** The hidden terminal problem
**B.** The exposed terminal problem
**C.** A broadcast storm
**D.** Jitter

**Answer:** B

**Explanation:** B senses C's signal and defers, but C's receiver D is away from B and A is out of C's range, so both could send at once. Carrier sensing at the sender makes B wait for no reason, which wastes capacity.

**Why the other options are wrong:**
- **A.** Hidden terminals cannot hear each other; here B hears C.
- **C.** No frames are looping endlessly.
- **D.** Jitter is uneven delay between packets.

---

#### EL-I-CN-03-0277
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Wi-Fi throughput
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A laptop shows a 300 Mbps Wi-Fi link rate, yet a large file copy reaches only about 120 Mbps with no other users. What best explains the gap?

**A.** Shared air time, ACKs and back off overheads
**B.** The file is compressed during the copy
**C.** The access point limits each user to 40% by law
**D.** The laptop's CPU cannot process 300 Mbps of data

**Answer:** A

**Explanation:** Wi-Fi sends one way at a time on a shared channel. Every frame has waiting, preamble and ACK overhead, and back off adds idle time. Real throughput is often well under half the link rate.

**Why the other options are wrong:**
- **B.** Compression would raise, not lower, the apparent rate.
- **C.** There is no such legal limit.
- **D.** CPUs easily handle these rates.

---

#### EL-I-CN-03-0278
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** VLAN membership
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** PC1 (10.1.1.5/24) and PC2 (10.1.1.6/24) are on the same switch, but cannot ping each other. The switch shows PC1's port in VLAN 10 and PC2's port in VLAN 20. What is the cause?

**A.** Their IP addresses are in different subnets
**B.** The switch needs a router to forward any frame
**C.** The ping uses a blocked TCP port
**D.** Their ports are in different VLANs

**Answer:** D

**Explanation:** The IP settings would let them talk directly, but the switch keeps VLAN 10 and VLAN 20 apart. Putting both ports in the same VLAN fixes it.

**Why the other options are wrong:**
- **A.** Both are in 10.1.1.0/24.
- **B.** Hosts in one VLAN talk without a router.
- **C.** Ping uses ICMP, not TCP.

---

#### EL-I-CN-03-0279
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Trunk configuration
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** Switches A and B are joined by a trunk. Users in VLAN 10 can reach each other across the two switches, but users in VLAN 30 cannot, even though VLAN 30 exists on both switches. What is the likely fault?

**A.** VLAN 30 needs its own hub between the switches
**B.** Spanning tree has blocked all VLANs on the trunk
**C.** VLAN 30 users have duplicate MAC addresses
**D.** VLAN 30 is not allowed on the trunk

**Answer:** D

**Explanation:** A trunk carries only the VLANs on its allowed list. If VLAN 30 was left off, its tagged frames are dropped at the trunk while VLAN 10 keeps working.

**Why the other options are wrong:**
- **A.** Hubs do not carry VLAN tags.
- **B.** VLAN 10 works, so the trunk is forwarding.
- **C.** A duplicate MAC would not break a whole VLAN.

---

#### EL-I-CN-03-0280
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Duplex mismatch
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** After a new server is installed, its link works but file copies are very slow. The switch port shows many late collisions, and the server's card shows CRC errors. What is the most likely cause?

**A.** A broadcast storm across the network
**B.** A wrong default gateway on the server
**C.** An expired DHCP lease on the server
**D.** A duplex mismatch on the server link

**Answer:** D

**Explanation:** If one side runs full duplex and the other half duplex, the full duplex side sends at will. The half duplex side sees this as collisions, often late ones, and frames are damaged. Matching the duplex settings, usually both on auto, fixes it.

**Why the other options are wrong:**
- **A.** A storm affects everyone, not one link.
- **B.** A gateway fault blocks traffic; it does not cause collisions.
- **C.** Lease problems do not cause collisions or CRC errors.

---

#### EL-I-CN-03-0281
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Slow Wi-Fi clients
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** Ten laptops near an access point each connect at 300 Mbps. When an old phone at the edge of coverage joins at 6 Mbps and downloads, all the laptops slow down sharply. Why?

**A.** The phone changes the access point's channel
**B.** The slow phone uses much more air time per frame
**C.** The phone's frames are encrypted more heavily
**D.** The laptops drop to 6 Mbps to match the phone

**Answer:** B

**Explanation:** Wi-Fi gives stations similar chances to send frames. A frame at 6 Mbps takes about 50 times longer on air than at 300 Mbps, so the slow phone holds the channel for most of the time.

**Why the other options are wrong:**
- **A.** Clients do not change the access point's channel.
- **C.** All clients use the same encryption.
- **D.** Each client keeps its own rate.

---

#### EL-I-CN-03-0282
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Spanning tree blocking
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A building switch has two uplinks to the core switch. Monitoring shows traffic on one uplink and none on the other, and nothing is broken. What is the most likely reason?

**A.** Spanning tree is blocking one uplink to prevent a loop
**B.** The idle uplink cable is faulty
**C.** The core switch is a hub that ignores one port
**D.** The idle uplink is reserved for broadcasts only

**Answer:** A

**Explanation:** Two active paths between the same switches would form a loop. Spanning tree keeps one forwarding and blocks the other, which takes over if the first fails.

**Why the other options are wrong:**
- **B.** Nothing is broken; the port is up but blocked.
- **C.** Hubs do not block ports.
- **D.** Spanning tree blocks all traffic on that port.

---

#### EL-I-CN-03-0283
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Wireless design for dense rooms
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A lecture hall holds 300 students with laptops and phones. The plan is one powerful access point at the front. Which design is better?

**A.** One access point set to its maximum transmit power
**B.** Several lower power access points on separate channels
**C.** One access point on 2.4 GHz for longer range
**D.** Turn off encryption to reduce overhead

**Answer:** B

**Explanation:** Every client on one access point shares its air time. Several access points on separate, non overlapping channels, ideally 5 GHz, split the users into smaller groups. Lower power keeps each cell small so they do not interfere.

**Why the other options are wrong:**
- **A.** Power helps range, not the number of users sharing one channel.
- **C.** Range is not the problem; air time per user is.
- **D.** Security must stay on, and it is not the bottleneck.

---

#### EL-I-CN-03-0284
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Using redundant uplinks
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Hard

**Question:** A building switch has two 1 Gbps uplinks to the core, and spanning tree blocks one. The uplink is often full at peak times. Which change uses both links and keeps redundancy?

**A.** Turn off spanning tree so both links forward
**B.** Remove the second link to simplify the design
**C.** Replace the switch with a hub
**D.** Bundle both links into one aggregated link

**Answer:** D

**Explanation:** Link aggregation joins the two links into one logical 2 Gbps link. Spanning tree sees one link, so there is no loop, and if one cable fails the other keeps working.

**Why the other options are wrong:**
- **A.** Without spanning tree or aggregation, the two links form a loop.
- **B.** That loses redundancy and adds no capacity.
- **C.** A hub reduces capacity and adds no redundancy.

---

#### EL-I-CN-03-0285
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Staff Wi-Fi security
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Secure engineering
- **Difficulty:** Easy

**Question:** A university wants Wi-Fi for 800 staff, so that access can be removed when someone leaves. Which option fits best?

**A.** WPA2 with one shared password for all staff
**B.** An open network with a hidden SSID
**C.** WPA2 or WPA3 Enterprise with personal logins
**D.** WEP with a long key

**Answer:** C

**Explanation:** Enterprise mode authenticates each person against a central directory. Disabling one account removes that person's access, and each user gets separate session keys.

**Why the other options are wrong:**
- **A.** A shared password cannot be withdrawn from one person.
- **B.** Hidden SSIDs are easy to find and give no encryption.
- **D.** WEP can be cracked quickly.

---

#### EL-I-CN-03-0286
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Judging AI advice on VLANs
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Software and system design
- **Difficulty:** Easy

**Question:** An AI assistant suggests putting all 2,000 devices on a campus into one VLAN and one subnet "to keep things simple". What is the best judgement?

**A.** Good, since fewer VLANs always means faster traffic
**B.** Good, since switches cannot handle many VLANs
**C.** Poor, since one VLAN can hold at most 24 devices
**D.** Poor: one huge broadcast domain, with no separation

**Answer:** D

**Explanation:** Every broadcast would reach all 2,000 devices, and any fault or attack could spread across the whole campus. Splitting by department or building limits broadcasts and allows access rules between groups.

**Why the other options are wrong:**
- **A.** Large broadcast domains waste capacity on broadcasts.
- **B.** Switches handle many VLANs easily.
- **C.** VLANs have no such small limit.

---

#### EL-I-CN-03-0287
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Judging AI channel plans
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** An AI assistant suggests setting every access point in a hostel to the same 2.4 GHz channel "so phones roam smoothly". What is the best judgement?

**A.** Good, since roaming needs one shared channel
**B.** Good, since one channel doubles the capacity
**C.** Poor: they would interfere; use separate channels
**D.** Poor, since 2.4 GHz has only one channel

**Answer:** C

**Explanation:** Access points on one channel compete for the same air time, so the whole floor shares one channel's capacity. Plan channels 1, 6 and 11 on 2.4 GHz, or use 5 GHz, where many more channels exist.

**Why the other options are wrong:**
- **A.** Roaming works across different channels.
- **B.** Sharing one channel divides capacity.
- **D.** 2.4 GHz has several channels, three non overlapping.

---

#### EL-I-CN-03-0288
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Judging AI security advice
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** An AI assistant says that MAC address filtering is enough to secure a clinic's Wi-Fi, so encryption can be left off. What is the best judgement?

**A.** Correct, since MAC addresses cannot be changed
**B.** Wrong: MACs are easy to copy, and traffic is exposed
**C.** Correct, if the SSID is also hidden
**D.** Wrong, since Wi-Fi devices have no MAC addresses

**Answer:** B

**Explanation:** An attacker can watch the air, note an allowed MAC and copy it. Without encryption, patient data can also be read by anyone nearby. Use WPA2 or WPA3, ideally Enterprise.

**Why the other options are wrong:**
- **A.** MAC addresses can be changed in software.
- **C.** Hidden SSIDs are easy to discover.
- **D.** Every Wi-Fi device has a MAC address.

---

#### EL-I-CN-03-0289
- **Course:** Computer Networks
- **Subtopic:** 3. Switching, LANs, wireless
- **Topic:** Judging AI switch designs
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Secure engineering
- **Difficulty:** Hard

**Question:** An AI assistant suggests configuring every user port in a building as a trunk carrying all VLANs, "so any device works anywhere". What is the best judgement?

**A.** Good, since trunks block broadcast traffic
**B.** Risky: users could reach VLANs they should not
**C.** Good, since PCs cannot send VLAN tags
**D.** Risky, since trunks cannot carry untagged traffic

**Answer:** B

**Explanation:** A user device on a trunk can tag its frames with any allowed VLAN and reach networks such as finance or management. User ports should be access ports in a single VLAN, with trunks only between switches.

**Why the other options are wrong:**
- **A.** Trunks carry broadcasts for every VLAN they allow.
- **C.** PCs can be set to send tagged frames.
- **D.** Trunks can carry untagged traffic in a native VLAN.

---

# END OF PART 3
