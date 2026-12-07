# EchoLens NSCT Prep: Core Bank CN, Part 5 (Wave 1): subtopic 5

**Course:** Computer Networks (CN)
**Wave:** 1
**Holds:** new items for subtopic 5 (Subnetting and CIDR)
**Seeding:** upsert by `item_id`, `set_type = 'bank'`, `wave = 1`.

## Self-check

- **Items in this part:** 39, from `0325` to `0363` with no gaps, all in subtopic 5.
- **Style:** 0 em dashes, 0 banned phrases, 0 code blocks over 15 lines (2 code blocks in this part), 0 long keys (no key is more than 15% longer than the longest distractor).
- **Running totals, wave 1 so far (existing B items + new items in parts 2 to 5):**

| Subtopic | U | Ap | An | E | Wave 1 so far (B + new) | Wave 1 plan | Whole bank target (U, Ap, An, E) |
|---|---|---|---|---|---|---|---|
| 1 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 32, 28 (144) |
| 2 | 12 | 13 | 10 | 8 | 43 | 43 | 40, 44, 32, 28 (144) |
| 3 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 31, 29 (144) |
| 4 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 31, 29 (144) |
| 5 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 31, 29 (144) |

- Each subtopic's level split matches its wave 1 plan in Part 1, and all its items are used in the Part 9 rosters.

---

#### EL-I-CN-05-0325
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Subnet masks
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** What job does the subnet mask do in a host's IP settings?

**A.** It encrypts the IP address on the network
**B.** It shows which bits are network and which host
**C.** It hides the host from other subnets
**D.** It sets the order in which packets are sent

**Answer:** B

**Explanation:** The 1 bits of the mask cover the network part and the 0 bits the host part. A host uses this to decide whether a destination is on its own subnet or must go through the gateway.

**Why the other options are wrong:**
- **A.** Masks do not encrypt anything.
- **C.** Masks do not hide hosts.
- **D.** Masks have no effect on packet order.

---

#### EL-I-CN-05-0326
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Reserved addresses
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** Why can a host never be given the first or the last address of an IPv4 subnet?

**A.** They are reserved for the DNS and DHCP servers
**B.** They are kept spare in case a host fails
**C.** They are used only for IPv6 traffic
**D.** They are the network and broadcast addresses

**Answer:** D

**Explanation:** The all zeros host part names the subnet itself, and the all ones host part is the broadcast address. That is why usable hosts are 2 to the power of the host bits, minus 2.

**Why the other options are wrong:**
- **A.** Servers can use any ordinary host address.
- **B.** There is no such spare rule.
- **C.** IPv6 has its own addresses.

---

#### EL-I-CN-05-0327
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** CIDR
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** What was the main improvement of CIDR over classful addressing?

**A.** Addresses grew from 32 bits to 128 bits
**B.** Every network got exactly 256 addresses
**C.** Any prefix length, so blocks fit real needs
**D.** Routers stopped using masks completely

**Answer:** C

**Explanation:** Classful addressing gave blocks of only 256, 65,536 or about 16.7 million addresses, which wasted space. CIDR allows any prefix, such as /22, so an organisation can get a block close to its size.

**Why the other options are wrong:**
- **A.** That is IPv6, not CIDR.
- **B.** That would be even more rigid.
- **D.** CIDR depends on explicit prefix lengths.

---

#### EL-I-CN-05-0328
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Point to point subnets
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** Why is a /30 often used for a link between two routers?

**A.** It gives 30 usable addresses for later growth
**B.** It gives exactly 2 usable addresses, one per router
**C.** It is the only prefix routers accept
**D.** It removes the need for a broadcast address

**Answer:** B

**Explanation:** A /30 has 4 addresses: network, two hosts and broadcast. That is exactly what a two router link needs, so little space is wasted.

**Why the other options are wrong:**
- **A.** A /30 has only 4 addresses in total.
- **C.** Routers accept many prefix lengths.
- **D.** A /30 still has a broadcast address.

---

#### EL-I-CN-05-0329
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** VLSM
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** What does variable length subnet masking (VLSM) allow inside one address block?

**A.** Subnets of different sizes to fit each need
**B.** Every subnet must use the same mask
**C.** Masks can change on their own at run time
**D.** IPv4 and IPv6 can share one subnet mask

**Answer:** A

**Explanation:** With VLSM, a /24 can be split into, say, one /25, one /26 and several /30s. Each subnet gets roughly the size it needs, which saves address space.

**Why the other options are wrong:**
- **B.** That is fixed length subnetting.
- **C.** Masks are set in the configuration.
- **D.** The two protocols use separate prefixes.

---

#### EL-I-CN-05-0330
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Route summarisation
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A regional router advertises one route, 10.8.0.0/16, instead of 64 separate /22 routes for its branches. What is the main benefit?

**A.** Every branch gets more host addresses
**B.** Smaller routing tables and fewer updates
**C.** Traffic is encrypted between branches
**D.** Broadcasts can now cross between branches

**Answer:** B

**Explanation:** A summary route stands for many smaller ones. Other routers store one entry, and a change inside the region does not have to be advertised everywhere.

**Why the other options are wrong:**
- **A.** Summarising does not change the branch subnets.
- **C.** Summaries have nothing to do with encryption.
- **D.** Routers still block broadcasts.

---

#### EL-I-CN-05-0331
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Prefix length
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** Moving from a /24 to a /26 inside the same block has what effect?

**A.** More subnets, each with fewer hosts
**B.** Fewer subnets, each with more hosts
**C.** The same subnets with more hosts each
**D.** No change, since only the mask label changes

**Answer:** A

**Explanation:** A longer prefix moves bits from the host part to the network part. /26 gives 4 subnets of 62 usable hosts from a /24, instead of one subnet of 254.

**Why the other options are wrong:**
- **B.** That is the effect of a shorter prefix.
- **C.** Host bits are fewer, not more.
- **D.** Two host bits move into the network part.

---

#### EL-I-CN-05-0332
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Borrowing bits
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** Each time one extra bit is borrowed from the host part for subnetting, what happens?

**A.** The number of subnets grows by exactly one
**B.** The hosts in each subnet double in number
**C.** Both the subnets and the hosts double
**D.** Subnets double and each subnet halves in size

**Answer:** D

**Explanation:** The total number of addresses is fixed. One more network bit means twice as many subnets, and one fewer host bit means each subnet is half the size.

**Why the other options are wrong:**
- **A.** Each bit doubles, not adds one.
- **B.** Host bits are lost, so hosts halve.
- **C.** The total number of addresses stays fixed.

---

#### EL-I-CN-05-0333
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Supernetting
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** An ISP has 4 adjacent /24 blocks and announces them as a single /22. What is this called?

**A.** Subnetting into smaller blocks
**B.** Packet fragmentation
**C.** Network address translation
**D.** Supernetting, or route aggregation

**Answer:** D

**Explanation:** Combining contiguous blocks into one shorter prefix is supernetting. It works only when the blocks are adjacent and line up on the larger block's boundary.

**Why the other options are wrong:**
- **A.** Subnetting splits a block into smaller ones.
- **B.** Fragmentation splits packets, not address blocks.
- **C.** NAT rewrites addresses in packets.

---

#### EL-I-CN-05-0334
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** IPv6 subnet size
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** What prefix length is normally used for an IPv6 LAN subnet?

**A.** /24
**B.** /128
**C.** /64
**D.** /48

**Answer:** C

**Explanation:** IPv6 LANs normally use /64, so the last 64 bits form the interface ID. Automatic address configuration depends on this size.

**Why the other options are wrong:**
- **A.** /24 is a common IPv4 LAN size.
- **B.** A /128 is a single address.
- **D.** A /48 is a typical site allocation holding many /64s.

---

#### EL-I-CN-05-0335
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Reasons to subnet
- **Level:** Understand
- **GA:** GA2
- **Competency:** Software and system design
- **Difficulty:** Easy

**Question:** A college splits its one large network into separate subnets for labs, offices and servers. Which is a main reason?

**A.** Subnets make every cable carry more data per second
**B.** Smaller broadcast domains and rules between groups
**C.** Subnets remove the need for routers
**D.** Subnets give each PC a public address

**Answer:** B

**Explanation:** Subnetting limits how far broadcasts travel and puts groups in separate networks. Routers or firewalls between subnets can then enforce rules, for example keeping student labs away from servers.

**Why the other options are wrong:**
- **A.** Subnetting does not change link speed.
- **C.** Traffic between subnets needs routing.
- **D.** Subnetting a private block keeps addresses private.

---

#### EL-I-CN-05-0336
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Block boundaries
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** Why can a /27 subnet start at 192.168.7.64 but not at 192.168.7.70?

**A.** Addresses ending in 70 are reserved for routers
**B.** A /27 can start only at .0
**C.** The mask must change for .70 to work
**D.** It must start at a multiple of the block size

**Answer:** D

**Explanation:** A /27 has a block size of 32, so subnets start at .0, .32, .64, .96 and so on. .70 lies inside the .64 block, so it is a host address, not a network address.

**Why the other options are wrong:**
- **A.** No such reservation exists.
- **B.** A /24 holds 8 /27s, each with its own start.
- **C.** The block boundary rule is the issue.

---

#### EL-I-CN-05-0337
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Broadcast addresses
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** What is the broadcast address of the subnet that holds 10.20.30.130/26?

**A.** 10.20.30.191
**B.** 10.20.30.127
**C.** 10.20.30.255
**D.** 10.20.30.159

**Answer:** A

**Explanation:** /26 has a block size of 64: .0, .64, .128, .192. 130 falls in the block from .128 to .191, so the broadcast address is 10.20.30.191.

**Why the other options are wrong:**
- **B.** That is the end of the previous block.
- **C.** That would be a /24.
- **D.** That would be a /27.

---

#### EL-I-CN-05-0338
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Prefix to mask
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** Which dotted decimal mask matches a /20 prefix?

**A.** 255.255.224.0
**B.** 255.255.248.0
**C.** 255.240.0.0
**D.** 255.255.240.0

**Answer:** D

**Explanation:** /20 means 8 + 8 + 4 one bits. The third octet has 4 one bits: 11110000, which is 240. So the mask is 255.255.240.0.

**Why the other options are wrong:**
- **A.** That is a /19.
- **B.** That is a /21.
- **C.** That is a /12.

---

#### EL-I-CN-05-0339
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Usable hosts
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** How many usable host addresses does a /21 subnet have?

**A.** 2,048
**B.** 1,022
**C.** 4,094
**D.** 2,046

**Answer:** D

**Explanation:** /21 leaves 11 host bits. 2¹¹ = 2,048 addresses, minus 2 reserved, gives 2,046 usable hosts.

**Why the other options are wrong:**
- **A.** This forgets the network and broadcast addresses.
- **B.** That is a /22.
- **C.** That is a /20.

---

#### EL-I-CN-05-0340
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Counting subnets
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** An admin splits 172.21.4.0/25 into /28 subnets. How many /28s are there?

**A.** 8
**B.** 3
**C.** 16
**D.** 14

**Answer:** A

**Explanation:** Going from /25 to /28 borrows 3 bits, giving 2³ = 8 subnets of 16 addresses each, which together fill the 128 addresses of the /25.

**Why the other options are wrong:**
- **B.** 3 is the number of bits borrowed, not subnets.
- **C.** That would be the count from a full /24.
- **D.** That is the usable host count of one /28.

---

#### EL-I-CN-05-0341
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** VLSM allocation
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** The block 172.18.0.0/24 is divided with VLSM, largest subnet first: 100 hosts, then 50 hosts, then 20 hosts, each placed straight after the previous one. What is the network address of the 20 host subnet?

**A.** 172.18.0.160/27
**B.** 172.18.0.224/27
**C.** 172.18.0.128/27
**D.** 172.18.0.192/27

**Answer:** D

**Explanation:** 100 hosts need a /25: .0 to .127. 50 hosts need a /26: .128 to .191. 20 hosts need a /27: it starts at .192 and runs to .223.

**Why the other options are wrong:**
- **A.** The 50 host subnet is a /26 and runs to .191.
- **B.** .192 is free, so the subnet starts there.
- **C.** .128 is taken by the 50 host subnet.

---

#### EL-I-CN-05-0342
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Route summarisation
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A branch router holds 10.4.8.0/24, 10.4.9.0/24, 10.4.10.0/24 and 10.4.11.0/24. Which single route covers exactly these four networks?

**A.** 10.4.8.0/23
**B.** 10.4.0.0/20
**C.** 10.4.8.0/21
**D.** 10.4.8.0/22

**Answer:** D

**Explanation:** Four /24s need 2 fewer prefix bits: /22. The block starts at a multiple of 4 in the third octet, and 8 is one, so 10.4.8.0/22 covers 10.4.8.0 to 10.4.11.255.

**Why the other options are wrong:**
- **A.** A /23 covers only 10.4.8 and 10.4.9.
- **B.** A /20 covers sixteen /24s, far more than four.
- **C.** A /21 covers eight /24s, up to 10.4.15.

---

#### EL-I-CN-05-0343
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Reviewing AI generated code
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Easy

**Question:** An AI assistant wrote this helper for a subnet planning sheet. What does it return for a /29, and what should it return?

```python
def usable_hosts(prefix):
    return 2 ** (32 - prefix)
```

**A.** It returns 6, which is already correct
**B.** It returns 29, but it should return 3
**C.** It returns 8, but a /29 has 6 usable hosts
**D.** It returns 8, which is already correct

**Answer:** C

**Explanation:** 2 ** (32 − 29) = 8 addresses in total. Two are the network and broadcast addresses, so the helper should subtract 2 for usable hosts.

**Why the other options are wrong:**
- **A.** The function does not subtract anything.
- **B.** The function computes a power of 2, not the prefix.
- **D.** The network and broadcast addresses cannot be used.

---

#### EL-I-CN-05-0344
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Checking AI claims on overlap
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** An AI tool says that 10.0.0.64/26 and 10.0.0.96/27 can be used on two different router interfaces because "they do not overlap". Which statement is correct?

**A.** They do not overlap, since the masks differ
**B.** They overlap only at the address .64
**C.** They overlap, as .96 to .127 is inside both
**D.** They do not overlap, since .96 is above .64

**Answer:** C

**Explanation:** 10.0.0.64/26 covers .64 to .127. 10.0.0.96/27 covers .96 to .127, which lies wholly inside the first. Overlapping subnets on two interfaces cause routing confusion.

**Why the other options are wrong:**
- **A.** Different masks can still cover shared addresses.
- **B.** The overlap is the whole .96 to .127 range.
- **D.** The /26 runs from .64 all the way to .127.

---

#### EL-I-CN-05-0345
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Checking AI generated tables
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** An AI tool listed the /27 subnets of 192.168.40.0/24 and gave the second subnet's network address as 192.168.40.30. What should it be?

**A.** 192.168.40.31
**B.** 192.168.40.33
**C.** 192.168.40.64
**D.** 192.168.40.32

**Answer:** D

**Explanation:** /27 blocks are 32 addresses: .0, .32, .64 and so on. The second subnet starts at .32. .30 is just a host inside the first subnet.

**Why the other options are wrong:**
- **A.** That is the broadcast address of the first subnet.
- **B.** That is the first usable host of the second subnet.
- **C.** That is the third subnet.

---

#### EL-I-CN-05-0346
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Reviewing AI generated code
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** An AI assistant wrote this function to return the last octet of a subnet's network address. For octet 77 with a /27, what does it return, and what is the fix?

```python
def net_last_octet(octet, prefix):
    block = 2 ** (32 - prefix)
    return octet // block
```

**A.** It returns 64, which is already correct
**B.** It returns 2; multiply it by block to get 64
**C.** It returns 77; use octet % block instead
**D.** It returns 32; add 32 more to get 64

**Answer:** B

**Explanation:** 77 divided by 32, rounded down, is 2, which is the number of the block, not its address. The network octet is 2 × 32 = 64, so the fix is to multiply the block number by the block size.

**Why the other options are wrong:**
- **A.** 77 divided by 32 gives 2, not 64.
- **C.** The function returns 2, and the remainder gives the offset.
- **D.** The function returns the block index, 2.

---

#### EL-I-CN-05-0347
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Judging prompts for subnet plans
- **Level:** Apply
- **GA:** GA5
- **Competency:** AI and ML practice
- **Difficulty:** Medium

**Question:** A technician asks an AI assistant: "Divide 10.50.0.0/22 into subnets for our five labs." Which missing detail matters most for a correct answer?

**A.** The brand of switch used in each lab
**B.** The colour code used on lab cables
**C.** Host counts for each lab, with growth
**D.** Whether the labs use Windows or Linux

**Answer:** C

**Explanation:** Subnet size depends on host counts. Without them, the AI can only guess, for example five equal subnets that may be too small for one lab and wasteful for another. Good prompts give sizes, growth and any reserved ranges.

**Why the other options are wrong:**
- **A.** Switch brand does not affect address sizing.
- **B.** Cabling colours do not affect the plan.
- **D.** The operating system does not change subnet size.

---

#### EL-I-CN-05-0348
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Mismatched masks
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** On one switch, host A is set to 10.0.0.14/27 and host B to 10.0.0.17/28. B can reach the internet, but A and B have trouble talking to each other. What is the cause?

**A.** A and B are in different /27 subnets
**B.** The masks differ, so B sees A as remote
**C.** A /28 cannot hold the host address .17
**D.** The switch cannot forward between masks

**Answer:** B

**Explanation:** A's /27 covers .0 to .31, so A treats B as local. B's /28 covers .16 to .31, so B treats A as remote and sends replies to its gateway. The traffic is asymmetric; the masks must match.

**Why the other options are wrong:**
- **A.** With /27, both are in .0 to .31.
- **C.** .17 is a valid host in .16 to .31.
- **D.** Switches do not read IP masks.

---

#### EL-I-CN-05-0349
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Overlapping interfaces
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** An engineer sets a router's first interface to 192.168.10.1/25 and its second interface to 192.168.10.65/26. The router refuses the second setting. Why?

**A.** A router cannot use two different masks
**B.** .65 is a broadcast address
**C.** The second subnet lies inside the first
**D.** The second interface needs a public address

**Answer:** C

**Explanation:** 192.168.10.0/25 covers .0 to .127, which includes all of 192.168.10.64/26. A router cannot have two interfaces in overlapping networks, because it would not know which one leads to those addresses.

**Why the other options are wrong:**
- **A.** Routers use many different masks.
- **B.** .65 is an ordinary host address.
- **D.** Private addresses are fine on router interfaces.

---

#### EL-I-CN-05-0350
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Summary routes
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** A regional router advertises the summary 10.1.0.0/16, but only 10.1.0.0 to 10.1.15.255 is actually in use, and the regional router has no default route. A host sends packets to 10.1.200.5. What happens?

**A.** They reach the regional router and are dropped
**B.** The packets are delivered to a random branch
**C.** Other routers reject the summary as invalid
**D.** The packets go straight to the internet

**Answer:** A

**Explanation:** The summary tells everyone to send all of 10.1.0.0/16 to the regional router. It has no specific route for 10.1.200.5, so it drops the packet. Over broad summaries attract traffic for unused space, so tighter summaries are better.

**Why the other options are wrong:**
- **B.** The router has no specific route to any branch for that address.
- **C.** A /16 summary is valid.
- **D.** The summary attracts them to the regional router.

---

#### EL-I-CN-05-0351
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Wasteful subnets
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A network uses a /24 for each of its 50 links between pairs of routers. About how many addresses are wasted on these links?

**A.** About 12,600
**B.** About 50
**C.** About 254
**D.** About 12,700

**Answer:** A

**Explanation:** Each /24 has 254 usable addresses, of which 2 are used, so 252 are wasted. 50 × 252 = 12,600. A /30 per link would waste almost nothing.

**Why the other options are wrong:**
- **B.** Each /24 wastes far more than one address.
- **C.** That is the waste on just one link.
- **D.** This counts all 254 usable addresses, but 2 per link are used.

---

#### EL-I-CN-05-0352
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Valid host addresses
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** Which of these can be assigned to a host on a /21 subnet?

**A.** 10.10.7.255/21
**B.** 10.10.8.0/21
**C.** 10.10.6.255/21
**D.** 10.10.15.255/21

**Answer:** C

**Explanation:** A /21 spans 8 values in the third octet: 10.10.0.0 to 10.10.7.255, then 10.10.8.0 to 10.10.15.255. 10.10.6.255 is in the middle of the first block, so it is an ordinary host even though it ends in .255.

**Why the other options are wrong:**
- **A.** It is the broadcast address of 10.10.0.0/21.
- **B.** It is the network address of 10.10.8.0/21.
- **D.** It is the broadcast address of 10.10.8.0/21.

---

#### EL-I-CN-05-0353
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Sizing for growth
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A department has 60 hosts on a /26 today and expects 70 hosts next year. What will go wrong if nothing changes?

**A.** A /26 has only 62 usable addresses
**B.** A /26 cannot hold more than 26 hosts
**C.** Nothing, since a /26 holds 126 hosts
**D.** The broadcast address will change to .127

**Answer:** A

**Explanation:** A /26 has 64 addresses and 62 usable hosts. 70 hosts need a /25, with 126 usable. Plans should allow for growth.

**Why the other options are wrong:**
- **B.** The number after the slash is the prefix length.
- **C.** That is a /25.
- **D.** The broadcast address is fixed by the subnet.

---

#### EL-I-CN-05-0354
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Block alignment
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** An admin types 192.168.3.0/23 for a new subnet and the router rejects it as a network address. Why?

**A.** A /23 can start only at 192.168.0.0
**B.** A /23 must start at an even third octet
**C.** The third octet cannot be 3 in any subnet
**D.** A /23 is too small for the 192.168 range

**Answer:** B

**Explanation:** A /23 covers two consecutive /24s, so it starts at 192.168.0.0, .2.0, .4.0 and so on. 192.168.3.0 is the second half of 192.168.2.0/23, not a network address.

**Why the other options are wrong:**
- **A.** /23 blocks start at every even third octet.
- **C.** 3 is fine as part of a host address.
- **D.** /23 fits easily in 192.168.0.0/16.

---

#### EL-I-CN-05-0355
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Aggregation limits
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** A router has routes for 192.168.1.0/24 and 192.168.2.0/24 only. Why can these not be summarised as one /23?

**A.** Routers cannot summarise /24 routes
**B.** They do not form one aligned /23 block
**C.** The two networks are not adjacent
**D.** Summaries must always be /16 or shorter

**Answer:** B

**Explanation:** The /23 blocks are 192.168.0.0 to 1.255 and 192.168.2.0 to 3.255. The two routes fall into different /23s. The smallest single summary is 192.168.0.0/22, which also covers .0 and .3.

**Why the other options are wrong:**
- **A.** Adjacent aligned /24s can be summarised.
- **C.** They are adjacent; the problem is alignment.
- **D.** Any prefix can be used for a summary.

---

#### EL-I-CN-05-0356
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Point to point links
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Easy

**Question:** A company is choosing subnets for 20 router to router links. Which choice fits best?

**A.** A /24 for each link
**B.** One /16 shared by all links
**C.** A /30 (or /31) for each link
**D.** A /29 for each link

**Answer:** C

**Explanation:** Each link has exactly two routers, so a /30 with 2 usable addresses fits. Where supported, /31 saves even the network and broadcast addresses.

**Why the other options are wrong:**
- **A.** A /24 wastes 252 addresses per link.
- **B.** One shared subnet would join all links into one network.
- **D.** A /29 gives 6 hosts where 2 are needed.

---

#### EL-I-CN-05-0357
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Summarisable address plans
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A university with five campuses is planning its address space. Which plan makes routing simplest as it grows?

**A.** Assign subnets to campuses in random order
**B.** Give each campus one contiguous, aligned block
**C.** Give every campus the same 10.0.0.0/16
**D.** Use public addresses for every lab

**Answer:** B

**Explanation:** If each campus has its own aligned block, such as 10.1.0.0/16 and 10.2.0.0/16, each can be advertised as one summary. New subnets inside a campus need no changes elsewhere.

**Why the other options are wrong:**
- **A.** Scattered subnets cannot be summarised.
- **C.** Overlapping addresses break routing between campuses.
- **D.** Public space is scarce and not needed internally.

---

#### EL-I-CN-05-0358
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Sizing a large subnet
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A hostel network must hold about 450 devices in one subnet behind one gateway. Which prefix fits best?

**A.** /24
**B.** /16
**C.** /23
**D.** /25

**Answer:** C

**Explanation:** A /23 gives 510 usable addresses, enough for 450 devices with some growth. Larger prefixes waste space and create a needlessly big broadcast domain.

**Why the other options are wrong:**
- **A.** A /24 holds only 254 hosts.
- **B.** A /16 holds over 65,000 hosts, far too many.
- **D.** A /25 holds only 126 hosts.

---

#### EL-I-CN-05-0359
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** VLSM against fixed sizes
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A site has one block, 192.168.20.0/23, and needs subnets for 200, 50, 10 and 2 hosts. Which approach fits best?

**A.** VLSM, sizing each subnet to its need
**B.** Four equal /25 subnets, one per need
**C.** One /23 subnet holding everything
**D.** Four equal /24 subnets, one per need

**Answer:** A

**Explanation:** VLSM fits the needs into the /23: a /24 for 200 hosts, a /26 for 50, a /28 for 10 and a /30 for 2, with space left over. Fixed sizes either fail or do not fit.

**Why the other options are wrong:**
- **B.** The 200 host subnet needs a /24.
- **C.** One subnet removes all separation.
- **D.** Four /24s need a /22, more than the block.

---

#### EL-I-CN-05-0360
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Planning for growth
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Easy

**Question:** A lab has 28 PCs today and is expected to double next year. Which subnet should it get now?

**A.** /27, since 30 addresses fit today
**B.** /28, to save addresses
**C.** /16, so it never needs changing
**D.** /26, to leave room to grow

**Answer:** D

**Explanation:** 56 PCs need a /26, which has 62 usable addresses. Re-addressing later causes downtime, so sizing for known growth now is better.

**Why the other options are wrong:**
- **A.** A /27 will not hold 56 PCs.
- **B.** A /28 holds only 14 hosts.
- **C.** A /16 is far bigger than needed.

---

#### EL-I-CN-05-0361
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Judging AI advice on address reuse
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** Two branch offices both use 192.168.1.0/24 and are about to be joined by a site to site VPN. An AI assistant says the VPN "will route between them automatically". What is the best judgement?

**A.** Wrong: overlapping subnets make routing ambiguous
**B.** Correct, since VPNs encrypt the addresses
**C.** Correct, since private ranges can always be reused
**D.** Wrong, since VPNs cannot carry private addresses

**Answer:** A

**Explanation:** A host in branch A cannot tell whether 192.168.1.20 is local or across the VPN. One branch should be renumbered, or NAT must be used across the tunnel.

**Why the other options are wrong:**
- **B.** Encryption does not fix duplicate addresses.
- **C.** Reuse fails once the networks must talk.
- **D.** VPNs carry private addresses all the time.

---

#### EL-I-CN-05-0362
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Judging AI subnet sizes
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A link joins one router and two firewalls, so it needs 3 host addresses. An AI assistant suggests a /30. What is the best judgement?

**A.** Correct, since a /30 has 30 host addresses
**B.** Correct, since a /30 has 4 host addresses
**C.** Too small: a /30 has 2 hosts; use a /29
**D.** Too small: use a /16 instead

**Answer:** C

**Explanation:** A /30 has only 2 usable addresses. A /29 gives 6 usable, enough for 3 devices with spare space.

**Why the other options are wrong:**
- **A.** The number after the slash is the prefix length.
- **B.** Two of the 4 are network and broadcast.
- **D.** A /16 is far bigger than needed.

---

#### EL-I-CN-05-0363
- **Course:** Computer Networks
- **Subtopic:** 5. Subnetting and CIDR
- **Topic:** Judging AI route summaries
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** A company uses only 10.20.0.0/16 and connects to a partner who uses parts of 10.0.0.0/8 elsewhere. An AI assistant suggests advertising 10.0.0.0/8 to the partner "to keep the table small". What is the best judgement?

**A.** Good, since shorter prefixes are always preferred
**B.** Good, since the partner will ignore unused parts
**C.** Unsafe: it claims addresses the company does not use
**D.** Unsafe, since /8 routes cannot be advertised

**Answer:** C

**Explanation:** Advertising 10.0.0.0/8 tells the partner to send all 10.x traffic it has no better route for to this company, including networks the company does not own. It should advertise only 10.20.0.0/16.

**Why the other options are wrong:**
- **A.** Longest match still applies, and over broad routes mislead.
- **B.** The partner's routers may send traffic there.
- **D.** Any prefix can be advertised; the problem is accuracy.

---

# END OF PART 5
