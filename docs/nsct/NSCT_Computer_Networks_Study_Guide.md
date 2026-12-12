# NSCT Computer Networks: Complete Preparation Guide

A simple-language study guide for the HEC NSCT test. Every topic has: **big idea → key concepts → real-life analogy → worked examples**. A master formula and fact sheet is at the end.

## Course Map

| # | Topic |
|---|-------|
| 1 | IP addressing and subnetting |
| 2 | Network models and layers |
| 3 | Physical and data link layers |
| 4 | Switching and LANs |
| 5 | Wireless networks |
| 6 | IPv4 and IPv6 |
| 7 | Routing protocols |
| 8 | TCP and UDP |
| 9 | Flow and congestion control |
| 10 | Application layer protocols |
| 11 | Performance calculations |

> **How the topics connect:** Topic 2 gives you the map (layers). Topics 3, 4, 5 are the *bottom* of the map (wires, frames, switches, Wi-Fi). Topics 1, 6, 7 are the *middle* (addresses and routes). Topics 8, 9 are the *transport* (reliable delivery). Topic 10 is the *top* (apps you use). Topic 11 gives you the maths to measure all of it.

---

# 1. IP Addressing and Subnetting

## 1.1 The Big Idea
Every device on a network needs an **address** so data knows where to go. An **IP address** is like a **postal address** for your device. **Subnetting** is the art of cutting a big network into smaller, well-organised neighbourhoods.

### Analogy: Postal address
`House No. 12, Street 5, Sector F-8, Islamabad`
- *Network part* = city + sector + street (identifies the neighbourhood).
- *Host part* = house number (identifies the device inside that neighbourhood).

An IP address is also split into a **network part** and a **host part**.

### Why split an address in two?
A router does not want to remember millions of separate devices. It only wants to know **which neighbourhood** (network) a packet is going to. Once the packet reaches that neighbourhood, the local network finds the exact house (host). The postman in Lahore only needs to know "this letter goes to Islamabad"; the Islamabad post office handles the house number. This is why almost every question in this chapter comes down to one skill: **finding where the network part ends and the host part begins.**

> **How to study this chapter:** every subnetting answer can be worked out with pen and paper in under a minute using the block-size method in 1.7. Do each worked example yourself before reading the answer. At the end, 1.11 shows how to check your answers with Python.

## 1.2 IPv4 Address Basics
- **32 bits**, written as 4 numbers (octets) separated by dots: `192.168.10.25`
- Each octet = 8 bits = value 0–255.
- Binary: `11000000.10101000.00001010.00011001`
- Total addresses = 2³² ≈ **4.29 billion**.

### Why does an octet stop at 255?
8 bits can make 2⁸ = **256** different patterns, from `00000000` (0) to `11111111` (255). So 256 is never a valid octet, and an address like `192.168.1.256` is simply invalid. Four octets give 8 × 4 = 32 bits, and 2³² = 4,294,967,296 addresses.

### Converting decimal ↔ binary (octet)
Bit weights: **128 64 32 16 8 4 2 1**
- 192 = 128 + 64 → `11000000`
- 168 = 128 + 32 + 8 → `10101000`
- 25 = 16 + 8 + 1 → `00011001`

### Worked example: decimal to binary by subtraction (172)
Go from the biggest weight to the smallest. If the weight fits into what is left, write 1 and subtract it; if not, write 0.

| Weight | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
|--------|-----|----|----|----|---|---|---|---|
| Left before | 172 | 44 | 44 | 12 | 12 | 4 | 0 | 0 |
| Fits? | yes | no | yes | no | yes | yes | no | no |
| Bit | 1 | 0 | 1 | 0 | 1 | 1 | 0 | 0 |
| Left after | 44 | 44 | 12 | 12 | 4 | 0 | 0 | 0 |

172 = `10101100` (check: 128 + 32 + 8 + 4 = 172).

### Worked example: binary to decimal (`11011111`)
Write the weights over the bits and add the weights that have a 1 under them.

| Weight | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
|--------|-----|----|----|----|---|---|---|---|
| Bit | 1 | 1 | 0 | 1 | 1 | 1 | 1 | 1 |

128 + 64 + 16 + 8 + 4 + 2 + 1 = **223**. A quick shortcut: `11111111` is 255, and the only 0 is in the 32 place, so 255 − 32 = 223.

## 1.3 Classful Addressing (the old system)
| Class | First octet range | Leading bits | Default mask | Network bits | Host bits | Hosts per network | Use |
|-------|-------------------|--------------|--------------|--------------|-----------|-------------------|-----|
| **A** | 1 – 126 | 0 | 255.0.0.0 (/8) | 8 | 24 | 2²⁴ − 2 = 16,777,214 | Very large networks |
| **B** | 128 – 191 | 10 | 255.255.0.0 (/16) | 16 | 16 | 65,534 | Medium |
| **C** | 192 – 223 | 110 | 255.255.255.0 (/24) | 24 | 8 | 254 | Small |
| **D** | 224 – 239 | 1110 | – | – | – | – | **Multicast** |
| **E** | 240 – 255 | 1111 | – | – | – | – | Experimental/reserved |

- **127.x.x.x** is reserved for **loopback** (`127.0.0.1` = "myself", used to test your own machine). That is why Class A stops at 126.
- **Trick:** look at the **first octet** only to find the class.

### Why do the ranges fall exactly there?
The class is decided by the **leading bits** of the first octet:
- Leading bit `0` → the first octet is `0xxxxxxx` = 0 to 127 → Class A (0 is reserved and 127 is loopback, so usable 1–126).
- Leading bits `10` → `10xxxxxx` = 128 to 191 → Class B.
- Leading bits `110` → `110xxxxx` = 192 to 223 → Class C.
- Leading bits `1110` → 224 to 239 → Class D; `1111` → 240 to 255 → Class E.

So the boundaries are not random: 128 = `10000000`, 192 = `11000000`, 224 = `11100000`, 240 = `11110000`.

### Worked example: name the class
| Address | First octet | Class | Default mask |
|---------|-------------|-------|--------------|
| 10.4.4.4 | 10 | A | 255.0.0.0 |
| 150.10.4.1 | 150 | B | 255.255.0.0 |
| 191.20.5.9 | 191 | B (191 is the last Class B value) | 255.255.0.0 |
| 200.1.1.1 | 200 | C | 255.255.255.0 |
| 230.0.0.1 | 230 | D (multicast, no mask) | – |
| 127.0.0.1 | 127 | Loopback, not a usable Class A host | – |

## 1.4 Special and Private Addresses
| Address | Meaning |
|---------|---------|
| **Network address** | Host bits all **0** (e.g., 192.168.1.0). Names the network itself |
| **Broadcast address** | Host bits all **1** (e.g., 192.168.1.255). Goes to everyone in the network |
| **Limited broadcast** | 255.255.255.255 (this network only) |
| **0.0.0.0** | "This host / unknown / default route" |
| **127.0.0.0/8** | Loopback |
| **169.254.0.0/16** | APIPA: self-assigned when DHCP fails |

**Private (non-routable on the Internet) ranges (RFC 1918):**
| Class | Range | CIDR |
|-------|-------|------|
| A | 10.0.0.0 – 10.255.255.255 | 10.0.0.0/8 |
| B | 172.16.0.0 – 172.31.255.255 | 172.16.0.0/12 |
| C | 192.168.0.0 – 192.168.255.255 | 192.168.0.0/16 |

Private addresses are for use **inside** homes and offices; NAT converts them to a public address to reach the Internet.

> **Usable hosts = 2ʰ − 2** (h = host bits). Subtract 2 for the network and broadcast addresses.

### Why subtract exactly 2?
In every network, two host-bit patterns are taken: **all 0s** (the name of the network) and **all 1s** (the broadcast address). Every other pattern can go to a device. With 3 host bits there are 2³ = 8 patterns, `000` to `111`; take away `000` and `111` and 6 are left for hosts.

### Analogy: Street sign and loudspeaker
The **network address** is the street sign: it names the street but nobody lives in it. The **broadcast address** is the loudspeaker at the end of the street: a message sent to it reaches every house. Neither can be given to a house.

### The 172.16.0.0/12 trap
`/12` means only the first 12 bits are fixed: all 8 bits of `172` and the first 4 bits of the second octet. 16 = `0001 0000` and 31 = `0001 1111` share the first four bits `0001`, so the private range is **172.16.x.x to 172.31.x.x**. So 172.20.14.3 is private, but 172.15.0.1 and 172.32.0.1 are public.

### Analogy: APIPA
169.254.x.x is like writing your own name tag at an event because the reception desk (DHCP server) was closed. You can talk to others who also wrote their own tags in the same room, but you cannot leave the building (no gateway, no Internet).

## 1.5 Subnet Mask
A **subnet mask** tells which bits are network and which are host. 1s = network part, 0s = host part.
- /24 → `255.255.255.0` → `11111111.11111111.11111111.00000000`

### Finding the Network Address: the AND operation
**Network address = IP address AND subnet mask.**
Example: IP `192.168.10.77`, mask `255.255.255.192` (/26)
- Last octet: 77 = `01001101`; 192 = `11000000`
- AND → `01000000` = **64**
- Network = **192.168.10.64**

*Analogy: the mask is a stencil laid over the address; whatever shows through is the "neighbourhood".*

### Why does AND work?
AND gives 1 only when **both** bits are 1. So a mask bit of **1 keeps** the address bit, and a mask bit of **0 clears** it to 0. The network bits survive and every host bit becomes 0, which is exactly the definition of the network address.

The same example, bit by bit:

| Bit weight | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
|------------|-----|----|----|----|---|---|---|---|
| 77 | 0 | 1 | 0 | 0 | 1 | 1 | 0 | 1 |
| 192 (mask) | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| AND | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |

Result `01000000` = 64.

### Finding the broadcast address
**Broadcast = network address with every host bit set to 1** (in code: IP OR (NOT mask)). For 192.168.10.77/26 there are 6 host bits. Setting them all to 1 in the last octet: `01111111` = 127. Broadcast = **192.168.10.127**. Shortcut: broadcast = network + block size − 1 = 64 + 64 − 1 = 127.

### Valid mask octets
A mask is always a run of 1s followed by a run of 0s. So each mask octet can only be one of these nine values:

| 1s in the octet | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|-----------------|---|---|---|---|---|---|---|---|---|
| Octet value | 0 | 128 | 192 | 224 | 240 | 248 | 252 | 254 | 255 |

255.255.250.0 is **not** a valid mask, because 250 = `11111010` has a 0 between 1s.

### Worked example: mask ↔ prefix
- 255.255.240.0 → 8 + 8 + 4 (240 = four 1s) + 0 = **/20**.
- /19 → 8 + 8 + 3 → 255.255.**224**.0.
- /27 → 8 + 8 + 8 + 3 → 255.255.255.**224**.

## 1.6 CIDR (Classless Inter-Domain Routing)
Classful addressing wasted addresses. **CIDR** lets you use **any prefix length**, written **IP/prefix**, e.g., `203.0.113.0/26`.
- Prefix length = number of network bits.
- Allows **VLSM** and **route summarisation**.

### Why was classful wasteful?
Under classes, a company that needed 300 hosts was too big for a Class C (254 hosts), so it got a Class B with 65,534 hosts and left more than 65,000 addresses unused. With CIDR it can get a /23 (510 hosts) instead. CIDR also ignores the first octet: 10.0.0.0/26 is a perfectly good small network even though 10 "looks like" Class A.

## 1.7 Subnetting Step by Step
**Goal:** split one network into several smaller ones by **borrowing bits from the host part**.

### Why borrowing works
Each bit you move from the host part to the network part **doubles** the number of subnets and **halves** the size of each one. Borrow 1 bit from a /24: 2 subnets of 128. Borrow 2 bits: 4 subnets of 64. Borrow 3 bits: 8 subnets of 32. The total number of addresses never changes; you only cut it into more, smaller slices.

### The Quick Method
1. Decide how many subnets or hosts are needed.
2. Find the new prefix length.
3. **Block size** (increment) = 256 − (the interesting octet of the mask) = 2^(host bits in that octet).
4. List subnet ranges: each starts at a multiple of the block size.
5. For each subnet: **Network** = first address; **Broadcast** = last address; **Usable** = everything between.

The **interesting octet** is the octet where the mask is neither 255 nor 0. For /26 it is the 4th octet (192); for /20 it is the 3rd octet (240).

### Useful table (last octet)
| Prefix | Mask (last octet) | Block size | Hosts (usable) |
|--------|-------------------|------------|----------------|
| /24 | 0 | 256 | 254 |
| /25 | 128 | 128 | 126 |
| /26 | 192 | 64 | 62 |
| /27 | 224 | 32 | 30 |
| /28 | 240 | 16 | 14 |
| /29 | 248 | 8 | 6 |
| /30 | 252 | 4 | 2 |
| /31 | 254 | 2 | 2 (point-to-point links) |
| /32 | 255 | 1 | 1 (single host) |

Why does /31 give 2 usable hosts when 2¹ − 2 = 0? A link between two routers has only two ends, so it needs no network or broadcast address. A special rule (RFC 3021) lets both addresses be used on such a link. For ordinary LANs, use the 2ʰ − 2 rule.

### Example 1: Divide 192.168.10.0/24 into 4 equal subnets
- Need 4 subnets → borrow 2 bits (2² = 4) → new prefix **/26** → mask 255.255.255.192.
- Block size = 64. Hosts per subnet = 2⁶ − 2 = **62**.

| Subnet | Network | Usable range | Broadcast |
|--------|---------|--------------|-----------|
| 1 | 192.168.10.0/26 | .1 – .62 | .63 |
| 2 | 192.168.10.64/26 | .65 – .126 | .127 |
| 3 | 192.168.10.128/26 | .129 – .190 | .191 |
| 4 | 192.168.10.192/26 | .193 – .254 | .255 |

### Example 2: Which subnet does 10.1.1.77/28 belong to?
- /28 → block size 16. Multiples of 16: 0, 16, 32, 48, **64**, 80...
- 77 lies between 64 and 79.
- Network = **10.1.1.64**, Broadcast = **10.1.1.79**, Usable = **10.1.1.65 – 10.1.1.78** (14 hosts).

### Example 3: How many bits for 500 hosts?
Need 2ʰ − 2 ≥ 500 → h = 9 (512 − 2 = 510). Prefix = 32 − 9 = **/23** → mask 255.255.254.0.

### Example 4: Number of subnets
Subnetting a /16 into /22 → borrowed 6 bits → 2⁶ = **64 subnets**, each with 2¹⁰ − 2 = **1022 hosts**.

### Example 5: When the interesting octet is the third one (10.20.37.150/20)
1. /20 = 8 + 8 + 4, so the mask is 255.255.**240**.0 and the interesting octet is the **3rd**.
2. Block size = 256 − 240 = **16** (in the 3rd octet).
3. Multiples of 16 in the 3rd octet: 0, 16, **32**, 48 ... 37 lies between 32 and 47.
4. Network = **10.20.32.0** (3rd octet 32, 4th octet all host bits 0).
5. Broadcast = **10.20.47.255** (the next subnet starts at 48, so go back one: 47, and the 4th octet is all 1s).
6. Usable = 10.20.32.1 – 10.20.47.254. Hosts = 2¹² − 2 = **4094**.

Common slip: writing the broadcast as 10.20.32.255. The 4th octet is entirely host bits, but so are the last 4 bits of the 3rd octet.

### Example 6: Meeting two requirements at once
172.16.0.0/16 must give **at least 50 subnets**, each with **at least 500 hosts**.

| Borrowed bits | Prefix | Subnets | Hosts each | Both met? |
|---------------|--------|---------|------------|-----------|
| 5 | /21 | 32 | 2046 | No (too few subnets) |
| 6 | /22 | 64 | 1022 | **Yes** |
| 7 | /23 | 128 | 510 | **Yes** |
| 8 | /24 | 256 | 254 | No (too few hosts) |

Both /22 and /23 work. If the question asks for the most hosts per subnet, choose /22; if it asks for the most subnets, choose /23.

## 1.8 VLSM (Variable Length Subnet Masking)
Use **different mask lengths** for different subnets so you don't waste addresses.
*Analogy: Cutting a cake into slices of different sizes depending on how hungry each guest is.*

**Rule:** allocate the **largest** subnet first, then the next.

**Example:** Network 192.168.1.0/24 needs subnets for **100, 50, 20, 2** hosts.
| Need | Prefix | Block | Subnet | Usable range | Broadcast |
|------|--------|-------|--------|--------------|-----------|
| 100 hosts | /25 (126 hosts) | 128 | 192.168.1.0/25 | .1 – .126 | .127 |
| 50 hosts | /26 (62 hosts) | 64 | 192.168.1.128/26 | .129 – .190 | .191 |
| 20 hosts | /27 (30 hosts) | 32 | 192.168.1.192/27 | .193 – .222 | .223 |
| 2 hosts (router link) | /30 (2 hosts) | 4 | 192.168.1.224/30 | .225 – .226 | .227 |

Remaining space (.228 onwards) is free for future use.

### Why largest first?
Every subnet must start at a **multiple of its own block size** (a /25 can only start at .0 or .128). When you place the biggest block first, each next block automatically starts on a boundary that suits it, so the blocks sit side by side with **no holes** and the free space is one clean tail at the end. If you start small, a /30 at .0 forces the next /27 to jump to .32, leaving .4 – .31 as scattered gaps that are hard to use.

### Worked example: the "next free address" pointer
Network 192.168.20.0/24 needs 60, 28 and 12 hosts.

| Step | Need | Smallest block that fits | Pointer before | Subnet given | Pointer after |
|------|------|--------------------------|----------------|--------------|---------------|
| 1 | 60 | /26 (62 hosts, block 64) | .0 | 192.168.20.0/26 | .64 |
| 2 | 28 | /27 (30 hosts, block 32) | .64 | 192.168.20.64/27 | .96 |
| 3 | 12 | /28 (14 hosts, block 16) | .96 | 192.168.20.96/28 | .112 |

Free for later: 192.168.20.112 – .255 (144 addresses).

## 1.9 Supernetting / Route Summarisation
Combine several contiguous networks into **one bigger prefix** to keep routing tables small.
**Example:** 192.168.0.0/24, 192.168.1.0/24, 192.168.2.0/24, 192.168.3.0/24
- Third octet 0–3 = `000000xx` → first 6 bits common → summary **192.168.0.0/22**.

**Condition:** networks must be contiguous, equal-sized, and the first network address must be divisible by the block size.

### Why does it work?
Summarising is subnetting in reverse: instead of borrowing host bits, you **give bits back**. Four /24s are 2² networks, so you give back 2 bits: /24 → /22. Count the bits that are the same in every network; that count is the new prefix.

| Network | 3rd octet in binary | Common bits |
|---------|--------------------|-------------|
| 192.168.0.0 | `000000 00` | 8 + 8 + 6 = 22 |
| 192.168.1.0 | `000000 01` | |
| 192.168.2.0 | `000000 10` | |
| 192.168.3.0 | `000000 11` | |

### Analogy: Postal sorting
A sorting office in Karachi does not keep one bin per street of Islamabad; it keeps one bin marked "Islamabad". A summary route is that one bin.

### Worked example: when it does NOT summarise cleanly
192.168.1.0/24 to 192.168.4.0/24 (four networks).
- A /22 block covers four third-octet values starting at a multiple of 4: 0–3, 4–7 ...
- The first network, 1, is not a multiple of 4, so no single /22 covers exactly 1–4.
- Third octet 1 = `00000001` and 4 = `00000100` share only the first 5 bits, so the smallest single summary is **192.168.0.0/21**, which also covers 0, 5, 6 and 7 (networks you may not own). Exact summary needs more than one route: 192.168.1.0/24, 192.168.2.0/23 and 192.168.4.0/24.

## 1.10 Common Mistakes to Avoid
1. **Forgetting the minus 2:** a /27 has 32 addresses but only **30** usable hosts.
2. **Thinking every x.x.x.0 or x.x.x.255 is invalid for a host:** in 192.168.50.0/23, the address 192.168.51.0 is an ordinary host. Only the first and last address of the whole block are reserved.
3. **Looking only at the last octet:** for /20, /21, /22 and /23 the host bits start in the 3rd octet, so the broadcast ends in .255 in a **later** third-octet value (10.20.47.255, not 10.20.32.255).
4. **Mixing up the private 172 range:** it is 172.16 to 172.31, not all of 172.x.x.x.
5. **Counting subnets as bits:** borrowing 4 bits gives 2⁴ = 16 subnets, not 4.
6. **Using a subnet start that is not a multiple of the block size:** 192.168.1.20/28 is not a network address (20 is not a multiple of 16).
7. **Two hosts with the same first octets are not always in the same subnet:** 192.168.1.60/26 and 192.168.1.70/26 are in different subnets (.0 and .64).
8. **Placing small VLSM subnets first:** it leaves holes. Largest first.
9. **Summarising networks that do not start on a block boundary:** 1–4 cannot become one exact /22.

## 1.11 Check Yourself (answers below)
1. Convert 202 to binary.
2. What are the network and broadcast addresses of 172.16.45.100/27?
3. How many usable hosts does 255.255.252.0 give?
4. Which prefix gives at least 12 subnets from a /16 with the most hosts per subnet?
5. Summarise 10.1.4.0/24, 10.1.5.0/24, 10.1.6.0/24 and 10.1.7.0/24.
6. Is 192.168.51.0 a usable host address in 192.168.50.0/23?

**Answers:**

1. `11001010` (128 + 64 + 8 + 2 = 202).
2. Block 32; 100 lies in 96–127. Network 172.16.45.96, broadcast 172.16.45.127.
3. 252 = six 1s, so the prefix is /22 and h = 10: 2¹⁰ − 2 = 1022.
4. 2⁴ = 16 ≥ 12, so borrow 4 bits: /20 (255.255.240.0), 4094 hosts each.
5. 10.1.4.0/22 (4 is a multiple of 4, and four /24s give back 2 bits).
6. Yes. The block runs from 192.168.50.0 to 192.168.51.255; 192.168.51.0 is in the middle.

### Checking answers with Python (Python 3)
Python's built-in `ipaddress` module does the same calculations, which is handy for checking your practice:

```python
import ipaddress
n = ipaddress.ip_network("10.20.32.0/20")
print(n.netmask, n.broadcast_address, n.num_addresses - 2)
# prints: 255.255.240.0 10.20.47.255 4094
i = ipaddress.ip_interface("192.168.10.77/26")
print(i.network)          # 192.168.10.64/26
print(list(n.subnets(new_prefix=22))[1])   # 10.20.36.0/22
```
Note: `ipaddress.ip_network("192.168.10.77/26")` raises `ValueError` because host bits are set; use `ip_interface` (or `strict=False`) when you start from a host address.

## 1.12 Quick Revision Box
- IPv4 = 32 bits; Classes A/B/C/D/E by first octet.
- Hosts = 2ʰ − 2; Subnets = 2ᵇ (b = borrowed bits).
- Network = IP AND mask. Broadcast = all host bits 1.
- Private: 10/8, 172.16/12, 192.168/16. Loopback: 127/8.
- VLSM: largest subnet first. CIDR: any prefix length.
- Block size = 256 − interesting mask octet; subnets start at multiples of it.
- Valid mask octets: 0, 128, 192, 224, 240, 248, 252, 254, 255.
- APIPA 169.254/16 = DHCP failed. /31 is a special case for point-to-point links.
- Summary: count the common leading bits; the first network must sit on the block boundary.

---

# 2. Network Models and Layers

## 2.1 The Big Idea
Communication is a huge job. To make it manageable we divide it into **layers**. Each layer does **one job**, relies on the layer below, and serves the layer above.

Think of it as a team where nobody does everything. The web browser does not care whether you are on Wi-Fi or a cable. The cable does not care whether it carries a web page or an email. Each layer trusts the one below to do its part and offers a clean service to the one above.

Almost every NSCT question on this topic asks one of four things:
1. **Which layer** does this job, uses this address, or holds this device?
2. **What is the PDU** (the name of the "packet") at this layer?
3. **How big** is the frame after every layer has added its header? (a small calculation)
4. **Which device or topology** fits this scenario, and how many links, ports or domains does it give?

> **How to study this chapter:** learn the OSI table first. Then, for every worked example below, cover the answer, work it out on paper, and check. Each calculation is just "add the headers" or "subtract the headers".

### Analogy: Sending a parcel through a courier
1. You write a letter (the *application*).
2. A secretary puts it in an envelope and writes the recipient (*transport/network*).
3. The courier company sorts it, plans routes (*routing*).
4. Trucks and planes carry it (*physical*).
Each person only cares about their own job; they don't need to know how the plane flies.

### Why layering?
- Simplifies design and troubleshooting.
- Layers can be changed independently (change Wi-Fi to cable without changing the web browser).
- Standard interfaces allow different vendors to work together.

### Why does it work like this?
Without layers, every program would need to know about every kind of cable, radio and router. Adding a new kind of link (say, 5G) would mean rewriting every browser and email client. With layers, a change stays inside one layer as long as the **interface** to its neighbours stays the same. The price we pay is **overhead**: every layer adds its own header, so more bytes travel than the user's data alone.

## 2.2 Key Terms
- **Protocol:** the set of rules that two peers follow to talk (like a language and etiquette).
- **Service:** what a layer offers to the layer above it.
- **Interface:** how adjacent layers interact.
- **PDU (Protocol Data Unit):** the "packet" at each layer.
- **Encapsulation:** each layer wraps the data from above with its own **header** (and sometimes trailer). **Decapsulation** is the reverse at the receiver.
- **Peer-to-peer communication:** layer *n* on the sender "talks" to layer *n* on the receiver (logically) using headers.

### Protocol, service and interface: one picture
| Term | Direction | Example |
|------|-----------|---------|
| Protocol | **Sideways**: layer *n* on host A with layer *n* on host B | TCP on your laptop and TCP on the web server agree on sequence numbers |
| Service | **Upwards**: what layer *n* gives layer *n + 1* | TCP gives the application a reliable byte stream |
| Interface | **Between neighbours** on one host | The sockets API that a program uses to hand data to TCP |

### Peer-to-peer communication, step by step
Host A sends a web request to host B through two routers.
1. A's transport layer adds a TCP header. Only B's transport layer will read it.
2. A's network layer adds an IP header. Each router reads it (to choose the next hop), and so does B.
3. A's data link layer adds an Ethernet header and trailer. Only the **next device on the same link** reads it. Every router builds a new one for the next link.

So the TCP header "talks" end to end, the IP header is read at every router, and the Ethernet header lives for just one hop.

## 2.3 The OSI Model (7 Layers)
*Remember (top→bottom): **A**ll **P**eople **S**eem **T**o **N**eed **D**ata **P**rocessing.*
*Remember (bottom→top): **P**lease **D**o **N**ot **T**hrow **S**ausage **P**izza **A**way.*

| # | Layer | Job | PDU | Examples / Devices | Analogy |
|---|-------|-----|-----|--------------------|---------|
| 7 | **Application** | Interface for user applications | Data | HTTP, FTP, SMTP, DNS | The letter's content you want to send |
| 6 | **Presentation** | Translation, encryption, compression, formatting | Data | SSL/TLS, JPEG, ASCII, MPEG | Translating the letter into a common language |
| 5 | **Session** | Opens, manages and closes sessions; synchronisation, checkpoints | Data | NetBIOS, RPC, sockets API | A phone call: dial, talk, hang up |
| 4 | **Transport** | End-to-end delivery, reliability, flow & error control, port numbers | **Segment** (TCP) / **Datagram** (UDP) | TCP, UDP | Registered mail with tracking |
| 3 | **Network** | Logical addressing, routing, path selection | **Packet** | IP, ICMP, routers | The postal sorting centre planning routes |
| 2 | **Data Link** | Node-to-node delivery, physical (MAC) addressing, framing, error detection | **Frame** | Ethernet, Wi-Fi, switches, bridges, NICs | The delivery van between two adjacent towns |
| 1 | **Physical** | Transmission of raw **bits** over the medium | **Bits** | Cables, hubs, repeaters, connectors | The road itself |

### Memorise: which layer for what
- IP address → **Network** layer. MAC address → **Data Link**. Port number → **Transport**.
- Router → L3. Switch → L2 (some L3). Hub/repeater → L1. Gateway → can operate at all layers (often L7).
- Error checking per hop → L2; end-to-end reliability → L4.

### Worked example: using the memory aid
Question: which layer is fifth from the bottom?

| Word (bottom to top) | Please | Do | Not | Throw | **Sausage** | Pizza | Away |
|---|---|---|---|---|---|---|---|
| Layer | 1 Physical | 2 Data Link | 3 Network | 4 Transport | **5 Session** | 6 Presentation | 7 Application |

Answer: **Session**. Always count from the side the question names. "Third from the top" is Presentation, but "third from the bottom" is Network.

### Why three addresses (MAC, IP, port)?
Each address answers a different question:

| Address | Layer | Question it answers | Analogy |
|---------|-------|---------------------|---------|
| MAC | 2 | Which device on **this link** gets the frame next? | The house next door on your street |
| IP | 3 | Which **host** in the whole Internet is the final target? | The full postal address of the building |
| Port | 4 | Which **program** on that host gets the data? | The flat number inside the building |

The MAC changes at every hop, the IP stays the same end to end (without NAT), and the port picks the program once the data has arrived.

### Worked example: per-hop checks vs end-to-end reliability
A frame crosses three links to reach a server. Every link's FCS check passes. Then a busy router drops the packet because its queue is full.
1. Each link's layer-2 check said "no bit errors" and was right. Layer 2 never sees the drop inside the router.
2. IP (layer 3) is best effort, so it does not resend anything.
3. The sender's TCP (layer 4) gets no acknowledgement, times out and sends the data again.

This is why the rule is: **per hop = L2, end to end = L4**.

### Worked example: which layer is this?
| Scenario | Layer | Reason |
|----------|-------|--------|
| A file transfer resumes from its last checkpoint after a drop | 5 Session | Synchronisation points belong to the session layer |
| A JPEG image is compressed and the page is encrypted | 6 Presentation | Formatting, compression, encryption |
| A router picks the best path to 8.8.8.8 | 3 Network | Routing by IP address |
| A switch sends a frame only out of port 3 | 2 Data Link | Forwarding by MAC address |
| A receiving PC delivers data to the program on port 443 | 4 Transport | Port numbers |
| A cable carries voltage pulses | 1 Physical | Raw bits on the medium |

## 2.4 The TCP/IP Model (4 or 5 Layers)
The Internet actually runs on **TCP/IP**, a more practical model.

| TCP/IP Layer | Corresponds to OSI | Protocols |
|--------------|--------------------|-----------|
| **Application** | Application + Presentation + Session (5, 6, 7) | HTTP, HTTPS, FTP, SMTP, DNS, DHCP, SSH |
| **Transport** | Transport (4) | TCP, UDP |
| **Internet** | Network (3) | IP, ICMP, ARP*, IGMP, routing protocols |
| **Network Access / Link** | Data Link + Physical (1, 2) | Ethernet, Wi-Fi, PPP |

(Some books use a **5-layer** model: Application, Transport, Network, Data Link, Physical.)
*ARP is often placed between layers 2 and 3.

### Why is ARP "between" layers 2 and 3?
ARP starts from an **IP address** (layer 3 information) and finds the matching **MAC address** (layer 2 information). Its messages are not put inside IP packets; they travel **directly inside Ethernet frames**. It serves layer 3 but is carried at layer 2, so books place it on the border.

### OSI vs TCP/IP
| OSI | TCP/IP |
|-----|--------|
| 7 layers | 4 (or 5) layers |
| Theoretical reference model; protocol-independent | Practical, built around the protocols actually used |
| Strict layering | Looser layering |
| Presentation and session separate | Merged into application |
| Network layer supports both connectionless and connection-oriented service; transport layer supports only connection-oriented | Network (Internet) layer is connectionless only (IP); transport layer supports both (TCP and UDP) |

### Why does TCP/IP merge the top three layers?
In practice, applications do their own formatting, encryption and session handling. For example, a browser and TLS together handle what OSI splits into layers 5, 6 and 7. So TCP/IP keeps one application layer and lets each application decide. This is also why anything listed under OSI layers 5 to 7 (such as TLS, listed at layer 6 in the table above) ends up in the TCP/IP **application** layer.

### Analogy: two maps of the same city
OSI is a detailed teaching map with every district marked. TCP/IP is the map the bus drivers actually use: fewer districts, but it matches the real roads. Both describe the same city.

## 2.5 Encapsulation in Action
When you send a web request:
```
Application:  [  HTTP data  ]
Transport  :  [TCP hdr][  HTTP data  ]                    → Segment
Network    :  [IP hdr][TCP hdr][  HTTP data  ]            → Packet
Data Link  :  [Eth hdr][IP hdr][TCP hdr][ HTTP data ][Eth trailer (FCS)]  → Frame
Physical   :  010110101001...                             → Bits
```
At the receiver, each layer strips its own header and passes the rest upward.

### Analogy: Russian nesting dolls
Each layer puts the doll it received inside a bigger doll. The receiver opens the outermost doll first (Ethernet), then the next (IP), then the next (TCP), until the smallest doll (the data) is left. The last header added on the sender is the **first** removed on the receiver.

### Header sizes you need for calculations
These are the standard sizes. Use them unless a question gives different ones.

| Item | Size (bytes) | Notes |
|------|--------------|-------|
| Ethernet header | 14 | Destination MAC 6 + source MAC 6 + type 2 |
| Ethernet trailer (FCS) | 4 | CRC for error detection |
| Ethernet header + FCS | **18** | Often given as one number |
| 802.1Q VLAN tag | 4 | Inserted into the Ethernet header when VLANs are tagged |
| Preamble + SFD | 8 | Sent before the frame; not counted in "frame size" |
| Inter-frame gap | 12 | Idle time between frames; not part of the frame |
| Ethernet payload | 46 to 1500 | The **MTU** is 1500; payloads under 46 are **padded** |
| Ethernet frame (header to FCS) | 64 to 1518 | 1522 with a VLAN tag |
| IPv4 header | 20 (minimum) to 60 | Grows with options |
| IPv6 header | 40 (fixed base) | Extension headers add more |
| TCP header | 20 (minimum) to 60 | Grows with options |
| UDP header | 8 | Fixed |

### Why does it work like this?
Each layer needs its own control information: TCP needs sequence numbers and ports, IP needs source and destination addresses, Ethernet needs MAC addresses and a checksum. The data cannot carry this information for them, so each layer adds a header. The data link layer is the one layer that also adds a **trailer**, because its error check (the FCS) is calculated over the whole frame and is easiest to append at the end.

### Worked example 1: frame size, step by step
An 800-byte HTTP message is sent over TCP and IPv4 (no options) on Ethernet.

| Step | Layer | Adds | Running size |
|------|-------|------|--------------|
| 1 | Application | HTTP data | 800 |
| 2 | Transport | TCP header 20 | 820 (segment) |
| 3 | Network | IPv4 header 20 | 840 (packet) |
| 4 | Data Link | Ethernet header 14 + FCS 4 | **858** (frame) |

Useful data share = 800 / 858 = **93.2%**; overhead = 58 / 858 = 6.8%.

Swap UDP for TCP and the 20 becomes 8. Swap IPv6 for IPv4 and the 20 becomes 40. The method never changes: **add one header per layer**.

### Worked example 2: the largest TCP payload (MSS)
The MTU (1500) is the largest **IP packet** the link carries. The Ethernet header and FCS sit **outside** it, so do not subtract them.

| Case | Working | Largest payload |
|------|---------|-----------------|
| TCP over IPv4 | 1500 − 20 − 20 | **1460** |
| UDP over IPv4 | 1500 − 20 − 8 | **1472** |
| TCP over IPv6 | 1500 − 40 − 20 | **1440** |

### Worked example 3: padding a tiny message
An application sends 12 bytes over UDP and IPv4.
1. Packet = 12 + 8 + 20 = **40** bytes. This is the Ethernet payload.
2. The minimum Ethernet payload is 46, so Ethernet adds 46 − 40 = **6** bytes of padding.
3. Frame = 14 + 46 + 4 = **64** bytes, the minimum frame size.

The trap: the payload Ethernet pads is the whole IP packet, not just the 12 bytes of user data.

### Worked example 4: real throughput on the wire
On a 1 Gbps Ethernet link, full frames carry 1460 bytes of data over TCP/IPv4.
1. Frame = 1460 + 20 + 20 + 14 + 4 = 1518 bytes.
2. On the wire each frame also needs the preamble and SFD (8) and the inter-frame gap (12): 1518 + 20 = 1538 byte-times.
3. Data throughput = 1000 Mbps × 1460 / 1538 = **949.3 Mbps**.

So even a perfect link never delivers its full rated speed as user data.

### Worked example 5: what a router changes
A frame arrives at a router and the packet inside is sent on to another Ethernet network.

| Header | Changed by the router? | Why |
|--------|------------------------|-----|
| Ethernet header and FCS | **Yes, rebuilt** | MAC addresses are only valid for one link; a new FCS is calculated |
| IP source and destination addresses | No (unless NAT is used) | They name the two end hosts |
| IP TTL and header checksum | Yes, small changes | TTL drops by 1; the checksum is recalculated |
| TCP header and data | No | A router works only up to layer 3 |

## 2.6 Network Types and Topologies
### By size
| Type | Meaning | Example |
|------|---------|---------|
| **PAN** | Personal Area Network | Bluetooth between phone and earbuds |
| **LAN** | Local Area Network | Home, office, campus |
| **MAN** | Metropolitan Area Network | City-wide cable TV/Wi-Fi |
| **WAN** | Wide Area Network | The Internet, bank branches across country |

### Topologies
| Topology | Description | Pros | Cons |
|----------|-------------|------|------|
| **Bus** | One shared cable | Cheap | Cable fault stops everyone, collisions |
| **Star** | All devices connect to a central switch | Easy to manage; one failure doesn't affect others | Central device is a single point of failure (most common today) |
| **Ring** | Each device connects to two neighbours | Orderly access | One break can break ring (unless dual ring) |
| **Mesh** | Every device connected to every other. Links = n(n−1)/2 | Very reliable | Expensive, complex |
| **Tree/Hybrid** | Combination of stars/buses | Scalable | Complex |

**Mesh formula:** full mesh with *n* devices needs **n(n−1)/2 links** and **(n−1) ports per device**. Example: 6 devices → 15 links.

### Why is the mesh formula divided by 2?
Each of the *n* devices connects to the other *n − 1*, which gives n(n − 1) link ends. But every link has **two** ends, so each link was counted twice. Divide by 2.

### Worked example: mesh calculations
| Question | Working | Answer |
|----------|---------|--------|
| Links for 7 devices | 7 × 6 / 2 | 21 |
| Ports on each of those devices | 7 − 1 | 6 |
| Links for 12 devices | 12 × 11 / 2 | 66 |
| New links when a 7th device joins a 6-device mesh | 21 − 15 (or simply 6) | 6 |
| Devices in a mesh with 45 links | n(n − 1) = 90, so n = 10 | 10 |

Notice how fast the cost grows: doubling the devices roughly multiplies the links by four. This is why full meshes are kept for a few critical sites (such as data centres) and stars are used everywhere else.

### Worked example: which topology survives failures?
Four data centres must stay connected even if any two links fail.
- **Ring (4 links):** one cut is fine, but two cuts split it into two parts. Fails.
- **Star (3 links):** one cut isolates a site. Fails.
- **Full mesh (4 × 3 / 2 = 6 links):** each site has 3 links, so 2 cuts cannot isolate any site. **Passes.**

### Analogy: topologies as roads between villages
A **bus** is one main road: a landslide anywhere blocks everyone. A **star** is every village linked to one town: fine until the town floods. A **ring** is a circular road: one block stops a one-way ring, a two-way (dual) ring can drive around. A **mesh** is a road from every village to every other: very safe, very expensive.

## 2.7 Network Devices and Layers
| Device | Layer | Function |
|--------|-------|----------|
| Repeater | 1 | Regenerates/amplifies signal |
| Hub | 1 | Multi-port repeater; broadcasts to all ports (one collision domain) |
| Bridge / Switch | 2 | Forwards frames by MAC address; each port is its own collision domain |
| Router | 3 | Forwards packets by IP address; connects different networks; separates broadcast domains |
| Layer-3 switch | 2+3 | Switching + routing at hardware speed |
| Gateway | 7 (any) | Translates between different protocol stacks |
| Firewall | 3–7 | Filters traffic |
| Modem | 1 | Converts digital ↔ analog |
| Access point | 1–2 | Connects Wi-Fi devices to wired LAN |

### Why does the layer decide what a device can do?
A device can only act on information it reads, and it reads headers up to its own layer.
- A **hub** (L1) reads nothing; it copies bits everywhere.
- A **switch** (L2) reads the destination MAC, so it can send a frame out of one port only.
- A **router** (L3) reads the destination IP, so it can join different networks and choose paths.
- A **firewall** that blocks a URL path (such as `/admin`) must read HTTP itself, so it works at L7. One that blocks a port works at L4; one that blocks an IP works at L3.

### Collision domains and broadcast domains
- A **collision domain** is a set of devices whose transmissions can collide. Hubs and repeaters do not split it; **every switch port and every router port** starts a new one.
- A **broadcast domain** is a set of devices that all receive a broadcast. Hubs and switches do not split it; **every router interface** starts a new one.

### Worked example: counting domains
A router has two interfaces. Interface 1 goes to a switch with 4 PCs; interface 2 goes to another switch with 3 PCs.

| Part | Collision domains | Broadcast domains |
|------|-------------------|-------------------|
| Switch 1: 4 PC ports + 1 port to the router | 5 | 1 |
| Switch 2: 3 PC ports + 1 port to the router | 4 | 1 |
| **Total** | **9** | **2** |

If switch 2 were a **hub** instead, its 3 PCs, the hub and the router interface would share **one** collision domain, so the total would be 5 + 1 = 6 collision domains, still 2 broadcast domains.

### Worked example: choosing the device
| Need | Best device | Why not the others |
|------|-------------|--------------------|
| Signal too weak on a long cable; no filtering wanted | Repeater | A bridge or switch reads MACs, which is not needed |
| Join 192.168.1.0/24 and 192.168.2.0/24, keep broadcasts apart | Router | A switch cannot route between subnets |
| Route between 20 VLANs at wire speed in the core | Layer-3 switch | A plain L2 switch cannot route at all |
| Old proprietary mail system must talk to SMTP | Gateway | Routers only forward IP; they do not translate stacks |
| Laptops on Wi-Fi need to reach the wired LAN | Access point | A hub or switch has no radio |

## 2.8 Switching Techniques (Overview, details in Switching and LANs)
- **Circuit switching:** a dedicated path is reserved for the whole conversation (old telephone).
- **Packet switching:** data is cut into packets, each routed independently (the Internet).

### Why did the Internet choose packet switching?
Computer traffic comes in bursts: a page loads, then nothing for a while. With circuit switching the reserved path sits idle during the silence. With packet switching many users share the same links, and a link is busy only while a packet is actually passing. The cost is that packets can queue, arrive out of order or be dropped, which is why layer 4 (TCP) adds reliability on top.

### Analogy
Circuit switching is booking a whole train carriage for your trip, even if you leave it empty for most of the way. Packet switching is sending each of your bags on whichever bus has space; they share the road with everyone else and are put back in order at the destination.

## 2.9 Troubleshooting by Layer
Working **bottom up** is the quickest way to find a fault, because no layer can work if the one below it is broken.

| Symptom | Layer at fault | Reason |
|---------|----------------|--------|
| Link light off, "cable unplugged" | 1 Physical | No signal on the medium |
| Link light on, but no frames reach the switch (wrong VLAN) | 2 Data Link | The frame cannot reach the right segment |
| Can reach local PCs, cannot reach other networks | 3 Network | Wrong default gateway or routing |
| Ping to 8.8.8.8 works, but names like www.google.com fail | 7 Application | DNS name resolution is failing |

### Worked example
A user says "the Internet is down". You check in order:
1. Link light on? **Yes**, so layer 1 is fine.
2. Can ping the default gateway? **Yes**, so layers 2 and 3 work locally.
3. Can ping 8.8.8.8? **Yes**, so routing out of the network works.
4. Can open www.google.com? **No.** Everything below works, so the fault is name resolution (DNS) at the application layer.

## 2.10 Common Mistakes to Avoid
1. **Putting port numbers at the network layer.** Ports are in the TCP/UDP header, layer 4. IP addresses are layer 3.
2. **Mixing up PDU names.** Bits (L1), frame (L2), packet (L3), segment or datagram (L4), data (L5 to L7).
3. **Counting the mesh links without dividing by 2.** n(n − 1) counts each link from both ends.
4. **Subtracting the Ethernet header from the MTU.** The MTU of 1500 is the IP packet. TCP payload over IPv4 is 1500 − 40 = 1460, not 1442.
5. **Forgetting the FCS.** Ethernet adds 14 bytes in front **and** 4 at the end: 18 in total.
6. **Using the wrong header size.** UDP is 8 bytes, TCP and IPv4 are at least 20, IPv6 is 40.
7. **Padding the user data instead of the packet.** The 46-byte minimum applies to the whole IP packet.
8. **Thinking a switch splits broadcast domains.** It splits collision domains only; a router (or VLANs) splits broadcast domains.
9. **Thinking routers rewrite IP addresses at every hop.** They rebuild the Ethernet header; the IP addresses stay the same end to end (unless NAT is used).
10. **Reversing OSI and TCP/IP connection rules.** OSI: network both, transport connection-oriented only. TCP/IP: internet connectionless only, transport both.
11. **Removing headers in the wrong order.** The receiver removes the outermost header (Ethernet) first.

## 2.11 Check Yourself (answers below)
1. Name the PDU at layer 2, layer 3 and layer 4 (TCP).
2. A 200-byte message is sent over TCP and IPv4 (no options) on Ethernet. What is the frame size?
3. A full mesh has 7 devices. How many links, and how many ports on each device?
4. A router has three interfaces, each connected to its own switch. How many broadcast domains are there?
5. A user can ping 8.8.8.8 but cannot open any website by name. Which layer is most likely at fault?
6. What is the largest UDP payload in one IPv4 packet on a link with an MTU of 1500?

**Answers:**

1. Frame, packet, segment.
2. 200 + 20 + 20 + 14 + 4 = 258 bytes.
3. 7 × 6 / 2 = 21 links; 6 ports per device.
4. 3 (one per router interface).
5. The application layer: DNS name resolution is failing, because IP connectivity already works.
6. 1500 − 20 − 8 = 1472 bytes.

## 2.12 Quick Revision Box
- OSI = 7 layers; TCP/IP = 4 layers. Learn PDU names: bits, frame, packet, segment, data.
- Encapsulation adds headers going down; decapsulation removes them going up.
- L1 hub, L2 switch, L3 router.
- Mesh links = n(n−1)/2.
- MAC = L2 (one hop), IP = L3 (end host), port = L4 (program). Per-hop errors = L2; end-to-end reliability = L4.
- Header sizes: Ethernet 14 + FCS 4 = 18; IPv4 20; IPv6 40; TCP 20; UDP 8; VLAN tag 4.
- MTU 1500 is the IP packet: TCP/IPv4 payload 1460, UDP/IPv4 1472, TCP/IPv6 1440.
- Ethernet frame 64 to 1518 bytes; payload under 46 bytes is padded.
- Every switch port and router port is a collision domain; every router interface is a broadcast domain.
- TCP/IP: internet layer connectionless only; transport offers both (TCP and UDP).
- Troubleshoot bottom up: link light, then local reachability, then routing, then DNS.

---

# 3. Physical and Data Link Layers

> **How to study this chapter:** most NSCT questions here are small calculations (bit rate, Nyquist, Shannon, CRC, parity, Hamming, window sizes, ALOHA throughput, minimum frame size) or short scenarios ("the ACK is lost, what happens?"). For every worked example, cover the answer, work it out on paper, then check. The formulas are few; the marks are lost on small slips such as using dB inside Shannon or appending the wrong number of zeros for a CRC.

# Part A: Physical Layer

## 3.1 The Big Idea
The physical layer moves **raw bits** (0s and 1s) from one device to the next as **signals** (electrical, light, radio) over a **medium**.

It does not know what the bits mean, where a frame starts, or who the receiver is. Its only question is: "How do I turn this 1 or 0 into something that travels down this wire, fibre or air, and how does the other side turn it back into the same 1 or 0?"

Everything in Part A answers one of four smaller questions:

| Question | Topic in this chapter |
|---|---|
| How fast can bits go on this channel? | Bandwidth, baud, Nyquist, Shannon (3.2, 3.4) |
| What goes wrong on the way? | Impairments: attenuation, distortion, noise (3.3) |
| What do the bits travel through? | Guided and unguided media (3.5) |
| How are bits drawn as signals, and how is a link shared? | Line coding, modulation, multiplexing, modes (3.6 to 3.9) |

### Analogy: sending a message with a torch
You signal to a friend across a valley by flashing a torch. How fast you can flash (bandwidth), how many brightness levels your friend can tell apart (signal levels), how foggy it is (noise), and how far away they are (attenuation) together decide how many bits per second you can send. That is the physical layer.

## 3.2 Analog vs Digital Signals
- **Analog:** continuous waves (voice, radio).
- **Digital:** discrete values (0 and 1).
- **Bandwidth** (in Hz) = range of frequencies a channel can carry. **Data rate** (in bps) = how many bits per second. More bandwidth → higher data rate.
- **Baud rate** = signal changes per second. **Bit rate = baud rate × bits per signal element.**

### Why does it work like this?
A signal element is one "symbol" on the line, held for a short time. If the line can tell apart only 2 levels, each symbol carries 1 bit. If it can tell apart 4 levels, each symbol carries 2 bits (00, 01, 10, 11). In general, with **L levels each symbol carries log₂(L) bits**. So the same number of symbols per second (baud) can carry more bits per second if each symbol has more levels.

| Levels L | Bits per signal element = log₂(L) |
|---|---|
| 2 | 1 |
| 4 | 2 |
| 8 | 3 |
| 16 | 4 |
| 64 | 6 |
| 256 | 8 |

### Worked example: baud vs bit rate
A modem sends 1200 signal changes per second, and each signal element is one of 16 levels.
1. Baud rate = 1200 baud.
2. Bits per element = log₂(16) = 4.
3. Bit rate = 1200 × 4 = **4800 bps**.

Notice the bit rate is never lower than the baud rate in these questions: bits per element is at least 1.

> **Exam trap:** "baud" and "bps" are equal only when each signal element carries exactly 1 bit.

## 3.3 Transmission Impairments
| Impairment | Meaning |
|------------|---------|
| **Attenuation** | Signal weakens with distance (use repeaters/amplifiers) |
| **Distortion** | Signal shape changes because different frequencies travel at different speeds |
| **Noise** | Unwanted signals: thermal, crosstalk, impulse (lightning, switching) |

### How to tell them apart in a scenario
Ask one question about the received signal:
- It is **smaller but the same shape** → attenuation (energy lost).
- It is **a different shape** (smeared, rounded pulses) → distortion (frequency parts arrived out of step).
- Something **extra was added** to it → noise.
  - Random hiss from the movement of electrons in the wire → **thermal** noise (always present).
  - A signal leaking in from the neighbouring pair → **crosstalk** (twisting the pairs reduces it).
  - A sudden spike from lightning or a motor switching on → **impulse** noise (the main cause of burst errors).

### Why do repeaters work for digital signals?
An amplifier boosts everything, the noise included. A digital **repeater** reads each bit (decides "this is a 1") and sends out a fresh, clean signal. Noise that was not big enough to flip a bit is thrown away. That is one big reason digital links can run long distances without the signal getting worse and worse.

## 3.4 Data-Rate Limits
### Nyquist Theorem (noiseless channel)
**Max bit rate = 2 × B × log₂(L)** where B = bandwidth (Hz), L = number of signal levels.
- Example: B = 3000 Hz, 2 levels → 2 × 3000 × 1 = **6000 bps**; with 4 levels → 2 × 3000 × 2 = **12,000 bps**.

### Shannon Capacity (noisy channel)
**C = B × log₂(1 + SNR)** (SNR as a ratio, not dB).
- **SNR(dB) = 10 × log₁₀(SNR)** → SNR = 10^(dB/10).
- Example: B = 3000 Hz, SNR = 30 dB → SNR = 1000 → C = 3000 × log₂(1001) ≈ 3000 × 9.97 ≈ **29,900 bps ≈ 30 kbps**.

*Analogy: Nyquist = how fast you can talk if the room is silent; Shannon = how fast you can talk in a noisy market.*
(When both apply, the **smaller** value is the real limit.)

### Why does it work like this?
- **Nyquist:** a channel of bandwidth B can carry at most **2B separate signal elements per second** (pulses closer together than that blur into each other). Each element carries log₂(L) bits. Multiply: 2B × log₂(L). In a perfectly silent channel you could keep adding levels forever, which is why Nyquist alone seems to have no limit.
- **Shannon:** in real life noise makes nearby levels impossible to tell apart. The more noise relative to signal, the fewer levels you can use. Shannon's formula gives the **absolute ceiling** for any coding scheme on that noisy channel. No real modem beats it.

### dB to ratio: the conversion table
| SNR in dB | SNR as a ratio = 10^(dB/10) |
|---|---|
| 0 dB | 1 (signal power = noise power) |
| 3 dB | about 2 |
| 10 dB | 10 |
| 20 dB | 100 |
| 30 dB | 1000 |
| 40 dB | 10,000 |

Notice **0 dB is a ratio of 1, not 0**. A 3000 Hz channel at 0 dB still has C = 3000 × log₂(2) = 3000 bps.

### Worked example: Shannon first, then Nyquist
A channel has B = 1 MHz and SNR = 63 (ratio).
1. Shannon ceiling: C = 10⁶ × log₂(1 + 63) = 10⁶ × log₂(64) = 10⁶ × 6 = **6 Mbps**.
2. How many levels would reach 6 Mbps? Nyquist: 6 × 10⁶ = 2 × 10⁶ × log₂(L), so log₂(L) = 3 and **L = 8**.
3. In practice engineers pick a little below the ceiling (for example 4 Mbps with 4 levels) to leave a safety margin.

### Worked example: how many levels are needed?
We need 48 kbps over a noiseless 4 kHz channel.
1. 48,000 = 2 × 4000 × log₂(L).
2. log₂(L) = 48,000 / 8000 = 6.
3. L = 2⁶ = **64 levels**.

> **Exam trap:** the answer is the number of levels L, not log₂(L). If you get "6", raise 2 to that power.

## 3.5 Transmission Media
### Guided (wired)
| Medium | Description | Notes |
|--------|-------------|-------|
| **Twisted pair (UTP/STP)** | Pairs of twisted copper wires; twisting reduces interference | Cat5e: 1 Gbps, Cat6: up to 10 Gbps (short), max segment **100 m**; RJ-45 connector |
| **Coaxial cable** | Central conductor, insulation, shield | Cable TV, old Ethernet; better shielding than UTP |
| **Optical fibre** | Light pulses in glass; immune to electrical interference, very high bandwidth, long distance | **Single-mode** (laser, very long distance), **multi-mode** (LED, shorter) |

### Unguided (wireless)
Radio waves, microwaves, infrared, satellite.

### Why does twisting help?
Interference from outside hits both wires of a pair almost equally. The receiver looks at the **difference** between the two wires, so an equal disturbance on both cancels out. Twisting makes sure that over the length of the cable each wire spends the same time nearer the noise source. UTP = unshielded twisted pair; STP adds a metal shield for noisy places such as factories.

### Why is single-mode fibre better over distance?
In multi-mode fibre the core is wide, so light bounces along many different paths of slightly different lengths. Pulses that started together arrive spread out (modal dispersion), and over long distances they blur into each other. Single-mode fibre has a very thin core, so light takes essentially one path and stays sharp for tens of kilometres.

### Choosing a medium: scenario table
| Situation | Best fit | Why |
|---|---|---|
| Desks to a switch in the same office (under 100 m) | Cat5e/Cat6 UTP | Cheap, easy RJ-45, 1 to 10 Gbps |
| Between floors in one building, a few hundred metres | Multi-mode fibre | Beyond UTP's 100 m, cheaper optics than single-mode |
| Between two cities or campuses tens of km apart | Single-mode fibre | Laser light, one path, very long reach |
| Beside heavy motors or welding equipment | Fibre (or STP) | Fibre carries light, so electrical noise cannot affect it |
| Cable TV to homes | Coaxial | Good shielding, carries many TV channels |
| No cable possible (moving users, remote sites) | Radio, microwave, satellite | Unguided media |

## 3.6 Line Coding (Digital → Digital)
How 1s and 0s are turned into voltage levels.
| Scheme | Idea | Note |
|--------|------|------|
| **NRZ-L** | High = 1, low = 0 | Long runs of same bit cause **synchronisation loss** |
| **NRZ-I** | A 1 = transition, 0 = no transition | Same issue for long 0s |
| **RZ** | Signal returns to zero mid-bit | Needs more bandwidth |
| **Manchester** | **Transition in the middle of every bit** (used for clock + data) | Self-synchronising; needs **double bandwidth**; used in classic Ethernet (10 Mbps) |
| **Differential Manchester** | Mid-bit transition for clock; presence/absence of transition at start of bit encodes data | Token ring |
| **AMI / Bipolar** | 1s alternate +/−, 0 = zero | Detects errors |
| **4B/5B, 8B/10B** | Block coding to ensure enough transitions | Fast Ethernet / Gigabit |

### Why does synchronisation matter?
The receiver has its own clock and samples the line once per bit. Clocks drift slightly. Each **transition** (change of level) lets the receiver re-align its clock. With no transitions for a long time (a long run of identical bits in NRZ-L, or of 0s in NRZ-I), the receiver may count 99 or 101 bits instead of 100. Manchester fixes this by forcing a transition in **every** bit; block coding (4B/5B) fixes it more cheaply by choosing codewords that never have long runs of 0s.

### Worked example: one bit pattern, four codes
Bits: **1 0 1 1 0 0 0 1**. (H = high, L = low. NRZ-I starts from low. Manchester uses the IEEE 802.3 convention: 0 = high-to-low, 1 = low-to-high in the middle of the bit; some textbooks use the opposite, so always check the stated convention.)

| Bit | 1 | 0 | 1 | 1 | 0 | 0 | 0 | 1 |
|---|---|---|---|---|---|---|---|---|
| NRZ-L | H | L | H | H | L | L | L | H |
| NRZ-I (flip on 1) | H | H | L | H | H | H | H | L |
| Manchester | L→H | H→L | L→H | L→H | H→L | H→L | H→L | L→H |
| AMI | +V | 0 | −V | +V | 0 | 0 | 0 | −V |

Step by step for NRZ-I: start low. Bit 1 → flip to H. Bit 0 → stay H. Bit 1 → flip to L. Bit 1 → flip to H. Bits 0 0 0 → stay H, H, H (no transitions: this is where sync could be lost). Bit 1 → flip to L.

For AMI: 0s are 0 V, and each 1 takes the **opposite** polarity of the previous 1: +V, −V, +V, −V. If the receiver ever sees two 1s of the same polarity in a row (a "bipolar violation"), it knows an error happened.

### Bandwidth and rate cost
| Code | Signal elements per data bit | Line rate for 10 Mbps of data |
|---|---|---|
| NRZ-L / NRZ-I | 1 | 10 Mbaud |
| Manchester | 2 (two half-bit levels) | 20 Mbaud |
| 4B/5B (+ NRZ-I) | 5 code bits per 4 data bits | 12.5 Mbaud (100 Mbps → 125 Mbps) |
| 8B/10B | 10 code bits per 8 data bits | 12.5 Mbaud (1 Gbps → 1.25 Gbaud) |

This is why Fast Ethernet moved from Manchester to 4B/5B: 25% extra instead of 100% extra.

## 3.7 Modulation (Digital → Analog)
To send digital data over analog channels (Wi-Fi, modems), change a carrier wave:
- **ASK:** amplitude shift keying. **FSK:** frequency. **PSK:** phase. **QAM:** amplitude + phase (used in Wi-Fi, cable).

### Why QAM?
A carrier wave has three things you can change: its height (amplitude), its speed of wiggling (frequency) and where it starts in its cycle (phase). ASK, FSK and PSK each change only one. QAM changes amplitude **and** phase together, so it can make many distinct symbols. 16-QAM has 16 symbols (4 bits each), 64-QAM has 64 (6 bits each), 256-QAM has 256 (8 bits each). More symbols means more bits per baud, but the symbols sit closer together and need a cleaner (higher SNR) channel, exactly as Shannon predicts.

*Analogy: ASK is talking louder or softer, FSK is talking higher or lower, PSK is starting your word a bit early or late, and QAM is using loudness and timing together.*

## 3.8 Multiplexing
Sharing one link among many signals.
| Type | How | Analogy |
|------|-----|---------|
| **FDM** | Each signal gets its own frequency band | Radio stations on different frequencies |
| **WDM** | FDM for light (different colours/wavelengths) in fibre | Different coloured lanes in glass |
| **TDM** | Each signal gets a time slot in turn (synchronous) | Taking turns to speak |
| **Statistical TDM** | Slots given only to active users | Open-seat seating, not fixed seats |

### Worked example: synchronous TDM link rate
Three sources each send 64 kbps. A synchronous TDM frame carries 1 byte (8 bits) from each source plus 1 framing bit, and 8000 frames are sent per second (64,000 / 8 = 8000).
1. Bits per frame = 3 × 8 + 1 = 25.
2. Link rate = 25 × 8000 = **200,000 bps = 200 kbps**.
3. Check: 3 × 64 kbps = 192 kbps of data, plus 8000 framing bits per second = 200 kbps.

### Synchronous vs statistical TDM
In synchronous TDM a silent source still owns its slot, so the slot travels empty. If users are bursty (bank terminals, chat users), most slots are wasted. Statistical TDM sends only the slots that have data, but each slot must now carry an **address** so the receiver knows whose data it is.

## 3.9 Transmission Modes
- **Simplex:** one direction only (keyboard → computer, TV broadcast).
- **Half duplex:** both directions, one at a time (walkie-talkie).
- **Full duplex:** both at once (telephone).
- **Serial** (bit by bit over one wire) vs **parallel** (several bits at once on multiple wires).
- **Synchronous** vs **asynchronous** transmission.

### Asynchronous vs synchronous: what is the overhead?
- **Asynchronous** (old serial ports, keyboards): each character travels alone, wrapped in a **start bit** and at least one **stop bit**, with idle gaps allowed between characters. For 8 data bits + 1 start + 1 stop = 10 bits, efficiency = 8 / 10 = **80%**.
- **Synchronous**: long blocks of bits are sent back to back, with the clock kept in step by the signal itself (line coding) and one header per frame. The overhead per byte is tiny.

### Why is parallel not always faster?
Parallel sends several bits at once, but over long cables the wires deliver their bits at slightly different times (skew) and interfere with each other. That is why modern long links (USB, SATA, PCIe, Ethernet) are all serial, running one very fast lane instead of many slow ones.

---

# Part B: Data Link Layer

## 3.10 The Big Idea
The data link layer delivers **frames** between **two directly connected nodes** (hop-to-hop). Its jobs:
1. **Framing:** marks the start and end of each frame.
2. **Physical (MAC) addressing.**
3. **Error detection (and correction).**
4. **Flow control** between adjacent nodes.
5. **Media access control** when the medium is shared.

It has two sublayers: **LLC** (Logical Link Control) and **MAC** (Media Access Control).

### Why is it needed at all?
The physical layer delivers a stream of bits that may be damaged and has no structure. The data link layer turns that into **trustworthy chunks between neighbours**: it knows where each chunk starts and ends, checks it for damage, and makes sure the sender does not overrun the receiver or talk over other stations.

### Hop-to-hop, not end-to-end
A packet going laptop → access point → router → server crosses three links. Each link uses its own frame, with its own source and destination MAC addresses, and the frame is rebuilt at every hop. The IP packet inside stays the same all the way; end-to-end delivery is the network layer's job.

*Analogy: a parcel sent across the country. The courier van between two depots is the data link layer: each van ride is one hop, with its own labels. The address on the parcel itself (the IP address) stays the same for the whole journey.*

| Sublayer | Faces | Typical jobs |
|---|---|---|
| LLC | The network layer above | Identifies the network protocol carried, flow and error control (when used) |
| MAC | The physical medium below | MAC addresses, framing on the medium, deciding who may transmit (CSMA/CD, token, etc.) |

## 3.11 Framing Methods
Receiver must know where one frame ends and the next begins.
1. **Character/byte count:** a field tells the frame length. (Fragile: if the count is corrupted, everything breaks.)
2. **Flag bytes with byte stuffing:** a special FLAG byte marks boundaries; if FLAG appears in the data, an **ESC** byte is stuffed before it.
3. **Flag bits with bit stuffing:** flag = `01111110`. Sender **inserts a 0 after every five consecutive 1s** in the data; the receiver removes it.
   - Data `0110111111011` → stuffed: `01101111101011` (after the five 1s, a 0 was inserted).
4. **Physical-layer coding violations.**

### Why is byte count fragile?
The receiver finds the start of frame 2 only by counting the bytes that frame 1's length field promised. If noise changes that count from 20 to 28, the receiver starts frame 2 eight bytes late, reads garbage as frame 2's length, and every later boundary is wrong too. There is no marker to resynchronise on.

### Why does bit stuffing work?
The flag `01111110` contains six 1s in a row. If the data is never allowed to contain six 1s in a row, the flag can never appear inside the data. Inserting a 0 after every five 1s guarantees that. The receiver applies the reverse rule: **after five 1s, if the next bit is 0, delete it; if it is 1, this is a flag (or an error).**

### Worked example: bit stuffing step by step
Data: `0110111111011` (the example above).

| Bits read | Run of 1s | Action |
|---|---|---|
| 0 | 0 | copy |
| 1, 1 | 1, 2 | copy |
| 0 | 0 | copy |
| 1, 1, 1, 1, 1 | 1 to 5 | copy; run reached 5, so **insert 0**, reset run to 0 |
| 1 | 1 | copy |
| 0 | 0 | copy |
| 1, 1 | 1, 2 | copy |

Result: `0110 11111 0 1011` = `01101111101011`. One 0 was added, so 13 data bits became 14 bits.

**Rule reminders:**
- The 0 is inserted after five 1s **even if the next data bit is already 0**, because the receiver always deletes the bit after five 1s.
- The run counter restarts after each stuffed 0. Ten 1s in a row become `11111 0 11111 0`.

### Worked example: destuffing at the receiver
Received payload (between flags): `01111101111100`.
Read 0, then 11111, then the next bit is 0: delete it. Then 11111 again, then 0: delete it. Then the final 0 is data.
Original: `0 11111 11111 0` = `011111111110`.

### Byte stuffing in one picture
Data bytes: `A  FLAG  B  ESC  C` → sent as `FLAG  A  ESC FLAG  B  ESC ESC  C  FLAG`. Every FLAG or ESC that is part of the data gets an ESC in front of it; the receiver removes one ESC and keeps the byte after it as plain data.

## 3.12 Error Detection and Correction
Errors happen due to noise. Types: **single-bit** and **burst** errors.

A **burst error** of length n means the first and last bits of a damaged stretch of n bits are wrong (the bits in between may or may not be). Impulse noise causes bursts: a 1 ms spike on a 10 Mbps link can damage up to 10,000 bits.

### The big idea of all error detection
The sender adds some **redundant bits** computed from the data. The receiver recomputes them from what arrived. If they do not match, something changed. More redundancy (and smarter maths) catches more kinds of errors; **correction** needs even more redundancy than detection, because the receiver must also work out which bit changed.

### (a) Parity Check
- Add **one extra bit** so total number of 1s is even (even parity) or odd (odd parity).
- Detects all **odd** number of bit errors; misses even numbers.
- Example (even parity): data `1011001` has four 1s → parity bit **0** → `10110010`. Data `1011101` has five 1s → parity bit **1**.
- **2D parity** (row and column parity) can detect and correct a single-bit error.

**Why are even numbers of errors missed?** Every flipped bit changes the count of 1s by one. Two flips change it by two (or by zero), so an even count stays even. The receiver only checks "even or odd", so it cannot tell.

**Worked example: 2D parity correcting one bit.** Even parity, three data rows of 4 bits:

| | c1 | c2 | c3 | c4 | row parity |
|---|---|---|---|---|---|
| Row 1 | 1 | 0 | 1 | 1 | 1 |
| Row 2 | 0 | 1 | 1 | 0 | 0 |
| Row 3 | 1 | 1 | 0 | 1 | 1 |
| Column parity | 0 | 0 | 0 | 0 | 0 |

Suppose row 2, column 3 flips (0110 arrives as 0100). Row 2 now has one 1 plus parity 0: odd, **fails**. Column 3 now has 1, 0, 0 plus parity 0: odd, **fails**. Every other row and column passes. The failing row and column cross at exactly one bit, so the receiver flips it back. (If two bits in the same row flip, the row passes but two columns fail, so the error is detected but cannot be located.)

### (b) Checksum (used by IP, TCP, UDP)
1. Divide data into 16-bit words.
2. Add them using **one's complement** addition (wrap the carry around).
3. Take the one's complement of the sum → checksum.
4. Receiver adds everything including the checksum → result should be all 1s (or after complement, 0).

**Worked example (hex):** words `0x8F3A` and `0x9C21`.
1. Add: 0x8F3A + 0x9C21 = 0x12B5B. That is 17 bits.
2. Wrap the carry: 0x2B5B + 0x1 = **0x2B5C**.
3. Complement (flip every bit): ~0x2B5C = **0xD4A3**. This is the checksum.
4. Receiver: 0x8F3A + 0x9C21 + 0xD4A3, with carries wrapped, = **0xFFFF**. All 1s, so accepted.

**Why does it work?** A number plus its own one's complement is always all 1s. The checksum is the complement of the data's sum, so data + checksum = all 1s, unless something changed. It is cheap to compute in software, which is why IP, TCP and UDP use it, but it is weaker than CRC: for example, swapping two 16-bit words gives the same sum and goes unnoticed.

### (c) Cyclic Redundancy Check (CRC): the standard at the data link layer
Treat the bit string as a polynomial and divide by an agreed **generator polynomial** using **XOR (modulo-2) arithmetic**. The remainder is the **CRC (FCS)**.

**Steps (sender):**
1. Generator G has *r + 1* bits. Append **r zeros** to the data.
2. Divide using modulo-2 division. The **r-bit remainder** is the CRC.
3. Replace the appended zeros with the remainder and send.

**Receiver:** divides the received frame by G. **Remainder 0 → no error detected.**

**Worked example:**
Data = `1101011011`, Generator = `10011` (x⁴ + x + 1) → r = 4.
- Append 4 zeros: `11010110110000`.
- Dividing by `10011` (modulo 2) gives remainder **`1110`**.
- Transmitted frame = `1101011011` + `1110` = **`11010110111110`**.
- Receiver divides `11010110111110` by `10011` → remainder `0000` ✔.

CRC detects all single-bit errors, all double-bit errors (with a good G), any odd number of errors (if G has factor x+1), and all burst errors up to length r. Ethernet uses **CRC-32**.

**The same division traced step by step.** Modulo-2 rules: no carries and no borrows; 0−0 = 0, 1−1 = 0, 1−0 = 1, 0−1 = 1 (that is just XOR). At each step, if the leading bit is 1, XOR the generator under it; if it is 0, just move along.

| Step | Bits under the generator | XOR with 10011 | Result |
|---|---|---|---|
| 1 | 11010 | 10011 | 01001 |
| 2 | 10011 (after bringing down the next bit) | 10011 | 00000 |
| 3 | (leading 0s skipped) 10110 | 10011 | 00101 |
| 4 | 10100 | 10011 | 00111 |
| End | last 4 bits left | | **1110** |

**Reading the generator.** x⁴ + x + 1 means "there is a 1 at the x⁴, x¹ and x⁰ positions": 1 0 0 1 1. The **degree** (highest power) is r, the number of CRC bits; the bit string is one longer.

| Generator polynomial | Bit string | r (CRC bits) |
|---|---|---|
| x³ + x + 1 | 1011 | 3 |
| x³ + 1 | 1001 | 3 |
| x⁴ + x + 1 | 10011 | 4 |
| x⁵ + x² + 1 | 100101 | 5 |
| CRC-32 (Ethernet) | 33 bits | 32 |

*Analogy: CRC is like dividing a big number by 7 and sending the remainder with it. The receiver divides again; if the remainder does not match, the number was changed. Modulo-2 division is just a version of long division with XOR instead of subtraction, which hardware can do very fast with shift registers.*

### (d) Hamming Distance and Hamming Code
- **Hamming distance** = number of bit positions in which two codewords differ.
- To **detect d** errors you need minimum distance **d + 1**. To **correct d** errors you need **2d + 1**.
- **Hamming code** adds parity bits at positions that are **powers of 2** (1, 2, 4, 8...) so a single-bit error can be located and corrected.
- Number of parity bits *r* needed for *m* data bits: **2ʳ ≥ m + r + 1**. Example: m = 4 → r = 3 → (7,4) Hamming code.

**Why d + 1 and 2d + 1?** Think of codewords as towns and each bit error as one step along a road.
- **Detect:** if every pair of towns is at least d + 1 steps apart, then d steps from a town can never land on another town, so the receiver always lands on a "non-town" and knows something is wrong.
- **Correct:** if towns are at least 2d + 1 apart, then after d steps you are still closer to your own town than to any other, so the receiver picks the nearest town and gets the right one.

**Quick distance check:** XOR the two words and count the 1s. `10110110` XOR `11100011` = `01010101`, which has four 1s, so the distance is 4. For a whole code, the **minimum** distance over all pairs decides what it can guarantee.

**How many parity bits?** The r parity bits form a pattern (the syndrome) that must name every possible single-error position (m + r of them) plus "no error" (1 more). r bits make 2ʳ patterns, hence 2ʳ ≥ m + r + 1.

| Data bits m | Smallest r | Code |
|---|---|---|
| 4 | 3 | (7,4) |
| 8 | 4 | (12,8) |
| 11 | 4 | (15,11) |
| 16 | 5 | (21,16) |
| 32 | 6 | (38,32) |
| 64 | 7 | (71,64) |

**Worked example: building and correcting a (7,4) Hamming codeword** (even parity; positions 1 to 7 from the left; parity at 1, 2, 4; data at 3, 5, 6, 7).

Each parity bit covers the positions whose binary number contains it:
- p1 covers positions with bit value 1: 1, 3, 5, 7.
- p2 covers positions with bit value 2: 2, 3, 6, 7.
- p4 covers positions with bit value 4: 4, 5, 6, 7.

Data `1001` goes into d3 = 1, d5 = 0, d6 = 0, d7 = 1.
1. p1: d3 + d5 + d7 = 1 + 0 + 1 = 2 (even) → p1 = 0.
2. p2: d3 + d6 + d7 = 1 + 0 + 1 = 2 (even) → p2 = 0.
3. p4: d5 + d6 + d7 = 0 + 0 + 1 = 1 (odd) → p4 = 1.
4. Codeword (positions 1 to 7) = p1 p2 d3 p4 d5 d6 d7 = **0011001**.

Now bit 5 flips in transit: the receiver gets `0011101`.

| Check | Positions | Bits received | Count of 1s | Result |
|---|---|---|---|---|
| p1 | 1, 3, 5, 7 | 0, 1, 1, 1 | 3 (odd) | fail → 1 |
| p2 | 2, 3, 6, 7 | 0, 1, 0, 1 | 2 (even) | pass → 0 |
| p4 | 4, 5, 6, 7 | 1, 1, 0, 1 | 3 (odd) | fail → 1 |

Syndrome = p4 p2 p1 = 1 0 1 = **5**. Flip bit 5 back to get 0011001. A syndrome of 0 means no single-bit error.

### Choosing an error-control method
| Method | Detects | Corrects | Typical use |
|---|---|---|---|
| Single parity | Any odd number of errors | Nothing | Old serial links, memory parity |
| 2D parity | Most errors, including all 1-, 2- and 3-bit errors | A single-bit error | Simple block codes |
| Checksum | Most errors; cheap in software | Nothing | IP header, TCP, UDP |
| CRC | All bursts ≤ r, all odd errors (with x + 1), very strong | Nothing | Ethernet, Wi-Fi, HDLC (data link layer) |
| Hamming code | 2 errors (with distance 3, if not correcting) | 1 error | ECC memory, links where resending is costly |

**Detect-and-resend vs correct:** on a cheap, fast link it is simpler to detect an error and ask for the frame again (ARQ, next section). Where resending is slow or impossible (deep-space probes, memory chips, one-way broadcast), forward error correction such as Hamming codes is used.

## 3.13 Data Link Flow Control and ARQ (Automatic Repeat reQuest)
Flow control stops a fast sender from drowning a slow receiver. Error control uses ACKs and retransmission.

### Stop-and-Wait
Sender sends **one frame**, waits for ACK, then sends the next. If no ACK arrives before a **timeout**, it resends.
- Simple, but wastes bandwidth on long links (poor utilisation: see *Performance Calculations*).
- *Analogy: reading one SMS and waiting for the reply before sending the next one.*

**Why does stop-and-wait need sequence numbers?** Suppose frame 0 arrives but its ACK is lost. The sender times out and sends frame 0 again. Without a number, the receiver would accept the copy as new data and deliver it twice. With a 1-bit sequence number (frames alternate 0, 1, 0, 1 ...) the receiver, now expecting frame 1, sees "0" and knows it is a duplicate: it discards the copy but **re-sends the ACK**, so the sender can move on.

**Worked example: stop-and-wait utilisation.** Link 1 Mbps, frames 1000 bits, one-way propagation delay Tp = 5 ms.
1. Transmission time Tt = 1000 / 10⁶ = 1 ms.
2. a = Tp / Tt = 5.
3. One cycle = send (Tt) + frame travels (Tp) + ACK travels back (Tp) = Tt + 2Tp = 11 ms (ACK time ignored).
4. Utilisation = Tt / (Tt + 2Tp) = 1 / (1 + 2a) = 1 / 11 ≈ **9.1%**. The link is idle more than 90% of the time.
5. To keep the link busy, the sender should have about 1 + 2a = 11 frames in flight: that is what sliding windows do.

### Sliding Window Protocols
Send several frames before waiting for ACKs (**pipelining**), improving utilisation. Frames are numbered with *k*-bit sequence numbers.

| Protocol | Sender window | Receiver window | Behaviour on error | Max sender window |
|----------|---------------|------------------|--------------------|-------------------|
| **Go-Back-N (GBN)** | N | 1 (accepts in order only) | Resends the lost frame **and all following** frames; uses cumulative ACKs | **2ᵏ − 1** |
| **Selective Repeat (SR)** | N | N (buffers out-of-order frames) | Resends **only the lost frame** | **2ᵏ⁻¹** |

*Analogy: A teacher dictating a passage. GBN: "You missed line 5? I'll repeat from line 5 onward." SR: "Only line 5 again."*

- GBN: simple receiver, wasteful retransmissions. SR: efficient, more complex (buffer + timers per frame).
- **Piggybacking:** sending ACK inside a data frame going the other way.

**Window limits for common k:**
| k (bits) | Sequence numbers | GBN max window 2ᵏ − 1 | SR max window 2ᵏ⁻¹ |
|---|---|---|---|
| 2 | 0 to 3 | 3 | 2 |
| 3 | 0 to 7 | 7 | 4 |
| 4 | 0 to 15 | 15 | 8 |
| 5 | 0 to 31 | 31 | 16 |

**Why 2ᵏ − 1 for GBN?** With k = 2 (numbers 0 to 3), imagine a window of 4: the sender sends 0, 1, 2, 3. If every frame arrives, the receiver expects 0 next (a new 0). If instead every ACK is lost, the sender resends the old 0. The receiver cannot tell the old 0 from a new 0. With a window of 3 (0, 1, 2), the receiver would be expecting 3, so an old 0 is clearly a duplicate.

**Why only 2ᵏ⁻¹ for SR?** The SR receiver accepts any frame inside its window, not only the next one. With k = 2 and a window of 3: frames 0, 1, 2 arrive, the receiver slides its window to 3, 0, 1, but all ACKs are lost. The sender resends old frame 0, which falls **inside** the new window and is wrongly stored as new data. With a window of 2 (half the numbers), the old window and the new window never overlap.

**Worked example: who resends what?** The sender has sent frames 0 to 6; frame 2 is lost, all others arrive.
| | Receiver does | Sender resends | Count |
|---|---|---|---|
| GBN | Accepts 0, 1; discards 3, 4, 5, 6 (out of order) | 2, 3, 4, 5, 6 | 5 frames |
| SR | Accepts 0, 1; buffers 3, 4, 5, 6 | 2 only | 1 frame |

**Worked example: sequence bits to fill the pipe.** From the stop-and-wait example, the window must be at least 11.
- GBN: 2ᵏ − 1 ≥ 11 → k = 4 (window up to 15).
- SR: 2ᵏ⁻¹ ≥ 11 → k = 5 (window up to 16).

## 3.14 Medium Access Control (MAC): Sharing a Channel
When many nodes share one channel, we need rules to avoid collisions. (Analogy: many people talking in one room.)

### Random-Access Protocols
**ALOHA**
- **Pure ALOHA:** send any time; if a collision (no ACK), wait a random time and retry.
  - Vulnerable period = **2T** (T = frame time). Throughput **S = G·e⁻²ᴳ**, max **≈ 18.4 %** at G = 0.5.
- **Slotted ALOHA:** time divided into slots; frames may start only at slot boundaries.
  - Vulnerable period = **T**. Throughput **S = G·e⁻ᴳ**, max **≈ 36.8 %** at G = 1.

**What are G and S?** G is the **offered load**: the average number of frames that stations try to send per frame time (new frames plus retries). S is the **throughput**: the average number of frames per frame time that get through without a collision. S can never be more than 1.

**Why is the pure ALOHA vulnerable period 2T?** Our frame starts at time 0 and ends at T. Any other frame that started between −T and 0 is still on the air when ours starts; any frame that starts between 0 and T overlaps our tail. That window is 2T long. Slotting forces everyone to start on a boundary, so only frames in **the same slot** can collide: the window shrinks to T, and the maximum throughput doubles.

**Throughput at different loads (check with a calculator):**
| G | Pure S = G e⁻²ᴳ | Slotted S = G e⁻ᴳ |
|---|---|---|
| 0.25 | 0.152 | 0.195 |
| 0.5 | **0.184** (pure max) | 0.303 |
| 1 | 0.135 | **0.368** (slotted max) |
| 2 | 0.037 | 0.271 |

Notice that pushing more load past the peak makes throughput **fall**: more frames collide than succeed.

**Worked example: frames per second.** A pure ALOHA channel runs at 200 kbps with 200-bit frames, and stations offer 1000 frames/s.
1. T = 200 / 200,000 = 1 ms.
2. G = 1000 frames/s × 0.001 s = 1 frame per frame time.
3. S = 1 × e⁻² = 0.135.
4. Successful frames = 0.135 × 1000 = **about 135 frames/s**. With slotted ALOHA at the same load it would be 0.368 × 1000 = about 368.

**CSMA (Carrier Sense Multiple Access):** "Listen before you talk."
- **1-persistent:** if idle send immediately; if busy keep listening and send as soon as idle.
- **Non-persistent:** if busy, wait a random time before checking again.
- **p-persistent:** if idle, send with probability p (slotted).

**Comparing the three:** 1-persistent wastes no idle time but, if two stations are waiting, both jump in the instant the line goes idle and collide for certain. Non-persistent avoids that pile-up but leaves the line idle while stations are waiting randomly. p-persistent sits in between. Carrier sense still cannot prevent every collision: because of propagation delay, a station far away may not yet "hear" a frame that has just started.

**CSMA/CD (Collision Detection)**: used by **classic wired Ethernet (half duplex)**
1. Listen; if idle, transmit.
2. While transmitting, keep listening for a collision.
3. On collision: send a short **jam signal**, stop, then wait a random time using **binary exponential backoff** (after the *n*-th collision pick a random number in 0 … 2ⁿ − 1 slot times).
- **Key rule:** frame transmission time ≥ 2 × propagation delay, so the sender is still transmitting when the collision signal returns. → **minimum frame size = 2 × Tp × Bandwidth.** (Ethernet 10 Mbps: min frame 64 bytes, slot time 51.2 µs.)

**Why the 2 × Tp rule?** Worst case: station A at one end starts sending. Just before A's first bit reaches the far end (almost Tp later), station B at the far end starts too. The collision happens near B, and the damaged signal needs another Tp to travel back to A. So A only learns of the collision about 2Tp after it started. If A had already finished sending, it would think the frame was fine. Hence the frame must last at least 2Tp.

**Worked example: minimum frame size.** 10 Mbps Ethernet with a worst-case Tp of 25.6 µs: minimum frame = 2 × 25.6 × 10⁻⁶ × 10 × 10⁶ = 512 bits = **64 bytes**, and 2Tp = 51.2 µs is the slot time. If the bit rate rises to 100 Mbps with the same 64-byte minimum, the frame lasts one tenth as long, so the network can be only about one tenth as long. That is why faster Ethernet shrank collision domains and then moved to full-duplex switches, where CSMA/CD is not needed at all.

**Worked example: binary exponential backoff** (slot time 51.2 µs).
| After collision number n | K is picked from | Longest wait |
|---|---|---|
| 1 | 0 to 1 | 1 × 51.2 = 51.2 µs |
| 2 | 0 to 3 | 3 × 51.2 = 153.6 µs |
| 3 | 0 to 7 | 7 × 51.2 = 358.4 µs |
| 4 | 0 to 15 | 15 × 51.2 = 768 µs |

The range doubles each time, so stations that keep colliding spread further apart. (Real Ethernet caps the range at 0 to 1023 after the 10th collision and gives up after 16 attempts.)

**CSMA/CA (Collision Avoidance)**: used by **Wi-Fi** (see *Wireless Networks*).

**Why can't Wi-Fi just use CSMA/CD?** A radio's own transmission is far louder at its antenna than any distant station, so it cannot hear a collision while sending. Also, two stations may both reach the access point but not each other (the hidden station problem), so neither could detect the collision anyway. Wi-Fi therefore tries to avoid collisions (random waits, optional RTS/CTS) and uses ACKs to learn whether a frame got through.

### Controlled Access
- **Polling:** a master asks each station in turn.
- **Token passing:** a token circulates; only the holder may send (Token Ring).
- **Reservation:** stations book slots first.

**Why choose controlled access?** No collisions happen, and the worst-case wait is bounded (for example, one trip of the token around the ring). That predictability suits factory control and real-time systems. The costs: a lost token or a failed master must be recovered, and at light load a station still waits for its turn.

### Channelisation
FDMA, TDMA, CDMA (each user gets a code; used in 3G).

**Worked example: CDMA decoding.** Station A's chip code is [+1 +1 +1 +1], B's is [+1 −1 +1 −1]. A sends bit 1 (sends its code), B sends bit 0 (sends its code negated: [−1 +1 −1 +1]). The channel adds them: [0 +2 0 +2].
- Decode A: multiply chip by chip with A's code and add: 0 + 2 + 0 + 2 = 4; divide by 4 chips → **+1 → bit 1**.
- Decode B: 0 − 2 + 0 − 2 = −4; divide by 4 → **−1 → bit 0**.
- A result of 0 would mean that station sent nothing. The codes are **orthogonal** (their chip-by-chip product sums to 0), which is why each station's signal cancels out when decoding the other.

### Summary table: which access method when?
| Method | Collisions? | Best for | Weak point |
|---|---|---|---|
| Pure / slotted ALOHA | Yes | Very light, bursty traffic; satellite uplinks | Low maximum throughput (18.4% / 36.8%) |
| CSMA/CD | Yes, detected quickly | Classic shared wired Ethernet | Needs minimum frame size; not for radio |
| CSMA/CA | Avoided, not detected | Wi-Fi | Extra waiting and ACK overhead |
| Polling / token passing | No | Real-time and factory networks needing bounded delay | Master or token failure; waits at light load |
| FDMA / TDMA / CDMA | No (separate channels) | Mobile phone systems | Fixed share per user or code planning |

## Common Mistakes to Avoid
1. **Putting dB straight into Shannon.** 30 dB means SNR = 1000, not 30. And 0 dB means SNR = 1, not 0.
2. **Using L instead of log₂(L) in Nyquist.** 8 levels give 3 bits per element, not 8.
3. **Adding Nyquist's "2" to Shannon.** Shannon is B × log₂(1 + SNR); there is no 2 in front.
4. **Answering log₂(L) when the question asks for levels.** If you get 4, the answer is 2⁴ = 16 levels.
5. **Confusing baud and bps.** Bit rate = baud × bits per element; they are equal only for 2-level signals.
6. **Appending the wrong number of zeros for CRC.** Append r = degree of the generator = (number of generator bits − 1), not the number of generator bits.
7. **Doing ordinary subtraction in CRC division.** Modulo-2 division uses XOR: no borrows, no carries.
8. **Sending the zeros instead of the remainder.** The appended zeros are replaced by the CRC remainder.
9. **Forgetting to stuff after the last run of five 1s,** or waiting for six 1s before inserting the 0.
10. **Believing parity catches every error.** A single parity bit misses every even number of flipped bits.
11. **Dropping the carry in the Internet checksum.** One's complement addition wraps the carry around to the low end.
12. **Forgetting to complement the checksum.** The checksum is the complement of the sum, not the sum.
13. **Mixing up d + 1 and 2d + 1.** Detection needs d + 1; correction needs 2d + 1. A distance-3 code detects 2 or corrects 1.
14. **Mixing up GBN and SR window limits.** GBN: 2ᵏ − 1. SR: 2ᵏ⁻¹. SR's limit is the smaller one.
15. **Saying GBN resends only the lost frame.** GBN resends the lost frame and everything sent after it.
16. **Mixing up the ALOHA formulas.** Pure: G e⁻²ᴳ, max 18.4% at G = 0.5. Slotted: G e⁻ᴳ, max 36.8% at G = 1.
17. **Using Tp instead of 2Tp for the CSMA/CD minimum frame.** The collision news needs a round trip.
18. **Saying 2ⁿ instead of 2ⁿ − 1 for backoff.** After the 3rd collision K is from 0 to 7, not 0 to 8.
19. **Thinking CRC corrects errors.** CRC only detects; the frame is discarded or retransmitted.
20. **Saying Manchester saves bandwidth.** It doubles the signal rate in exchange for self-clocking.

## Check Yourself
1. A 4000 Hz noiseless channel uses 4 signal levels. What is its Nyquist maximum bit rate? If the channel instead has SNR = 15 (ratio), what is its Shannon capacity?
2. Stuff the data 0111111011111100 using the 01111110 flag rule.
3. Data 1101 is protected with CRC generator 1011 (x³ + x + 1). Which bits are appended, and what frame is sent? What remainder does the receiver get if the frame arrives intact?
4. How many Hamming parity bits are needed for 8 data bits? What is the minimum Hamming distance needed to correct 2 errors?
5. A link uses 4-bit sequence numbers. What are the largest windows for Go-Back-N and for Selective Repeat?
6. A slotted ALOHA channel is offered G = 0.5. What is the throughput? Is that the maximum for slotted ALOHA?

**Answers**
1. Nyquist: 2 × 4000 × log₂(4) = 2 × 4000 × 2 = 16,000 bps. Shannon: 4000 × log₂(1 + 15) = 4000 × 4 = 16,000 bps. Here both limits happen to be the same.
2. Read 0, then 111111: after the fifth 1 insert a 0, then the sixth 1 follows. Then 0. Then 111111 again: insert a 0 after the fifth 1, then the sixth 1. Then 00. Result: 0 11111 0 1 0 11111 0 1 00 = 011111010111110100 (two 0s added, 16 bits become 18).
3. r = 3, so append 000 to get 1101000. Dividing by 1011 gives remainder 001, so the frame sent is 1101001. An intact frame divided by 1011 leaves remainder 000.
4. Find the smallest r with 2^r >= 8 + r + 1: r = 3 gives 8 >= 12 (no), r = 4 gives 16 >= 13 (yes), so 4 parity bits, a (12,8) code. Correcting 2 errors needs minimum distance 2 x 2 + 1 = 5.
5. Go-Back-N: 2^4 - 1 = 15. Selective Repeat: 2^(4-1) = 8.
6. S = 0.5 x e^(-0.5) = about 0.303 (30.3%). No: slotted ALOHA peaks at G = 1 with S = e^(-1), about 0.368 (36.8%).

## 3.15 Quick Revision Box
- Physical layer = bits, signals, media; Nyquist (noiseless) and Shannon (noisy).
- DLL = framing, MAC addressing, error detection (parity, checksum, CRC), flow control, MAC.
- CRC: append r zeros, divide (XOR), remainder = CRC. Bit stuffing: add 0 after five 1s.
- GBN window ≤ 2ᵏ − 1; SR window ≤ 2ᵏ⁻¹.
- Pure ALOHA max 18.4%, Slotted ALOHA max 36.8%. CSMA/CD: min frame = 2·Tp·B.
- Bit rate = baud × log₂(L). Nyquist: 2B log₂(L). Shannon: B log₂(1 + SNR), SNR = 10^(dB/10); take the smaller limit.
- Impairments: attenuation (weaker), distortion (reshaped), noise (added: thermal, crosstalk, impulse).
- UTP max 100 m; single-mode fibre for long distance, multi-mode for short.
- Manchester: mid-bit transition, self-clocking, double bandwidth. 4B/5B: 25% overhead (100 → 125 Mbps). AMI: 1s alternate +/−, 0 = 0 V.
- Async framing 1 start + 8 data + 1 stop = 80% efficient.
- Parity: catches odd numbers of errors only; 2D parity corrects one bit.
- Checksum: one's complement sum with carry wrap, then complement; receiver's total must be all 1s.
- Hamming: detect d needs d + 1, correct d needs 2d + 1; 2ʳ ≥ m + r + 1; parity at positions 1, 2, 4, 8; syndrome = position of the bad bit.
- Stop-and-wait utilisation = 1 / (1 + 2a), a = Tp / Tt; window to fill the pipe ≈ 1 + 2a.
- Backoff after n-th collision: 0 to 2ⁿ − 1 slots. 1-persistent CSMA: waiting stations collide when the line frees up.
- Wi-Fi uses CSMA/CA (cannot detect collisions; hidden stations). Token passing gives bounded delay.

---

# 4. Switching and LANs

## 4.1 The Big Idea
A network has two jobs that sound simple: get data **from one machine to another**, and do it **without wasting the links in between**.

This chapter answers three questions:
1. **How is a path shared?** Either a path is reserved for you (circuit switching) or everybody's data is chopped into packets that take turns on the links (packet switching).
2. **How does a LAN deliver a frame to the right machine?** Ethernet gives every card a MAC address, and a switch learns which port each MAC sits behind.
3. **How do we keep a LAN tidy and safe?** VLANs split one switch into several LANs, STP stops loops, and ARP finds the MAC address that goes with an IP address.

Most NSCT questions on this topic are **small traces and counts**: "which ports does this frame leave by?", "how many collision domains?", "how long does the packet take?", "which switch becomes root?". If you can work these out on paper, step by step, you will get them right. This chapter shows you how.

> **How to study this chapter:** for every worked example, cover the answer, do the steps yourself, then compare. The test checks whether you can *apply* the rules, not just repeat them.

## 4.2 Switching: Moving Data Through a Network
A big network can't connect every pair of devices directly, so **switches/routers** in between forward the data.

### Why not connect everything directly?
With n devices, a direct cable between every pair needs n(n - 1)/2 cables. For 100 devices that is 100 x 99 / 2 = 4,950 cables. Instead, devices share links through switches and routers. The question is *how* they share.

### (a) Circuit Switching
A **dedicated end-to-end path** is set up before data flows (setup → transfer → teardown). Resources are reserved for the whole call.
- ✔ Guaranteed bandwidth and constant delay.
- ✘ Wasteful: the line is idle during silence; setup delay.
- *Analogy: A telephone call. The line is yours until you hang up.*

**Why is it wasteful?** In a phone call each person talks less than half the time. The reserved capacity sits idle during every pause, and nobody else is allowed to use it.

### (b) Packet Switching
Data is divided into **packets**; each carries a header with addresses. Packets share links and use **store-and-forward**: a router receives the whole packet before forwarding.
- ✔ Efficient use of links (statistical multiplexing), robust.
- ✘ Variable delay (queuing), possible loss/reordering.
- *Analogy: Sending a long book by posting its chapters as separate envelopes; each may take a different route.*

**Why is it efficient?** Most computer traffic is **bursty**: a user loads a page, then reads for a minute. With packet switching, a link carries whoever has a packet ready right now. Idle users take nothing, so busy users get the spare capacity. This on-demand sharing is called **statistical multiplexing**.

**Why does delay vary?** If many packets reach a router at the same moment, they wait in a queue. The queue length changes all the time, so the delay changes too.

Two flavours:
| Datagram (connectionless) | Virtual Circuit (connection-oriented) |
|---------------------------|----------------------------------------|
| Each packet routed independently using the destination address | A path is set up first; packets carry a short VC number |
| Packets may arrive out of order | Packets arrive in order |
| No setup; IP works this way | Setup needed; ATM, Frame Relay, MPLS |

**Why do datagrams arrive out of order?** Each router picks the best next hop for each packet at that moment. If packet 1 is sent on a slower path than packet 2, packet 2 can overtake it. A virtual circuit fixes the path once, so every packet follows the same route and order is kept.

**Why is a VC number enough?** During setup each switch writes a table row: "VC 17 arriving on port 2 goes out on port 5 as VC 23". After that, packets only need the short number, which is faster to look up than a full address.

### (c) Message Switching
The whole message is stored and forwarded at each node (rare today).

### Worked example 1: circuit vs message vs packet switching
A 1 Mbit message must cross **3 links**, each 1 Mbps (so there are 2 routers in the middle). Ignore propagation and headers.

**Circuit switching** (setup 0.5 s): the bits flow straight through the reserved path.
- Setup: 0.5 s
- Transfer: 1 Mbit / 1 Mbps = 1 s
- Total = **1.5 s**

**Message switching:** each router must receive the whole 1 Mbit message before sending it on.
- One link: 1 Mbit / 1 Mbps = 1 s
- Three links one after another: 3 x 1 = **3 s**

**Packet switching** with 10 packets of 100 kbit each:
- One packet on one link: 100,000 / 1,000,000 = 0.1 s
- The first packet needs 3 x 0.1 = 0.3 s to reach the end.
- While packet 1 is on link 2, packet 2 is already on link 1. The links work at the same time (this is **pipelining**), so after the first packet arrives, one more arrives every 0.1 s.

| Time (s) | Link 1 | Link 2 | Link 3 |
|----------|--------|--------|--------|
| 0.0-0.1 | P1 | - | - |
| 0.1-0.2 | P2 | P1 | - |
| 0.2-0.3 | P3 | P2 | P1 (arrives at 0.3) |
| 0.3-0.4 | P4 | P3 | P2 (arrives at 0.4) |
| ... | ... | ... | ... |
| 1.1-1.2 | - | - | P10 (arrives at 1.2) |

**Formula:** time = (number of packets + number of links - 1) x (time for one packet on one link)
= (10 + 3 - 1) x 0.1 = 12 x 0.1 = **1.2 s**.

Packet switching beats message switching because the links work in parallel.

### Worked example 2: store-and-forward delay for one packet
A 1500-byte packet goes from host to host through 2 store-and-forward switches, so it crosses **3 links** of 10 Mbps.
1. Bits: 1500 x 8 = 12,000 bits.
2. Transmission time per link: 12,000 / 10,000,000 = 0.0012 s = **1.2 ms**.
3. Each switch waits for the whole packet, so the packet is sent once on every link: 3 x 1.2 = **3.6 ms**.

If each link also had 5 ms of propagation delay, add 3 x 5 = 15 ms, giving 18.6 ms. Remember: with N links you pay **both** transmission and propagation N times.

## 4.3 Local Area Networks (LANs) and Ethernet
A **LAN** covers a small area (home, office, campus). **Ethernet (IEEE 802.3)** is the dominant wired LAN technology.

### Ethernet Standards
| Name | Speed | Medium |
|------|-------|--------|
| 10BASE-T | 10 Mbps | UTP |
| 100BASE-TX (Fast Ethernet) | 100 Mbps | UTP Cat5 |
| 1000BASE-T (Gigabit) | 1 Gbps | UTP Cat5e/6 |
| 10GBASE-SR/LR | 10 Gbps | Fibre |

**Reading the names:** the number is the speed in Mbps (10G = 10 Gbps), BASE means baseband (one signal on the cable), and the last part is the medium (T = twisted pair, SR/LR = short-range and long-range fibre).

### MAC (Physical/Hardware) Address
- **48 bits** (6 bytes), written in hex: `00-1A-2B-3C-4D-5E`.
- First 24 bits = **OUI** (vendor), last 24 bits = device serial.
- Burned into the NIC; flat (no network/host split). Broadcast MAC = `FF-FF-FF-FF-FF-FF`.
- *Analogy: IP address = where you live now (changes when you move); MAC address = your CNIC number (stays with you).*

**Worked example:** for `3C-52-82-1A-07-FF`, the OUI (vendor part) is the first 3 bytes, `3C-52-82`, and the card's own serial is `1A-07-FF`. Each pair of hex digits is one byte (8 bits), so 6 pairs = 48 bits.

**Why "flat"?** An IP address has a network part, so routers can group addresses by network. A MAC address has no such part: two cards made by the same vendor could be on opposite sides of the world. That is why MAC addresses are only used **inside one LAN**, and IP addresses are used to cross networks.

**Extra fact:** the lowest bit of the first byte says whether the address is for one card (0, unicast) or a group (1, multicast). In `01-00-5E-...` the first byte 01 is odd, so it is a group address. The broadcast address FF-FF-FF-FF-FF-FF is all ones.

### Ethernet Frame (IEEE 802.3 / DIX)
```
| Preamble 7B | SFD 1B | Dest MAC 6B | Src MAC 6B | Type/Length 2B | Data 46–1500 B | FCS (CRC-32) 4B |
```
- **Minimum frame = 64 bytes** (header 14 + data 46 + FCS 4), **maximum = 1518 bytes** (excluding preamble/SFD). **MTU = 1500 bytes** of payload.
- If data < 46 bytes → **padding** added.
- Minimum size exists so that CSMA/CD can detect collisions.

**Why is the destination MAC first?** A switch wants to decide where the frame goes as early as possible. Putting the destination first lets a cut-through switch start forwarding after only 6 bytes.

**Why is the FCS last?** The CRC is calculated over the whole frame, so it can only be written after everything else has been sent.

### Worked example 3: padding
An application sends 20 bytes of data in one frame.
1. The data field must be at least 46 bytes.
2. Padding = 46 - 20 = **26 bytes**.
3. Frame size = 14 + 46 + 4 = **64 bytes**.

A common wrong answer is 64 - 20 = 44 bytes of padding. That forgets that the 14-byte header and 4-byte FCS are already part of the 64 bytes.

| Data given | Padding | Frame size (no preamble) |
|-----------|---------|--------------------------|
| 20 B | 26 B | 64 B |
| 46 B | 0 B | 64 B |
| 100 B | 0 B | 118 B |
| 1500 B | 0 B | 1518 B |

### Worked example 4: why the minimum is 64 bytes
On a shared (half-duplex) cable, a sender only notices a collision while it is still transmitting. The news of a collision at the far end must travel back, so the frame must last for at least **one round trip**.

Minimum frame (bits) = data rate x round-trip time = R x 2 x (one-way propagation delay).

Classic 10 Mbps Ethernet: 64 bytes = 512 bits, which takes 512 / 10,000,000 = **51.2 microseconds** to send. This is called the **slot time**. On a 100 Mbps segment with a one-way delay of 2.56 microseconds: 10^8 x 2 x 2.56 x 10^-6 = 512 bits = **64 bytes**.

### Half-duplex vs Full-duplex
Modern switched Ethernet is **full duplex** → **no collisions and no CSMA/CD needed**.

**Why?** In full duplex, each PC has its own cable to its own switch port, with separate pairs of wires for sending and receiving. Nobody else shares the cable and the two directions never meet, so there is nothing to collide with.

*Analogy: Half duplex is a one-lane bridge where cars from both sides must take turns. Full duplex is a two-lane road with a divider.*

## 4.4 LAN Devices: Hub, Bridge, Switch
### Hub
Layer-1 repeater: whatever comes in one port is sent to **all** others. **One collision domain, one broadcast domain.** Half-duplex, shares bandwidth, insecure. (Obsolete.)

**Why insecure?** Every frame reaches every port, so any PC can capture everyone else's traffic.

### Bridge
A bridge is the older, smaller version of a switch: a Layer-2 device with only a few ports that splits a LAN into segments and learns MAC addresses. A switch is, in effect, a fast bridge with many ports. The learning algorithm below is still called the "transparent bridge" algorithm for this reason.

### Switch
Layer-2 device that forwards frames **only to the destination port** using a **MAC address table (CAM table)**.

**How a switch learns (transparent bridge algorithm):**
1. **Learn:** when a frame arrives, record *source MAC → incoming port* in the table (with an ageing timer).
2. **Forward:** if the destination MAC is in the table → send out only that port.
3. **Flood:** if destination is unknown or broadcast → send out all ports **except** the incoming one.
4. **Filter:** if destination is on the same port as the source → drop (no need to forward).

*Analogy: A receptionist who writes down in a notebook "Ahmed sits in Room 3" whenever he sees Ahmed come from there. Later, mail for Ahmed goes straight to Room 3.*

**Why learn from the source, not the destination?** A frame that *arrives* on port 3 from MAC X proves that X is reachable through port 3. The destination address only says where the frame wants to go, not where that host is.

**Why the ageing timer?** Devices move or are switched off. If an entry is not refreshed (no frame from that MAC) for the ageing time, it is deleted, and frames for that MAC are flooded again until it speaks.

**Why never flood back out of the incoming port?** Everything on that port has already heard the frame.

### Worked example 5: tracing a MAC table
A 4-port switch starts with an **empty** table. Hosts: A on port 1, B on port 2, C on port 3, D on port 4.

| # | Frame | Learn | Table after | Decision |
|---|-------|-------|-------------|----------|
| 1 | A → B | A = 1 | A1 | B unknown → **flood** to 2, 3, 4 |
| 2 | B → A | B = 2 | A1, B2 | A known → **forward** to port 1 only |
| 3 | C → A | C = 3 | A1, B2, C3 | A known → forward to port 1 |
| 4 | A → broadcast | A = 1 (refresh) | A1, B2, C3 | Broadcast → flood to 2, 3, 4 |
| 5 | D → C | D = 4 | A1, B2, C3, D4 | C known → forward to port 3 |

Notice two things: the switch **always learns first**, then decides; and a broadcast is flooded even when the table is full.

### Worked example 6: the filter case
Hosts A and B are on a hub, and the hub plugs into **port 1** of a switch. The switch already knows B is on port 1. A sends to B.
1. Learn: A is on port 1.
2. Look up B: port 1.
3. Incoming port = outgoing port, so **filter** (drop). B already got the frame through the hub.

### Worked example 7: the same logic in Python
```python
# Python: a tiny model of a learning switch
def decide(table, in_port, src, dst):
    table[src] = in_port                      # 1. learn
    if dst == "FF:FF:FF:FF:FF:FF" or dst not in table:
        return "flood"                        # 3. flood
    if table[dst] == in_port:
        return "filter"                       # 4. filter
    return "port " + str(table[dst])          # 2. forward

t = {}
print(decide(t, 1, "A", "B"))   # flood   (B unknown)
print(decide(t, 2, "B", "A"))   # port 1
print(decide(t, 1, "A", "B"))   # port 2
```

**Switching methods:**
- **Store-and-forward:** receive whole frame, check CRC, then forward (error-free, higher latency).
- **Cut-through:** begin forwarding after reading the destination MAC (fast, may forward bad frames).
- **Fragment-free:** read first 64 bytes.

**Why 64 bytes for fragment-free?** On a correctly built Ethernet a collision always happens within the first 64 bytes (the slot time). A collision leaves a short broken frame called a **runt**, which is under 64 bytes. Waiting for 64 bytes throws runts away but is still quicker than waiting for the whole frame.

### Worked example 8: switch latency
How long does a switch wait before it can start sending a 1518-byte frame on a 1 Gbps port?

| Method | Waits for | Time at 1 Gbps |
|--------|-----------|----------------|
| Store-and-forward | all 1518 bytes = 12,144 bits | 12,144 / 10^9 = **12.144 microseconds** |
| Fragment-free | 64 bytes = 512 bits | 512 / 10^9 = 0.512 microseconds |
| Cut-through | 6-byte destination MAC = 48 bits | 48 / 10^9 = 0.048 microseconds |

The faster the switch starts, the less it checks.

### Collision Domain vs Broadcast Domain
| Device | Collision domains | Broadcast domains |
|--------|-------------------|-------------------|
| Hub | 1 (all ports) | 1 |
| Switch | 1 per port | 1 (unless VLANs) |
| Router | 1 per interface | 1 per interface |

**Rule of thumb:** each switch port = one collision domain; each router interface = one broadcast domain. Example: one 8-port switch connected to a hub-free LAN = 8 collision domains but still only 1 broadcast domain; add a router with 2 interfaces and you get 2 broadcast domains.

- A **collision domain** is the group of devices whose signals can crash into each other. *Analogy: people in one room who must not talk at the same time.*
- A **broadcast domain** is the group of devices that all hear one broadcast. *Analogy: everyone who hears one loudspeaker announcement.*

### How to count, step by step
1. **Collision domains:** count the **cable segments** that end on a switch or router port. A hub and everything on it count as **one** segment, because a hub does not split collisions. A cable between two switches is one segment (count it once, not once per end).
2. **Broadcast domains:** count the **router interfaces** in use (or, with VLANs, the VLANs). Switches and hubs pass broadcasts on, so they never add broadcast domains by themselves.

### Worked example 9: counting domains
| Network | Collision domains | Broadcast domains |
|---------|-------------------|-------------------|
| 6 PCs on one hub | 1 | 1 |
| 16 PCs on a 16-port switch | 16 | 1 |
| Switch: port 1 → hub with 4 PCs; ports 2 and 3 → one PC each | 1 (hub group) + 1 + 1 = **3** | 1 |
| Two switches joined by one cable, 7 PCs on each | 7 + 7 + 1 = **15** | 1 |
| Router with 2 interfaces → switch A (5 PCs) and switch B (3 PCs) | 5 + 3 + 2 router links = **10** | **2** |
| Router with 3 interfaces → switch (20 PCs), hub (5 PCs), one PC direct | (20 + 1) + 1 + 1 = **23** | **3** |

## 4.5 VLANs (Virtual LANs)
A **VLAN** logically divides one physical switch into **several separate LANs**.
- Each VLAN is its own **broadcast domain**. Devices in different VLANs need a **router** (or L3 switch) to communicate ("router-on-a-stick").
- Benefits: security, smaller broadcast domains, flexible grouping (e.g., Accounts, Teachers, Students) regardless of physical location.
- **IEEE 802.1Q** inserts a **4-byte VLAN tag** into the frame. A **trunk port** carries traffic of many VLANs between switches; an **access port** belongs to one VLAN.

*Analogy: One big office floor divided by partitions into departments; each department has its own announcement system.*

**Why can't a switch move frames between VLANs?** Each VLAN is treated as a separate network, normally with its own IP subnet. Moving data between networks is routing, which is a Layer-3 job.

### How tagging works, step by step
1. A PC sends a normal, **untagged** frame into an access port that the admin set to VLAN 30.
2. If the frame must leave over a trunk, the switch **inserts a 4-byte 802.1Q tag** (after the source MAC) holding VLAN ID 30.
3. The next switch reads the tag, so it knows the frame belongs to VLAN 30.
4. Before sending it out of an access port, that switch **removes the tag**. The receiving PC gets an ordinary untagged frame.

Useful numbers:
- The VLAN ID field is **12 bits**, so it has 2^12 = **4096** values (0 to 4095). Values 0 and 4095 are reserved, leaving 4094 usable VLANs.
- A tagged maximum frame is 1518 + 4 = **1522 bytes**.

### Worked example 10: VLANs and domains
A 24-port switch: ports 1-12 in VLAN 10, ports 13-24 in VLAN 20, one PC per port.
- A broadcast from the PC on port 3 reaches **ports 1-12 except 3**. VLAN 20 never sees it.
- Collision domains: 24 (one per port). Broadcast domains: **2** (one per VLAN).

Two switches linked by a **trunk**, each with VLAN 10 and VLAN 20 hosts: still only **2** broadcast domains, because the trunk joins VLAN 10 on both switches into one, and the same for VLAN 20.

### Worked example 11: router-on-a-stick
One router has one cable (a trunk) to the switch, split into sub-interfaces for VLAN 10 and VLAN 20. A PC in VLAN 10 sends to a PC in VLAN 20 on the same switch:
1. The frame goes **up** the trunk, tagged VLAN 10, to the router.
2. The router routes the packet and sends it **back down** the same trunk, tagged VLAN 20.
3. The switch delivers it to the VLAN 20 PC.

So every inter-VLAN frame crosses the trunk **twice**, which is why that one cable can become a bottleneck. A Layer-3 switch avoids this by routing inside the switch.

## 4.6 Spanning Tree Protocol (STP, 802.1D)
Redundant links between switches are good for reliability but create **loops**, causing **broadcast storms**. STP **blocks some ports** to build a **loop-free tree**:
1. Elect a **root bridge** (lowest Bridge ID = priority + MAC).
2. Each non-root switch picks a **root port** (best path to root).
3. Each segment picks a **designated port**.
4. All other ports are **blocked** (activated if a link fails).
*Analogy: Road system with many roundabouts: some are closed so traffic doesn't circle forever.*

### Why is a loop so bad?
An IP packet has a TTL that drops it after a number of hops. **An Ethernet frame has no TTL.** In a loop, a broadcast is flooded out of every link, comes back, and is flooded again, forever. Copies multiply, they use up all the bandwidth, and switch MAC tables keep changing because the same source MAC keeps appearing on different ports.

### Worked example 12: electing the root bridge
The Bridge ID is compared in order: **priority first** (lower wins), then **MAC address** (lower wins) only if priorities tie.

| Switch | Priority | MAC ends in |
|--------|----------|-------------|
| S1 | 32768 | 0A |
| S2 | 4096 | FF |
| S3 | 32768 | 01 |

S2 has the lowest priority (4096), so **S2 is root**, even though its MAC is the highest. If all three had priority 32768, S3 (MAC ...01) would win.

### Worked example 13: choosing a root port
S3 can reach the root S1 directly over a link of cost 19, or through S2 over two links of cost 4 each.
- Direct: 19
- Via S2: 4 + 4 = 8

STP picks the **lowest total cost**, not the fewest hops, so S3's root port faces S2. (In the common 802.1D cost table, 100 Mbps = 19 and 1 Gbps = 4, so two fast links can beat one slow link.)

### Worked example 14: how many ports are blocked?
Three switches wired in a triangle have 3 links. A tree joining 3 switches needs only 3 - 1 = 2 links, so 1 link must be cut. STP cuts it by blocking the port at **one end only**. Answer: **1** blocked port. If an active link fails, STP unblocks it.

## 4.7 ARP (Address Resolution Protocol)
The network layer knows the **IP** of the next hop, but the frame needs a **MAC**. ARP maps IP → MAC.
1. Host A wants to reach IP B on the same LAN and checks its **ARP cache**.
2. If missing, it **broadcasts** an *ARP request*: "Who has IP B? Tell A."
3. Host B **unicasts** an *ARP reply* with its MAC.
4. A caches it and sends the frame.

To reach a host on **another network**, A ARPs for the **default gateway's** MAC (not the remote host's).
- **RARP** (reverse) is obsolete (replaced by DHCP). **Gratuitous ARP** announces one's own mapping.

**Why broadcast the request but unicast the reply?** A does not know B's MAC, so it must ask everyone. B learns A's MAC from the request itself, so it can answer A directly.

**Why ARP for the gateway?** ARP broadcasts never cross a router. A frame only travels one hop, so for a remote destination the next hop is the gateway.

*Analogy: In a classroom you call out "Who is Ali?" (broadcast), and Ali walks over to you (unicast). For someone in another school, you hand the letter to the office (the gateway).*

### Worked example 15: counting ARP requests
Host 192.168.1.10/24, gateway 192.168.1.1, empty cache. It sends packets to:

| Packet to | Local or remote? | Next hop | In cache? | ARP request? |
|-----------|------------------|----------|-----------|--------------|
| 192.168.1.20 | local | .20 | no | **yes** (1) |
| 8.8.8.8 | remote | gateway .1 | no | **yes** (2) |
| 1.1.1.1 | remote | gateway .1 | yes | no |
| 192.168.1.20 | local | .20 | yes | no |

Total: **2** ARP requests.

### Worked example 16: addresses in the frame
PC A (192.168.1.10) sends to a web server at 203.0.113.5 through gateway 192.168.1.1. As the frame leaves A:

| Field | Value | Why |
|-------|-------|-----|
| Destination IP | 203.0.113.5 (server) | IP names the final end point and stays the same end to end |
| Destination MAC | gateway's MAC | the frame only goes one hop, to the gateway |
| Source IP | 192.168.1.10 | A's own address |
| Source MAC | A's MAC | A's own card |

At every router the frame is replaced (new MACs), but the IP addresses stay the same.

## 4.8 Other LAN Concepts
- **Power over Ethernet (PoE):** power and data over one cable (IP cameras, APs).
- **Link aggregation (802.3ad / LACP):** combine several links into one logical link.
- **Port security:** limit MAC addresses per port.
- **Network Interface Card (NIC):** hardware connecting a device to the LAN.

### LAN attacks and defences
| Attack | What the attacker does | Result | Defence |
|--------|------------------------|--------|---------|
| MAC flooding | Sends thousands of frames with fake random source MACs | The MAC table fills up; real hosts' frames become "unknown" and are flooded to every port, so the attacker can capture them | **Port security** (limit MACs per port) |
| ARP spoofing (poisoning) | Sends forged ARP replies: "the gateway's IP is at my MAC" | Victims send their traffic to the attacker (man-in-the-middle) | **Dynamic ARP Inspection**, static ARP entries |
| Rogue device | Plugs an unknown laptop into a free port or a hub | Unknown device joins the LAN | Port security, shutting unused ports |

**Why does ARP spoofing work?** ARP has no authentication. A host simply believes any ARP reply it gets, even one it never asked for.

**Port security example:** a port allows at most 2 MACs. Two PCs already use it through a small hub. A third laptop is plugged into the hub: its MAC is the third one, so the switch takes its **violation** action (drop that MAC's frames or shut the port, depending on configuration).

### Worked example 17: switch vs hub throughput
Eight PCs at 100 Mbps form four pairs; in each pair one PC sends to the other at full speed, all at the same time.
- **Switch (full duplex):** each pair uses its own ports at the same time, so 4 x 100 = **400 Mbps** in total.
- **Hub:** one shared collision domain, so only one PC can send at a time: about **100 Mbps** in total.

## 4.9 Common Mistakes to Avoid
1. **Learning from the destination.** A switch learns the **source** MAC only.
2. **Flooding back out of the incoming port.** Flooding uses all ports **except** the one the frame came in on.
3. **Dropping unknown frames.** Unknown unicast is **flooded**, not dropped. Only "same port as source" is filtered.
4. **Thinking a switch splits broadcast domains.** A switch splits **collision** domains. Only routers (or VLANs) split broadcast domains.
5. **Counting hub PCs as separate collision domains.** A hub and all its PCs are **one** collision domain.
6. **Forgetting the links between devices.** A switch-to-switch or router-to-switch cable is a collision domain too (count it once).
7. **Using 64 - data for padding.** Padding = 46 - data, because the header and FCS take 18 of the 64 bytes.
8. **Paying transmission delay only once.** With store-and-forward over N links, the packet is transmitted N times (and propagates N times).
9. **Forgetting the -1 in pipelining.** Packet-switching time = (packets + links - 1) x per-packet-per-link time.
10. **Picking the root bridge by MAC first.** Compare **priority first**; the MAC only breaks a tie.
11. **Choosing the root port by hop count.** STP uses the lowest **total cost**.
12. **ARPing for a remote host.** For another network, ARP asks for the **gateway's** MAC.
13. **Mixing up which address changes.** MAC addresses change at every hop; IP addresses stay end to end.
14. **Thinking PCs tag their frames.** Normally the switch adds the 802.1Q tag on trunks and removes it at access ports.

## 4.10 Check Yourself (answers below)
1. An empty 4-port switch sees: A (port 1) → B, then B (port 2) → A, then C (port 3) → A. How many frames are flooded?
2. A router has two interfaces: one to a switch with 6 PCs, one to a hub with 4 PCs. How many collision and broadcast domains are there?
3. How many padding bytes does Ethernet add to 30 bytes of data?
4. A 1000-byte packet crosses 2 links of 1 Mbps through one store-and-forward switch. Each link has 5 ms propagation delay. What is the total delay (ignore queuing and processing)?
5. Three switches: S1 priority 32768 MAC ...05; S2 priority 32768 MAC ...03; S3 priority 61440 MAC ...01. Which is root?
6. Host 10.0.0.5/24 (gateway 10.0.0.1) sends to 172.16.1.9. Whose MAC does it ask for in its ARP request?

**Answers**
1. One. Frame 1 is flooded (B unknown). Frames 2 and 3 go to A, which was learned on port 1 from frame 1.
2. Collision domains: 6 PC cables + 1 router-switch cable + 1 hub group (the hub, its 4 PCs and the router link) = 8. Broadcast domains: 2 (one per router interface).
3. 46 - 30 = 16 bytes, making a 64-byte frame.
4. Transmission per link = 8000 / 1,000,000 = 8 ms, paid twice = 16 ms. Propagation 2 x 5 = 10 ms. Total 26 ms.
5. S2. S1 and S2 tie on priority 32768 (S3's 61440 is higher, so it loses despite the lowest MAC), and S2's MAC ...03 is lower than S1's ...05.
6. The gateway 10.0.0.1, because 172.16.1.9 is on another network.

## 4.11 Quick Revision Box
- Circuit (dedicated) vs packet (shared, store-and-forward); datagram vs VC.
- Ethernet frame 64–1518 bytes; MAC = 48 bits.
- Switch: learn, forward, flood, filter. Each port = collision domain. VLAN = broadcast domain.
- STP removes loops. ARP: IP → MAC (broadcast request, unicast reply).
- Packet-switching time = (packets + links - 1) x L/R; message switching = links x (message / R).
- Store-and-forward over N links: N x L/R transmission + N x propagation.
- Padding = 46 - data (if data < 46). Tagged max frame = 1522 bytes. VLAN ID = 12 bits = 4096 values.
- Minimum frame (bits) = R x round-trip time; 64 B at 10 Mbps = 51.2 microseconds (slot time).
- Cut-through waits for the destination MAC; fragment-free for 64 bytes; store-and-forward for the whole frame plus a CRC check.
- Root bridge = lowest priority, then lowest MAC. Root port = lowest total cost to root.
- Hub: 1 and 1. Switch: 1 collision domain per port. Router: 1 broadcast domain per interface.
- Remote destination: ARP for the gateway; destination IP = server, destination MAC = gateway.
- MAC flooding → port security; ARP spoofing → Dynamic ARP Inspection.

---

# 5. Wireless Networks

## 5.1 The Big Idea
Wireless networks send data **through the air** using radio waves instead of cables. The air is a **shared, noisy, unreliable medium**, so wireless needs different rules from Ethernet.

Three facts drive almost everything in this chapter:
1. **Everyone shares one medium.** Every device on a channel hears (or should hear) every other one, so they must take turns.
2. **A radio cannot listen while it talks.** Its own signal is millions of times stronger than anything it is trying to receive, so it cannot notice a collision while sending.
3. **Not everyone hears everyone.** Range is limited, walls block signals, and two stations may both reach the access point without hearing each other.

Wi-Fi's medium access rules (CSMA/CA, ACKs, RTS/CTS, the NAV) are all answers to these three facts. Security rules (WPA2, WPA3) answer a fourth fact: **anyone in range can listen**.

### Analogy: A noisy party
At a party everybody shares the same "air". You can't hear well if someone shouts nearby, you can't always tell who else is talking, and you must speak at the right moment.

> **How to study this chapter:** NSCT questions here are of three kinds: "which term or standard is this", short calculations (backoff time, airtime, channel numbers, delays, reuse), and scenarios (hidden or exposed terminal, which band, which technology, which security setup). Work every worked example on paper before reading the answer.

## 5.2 Wireless vs Wired
| Wired | Wireless |
|-------|----------|
| Dedicated cable, low error rate | Shared air, higher error rate (interference, fading) |
| Can detect collisions while sending | **Cannot** detect collisions while sending (own signal drowns others) → uses collision **avoidance** |
| Security via physical access | Anyone in range can listen → needs encryption |
| Fixed | Mobile |

### Wireless challenges
- **Attenuation:** signal weakens fast with distance and obstacles (walls).
- **Interference:** microwave ovens, Bluetooth, neighbouring Wi-Fi share 2.4 GHz.
- **Multipath fading:** signal bounces off walls and arrives at slightly different times.
- **Hidden terminal and exposed terminal problems** (see 5.4).
- **Mobility** and battery limits.

### Why can't a radio detect a collision while sending?
Signal strength is measured in **decibels (dB)**, a log scale: every 10 dB is a factor of 10 in power, and every 3 dB is roughly a factor of 2.

**Worked example: how much louder is your own signal?**
A laptop transmits at 100 mW. A station across the room reaches it at 0.000001 mW (1 nW).
1. Ratio = 100 / 0.000001 = 10^8.
2. In dB: 10 x log10(10^8) = 10 x 8 = **80 dB**.

Your own signal is a hundred million times stronger than the one you want to hear. Trying to hear a collision while sending is like trying to hear a whisper while you shout into a microphone. Ethernet can compare what it sends with what is on the wire; a radio cannot. So Wi-Fi must **avoid** collisions instead of detecting them.

### Why does the signal weaken so fast?
In free space the power spreads over a growing sphere, so it falls with the **square of the distance**: double the distance and you get **1/4 of the power** (about **-6 dB**). Walls, people and furniture take more on top of that. Higher frequencies lose more: this is why 5 GHz has a shorter range than 2.4 GHz.

**Worked example: wavelength.** Radio travels at about 3 x 10^8 m/s, and wavelength = speed / frequency.
| Frequency | Calculation | Wavelength |
|-----------|-------------|------------|
| 2.4 GHz | 3 x 10^8 / 2.4 x 10^9 | 0.125 m = **12.5 cm** |
| 5 GHz | 3 x 10^8 / 5 x 10^9 | 0.06 m = **6 cm** |

Shorter waves are absorbed more by walls, so 5 GHz loses strength faster indoors.

### Multipath, in plain words
A signal leaves the antenna in many directions. One copy comes straight to you, others bounce off walls and arrive a little later. If the copies arrive out of step, they partly cancel (fading) or smear one symbol into the next. Metal-walled warehouses are the worst case. Section 5.8 shows how OFDM copes.

## 5.3 Wi-Fi (IEEE 802.11)
### Standards
| Standard | Marketing name | Frequency | Max rate (theory) |
|----------|----------------|-----------|-------------------|
| 802.11b | – | 2.4 GHz | 11 Mbps |
| 802.11a | – | 5 GHz | 54 Mbps |
| 802.11g | – | 2.4 GHz | 54 Mbps |
| 802.11n | **Wi-Fi 4** | 2.4 & 5 GHz | up to 600 Mbps (MIMO) |
| 802.11ac | **Wi-Fi 5** | 5 GHz | up to several Gbps |
| 802.11ax | **Wi-Fi 6/6E** | 2.4, 5 (6E: also 6 GHz) | ~9.6 Gbps (OFDMA, MU-MIMO) |

- **2.4 GHz:** longer range, penetrates walls better, but crowded; only **3 non-overlapping channels (1, 6, 11)** in most regions.
- **5 GHz:** faster, shorter range, more channels.

**How to identify a standard from a spec sheet:** look at band and top rate together.
| Clue | Standard |
|------|----------|
| 2.4 GHz, 11 Mbps, DSSS | 802.11b |
| 5 GHz, 54 Mbps, OFDM | 802.11a |
| 2.4 GHz, 54 Mbps, OFDM | 802.11g |
| MIMO, up to 600 Mbps, both bands | 802.11n (Wi-Fi 4) |
| 5 GHz only, Gbps rates | 802.11ac (Wi-Fi 5) |
| OFDMA, 6 GHz option | 802.11ax (Wi-Fi 6/6E) |

### Why exactly 1, 6 and 11?
In the 2.4 GHz band, channel *n* has its centre at **2407 + 5n MHz**, so neighbouring channel numbers are only **5 MHz** apart. But each Wi-Fi signal is about **20 to 22 MHz** wide. Two channels stop overlapping only when their centres are at least 5 channel numbers (25 MHz) apart.

**Worked example: channel centres**
| Channel | 2407 + 5n | Centre |
|---------|-----------|--------|
| 1 | 2407 + 5 | 2412 MHz |
| 6 | 2407 + 30 | 2437 MHz |
| 11 | 2407 + 55 | 2462 MHz |

The gaps are 25 MHz, wider than one signal, so 1, 6 and 11 do not overlap. Quick rule: **two 2.4 GHz channels overlap if their numbers differ by less than 5.** So 3 and 6 overlap (difference 3), but 4 and 9 do not (difference 5).

### Same channel or overlapping channel: which is worse?
- **Same channel (co-channel):** APs hear and decode each other, so CSMA/CA makes them **take turns**. The cost is shared airtime, but frames are not corrupted.
- **Overlapping channel (adjacent-channel):** an AP on channel 3 cannot decode frames on channels 1 or 6. It sees their energy only as **noise**, which corrupts frames on both sides.

So if neighbours use 1, 6 and 11, you should join one of them rather than sit on 3 "in between". "In between" overlaps two networks at once.

### Architecture
- **Station (STA):** any Wi-Fi device.
- **Access Point (AP):** connects wireless stations to the wired network.
- **BSS (Basic Service Set):** one AP + its stations. **BSSID** = AP's MAC.
- **ESS (Extended Service Set):** several BSSs connected by a distribution system (campus Wi-Fi with roaming). Same **SSID** (network name).
- **Infrastructure mode** (via AP) vs **Ad hoc mode / IBSS** (devices talk directly).
- Wi-Fi frames have up to **4 address fields** (source, destination, transmitter, receiver).

**Worked example: roaming on a campus.** A student walks from the library AP to the cafeteria AP. The SSID ("Campus-WiFi") stays the same because both APs belong to one ESS. The BSSID changes from the library AP's MAC to the cafeteria AP's MAC, because each BSS has its own.

### Why does a Wi-Fi frame need up to four addresses?
On Ethernet, the station that sends a frame is the source and the station that receives it is the destination. On Wi-Fi, the **radio hop** and the **end-to-end path** can be different: a laptop's frame goes over the air to the AP, and the AP passes it on to a server on the wire. Two bits in the frame, **To DS** and **From DS** (DS = distribution system, the wired side), tell how to read the address fields. The rule to remember: **Address 1 is always the radio receiver, Address 2 is always the radio transmitter.**

| Case | To DS | From DS | Address 1 (receiver) | Address 2 (transmitter) | Address 3 | Address 4 |
|------|-------|---------|----------------------|--------------------------|-----------|-----------|
| Laptop → AP → wired server | 1 | 0 | AP (BSSID) | Laptop | Server (final destination) | – |
| Wired router → AP → laptop | 0 | 1 | Laptop | AP (BSSID) | Router (original source) | – |
| AP → AP wireless bridge | 1 | 1 | Receiving AP | Sending AP | Final destination | Original source |

On a wireless bridge all four stations are different, so all four fields are needed.

### Joining a network
Scanning (passive: listen for **beacons**, or active: **probe request**) → Authentication → Association with the AP.

- A **beacon** is broadcast by each AP about every **102.4 ms** (100 time units of 1024 µs). It carries the SSID, BSSID, supported rates and security settings. That is about 9.8 beacons per second.
- With WPA2 or WPA3, a key handshake follows association. Only then can encrypted data flow; DHCP comes after that.

**Worked example: how long does passive scanning take?** A station listens for one beacon interval on each of the 11 channels of the 2.4 GHz band: 11 x 102.4 ms = 1126.4 ms, about **1.13 s**. Active scanning (send a probe request, wait briefly for responses) is faster, which is why phones use it when roaming.

## 5.4 CSMA/CA: How Wi-Fi Avoids Collisions
Since a wireless station can't detect collisions while sending, Wi-Fi tries to **avoid** them:
1. **Sense the channel.** If idle for **DIFS** (a short fixed time), start a **random backoff** counter.
2. Countdown decreases only while the channel is idle; when it reaches zero, **transmit**.
3. Receiver replies with an **ACK** after **SIFS** (shorter than DIFS so the ACK gets priority).
4. No ACK → assume collision → double the contention window (**exponential backoff**) and retry.

Inter-frame spaces: **SIFS < PIFS < DIFS** (shorter = higher priority).

### Analogy: A classroom with a polite rule
When the teacher stops talking, students do not all speak at once. Each silently picks a random number and counts down while the room stays quiet. The one whose count ends first speaks; everyone else freezes their count and carries on from there next time. The teacher answers a student immediately ("yes, I heard you"), without waiting, so nobody can interrupt the answer.

### Why each step exists
| Step | Problem it solves |
|------|-------------------|
| Wait DIFS first | Gives frames that wait only SIFS (ACK, CTS) the chance to go first |
| Random backoff | If several stations were waiting for the same busy period, they would all start together and collide. A random count spreads them out |
| Freeze the count when busy | A station that has already waited keeps its progress, so it is treated fairly next round |
| ACK after SIFS | The sender cannot detect a collision, so the ACK is the only proof of delivery. SIFS is shortest so nobody can jump in between |
| Double the window after a failure | A failure suggests many stations are competing; a wider range of random numbers makes repeats less likely |

### The timing numbers
The values depend on the physical layer. Two common sets:
| Physical layer | Slot | SIFS | PIFS = SIFS + 1 slot | DIFS = SIFS + 2 slots |
|----------------|------|------|----------------------|------------------------|
| 802.11b (DSSS) | 20 µs | 10 µs | 30 µs | 50 µs |
| 802.11a/g/n at OFDM rates | 9 µs | 16 µs | 25 µs | 34 µs |

**Worked example 1: when does the station transmit?**
DIFS = 34 µs, slot = 9 µs, random backoff = 5 slots, channel stays idle.
1. Wait DIFS: 34 µs.
2. Count down 5 slots: 5 x 9 = 45 µs.
3. Start sending at 34 + 45 = **79 µs** after the channel went idle.

**Worked example 2: the frozen countdown.**
A station's backoff counter is 6. Here is what happens slot by slot:
| Slot | Channel | Counter after the slot |
|------|---------|------------------------|
| 1 | idle | 5 |
| 2 | idle | 4 |
| 3 | busy (another station sends) | 4 (frozen) |
| 4 | busy | 4 (frozen) |
| 5 | idle | 3 |
| 6 | idle | 2 |
| 7 | idle | 1 |
| 8 | idle | 0 → transmit |

It needs 6 idle slots, plus the 2 frozen ones, so it transmits after **8 slots**. The counter is **not** reset to a new random value after the busy period. (In real 802.11 the station also waits DIFS again after the busy period before it resumes counting; the table leaves that out to show the freezing clearly.)

**Worked example 3: exponential backoff.**
The random backoff is picked from 0 to CW (the contention window). With CWmin = 15 and CWmax = 1023, after every failure CW becomes (CW + 1) x 2 - 1:
| Attempt | CW | Backoff picked from |
|---------|----|---------------------|
| 1st try | 15 | 0 to 15 |
| after 1st failure | 31 | 0 to 31 |
| after 2nd failure | 63 | 0 to 63 |
| after 3rd failure | 127 | 0 to 127 |
| after 4th failure | 255 | 0 to 255 |
| after 5th failure | 511 | 0 to 511 |
| after 6th failure | 1023 | 0 to 1023 |
| after 7th failure | 1023 (capped) | 0 to 1023 |

The window plus one doubles (16, 32, 64, ...) until it hits the cap. After a successful frame, CW goes back to CWmin.

The same rule in Python:
```python
cw = 15
for attempt in range(4):
    print(cw, end=" ")          # 15 31 63 127
    cw = min(2 * cw + 1, 1023)
```

### Why real throughput is far below the advertised rate
Every frame pays fixed costs: DIFS, backoff, preamble, SIFS and the ACK. **Airtime** of the data part = bits / rate.

**Worked example 4: airtime of a 1500-byte frame**
| Rate | Bits | Airtime |
|------|------|---------|
| 54 Mbps | 1500 x 8 = 12,000 | 12,000 / 54 = 222 µs |
| 6 Mbps | 12,000 | 12,000 / 6 = 2000 µs |

(Bits divided by Mbps gives microseconds directly.)

**Worked example 5: efficiency.** Data takes 200 µs and the fixed costs add 100 µs per frame.
1. One cycle = 200 + 100 = 300 µs.
2. Useful fraction = 200 / 300 = 2/3.
3. Throughput = 54 x 2/3 = **36 Mbps**, not 54.

**Worked example 6: one slow client slows everyone (the "performance anomaly").** Five clients at 54 Mbps and one at 6 Mbps each send one 1500-byte frame per round.
1. Round time = 5 x 222 + 2000 = 3111 µs.
2. Slow client's share = 2000 / 3111, about **64%** of the airtime.
3. It is one client out of six, but it uses nearly two thirds of the channel.

This is why APs encourage far-away clients to roam or move to a closer AP.

### Hidden Terminal Problem
A and C are both in range of B but **cannot hear each other**. Both sense an idle channel and send to B → collision at B.
*Analogy: Two people on opposite sides of a hill both shouting to a friend in the middle.*

```
   A ))))))  B  ((((((  C
   A's range covers B; C's range covers B; A and C cannot hear each other.
```
Note **where** the collision happens: at the **receiver B**, not at A or C. A and C learn about it only because no ACK comes back.

**Solution: RTS/CTS handshake**
1. Sender sends **RTS** (Request To Send).
2. Receiver (AP) replies **CTS** (Clear To Send), which **every station in its range hears** and so stays silent for the stated duration (**NAV**, Network Allocation Vector, a virtual carrier sense).
3. Sender sends data → ACK.

**Worked example: the RTS/CTS timeline (A sends to B, C is hidden from A)**
| Step | Frame | Who hears it | Effect |
|------|-------|--------------|--------|
| 1 | A → B: RTS (duration covers CTS, data, ACK) | B (C cannot hear A) | B prepares to answer |
| 2 | B → A: CTS after SIFS (duration covers data, ACK) | A **and C** | C sets its NAV and stays silent |
| 3 | A → B: data after SIFS | B | Data arrives without a collision |
| 4 | B → A: ACK after SIFS | A and C | Exchange complete; NAV expires |

### Physical vs virtual carrier sensing
- **Physical carrier sense:** the radio measures energy on the channel. It fails when the other sender is hidden.
- **Virtual carrier sense (NAV):** every frame carries a **duration** field. A station that overhears it sets its NAV timer and treats the channel as busy until it expires, even if it senses no energy.

A station treats the channel as busy if **either** says busy. A backoff counter stays frozen while the NAV is running.

### When is RTS/CTS used?
RTS/CTS costs two extra control frames and two SIFS gaps per data frame. For a **short** frame that overhead is bigger than what a collision would waste, so APs use an **RTS threshold**: only unicast frames **longer** than the threshold get RTS/CTS.

Example: threshold 1000 bytes. A 1400-byte unicast data frame → RTS/CTS first. A 300-byte frame → sent directly. ACKs and broadcasts (such as beacons) never use RTS/CTS: an ACK already follows SIFS, and a broadcast has no single receiver to answer with a CTS.

### Exposed Terminal Problem
A station refrains from sending because it hears a neighbour's transmission, although its own transmission would not interfere at the intended receiver, a wasted opportunity.

**Worked example: four nodes in a line.** A - B - C - D, each hears only its direct neighbours. B is sending to A.
| Node | What it hears | Should it wait? |
|------|---------------|-----------------|
| A | B | Yes, it is receiving |
| C | B (and D) | Carrier sense says wait, but a frame from C to D cannot reach A, so waiting is **not needed** → C is **exposed** |
| D | C only | Not affected by B at all |

Now compare with the hidden case: if A and C both sent to B, they would collide at B without hearing each other. **Hidden = should wait but can't hear. Exposed = waits but didn't need to.**

## 5.5 Wi-Fi Security
| Standard | Status |
|----------|--------|
| **WEP** | Broken; never use |
| **WPA** | Interim fix (TKIP); obsolete |
| **WPA2** | AES-CCMP; widely used |
| **WPA3** | Stronger handshake (SAE) protection against password guessing; newest |
- **WPA2-Personal:** shared passphrase (PSK). **WPA2-Enterprise:** per-user login via 802.1X / RADIUS.
- Good practice: strong password, disable WPS, update firmware, hide nothing (hiding SSID isn't real security).

### Why WEP fell apart
WEP adds a **24-bit IV** to the key for each frame. 24 bits give 2^24 = 16,777,216 values, which sounds like a lot. But by the **birthday bound**, a repeat becomes 50% likely after only about 1.18 x sqrt(2^24) = 1.18 x 4096, roughly **4,800 frames**. A busy network sends that in seconds, and a repeated IV means a repeated keystream, which attackers use to recover the key.

### Why WPA3 matters: offline guessing
With **WPA2-Personal**, an attacker who records the 4-way handshake can go home and test millions of passphrases per second on a GPU, offline, without the AP ever knowing. **WPA3-Personal** uses **SAE** (Simultaneous Authentication of Equals): the handshake reveals nothing that can be tested offline, so every guess needs a live exchange with the AP. Guessing becomes slow and visible.

### Why Enterprise mode suits big organisations
In Personal mode everyone shares one passphrase. If one staff member leaves, the only way to lock them out is to change the passphrase for **everyone**. In Enterprise mode each user logs in with their own account, checked by a **RADIUS** server through **802.1X**, so disabling one account removes one person.

### Why the "easy tricks" are not security
| Trick | Why it fails |
|-------|--------------|
| Hiding the SSID | Clients still send the SSID in clear text in probe requests and association requests; a sniffer learns it in minutes |
| MAC address filtering | MAC addresses are sent unencrypted in every frame header; an attacker copies an allowed one onto their own card |
| Leaving WPS on | The 8-digit PIN is checked in two halves, and the last digit is a checksum (see below) |

**Worked example: why WPS is weak.** The AP tells you whether the **first 4 digits** are right on their own. The second half has 3 free digits plus the checksum.
1. First half: 10^4 = 10,000 guesses at most.
2. Second half: 10^3 = 1,000 guesses at most.
3. Total: 11,000 guesses, instead of 10^7 = 10,000,000 for 7 free digits checked together.

### Analogy: A building's front door
WEP is a lock everyone can pick. WPA2-Personal is a good lock, but everyone has a copy of the same key. WPA2/WPA3-Enterprise gives each person their own key card that can be cancelled alone. Hiding the SSID is just removing the sign over the door: people still see you walk in.

## 5.6 Other Wireless Technologies
| Technology | Range | Use |
|------------|-------|-----|
| **Bluetooth (802.15.1)** | ~10 m | Earbuds, keyboards; forms a **piconet** (1 master + up to 7 active slaves); 2.4 GHz with frequency hopping |
| **Zigbee (802.15.4)** | 10–100 m | Low-power IoT, smart homes |
| **NFC** | ~4 cm | Contactless payment |
| **RFID** | cm–m | Tags, tracking |
| **WiMAX (802.16)** | km | Wireless broadband (largely replaced by LTE) |
| **Satellite** | Global | Remote areas; high latency (GEO ≈ 250+ ms one way) |

### Picking the right technology: a quick method
Ask three questions: **how far, how much data, how much power?**
| Scenario | Best fit | Why |
|----------|----------|-----|
| Tap a phone on a card terminal | NFC | 4 cm range forces a deliberate tap |
| Wireless earbuds | Bluetooth | ~10 m, low power, enough for audio |
| Hundreds of battery soil sensors relaying 50 m hops for years | Zigbee | Low power, low rate, mesh |
| Tracking pallets in a warehouse | RFID | Cheap tags, read without a battery in the tag |
| Village far from any cable or tower | Satellite | Global coverage |

### Bluetooth details worth knowing
- A piconet has **1 master + 7 active slaves = 8 active devices**, because the active member address has 3 bits (8 values, one kept for broadcast). Up to 255 more can be **parked** (inactive).
- Need more than 8 active devices? Join piconets through a shared device: that is a **scatternet**. For 12 active devices, 2 piconets are enough (8 + 8 - 1 shared = 15 places).
- Bluetooth Classic hops **1600 times per second** over **79 channels of 1 MHz**. Each hop lasts 1 / 1600 s = **625 µs** (one slot). If one frequency is noisy, only a tiny slice of the link is hurt.

### Satellite delay, worked out
Delay = distance / speed of light (about 300,000 km/s).
| Orbit | Height | Up + down | Delay (ground to ground) | Round trip (request + reply) |
|-------|--------|-----------|--------------------------|------------------------------|
| GEO | 35,786 km | 71,572 km | 71,572 / 300,000 = **239 ms** | about 477 ms |
| LEO | 550 km | 1,100 km | 1,100 / 300,000 = **3.7 ms** | about 7.3 ms |

That is the "250+ ms one way" for GEO (real paths are a little longer than straight up and down). LEO constellations are about 65 times closer, which is why they can carry video calls and games.

## 5.7 Cellular Networks
The coverage area is divided into **cells**, each served by a **base station (tower)**. **Frequency reuse:** the same frequencies are reused in non-adjacent cells to serve more users.
- **Handoff/handover:** moving from one cell to another without dropping the call.
- **Generations:**
| Gen | Key idea |
|-----|----------|
| 1G | Analog voice |
| 2G (GSM) | Digital voice, SMS |
| 3G (UMTS, CDMA2000) | Mobile data, video calls |
| 4G (LTE) | All-IP, high-speed broadband (OFDMA) |
| 5G | Very high speed, ultra-low latency, massive IoT (mmWave, small cells) |

### Why cells at all?
Radio spectrum is limited. One giant tower covering a whole city could serve only as many calls as it has channels. Many small cells, each reusing the same frequencies as cells far enough away, multiply the capacity. 5G pushes this further with **small cells**, partly because its **mmWave** frequencies travel only short distances.

### Analogy: Classrooms in a big school
Two classrooms far apart can both have a student called "Ali" without confusion. Two classrooms next door cannot, or every shout of "Ali!" brings two answers. Frequencies in cells work the same way.

### Cluster size and reuse
A **cluster** is a group of N neighbouring cells that together use the operator's full set of channels once. The pattern repeats across the city.
- Channels per cell = total channels / N.
- For hexagonal cells, valid cluster sizes are N = i^2 + ij + j^2 (i, j whole numbers): **1, 3, 4, 7, 9, 12, 13, ...** (5, 6, 8 are impossible).
- Co-channel reuse distance: **D = R x sqrt(3N)**, where R is the cell radius.

**Worked example 1: channels per cell.** 420 channels in total.
| N | Channels per cell | D (in cell radii) |
|---|-------------------|-------------------|
| 4 | 420 / 4 = 105 | sqrt(12) = 3.46 R |
| 7 | 420 / 7 = 60 | sqrt(21) = 4.58 R |
| 12 | 420 / 12 = 35 | sqrt(36) = 6 R |

**Worked example 2: reuse distance.** R = 2 km, N = 3: D = 2 x sqrt(9) = 2 x 3 = **6 km**.

**The trade-off:** a smaller N gives each cell more channels (more capacity) but puts co-channel cells closer together (more interference). A larger N does the opposite.

### Handoff, step by step
1. The phone keeps measuring the signal of its own cell and of neighbouring cells.
2. As the user moves, the current cell's signal weakens and a neighbour's grows.
3. When the neighbour is clearly stronger, the network moves the call to the new base station.
4. The call continues without a break.

## 5.8 Spread Spectrum and Modulation Concepts
- **FHSS:** hops between frequencies (Bluetooth).
- **DSSS:** spreads each bit over a wider band using a code (802.11b, CDMA).
- **OFDM:** splits data over many orthogonal subcarriers (Wi-Fi a/g/n/ac/ax, LTE).
- **MIMO:** multiple antennas to increase speed/reliability.

### Why OFDM handles multipath well
A single fast carrier sends very short symbols. An echo arriving a few microseconds late overlaps many later symbols and garbles them. OFDM sends the same total data over many subcarriers, each carrying **slow, long symbols**. A few microseconds of echo then smears only a small part of each long symbol, and a short **guard interval** between symbols absorbs it.

*Analogy:* one courier running very fast through a crowd keeps bumping into people. Fifty couriers each walking slowly side by side reach the same total speed and hardly notice the bumps.

### OFDMA (Wi-Fi 6 and LTE): sharing one transmission
OFDM gives all subcarriers to one user at a time. **OFDMA** splits them into **resource units** and gives different slices to different users in the same transmission. When many phones send small packets (a stadium, a lecture hall), most of each frame's time is fixed overhead. OFDMA lets several clients share one frame's overhead and one contention round, which helps far more than a higher peak rate would.

### MIMO streams, worked out
Each **spatial stream** needs an antenna on both ends, so a link uses **the smaller** number of streams the two sides support.

**Worked example:** an 802.11n AP with 4 streams at 150 Mbps each, and a phone with 2 streams.
1. Streams used = min(4, 2) = 2.
2. Top rate = 2 x 150 = **300 Mbps**.
3. The 600 Mbps headline (4 x 150) needs a 4-stream client.

### Telling the techniques apart
| Clue in the question | Technique |
|----------------------|-----------|
| Carrier jumps between frequencies in a known pattern | FHSS |
| Each bit spread over a wide band by a chip code | DSSS |
| Many orthogonal subcarriers in parallel | OFDM |
| Subcarriers shared between several users at once | OFDMA |
| Several antennas, several streams | MIMO |

## 5.9 Mobile IP (Brief)
Allows a device to keep its IP while moving between networks: **Home agent** (in home network) forwards packets to the **Foreign agent** / care-of address where the device currently is.

**Worked example: a phone moves to a café network.**
1. A server sends packets to the phone's permanent **home address**; it knows nothing about the move.
2. The packets reach the home network, where the **home agent** intercepts them.
3. The home agent **tunnels** them to the **care-of address** in the café network (often handled by a **foreign agent**).
4. The foreign agent delivers them to the phone.
5. Replies from the phone can go straight to the server. Because the outward and return paths differ, this is called **triangle routing**.

*Analogy:* you move house for a few months and leave a forwarding address at your old post office. Friends keep writing to your old address; the post office (home agent) sends each letter on to where you are now (care-of address).

## 5.10 Common Mistakes to Avoid
1. **Saying Wi-Fi uses CSMA/CD.** It uses CSMA/**CA**. A radio cannot detect collisions while sending.
2. **Putting the hidden-terminal collision at the senders.** It happens at the **receiver**; the senders find out only because no ACK arrives.
3. **Mixing up hidden and exposed.** Hidden: should wait but cannot hear the other sender, so collides. Exposed: hears a neighbour and waits, though it did not need to.
4. **Thinking the hidden station hears the RTS.** It hears the **CTS** from the receiver. That is the whole point of the CTS.
5. **Reversing the inter-frame order.** SIFS < PIFS < DIFS. Shorter means **higher** priority.
6. **Resetting the backoff counter after a busy period.** It **freezes** and resumes from where it stopped.
7. **Forgetting DIFS in timing questions.** Time to send = DIFS + backoff slots x slot time.
8. **Doubling CW without the + 1, or ignoring CWmax.** 15 → 31 → 63 → ... → 1023, then it stays at 1023.
9. **Picking channel 3 "between" 1 and 6.** It overlaps both. Two channels overlap if their numbers differ by less than 5.
10. **Thinking 5 GHz passes walls better.** Higher frequency = more loss through walls and over distance.
11. **Swapping SSID and BSSID.** SSID = network name, shared across an ESS. BSSID = one AP's MAC.
12. **Reading Address 1 as the source.** In 802.11, Address 1 is always the radio **receiver** and Address 2 the radio **transmitter**.
13. **Calling a hidden SSID or MAC filtering "security".** Both are trivially bypassed. Use WPA2/WPA3.
14. **Forgetting the x 8 in airtime.** Airtime = bytes x 8 / rate.
15. **Counting the master as one of the "7".** A piconet has 8 active devices: 1 master + 7 slaves.
16. **Mixing up FHSS (hopping, Bluetooth) with OFDM (many subcarriers at once, modern Wi-Fi and LTE).**
17. **Thinking Mobile IP changes the server's view of the address.** The server keeps using the home address; the home agent forwards.

## 5.11 Check Yourself (answers below)
1. DIFS is 34 µs, a slot is 9 µs, and a station draws a backoff of 4 slots. If the channel stays idle, when does it transmit?
2. Do 2.4 GHz channels 2 and 7 overlap? Do channels 5 and 8?
3. A and C are hidden from each other and both reach AP B. A sends an RTS and B replies with a CTS. Which frame stops C from sending, and how?
4. How long does a 1500-byte frame take on air at 12 Mbps?
5. An operator has 600 channels and uses cluster size N = 4. How many channels does each cell get?
6. Why does a WPA2-Personal network suit a home but not a company of 5,000 staff?

**Answers:**

1. 34 + 4 x 9 = 34 + 36 = 70 µs after the channel went idle.
2. 2 and 7 differ by 5, so they do not overlap. 5 and 8 differ by 3, so they do overlap.
3. The CTS. C cannot hear A's RTS, but it hears B's CTS, reads its duration field, sets its NAV and stays silent until the data and ACK are done.
4. 1500 x 8 = 12,000 bits; 12,000 / 12 = 1000 µs, which is 1 ms.
5. 600 / 4 = 150 channels per cell.
6. Everyone shares one passphrase. To cut off one person you must change it for all 5,000. Enterprise mode (802.1X with RADIUS) gives each person their own login that can be disabled alone.

## 5.12 Quick Revision Box
- Wireless = shared and noisy; uses **CSMA/CA** (not CD).
- Hidden terminal → fix with RTS/CTS; NAV = virtual carrier sensing; SIFS < DIFS.
- Wi-Fi: 802.11b/a/g/n/ac/ax; 2.4 GHz channels 1, 6, 11 don't overlap.
- Security: WPA2/WPA3; WEP is broken.
- Bluetooth: piconet; cellular: cells, handoff, 1G→5G.
- Own signal is ~80 dB stronger than a distant one → no collision detection while sending.
- Time to send = DIFS + backoff x slot (example: 34 + 5 x 9 = 79 µs). Backoff **freezes** when busy.
- CW: 15 → 31 → 63 → ... → 1023 (cap). Back to CWmin after success.
- SIFS < PIFS < DIFS; PIFS = SIFS + 1 slot, DIFS = SIFS + 2 slots.
- Channel n centre = 2407 + 5n MHz; overlap if numbers differ by less than 5.
- Hidden = can't hear, collides at the receiver. Exposed = hears, waits needlessly.
- RTS/CTS only above the RTS threshold; the CTS sets the NAV of hidden stations.
- 802.11 Address 1 = receiver, Address 2 = transmitter; 4 addresses on a wireless bridge.
- Airtime = bytes x 8 / rate (1500 B at 54 Mbps = 222 µs). Slow clients steal airtime.
- WEP IV repeats after ~4,800 frames; WPS falls in 11,000 guesses; WPA3 SAE stops offline guessing; Enterprise = per-user 802.1X/RADIUS.
- Piconet = 8 active (1 + 7); scatternet joins piconets; 1600 hops/s → 625 µs slots.
- GEO ≈ 239 ms ground to ground (≈ 477 ms round trip); LEO (550 km) ≈ 3.7 ms.
- Channels per cell = total / N; valid N = 1, 3, 4, 7, 9, 12; D = R x sqrt(3N).
- OFDM = many slow subcarriers (beats multipath); OFDMA shares them among users; MIMO rate = min(streams) x per-stream rate.
- Mobile IP: home agent tunnels to the care-of address (foreign agent).

---

# 6. IPv4 and IPv6

## 6.1 The Big Idea
The **Network layer** delivers packets **end-to-end across many networks**. **IP (Internet Protocol)** is its main protocol: **connectionless, best-effort, unreliable** ("it will try its best, but no guarantees"): like regular postal mail without tracking. Reliability is left to TCP above.

Three words in that sentence carry most of the exam questions:
- **Connectionless:** no set-up before sending. Each packet (datagram) is handled on its own, and two packets from the same sender may take different paths.
- **Best-effort:** routers try to deliver, but a packet can be **lost, duplicated, delayed or arrive out of order**, and IP itself does nothing about it.
- **End-to-end across many networks:** the data link layer moves a frame across **one** link (one hop). IP moves a packet from the **first host to the last host**, hop after hop, through routers.

### Why does it work like this?
Keeping IP simple keeps routers fast. A router only has to read the destination address, look up the next hop and pass the packet on. Anything expensive (retransmission, ordering, flow control) is done once, at the two end hosts, by TCP. This is called the **end-to-end principle**: put the clever work at the edges, keep the middle simple.

### Analogy: Posting letters
You drop letters in a post box. Each one has a full address, each is sorted on its own, and some may go by different vans. The post office does not phone you to say a letter arrived. If you need proof, you (the end host) must ask the receiver to write back. That "write back" job is TCP's.

> **How to study this chapter:** most NSCT questions here are short calculations (header length, fragment offsets, IPv6 shortening, prefix counts) or "which field / which protocol does this job". Work every example below on paper before reading the answer.

## 6.2 IPv4 Packet (Datagram) Header
Minimum **20 bytes**, up to 60 bytes (with options).
```
| Ver(4) | IHL(4) | DSCP/ToS(8) | Total Length (16)               |
| Identification (16)              | Flags(3) | Frag Offset (13) |
| TTL (8) | Protocol (8)           | Header Checksum (16)        |
| Source IP address (32)                                         |
| Destination IP address (32)                                    |
| Options (if any) + Padding                                     |
```
| Field | Purpose |
|-------|---------|
| **Version** | 4 |
| **IHL** | Header length in **32-bit words** (min 5 = 20 bytes) |
| **Total length** | Header + data, in bytes (max 65,535) |
| **Identification** | Same for all fragments of one datagram |
| **Flags** | **DF** (Don't Fragment), **MF** (More Fragments) |
| **Fragment offset** | Position of fragment's data in the original, in **units of 8 bytes** |
| **TTL** | Hop limit; decremented at every router; at 0 the packet is dropped (prevents endless loops) |
| **Protocol** | Upper layer: **6 = TCP, 17 = UDP, 1 = ICMP** |
| **Header checksum** | Checks the header only (recomputed at each hop because TTL changes) |

### Why are the numbers what they are?
Each limit comes straight from the **field width**:

| Field | Width | Largest value | What that means |
|-------|-------|---------------|-----------------|
| IHL | 4 bits | 15 | 15 words x 4 bytes = **60 bytes** maximum header |
| Total length | 16 bits | 65,535 | Largest datagram = **65,535 bytes** (header included) |
| Fragment offset | 13 bits | 8191 | 8191 x 8 = 65,528 bytes: enough to point anywhere in a 65,535-byte datagram |
| TTL | 8 bits | 255 | A packet can cross at most 255 routers |
| Protocol | 8 bits | 255 | Up to 256 upper-layer protocol numbers |

- **Why count IHL in 4-byte words?** With only 4 bits you could count to 15 bytes, which is smaller than even the 20-byte minimum header. Counting in 32-bit words stretches the same 4 bits to 60 bytes.
- **Why count the offset in 8-byte units?** The offset field has only 13 bits (3 bits were taken by the flags). 13 bits count to 8191, too small for a byte position in a 65,535-byte datagram. Counting in 8-byte blocks gives 8191 x 8 = 65,528, which is enough. The price: every fragment except the last must carry a multiple of 8 data bytes.
- **Why recompute the checksum at every hop?** Every router lowers TTL by 1. The header has changed, so the old checksum no longer matches and the router must work out a new one.
- **Why only the header?** Checking the data at every router would be slow; the transport layer (TCP/UDP) already checks the data at the end host.

The three flag bits are: bit 0 = reserved (always 0), bit 1 = **DF**, bit 2 = **MF**.

### Worked example 1: reading the first byte
The first byte of a captured IPv4 header is `0x45`.
1. High 4 bits = `4` → Version 4.
2. Low 4 bits = `5` → IHL = 5 words.
3. Header length = 5 x 4 = **20 bytes** (no options).

If the first byte were `0x46`, IHL = 6, so the header is 6 x 4 = 24 bytes: 4 bytes of options. `0x4F` gives the largest header, 15 x 4 = 60 bytes.

### Worked example 2: how much data is inside?
A datagram has Total length = 1500 and IHL = 5.
- Header = 5 x 4 = 20 bytes.
- Data (payload) = 1500 − 20 = **1480 bytes**.

With IHL = 8 instead: header = 32 bytes, data = 1500 − 32 = 1468 bytes. Always multiply IHL by 4 before subtracting.

### Worked example 3: decoding a whole header
Here is a full 20-byte header in hex (a common textbook capture):
```
45 00 00 73 00 00 40 00 40 11 b8 61 c0 a8 00 01 c0 a8 00 c7
```
| Bytes | Field | Value | Meaning |
|-------|-------|-------|---------|
| `45` | Version / IHL | 4 / 5 | IPv4, 20-byte header |
| `00` | DSCP/ToS | 0 | Normal service |
| `00 73` | Total length | 0x73 = 115 | 115 bytes in all, so 95 bytes of data |
| `00 00` | Identification | 0 | |
| `40 00` | Flags + offset | 0100 0000 0000 0000 | DF = 1, MF = 0, offset = 0 (not a fragment, must not be fragmented) |
| `40` | TTL | 64 | Can cross 64 more routers |
| `11` | Protocol | 0x11 = 17 | **UDP** |
| `b8 61` | Header checksum | 0xb861 | |
| `c0 a8 00 01` | Source | 192.168.0.1 | |
| `c0 a8 00 c7` | Destination | 192.168.0.199 | |

**How the checksum is made** (ones' complement sum): set the checksum field to 0, add the header as ten 16-bit words, fold any carry above 16 bits back into the low 16 bits, then flip every bit. For this header the result is `b861`. The receiver adds all ten words *including* the checksum; if the result (after folding) is `FFFF`, the header is fine.

### Worked example 4: TTL in action
A host sends a packet with TTL = 64. It crosses 12 routers to reach the destination.
- Each router subtracts 1: the destination receives TTL = 64 − 12 = **52**.
- If the TTL had started at 5, the 5th router would lower it to 0, drop the packet and send back an ICMP **Time Exceeded** message. The packet never reaches the destination.

### Analogy: The parcel label
The header is the label on a parcel: who it is from (source), who it is for (destination), how heavy it is (total length), which department inside opens it (protocol: 6 = TCP desk, 17 = UDP desk), and a "use by" stamp (TTL) so lost parcels are eventually thrown away instead of circling forever.

## 6.3 Fragmentation
Each link has an **MTU** (Maximum Transmission Unit; Ethernet = 1500 bytes). If a datagram is larger than the next link's MTU, a router **fragments** it. **Reassembly occurs only at the destination.**

**Rules:** each fragment (except the last) carries a data size that is a **multiple of 8 bytes**; every fragment has its own 20-byte header.

### Worked Example
A datagram of **4000 bytes** (20-byte header + 3980 data) must cross a link with **MTU = 1500**.
- Max data per fragment = 1500 − 20 = 1480 (divisible by 8 ✔).

| Fragment | Data bytes | Total length | MF | Offset (data start ÷ 8) |
|----------|-----------|--------------|----|---------------------|
| 1 | 1480 | 1500 | 1 | 0 |
| 2 | 1480 | 1500 | 1 | 1480/8 = **185** |
| 3 | 1020 (3980 − 2960) | 1040 | 0 | 2960/8 = **370** |

If the **DF** bit is set and the packet is too big, the router drops it and sends an ICMP "Fragmentation needed" message (used in **Path MTU Discovery**).

### The recipe (use it for every fragmentation question)
1. **Data to send** = total length − header (usually 20).
2. **Max data per fragment** = MTU − 20, then **round down to a multiple of 8**.
3. Cut the data into pieces of that size; the last piece gets what is left.
4. For each fragment: **total length** = data + 20; **offset** = (bytes of data before it) ÷ 8; **MF** = 1 for all but the last, 0 for the last.
5. All fragments copy the **same Identification** value from the original.

**Quick checks:** first fragment offset is always 0. Last fragment MF = 0. Offset x 8 tells you where the data starts. The data bytes of all fragments add up to the original data (not the original total length, because each fragment has its own header).

### Worked example 2: MTU that is not "nice"
A **3000-byte** datagram (20 + 2980 data) meets a link with **MTU = 1006**.
1. MTU − 20 = 986. Is 986 a multiple of 8? 986 ÷ 8 = 123.25, so **no**. Round down: 123 x 8 = **984** bytes.
2. 2980 = 984 + 984 + 984 + 28.

| Fragment | Data bytes | Total length | MF | Offset |
|----------|-----------|--------------|----|--------|
| 1 | 984 | 1004 | 1 | 0 |
| 2 | 984 | 1004 | 1 | 984/8 = 123 |
| 3 | 984 | 1004 | 1 | 1968/8 = 246 |
| 4 | 28 | 48 | 0 | 2952/8 = 369 |

Notice the fragments are 1004 bytes, not 1006: the 2 spare bytes cannot be used because 986 is not a multiple of 8.

### Worked example 3: working backwards from a fragment
A fragment arrives with **offset = 100, MF = 1, total length = 820** (20-byte header).
- Its data starts at byte 100 x 8 = **800** of the original data.
- It carries 820 − 20 = 800 data bytes, so it covers bytes **800 to 1599**.
- MF = 1, so more fragments follow; the next one must have offset (800 + 800) ÷ 8 = **200**.

A fragment with **offset = 0 and MF = 0** is not a fragment at all: it is a whole datagram.

### Worked example 4: fragments being fragmented again
A 1500-byte fragment (MF = 1, offset 185) later meets a link with MTU 820. The router splits it into 800 + 680 data bytes.
- First piece: offset stays **185**, MF = 1.
- Second piece: offset = 185 + 800/8 = 185 + 100 = **285**, MF = **1** (it is still not the end of the *original* datagram, because the original fragment had MF = 1).

Offsets are always measured from the start of the **original** datagram's data, so the destination can put all the pieces back together no matter how many times they were split.

### Why reassemble only at the destination?
Fragments of one datagram may take **different routes**, so no single router is guaranteed to see them all. Reassembling at each router would also make routers wait and store pieces, which slows them down. So routers only cut; the destination glues. If even one fragment is lost, the destination throws away the whole datagram (after a timer), which is one reason fragmentation is avoided where possible.

### Analogy: Moving house in small vans
A big sofa delivery (the datagram) has to go through a narrow tunnel (small MTU). The movers cut the load into numbered boxes (fragments), each with the same order number (Identification) and a note saying "this box starts at item 185" (offset). Only your new house (the destination) unpacks and reassembles; the tunnels and roads never open the boxes.

## 6.4 ICMP (Internet Control Message Protocol)
Reports **errors and diagnostics** (carried inside IP, protocol 1).
- **Echo request/reply** → `ping` (tests reachability and RTT).
- **Time Exceeded** (TTL reached 0) → used by `traceroute` (it sends packets with TTL = 1, 2, 3... and reads the replies to discover each router).
- **Destination Unreachable**, **Redirect**.

### Worked example: tracing a route
A host is 4 router hops from a server. traceroute does this:

| Probe TTL | What happens | Who replies |
|-----------|--------------|-------------|
| 1 | Router 1 lowers TTL to 0, drops it | Router 1: Time Exceeded |
| 2 | Router 2 lowers TTL to 0 | Router 2: Time Exceeded |
| 3 | Router 3 lowers TTL to 0 | Router 3: Time Exceeded |
| 4 | Router 4 lowers TTL to 0 | Router 4: Time Exceeded |
| 5 | Reaches the server | Server: Echo Reply (or Port Unreachable for UDP probes) |

Each reply carries the replying router's address, so the list of replies is the path. The time for each reply gives the delay to that hop.

### Why ICMP sits "inside" IP
ICMP messages are carried in the data part of an IP packet with Protocol = 1, so ICMP needs IP to travel. Yet ICMP is considered part of the network layer, because its job is to report on IP's own problems. Note: ICMP **reports** errors; it does **not** fix them or resend lost packets.

## 6.5 DHCP (Dynamic Host Configuration Protocol)
Automatically gives a device its **IP address, subnet mask, default gateway, and DNS server**. Uses **UDP ports 67 (server) / 68 (client)**.

**DORA process:**
1. **D**iscover: client broadcasts "Is there a DHCP server?"
2. **O**ffer: server offers an address.
3. **R**equest: client asks for that offer.
4. **A**cknowledge: server confirms (with a **lease time**).
*Analogy: Checking into a hotel: you arrive without a room, reception offers one, you accept, they hand over the key for a stay period.*

### Why does Discover have to be a broadcast?
The new client has **no IP address yet** and does not know the server's address. So it sends from source `0.0.0.0` to destination `255.255.255.255` (everyone on this LAN). The **Request** is usually broadcast too, so that every server that made an offer learns which offer was chosen; the others take back theirs.

### Why UDP and not TCP?
TCP needs a connection between two known IP addresses. The client has no address, and it must talk to "whoever is out there", so a simple connectionless broadcast over UDP is the only thing that works.

### Lease renewal
An address is lent, not given. A client normally tries to **renew** at half the lease time (for an 8-hour lease, after 4 hours) by sending a Request straight to its server. If the lease expires without renewal, the client must stop using the address.

### DHCP relay
Broadcasts do not cross routers. If the DHCP server sits on another subnet, the router is configured as a **DHCP relay agent**: it picks up the broadcast and forwards it as a normal (unicast) message to the server.

## 6.6 NAT (Network Address Translation)
Many private devices share **one public IP**. The NAT router rewrites the source address/port of outgoing packets and keeps a **translation table** to reverse it for replies.
- **PAT / NAT overload:** uses **different port numbers** to tell the internal hosts apart (e.g., 192.168.1.5:50000 → 203.0.113.9:40001).
- ✔ Saves public addresses, hides internal hosts.
- ✘ Breaks end-to-end principle, trouble for incoming connections (needs port forwarding) and some protocols.
*Analogy: An office receptionist; callers dial one main number, and the receptionist maps calls to the right desk.*

### Worked example: a PAT translation table
Public address of the router: 203.0.113.9. Two laptops open web pages at the same time.

| Inside (private) | Outside (public) | Remote server |
|------------------|------------------|---------------|
| 192.168.1.5:50000 | 203.0.113.9:40001 | 93.184.216.34:443 |
| 192.168.1.6:50000 | 203.0.113.9:40002 | 93.184.216.34:443 |

Step by step:
1. Laptop .5 sends from 192.168.1.5:50000. The router rewrites the **source** to 203.0.113.9:40001 and records the line.
2. Laptop .6 happens to use the **same** source port 50000. The router gives it a different public port, 40002, so the two can still be told apart.
3. The server replies to 203.0.113.9:40002. The router looks up 40002, rewrites the **destination** back to 192.168.1.6:50000, and delivers it.

Since TCP and UDP ports are 16 bits, one public address can in theory keep about 65,000 such mappings at once per protocol.

### Why incoming connections fail
A packet that arrives from outside with no matching table line has nowhere to go: the router cannot guess which inside host wanted it. **Port forwarding** is a fixed table line you add by hand, for example "anything to 203.0.113.9:8080 goes to 192.168.1.20:80".

### Private address ranges (the addresses NAT hides)
`10.0.0.0/8`, `172.16.0.0/12` and `192.168.0.0/16`. Routers on the public Internet do not forward these, so they can be reused inside every home and office.

## 6.7 IPv4 Exhaustion → IPv6
IPv4's 4.3 billion addresses ran out. Solutions: CIDR, NAT, private addressing, and finally **IPv6**.

Where 4.3 billion comes from: 2³² = 4,294,967,296. That sounds like a lot, but it is less than one address per person on Earth, and large blocks were reserved or handed out generously in early years. CIDR and NAT only **slowed down** the shortage; IPv6 **solves** it by making the address four times longer in bits.

## 6.8 IPv6
### Address
- **128 bits**, written as **8 groups of 4 hex digits** separated by colons:
  `2001:0db8:0000:0000:0000:ff00:0042:8329`
- Total addresses = 2¹²⁸ ≈ **3.4 × 10³⁸**.

Each hex digit is 4 bits, so one group (4 hex digits) is 16 bits, and 8 groups x 16 bits = 128 bits.

### Shortening rules
1. **Drop leading zeros** in each group: `2001:db8:0:0:0:ff00:42:8329`
2. Replace **one** run of consecutive all-zero groups with `::` (only **once** per address): `2001:db8::ff00:42:8329`
- Loopback: `::1`. Unspecified: `::`.

### Why is `::` allowed only once?
To expand an address, you count the groups you can see and fill the gap with enough zero groups to make 8. With one `::` there is only one gap, so the answer is certain. With two, you could not know how many zeros belong in each gap: `2001::1::5` could be `2001:0:1:0:0:0:0:5` or `2001:0:0:0:1:0:0:5`. That is ambiguous, so it is **invalid**.

### Why only *leading* zeros?
`0db8` can become `db8` because the reader knows each group is 4 digits and pads on the left. But `ff00` cannot become `ff`, because `ff` would be read back as `00ff`, a different value. Trailing zeros carry meaning.

### Worked example 1: shortening step by step
Shorten `2001:0db8:0000:0001:0000:0000:0000:0001`.
1. Drop leading zeros: `2001:db8:0:1:0:0:0:1`.
2. Find runs of all-zero groups: one run of **1** group (group 3) and one run of **3** groups (groups 5 to 7).
3. Replace the **longest** run with `::`: `2001:db8:0:1::1`.

Standard practice (RFC 5952): use `::` on the **longest** run; if two runs are equal, use it on the **first**; do not use `::` for a single zero group; write hex letters in lower case.

### Worked example 2: two equal runs
Shorten `2001:0db8:1200:0000:0000:0300:0000:0000`.
1. Leading zeros: `2001:db8:1200:0:0:300:0:0`.
2. Two runs of 2 zero groups (groups 4–5 and groups 7–8). Equal length, so take the **first**.
3. Result: `2001:db8:1200::300:0:0`.

Note `1200` stays `1200` and `0300` becomes `300`: only leading zeros go.

### Worked example 3: expanding a short address
Expand `fe80::202:b3ff:fe1e:8329`.
1. Groups you can see: `fe80` (1) and `202, b3ff, fe1e, 8329` (4). Total = 5.
2. Missing groups = 8 − 5 = **3**, so `::` stands for three groups of `0000`.
3. Pad each group to 4 digits: `fe80:0000:0000:0000:0202:b3ff:fe1e:8329`.

### Prefix notation
`2001:db8:abcd::/48` means the first 48 bits are the network prefix. A typical LAN subnet is **/64** (64-bit prefix + 64-bit interface ID).

### Worked example 4: counting subnets
An organisation is given `2001:db8:abcd::/48`. How many /64 LAN subnets can it make?
- Bits for subnets = 64 − 48 = **16**.
- Number of /64 subnets = 2¹⁶ = **65,536** (from `2001:db8:abcd:0::/64` up to `2001:db8:abcd:ffff::/64`).
- Each /64 holds 2⁶⁴ ≈ 1.8 × 10¹⁹ interface IDs.

A home given a **/56** gets 2⁶⁴⁻⁵⁶ = 2⁸ = **256** /64 subnets.

**Tip:** in IPv6, a prefix on a 16-bit boundary (/16, /32, /48, /64) ends exactly at the end of a group. /48 = the first 3 groups; /64 = the first 4 groups. So the network part of `2001:db8:abcd:12:a1b2:c3ff:fed4:e5f6/64` is just the first four groups: `2001:db8:abcd:12::/64`.

### Address types
| Type | Meaning | Example |
|------|---------|---------|
| **Unicast** | One-to-one | Global unicast `2000::/3` |
| **Link-local** | Valid on the local link only; auto-configured | `fe80::/10` |
| **Unique local** | Private-like | `fc00::/7` |
| **Multicast** | One-to-many | `ff00::/8` |
| **Anycast** | Delivered to the **nearest** of a group | (assigned from unicast space) |
| **No broadcast** in IPv6, replaced by multicast |

**How to recognise the type from the first hex digits:**
- Starts with **2** or **3** → global unicast (`2000::/3` covers `2000` to `3fff`).
- Starts with **fe80** (in practice) → link-local. Routers never forward these off the link.
- Starts with **fc** or **fd** → unique local (in practice almost always `fd`).
- Starts with **ff** → multicast. For example `ff02::1` = all nodes on this link, `ff02::2` = all routers on this link. `ff02::1` does the job broadcast did in IPv4.

Every IPv6 interface has a **link-local address** even when it has a global one, so one interface normally has **several** IPv6 addresses at once.

**Anycast** in practice: the same address is given to servers in many cities (public DNS servers do this). Routing delivers each packet to the **nearest** one, which spreads the load and cuts delay.

### IPv6 Header (fixed 40 bytes)
| Field | Purpose |
|-------|---------|
| Version (6) | |
| Traffic class | Priority/QoS |
| **Flow label** | Identify a flow for special handling |
| Payload length | Length of data after the header |
| **Next header** | Type of next header (TCP, UDP, or an extension header) |
| **Hop limit** | Same as IPv4 TTL |
| Source / Destination (128 bits each) | |

**Differences from IPv4's header:** **no header checksum** (faster), **no fragmentation by routers** (only the source fragments; uses Path MTU Discovery), **fixed header size**, options moved to **extension headers**, no IHL field.

### Where the 40 bytes come from
Version 4 bits + Traffic class 8 + Flow label 20 + Payload length 16 + Next header 8 + Hop limit 8 = **64 bits = 8 bytes**. Add source (16 bytes) and destination (16 bytes): 8 + 16 + 16 = **40 bytes**. Even though the addresses are 4 times longer, the header is only twice the IPv4 minimum, because many fields were removed.

**Payload length vs IPv4 total length:** IPv6's Payload length does **not** include the 40-byte base header. A packet with Payload length 1460 is 1460 + 40 = 1500 bytes on the wire.

### Why remove the checksum, IHL and router fragmentation?
- **Checksum:** the link layer (Ethernet CRC) and transport layer (TCP/UDP checksum) already check for errors. Removing it means a router does not have to recompute anything when it lowers the Hop limit. (For this reason the UDP checksum, optional in IPv4, is **mandatory** in IPv6.)
- **IHL:** the header is always 40 bytes, so there is nothing to tell.
- **Router fragmentation:** cutting packets is work for the router. In IPv6 a router that gets a packet too big for the next link **drops it** and sends back an **ICMPv6 "Packet Too Big"** message. The source then sends smaller packets (Path MTU Discovery). If the source must fragment, it adds a **Fragment extension header**. Every IPv6 link must carry at least **1280 bytes**.

### Extension headers: a chain
Options live in separate headers linked by **Next header** values. Example: base header (Next header = 44, Fragment) → Fragment header (Next header = 6, TCP) → TCP segment. Routers only read the base header (except a Hop-by-Hop header), which keeps forwarding fast.

### IPv4 vs IPv6
| | IPv4 | IPv6 |
|--|------|------|
| Address size | 32 bits | 128 bits |
| Notation | Dotted decimal | Colon hexadecimal |
| Header | 20–60 bytes, variable | 40 bytes, fixed |
| Checksum in header | Yes | No |
| Fragmentation | Routers and source | Source only |
| Broadcast | Yes | No (multicast) |
| Address configuration | Manual / DHCP | **SLAAC** (auto), DHCPv6 |
| ARP | Used | Replaced by **NDP** (Neighbour Discovery) via ICMPv6 |
| IPsec | Optional | Built in (supported) |
| NAT | Common | Not needed |

**Field-by-field mapping** (a favourite exam question):

| IPv4 field | IPv6 equivalent |
|------------|-----------------|
| TTL | Hop limit |
| Protocol | Next header |
| ToS / DSCP | Traffic class |
| Total length (header + data) | Payload length (data only) |
| Header checksum | Removed |
| IHL | Removed (fixed size) |
| Identification, Flags, Fragment offset | Moved to the Fragment extension header |
| Options | Extension headers |
| (none) | Flow label (new) |

### Auto-configuration (SLAAC)
A host creates its own address: **network prefix** (learned from the router's Router Advertisement) + **interface ID** (from MAC via EUI-64 or random for privacy).

### Worked example: building an EUI-64 interface ID
MAC address `00:1A:2B:3C:4D:5E`, router advertises prefix `2001:db8:1:1::/64`.
1. Split the 48-bit MAC in half: `00:1A:2B` | `3C:4D:5E`.
2. Insert `FF:FE` in the middle: `00:1A:2B:FF:FE:3C:4D:5E` (now 64 bits).
3. Flip the 7th bit of the first byte (the universal/local bit): `00` = 0000 0000 → 0000 0010 = `02`.
4. Interface ID = `021a:2bff:fe3c:4d5e`.
5. Global address = `2001:db8:1:1:21a:2bff:fe3c:4d5e`; link-local = `fe80::21a:2bff:fe3c:4d5e`.

The `ff:fe` in the middle of an interface ID is the give-away that it came from a MAC. Because the MAC never changes, the device could be tracked across networks, so many systems use **random (privacy) interface IDs** instead.

Before using any address it built, the host runs **Duplicate Address Detection (DAD)**: it asks via NDP whether anyone already uses that address.

**SLAAC message flow:** host builds a link-local address → sends a **Router Solicitation** (to `ff02::2`, all routers) → router answers with a **Router Advertisement** containing the /64 prefix → host adds its interface ID → DAD → address in use. No DHCP server is needed. (DHCPv6 can still be used when an administrator wants central control, or to hand out DNS settings.)

### NDP replaces ARP
In IPv4, ARP broadcasts "Who has 192.168.1.1?". IPv6 has no broadcast, so NDP sends an ICMPv6 **Neighbour Solicitation** to a multicast group that only the target (and very few others) listen to, and the target answers with a **Neighbour Advertisement**. NDP also does router discovery (RS/RA), DAD and redirects.

### Transition from IPv4 to IPv6
1. **Dual stack:** devices run both IPv4 and IPv6.
2. **Tunnelling:** IPv6 packets are wrapped inside IPv4 packets to cross IPv4-only networks.
3. **Translation (NAT64/DNS64):** converts between the two.

**Which one fits?**
- Host and network can run both, and you want to reach everyone → **dual stack** (the most common choice).
- Two IPv6 islands connected only by an IPv4 network → **tunnelling** (the IPv6 packet becomes the data of an IPv4 packet with Protocol = 41).
- An IPv6-only phone needs to reach an IPv4-only server → **translation** (NAT64 rewrites the headers; DNS64 makes up an IPv6 address for the IPv4 server).

### Analogy: Old and new phone numbers
Dual stack is a person who keeps two phone numbers, old and new. Tunnelling is putting a letter written in a new language inside an envelope that the old post office understands. Translation is a human interpreter who rewrites the message from one language into the other.

## 6.9 Common Mistakes to Avoid
1. **Forgetting to multiply IHL by 4:** IHL = 5 means 20 bytes, not 5 bytes.
2. **Writing the offset in bytes:** the offset field counts 8-byte units. Data starting at byte 1480 has offset 185, not 1480.
3. **Using MTU − 20 without rounding:** MTU 1006 gives 984 data bytes per fragment, not 986.
4. **Subtracting only one header:** every fragment carries its own 20-byte header; the original header is not part of the data being split.
5. **Setting MF = 0 on the wrong fragment:** only the last fragment of the original datagram has MF = 0.
6. **Thinking routers reassemble:** reassembly happens only at the destination.
7. **Using `::` twice:** `2001::1::2` is invalid.
8. **Dropping trailing zeros:** `ff00` cannot be shortened to `ff`.
9. **Thinking IPv6 has broadcast:** it uses multicast (`ff02::1`) instead.
10. **Thinking IPv6 routers fragment:** they drop and send ICMPv6 Packet Too Big; only the source fragments.
11. **Mixing up Payload length and Total length:** IPv6 payload length excludes the 40-byte header; IPv4 total length includes the header.
12. **Thinking ICMP fixes errors:** it only reports them. TCP does the resending.
13. **Thinking NAT is a security feature by design:** hiding addresses is a side effect; it is not a firewall.

## 6.10 Check Yourself (answers below)
1. A captured IPv4 header starts with byte `0x47`. How long is the header?
2. A 2400-byte datagram (20-byte header) crosses a link with MTU 820. Give the data size and offset of each fragment.
3. A fragment has offset 370 and MF = 0. What does that tell you?
4. Shorten `2001:0000:0000:00ab:0000:0000:0000:0010` to its standard shortest form.
5. How many /64 subnets fit in a /52?
6. Which IPv6 header field does the job of IPv4's Protocol field, and which does the job of TTL?

**Answers:**

1. IHL = 7, so 7 x 4 = 28 bytes (8 bytes of options).
2. Data = 2380. Max per fragment = 800 (multiple of 8). Fragments: 800 (offset 0, MF 1), 800 (offset 100, MF 1), 780 (offset 200, MF 0).
3. It is the last fragment, and its data starts at byte 370 x 8 = 2960 of the original data.
4. `2001:0:0:ab::10` (the run of three zero groups is longer than the run of two, so it gets the `::`).
5. 2⁶⁴⁻⁵² = 2¹² = 4096.
6. Next header replaces Protocol; Hop limit replaces TTL.

## 6.11 Quick Revision Box
- IPv4 header min 20 B; TTL, protocol (6 TCP, 17 UDP, 1 ICMP), MF/DF flags, offset in 8-byte units.
- IHL counts 32-bit words: 5 → 20 B, 15 → 60 B. Total length max 65,535 includes the header.
- Fragmentation: reassembled only at destination; data per fragment multiple of 8.
- Fragment recipe: data = total − 20; per fragment = (MTU − 20) rounded down to a multiple of 8; offset = bytes before ÷ 8; MF = 0 only on the last.
- DF set + too big → drop + ICMP "Fragmentation needed" (Path MTU Discovery).
- DHCP = DORA (UDP 67/68). NAT/PAT saves addresses. ICMP = ping/traceroute.
- PAT tells inside hosts apart by public port; incoming connections need port forwarding.
- IPv6 = 128 bits, 40-byte fixed header, no checksum, no router fragmentation, `::` once only.
- Shortening: drop leading zeros only; `::` on the longest zero run (first one on a tie).
- Types: `2000::/3` global, `fe80::/10` link-local, `fc00::/7` unique local, `ff00::/8` multicast, anycast = nearest; no broadcast.
- TTL → Hop limit, Protocol → Next header; payload length excludes the 40 B header.
- SLAAC = RA prefix + interface ID (EUI-64 inserts `fffe` and flips bit 7, or random); NDP replaces ARP.
- Transition: dual stack, tunnelling (IPv6 inside IPv4), translation (NAT64/DNS64).

---

# 7. Routing Protocols

## 7.1 The Big Idea
**Routing** = deciding the **best path** for a packet from source to destination across many routers. **Forwarding** = actually moving a packet from an input port to the right output port using the routing table.

The Internet is millions of networks joined by routers. No router can see the whole Internet, yet every packet must get from one side of the world to the other. Routers solve this together: each one only has to answer one small question, "for this destination, which neighbour do I hand the packet to next?" If every router answers well, the packet reaches its destination hop by hop.

So a router does two very different jobs:

| Job | When it happens | How fast | Example |
|-----|-----------------|----------|---------|
| Routing (control plane) | When the network changes, or on a timer | Seconds | RIP, OSPF or BGP running, Dijkstra computing paths |
| Forwarding (data plane) | For every single packet | Nanoseconds to microseconds | Look up 10.1.2.55 in the table, send it out of port 3 |

### Why does it work like this?
Working out the best path is slow: the router has to talk to other routers and run an algorithm. Doing that for every packet would be far too slow, because a busy router handles millions of packets per second. So the slow work (routing) is done once and stored in a table, and the fast work (forwarding) is just a table lookup.

### Analogy: Google Maps
Routing = the map app working out the best route (using road info). Forwarding = you turning at each junction based on that plan.

A second picture: a postal sorting office. The managers decide, once a week, which van serves which city (routing). The sorting staff then just read each envelope and drop it in the right van's bag (forwarding).

## 7.2 Routing Table
Each router keeps a table of entries: **destination network/prefix → next hop (and outgoing interface) → metric**.

- **Destination prefix:** a block of addresses, written as address/length (for example 10.1.0.0/16).
- **Next hop:** the neighbouring router that gets the packet next.
- **Interface:** the router's own port that leads to that next hop.
- **Metric:** how "expensive" the route is (hops, cost, delay), used to choose between routes.

### Longest Prefix Match
If several entries match a destination, the router picks the one with the **longest (most specific) prefix**.

| Prefix | Next hop |
|--------|----------|
| 10.0.0.0/8 | R1 |
| 10.1.0.0/16 | R2 |
| 10.1.2.0/24 | R3 |
| 0.0.0.0/0 (default) | R4 |

- Destination **10.1.2.55** → matches /8, /16, /24 → picks **/24 → R3**
- **10.1.9.9** → /16 → **R2**
- **10.9.9.9** → /8 → **R1**
- **8.8.8.8** → only default → **R4**

The **default route (0.0.0.0/0)** is the "if I don't know, send it there" entry (the default gateway).

### Why does the longest prefix win?
A longer prefix describes a **smaller, more exact** group of addresses. A /24 is 256 addresses; a /8 is about 16 million. If someone bothered to add a /24 entry, they know something special about those 256 addresses (for example, they sit behind R3), so that exact knowledge should beat the rough rule "all of 10.x.x.x goes to R1".

*Analogy: a letter addressed to "House 12, Street 5, G-9/3, Islamabad". The sorting office has a general rule "Islamabad → van 1" and a specific rule "G-9/3 → van 7". The specific rule wins because it is closer to the real destination.*

### How to check if an address is inside a prefix (worked method)
Only the "interesting" byte needs work. The block size in that byte is 2^(number of host bits left in it).

**Example:** Is 172.16.6.10 inside 172.16.4.0/22?
1. /22 = 16 bits for the first two bytes + 6 bits of the third byte. That leaves 2 host bits in the third byte, so the block size is 2^2 = 4.
2. The block starting at 4 covers third-byte values 4, 5, 6, 7 (172.16.4.0 to 172.16.7.255).
3. The destination's third byte is 6, which is in 4-7. **Inside.**

The same check in binary: 6 = 0000 0110 and 4 = 0000 0100. The first 6 bits of the third byte (000001) are equal, so it matches.

**Full worked lookup:** table 172.16.0.0/12 → R1, 172.16.4.0/22 → R2, 172.16.5.0/24 → R3, 0.0.0.0/0 → R4. Destination 172.16.6.10.

| Entry | Range it covers | Matches 172.16.6.10? |
|-------|-----------------|----------------------|
| 172.16.0.0/12 | 172.16.0.0 to 172.31.255.255 (block 16 in byte 2) | Yes |
| 172.16.4.0/22 | 172.16.4.0 to 172.16.7.255 (block 4 in byte 3) | Yes |
| 172.16.5.0/24 | 172.16.5.0 to 172.16.5.255 | No (third byte is 6) |
| 0.0.0.0/0 | everything | Yes |

Longest match among the "Yes" rows is /22, so the packet goes to **R2**.

### What if nothing matches?
If no entry matches and there is **no default route**, the router **drops** the packet and usually sends an **ICMP Destination Unreachable** message back to the source. Routers never flood unknown destinations (that is what switches do with unknown MAC addresses).

## 7.3 Static vs Dynamic Routing
| Static | Dynamic |
|--------|---------|
| Administrator enters routes manually | Routers exchange information and learn routes automatically |
| No overhead, predictable; doesn't adapt to failures | Adapts to changes; uses CPU/bandwidth; more complex |
| Good for small/stub networks | Good for large networks |

### Why use static routing at all?
A **stub network** (a network with only one way out, such as a small branch office with one WAN link) has no choice of path. A routing protocol would spend bandwidth and CPU discovering the one path that never changes. One static default route (0.0.0.0/0 → head-office router) does the job perfectly.

### Floating static route (a useful trick)
A static route normally has administrative distance 1, so it beats any dynamic route to the same prefix. If you give a static route a **higher** distance than the dynamic protocol (for example 130 when OSPF is 110), the OSPF route is used while it exists, and the static route only "floats" into the table if OSPF loses the route. This is a cheap backup link.

## 7.4 Autonomous Systems and Hierarchy
An **Autonomous System (AS)** = a group of networks under **one administrative control** (an ISP, a university) with a unified routing policy; identified by an **AS number**.
- **IGP (Interior Gateway Protocol)** routes **inside** an AS: RIP, OSPF, EIGRP, IS-IS.
- **EGP (Exterior Gateway Protocol)** routes **between** ASes: **BGP**.
*Analogy: Inside a country, each province plans its roads (IGP); between countries, governments negotiate border crossings (BGP).*

### Why split routing into two levels?
1. **Scale:** if every router on the Internet ran one OSPF with one shared map, the map would be enormous and every change anywhere would make every router recompute. Splitting into ASes keeps each map small.
2. **Control:** an ISP wants to decide which neighbours carry its traffic for business reasons (who pays whom). Inside its own network it simply wants the fastest path. Different goals need different protocols.

| Inside an AS (IGP) | Between ASes (EGP) |
|--------------------|--------------------|
| Goal: best performance (shortest or cheapest path) | Goal: policy (business deals, security) |
| One owner trusts all routers | Many owners, limited trust |
| RIP, OSPF, EIGRP, IS-IS | BGP |

## 7.5 Two Algorithm Families

### (A) Distance Vector Routing (Bellman-Ford)
- Each router tells **only its neighbours** its **whole routing table (distance to every destination)** periodically.
- Router learns "**how far** and in **which direction (vector)**".
- **Update rule:** D_x(y) = min over neighbours v of [ c(x,v) + D_v(y) ].
- *Analogy: "Rumour/gossip routing": you only know what your neighbours tell you. You trust their word.*

**Example:** Router B is directly connected to A (cost 1) and C (cost 3). A announces "I can reach D with cost 4". B calculates cost to D via A = 1 + 4 = **5**. If C announces D with cost 1, via C = 3 + 1 = 4 → better, so B chooses **C** as the next hop for D.

#### Why does the rule work?
To reach y, x must first go to some neighbour v (cost c(x,v)), and from v the cheapest remaining trip is D_v(y). Trying every neighbour and keeping the smallest total gives the best path. You do not need the whole map; you only need your link costs and your neighbours' answers.

#### Worked example: how distance vectors spread, round by round
Network: A-B cost 1, B-C cost 2, A-C cost 5, C-D cost 1. Each router starts knowing only its own links. In every round, all routers send their vectors to neighbours at the same time, then update. Here is **router A's table**:

| Round | to B | to C | to D | What happened |
|-------|------|------|------|---------------|
| 0 | 1 via B | 5 via C | ∞ | A knows only its own links |
| 1 | 1 via B | **3 via B** | **6 via C** | B said "C at 2": 1 + 2 = 3 beats 5. C said "D at 1": 5 + 1 = 6 |
| 2 | 1 via B | 3 via B | **4 via B** | B now says "D at 3" (B-C-D): 1 + 3 = 4 beats 6 |
| 3 | 1 via B | 3 via B | 4 via B | No change: A has converged |

Notice two things: (1) news travels **one router per round**, and (2) a first answer (D = 6) can be improved later when better news arrives.

**Problem: Count-to-Infinity.** "Good news travels fast, bad news travels slowly": after a link failure, routers keep bouncing outdated routes between each other, with costs slowly counting upward.

#### Worked example: count-to-infinity traced
Chain A - B - C, every link cost 1. A reaches C at 2 (via B), B reaches C at 1. Now the B-C link fails.

| Step | Event | B's cost to C | A's cost to C |
|------|-------|---------------|---------------|
| 0 | Before failure | 1 (direct) | 2 via B |
| 1 | B-C fails; B hears A's old "C at 2" | 1 + 2 = **3 via A** | 2 via B |
| 2 | A hears B's "C at 3" (A's next hop is B, so A must accept it) | 3 via A | 1 + 3 = **4 via B** |
| 3 | B hears "C at 4" | 5 via A | 4 via B |
| ... | They keep raising each other | ... | ... |
| end | Cost reaches 16 in RIP | 16 = unreachable | 16 = unreachable |

Meanwhile packets for C bounce between A and B (a routing loop) until their TTL runs out.

**Why does good news travel fast?** If a cost goes **down**, every router immediately sees a smaller number and switches. If a cost goes **up**, a router may be fooled by a neighbour's old, smaller number that was actually a path through itself.

**Fixes:**
- **Split horizon:** don't advertise a route back to the neighbour from which you learned it.
- **Poison reverse:** advertise it back with infinite cost.
- **Hold-down timers, triggered updates.**
- Define a small "infinity" (RIP uses 16).

How each fix helps:

| Fix | What the router does | Effect |
|-----|----------------------|--------|
| Split horizon | B learned N from A, so B leaves N out of its updates to A | A never hears its own route echoed back |
| Poison reverse | B tells A "N is at 16 (infinity)" | Stronger: A is told explicitly not to use B for N |
| Hold-down timer | After a route goes bad, ignore worse offers for that network for a while (e.g. 180 s) | Stale routes are not re-learned while the bad news spreads |
| Triggered update | Send news of a change at once instead of waiting for the 30 s timer | Faster convergence |
| Small infinity | Stop counting at 16 | Loops end after a bounded number of steps |

**Limit to remember:** split horizon and poison reverse stop loops between **two** routers. A loop around **three or more** routers can still count to infinity, which is why hold-down timers and the small infinity are kept as well.

### RIP (Routing Information Protocol)
- Distance vector, metric = **hop count**, **max 15 hops (16 = unreachable)**.
- Sends full table every **30 seconds** to neighbours (UDP port 520).
- RIPv1 classful, RIPv2 classless (supports CIDR, multicast 224.0.0.9). Simple but slow convergence and only for small networks.

#### Why these details matter
- **Hop count ignores speed.** RIP treats a 1 Mbps link and a 10 Gbps link as one hop each, so it can choose a slow 2-hop path over a fast 3-hop path.
- **15 + 1 = 16.** Each router adds 1 to what it hears. A route that arrives with metric 15 becomes 16 and is unusable, so RIP networks cannot be wider than 15 hops.
- **Classful vs classless.** RIPv1 updates carry no subnet mask, so a receiver cannot tell 10.1.1.0/26 from 10.1.1.64/27. Any network with VLSM or CIDR needs RIPv2.
- **Timer delay.** Without triggered updates, a change that happens just after an update waits up to about 30 seconds before neighbours hear of it.

### (B) Link State Routing (Dijkstra)
- Each router discovers its neighbours, measures link costs, and **floods** a **Link State Advertisement (LSA/LSP)** to **all routers** in the area.
- Every router builds the **same complete map (topology database)** and runs **Dijkstra's shortest-path algorithm** itself.
- *Analogy: Everybody gets the same city map, and each person plans their own best route.*
- ✔ Fast convergence, loop-free, scalable. ✘ More memory and CPU.

#### Why is link state loop-free and fast?
Every router has the **same facts** (the LSAs are first-hand descriptions of real links, not second-hand distances), so they all compute consistent paths. When a link fails, the two routers at its ends flood new LSAs straight away, and **every router in the area** reruns Dijkstra on its own copy of the map. No one has to wait for rumours to drift across the network one hop per round.

#### How Dijkstra works, in plain steps
1. Give the source distance 0 and every other node ∞.
2. Pick the **not-yet-permanent node with the smallest distance** and make it permanent.
3. For each neighbour of that node, try "distance of node + link cost". If that is smaller than the neighbour's current value, replace it (this is called **relaxing** the edge) and remember the node as the neighbour's predecessor.
4. Repeat steps 2-3 until every node is permanent.

Once a node is permanent its distance never changes, because all edge costs are positive: any other path would have to go through a node that is already at least as far away.

### Dijkstra Worked Example
Graph edges (cost): A–B 4, A–C 2, B–C 1, B–D 5, C–D 8, C–E 10, D–E 2. Source = **A**.

| Step | Node chosen (min dist) | Distances (A, B, C, D, E) |
|------|-----------------------|----------------------------|
| Init | A (0) | 0, 4, 2, ∞, ∞ |
| 1 | C (2) | B = min(4, 2+1) = **3**, D = 2+8 = 10, E = 2+10 = 12 |
| 2 | B (3) | D = min(10, 3+5) = **8** |
| 3 | D (8) | E = min(12, 8+2) = **10** |
| 4 | E (10) | done |

Shortest path costs from A: **B = 3 (A–C–B), C = 2, D = 8 (A–C–B–D), E = 10 (A–C–B–D–E)**.

#### From shortest paths to the forwarding table
A router does not store whole paths, only the **first hop**. Follow each path back to the router right after A:

| Destination | Shortest path | Cost | Next hop stored by A |
|-------------|---------------|------|----------------------|
| B | A-C-B | 3 | C |
| C | A-C | 2 | C |
| D | A-C-B-D | 8 | C |
| E | A-C-B-D-E | 10 | C |

Every destination goes through C, even B, which has a direct link from A (cost 4) that is beaten by A-C-B (cost 3).

#### Second worked example: watch a tentative value change
Edges: P-Q 4, P-R 1, R-Q 2, Q-S 1, R-S 5, S-U 3, Q-U 7. Source P.

| Step | Made permanent | P | Q | R | S | U |
|------|----------------|---|---|---|---|---|
| Init | P (0) | 0 | 4 | 1 | ∞ | ∞ |
| 1 | R (1) | 0 | min(4, 1+2) = **3** | 1 | 1+5 = 6 | ∞ |
| 2 | Q (3) | 0 | 3 | 1 | min(6, 3+1) = **4** | 3+7 = 10 |
| 3 | S (4) | 0 | 3 | 1 | 4 | min(10, 4+3) = **7** |
| 4 | U (7) | 0 | 3 | 1 | 4 | 7 |

U was 10 for a while (the direct Q-U link) and only dropped to 7 when S became permanent. Exam questions often ask for a value **in the middle** of the run, so write the table out row by row.

### OSPF (Open Shortest Path First)
- Link-state IGP; metric = **cost** (typically inversely related to bandwidth).
- Runs **directly over IP (protocol 89)**; uses multicast 224.0.0.5 / 224.0.0.6.
- **Hello packets** discover neighbours; **DR/BDR** elected on multi-access LANs.
- **Areas:** network divided into areas around **Area 0 (backbone)** to reduce flooding.
- Supports CIDR/VLSM, authentication, equal-cost multipath.

#### Worked example: OSPF cost
A common rule is **cost = reference bandwidth / link bandwidth**, with a reference of 100 Mbps. So 10 Mbps → 10, 50 Mbps → 2, 100 Mbps → 1. From R1 to a server network:

| Path | Links | Link costs | Total |
|------|-------|-----------|-------|
| via R2 | 10 Mbps, 100 Mbps | 10 + 1 | 11 |
| via R3 | 100, 100, 100 Mbps | 1 + 1 + 1 | **3** |
| via R5 | 50, 50 Mbps | 2 + 2 | 4 |

OSPF picks **via R3** (cost 3), even though it has the most links. RIP would pick a 2-link path because it only counts hops.

**Equal-cost multipath (ECMP):** if two paths tie for the lowest cost (say 10 + 5 = 15 and 5 + 5 + 5 = 15), OSPF installs both and shares traffic between them.

#### Why a DR and BDR?
On a LAN with n routers, pairing everyone with everyone needs n(n − 1)/2 full adjacencies. With 6 routers that is 6 × 5 / 2 = **15**. With a Designated Router and a Backup DR, each of the other 4 routers pairs only with the DR and BDR (4 × 2 = 8), plus the DR-BDR pair: **9**. Fewer adjacencies means less flooding of LSAs on the LAN.

#### Why areas?
In one big area, any flapping link makes every router reflood and rerun Dijkstra. With areas, detailed LSAs stay inside their area, other areas see only summaries, and each router's map is smaller. Every area must connect to **Area 0**.

### Distance Vector vs Link State
| | Distance Vector | Link State |
|--|-----------------|-----------|
| Knowledge | Only neighbours' view ("routing by rumour") | Whole topology |
| Algorithm | Bellman-Ford | Dijkstra |
| Updates | Periodic, to neighbours only | Triggered, flooded to all |
| Convergence | Slow; count-to-infinity | Fast |
| Resources | Light | Heavy |
| Examples | RIP, (EIGRP: advanced DV) | OSPF, IS-IS |

*Analogy: distance vector is asking directions from the person next to you, who asked the person next to them. Link state is everyone getting a printed copy of the same city map.*

## 7.6 BGP (Border Gateway Protocol)
The protocol that **glues the Internet together** by exchanging reachability between ASes.
- **Path-vector** protocol: advertises the **full AS path** (list of ASes) to a prefix, which prevents loops (a router rejects a path containing its own AS).
- Runs over **TCP port 179**.
- **Policy-based**, not simply shortest-path: business relationships (customer/provider/peer) decide what to advertise and prefer.
- **eBGP** (between ASes) and **iBGP** (inside an AS).
- Key attributes: AS-PATH, NEXT-HOP, LOCAL-PREF, MED.
*Analogy: Airlines sharing flight connections: each says "I can get you to X via these airports", and routes are picked by business deals, not only distance.*

### Why TCP?
The full Internet table has hundreds of thousands of prefixes. Resending it every 30 seconds like RIP would waste enormous bandwidth. TCP delivers data reliably and in order, so BGP sends the full table **once** when the session starts, then only **changes**, plus small keepalives.

### Worked example: loop prevention with AS-PATH
A router in AS 65010 receives a route to 198.51.100.0/24 with AS-PATH **65020 65030 65010 65040**.
1. Read the list: the route started in AS 65040 (the last number is the origin) and passed through 65010, 65030 and 65020.
2. 65010 is **its own AS**. The route has already been through here.
3. Using it would send packets round in a circle, so the router **rejects** it.

### Worked example: choosing between two BGP routes
Two valid routes to 203.0.113.0/24:

| Route | LOCAL-PREF | AS-PATH length |
|-------|-----------|----------------|
| 1 | 200 | 4 ASes |
| 2 | 100 | 2 ASes |

BGP checks **LOCAL-PREF first (higher wins)**, and only if that ties does it compare **AS-PATH length (shorter wins)**. Route 1 wins on LOCAL-PREF, even though its path is longer. LOCAL-PREF is how an AS says "we prefer to send traffic out through this (cheaper) provider".

### Security note: prefix hijacking
Because routers use longest prefix match, a wrong announcement of a **more specific** prefix pulls traffic away. If a bank announces 203.0.112.0/20 and another AS falsely announces 203.0.115.0/24, traffic for 203.0.115.77 goes to the false /24. Defences include filtering what customers may announce and RPKI origin validation.

## 7.7 Other Routing Concepts
- **Convergence:** time for all routers to agree on the new network state after a change.
- **Metric:** hop count, bandwidth, delay, cost, load, reliability.
- **Administrative distance:** trust ranking between sources of routes (e.g., connected 0, static 1, OSPF 110, RIP 120).
- **Multicast routing** (PIM), **hierarchical routing**, **broadcast** (flooding, reverse path forwarding).

### Administrative distance vs longest prefix match (the order matters)
1. **Building the table:** if two sources offer the **same prefix**, the lower administrative distance wins. OSPF (110) beats RIP (120) for 10.8.0.0/16, because a hop count and an OSPF cost are different units and cannot be compared.
2. **Forwarding a packet:** among all installed entries that match the destination, the **longest prefix** wins.

**Worked example:** static 10.0.0.0/8 via R1 (AD 1) and OSPF 10.1.0.0/16 via R2 (AD 110). These are different prefixes, so **both** are installed. A packet for 10.1.5.5 matches both and goes to **R2** because /16 is longer. AD never compared them.

### Route summarisation (hierarchical routing)
Eight networks 172.16.8.0/24 to 172.16.15.0/24 can be advertised as one route.
1. 8 networks = 2^3, so take 3 bits off the prefix: 24 − 3 = **/21**.
2. A /21 block is 8 values of the third byte; 8 is a multiple of 8, so the block starts at 8.
3. Summary: **172.16.8.0/21** (covers 172.16.8.0 to 172.16.15.255, exactly the eight).

Smaller tables mean faster lookups and fewer updates; this is how hierarchical routing keeps the Internet manageable.

### Routing loops and TTL
If A and B each think the other is the next hop for N, a packet bounces between them. The IP **TTL** field saves the network: each router subtracts 1, and the router that brings it to 0 discards the packet. A packet sent to A with TTL 6:

| Router | TTL in | TTL out | Action |
|--------|--------|---------|--------|
| A | 6 | 5 | to B (crossing 1) |
| B | 5 | 4 | to A (crossing 2) |
| A | 4 | 3 | to B (crossing 3) |
| B | 3 | 2 | to A (crossing 4) |
| A | 2 | 1 | to B (crossing 5) |
| B | 1 | 0 | discarded |

### Reverse path forwarding (RPF)
For broadcast and multicast, a router forwards a packet from source S only if it arrived on the interface the router itself would use to reach S. That copy came by the shortest path; a copy arriving on any other interface is a duplicate and is dropped. This stops flooding from looping forever.

## 7.8 Common Mistakes to Avoid
1. **Choosing the first match instead of the longest.** Check every entry; the most specific matching prefix wins, wherever it sits in the table.
2. **Getting prefix ranges wrong.** 172.16.0.0/12 ends at 172.31.255.255, not 172.16.255.255. Work out the block size in the interesting byte.
3. **Forgetting to add the link cost in distance vector.** The candidate is c(x,v) + D_v(y), never D_v(y) alone.
4. **Thinking fewer links means a cheaper path.** Dijkstra and OSPF add costs; a 5-link path can beat a 2-link path.
5. **Storing the whole path as the next hop.** The forwarding table keeps only the first router on the path.
6. **Mixing up split horizon and poison reverse.** Split horizon says nothing back; poison reverse says "infinity" back.
7. **Treating RIP's 16 as a distance.** 16 means unreachable; 15 is the largest usable metric.
8. **Using administrative distance on different prefixes.** AD only breaks ties for the same prefix; longest prefix match decides between different ones.
9. **Thinking a lower AD loses.** Lower administrative distance is more trusted.
10. **Saying BGP picks the shortest path.** BGP is policy-based; LOCAL-PREF is checked before AS-PATH length.
11. **Mixing up the transports.** RIP: UDP 520. OSPF: IP protocol 89 (no TCP or UDP). BGP: TCP 179.
12. **Believing poison reverse ends all loops.** It handles two-router loops only.

## 7.9 Check Yourself (answers below)
1. Table: 10.0.0.0/8 → R1, 10.64.0.0/10 → R2, 10.96.0.0/11 → R3, 0.0.0.0/0 → R4. Where do 10.100.1.1 and 10.130.0.1 go?
2. Router X has links X-A cost 3 and X-B cost 1. A advertises N at 2 and B advertises N at 6. What cost and next hop does X choose for N?
3. Edges: A-B 2, A-C 6, B-C 3, B-D 8, C-D 2. What is the shortest cost from A to D, and what is A's next hop for D?
4. A RIP router receives a route with metric 14. What metric does it store, and can it use the route?
5. A router in AS 300 receives a BGP route with AS-PATH 100 300 500. What does it do?
6. A router learns 10.20.0.0/16 from RIP and the same prefix from OSPF. Which one is installed, and why?

**Answers:**

1. 10.100.1.1: the /10 covers second bytes 64-127 and the /11 covers 96-127; 100 is in both, so the longer /11 wins: R3. 10.130.0.1: 130 is outside 64-127, so only the /8 and the default match: R1.
2. Via A: 3 + 2 = 5. Via B: 1 + 6 = 7. X chooses 5 via A.
3. A-B = 2, then C = min(6, 2 + 3) = 5, then D = min(2 + 8, 5 + 2) = 7. Path A-B-C-D, cost 7, next hop B.
4. It adds 1 and stores 15. 15 is still usable (only 16 means unreachable), so yes.
5. It rejects the route, because its own AS (300) is already in the path, which would be a loop.
6. The OSPF route, because for the same prefix the lower administrative distance wins (OSPF 110 < RIP 120).

## 7.10 Quick Revision Box
- Routing = choose path; forwarding = move packet. Longest prefix match.
- DV (Bellman-Ford, RIP, count-to-infinity, split horizon); LS (Dijkstra, OSPF, flooding).
- RIP: hops, max 15, 30 s. OSPF: cost, areas, protocol 89. BGP: path vector, TCP 179, between ASes.
- DV rule: D_x(y) = min over v of [c(x,v) + D_v(y)]; news moves one router per round; bad news travels slowly.
- Fixes: split horizon (say nothing back), poison reverse (say 16 back), hold-down, triggered updates, infinity = 16.
- Dijkstra: fix the smallest tentative node, relax its links, repeat; the table stores only the first hop.
- OSPF cost = 100 Mbps / bandwidth (common rule); equal costs → ECMP; DR/BDR cut LAN adjacencies; all areas touch Area 0.
- No match and no default → drop + ICMP Destination Unreachable. Default route = 0.0.0.0/0.
- AD (connected 0, static 1, OSPF 110, RIP 120) picks between sources for the same prefix; lower wins. LPM decides between different prefixes.
- BGP: rejects paths with its own AS; LOCAL-PREF (higher wins) before AS-PATH length (shorter wins); a more specific false announcement hijacks traffic.
- TTL kills looping packets; RPF drops broadcast copies that arrive on the wrong interface.

---

# 8. TCP and UDP

## 8.1 The Big Idea
The **Transport layer** provides **process-to-process (end-to-end) communication**. IP gets data to the right *computer*; the transport layer gets it to the right *application* on that computer using **port numbers**.

### Analogy: An apartment building
- **IP address** = the building's street address.
- **Port number** = the flat number.
- Mail first reaches the building (IP), then the right flat (port).

The transport layer offers two very different services:
- **UDP** gives you the bare minimum: ports and an optional checksum. It sends each message on its own and forgets about it.
- **TCP** builds a **reliable, ordered byte stream** on top of an unreliable network. It numbers every byte, waits for acknowledgements and resends what is lost.

Almost every NSCT question on this topic is one of three kinds:
1. **Pick the protocol** for a scenario (and say why).
2. **Work out a number**: a sequence or ACK number, a header size, an MSS, a timeout.
3. **Trace a conversation**: the handshake, the close, or what happens after a loss.

> **How to study this chapter:** for every trace below, cover the right-hand column and fill in the numbers yourself before you look. Getting the +1 for SYN and FIN right is most of the marks.

### Why do we need a transport layer at all?
IP is a "best effort" service. It may lose, duplicate, delay or reorder packets, and it only knows about hosts, not programs. A single laptop may be running a browser, a video call and a chat app at the same time. Something has to (a) split traffic between those programs and (b), when the program needs it, repair IP's mistakes. That is the transport layer's job.

## 8.2 Ports and Sockets
- **Port:** 16-bit number (0–65,535).
  - **Well-known:** 0–1023 (HTTP 80, HTTPS 443, FTP 21, SSH 22, SMTP 25, DNS 53...)
  - **Registered:** 1024–49151
  - **Dynamic/ephemeral:** 49152–65535 (clients pick one for each connection)
- **Socket** = **IP address + port number** (e.g., 192.168.1.5:50000). A TCP connection is uniquely identified by the **4-tuple (src IP, src port, dst IP, dst port)**.
- **Multiplexing** (many apps → one network stream) and **demultiplexing** (deliver to the right app).

### Why 0–65,535?
The port fields in both headers are **16 bits** wide, and 2^16 = 65,536 values, numbered 0 to 65,535. Counting the ranges:

| Range | First–last | How many ports |
|-------|-----------|----------------|
| Well-known | 0–1023 | 1,024 |
| Registered | 1024–49151 | 48,128 |
| Dynamic/ephemeral | 49152–65535 | 16,384 |

### More well-known ports worth knowing
| Port | Service | Transport |
|------|---------|-----------|
| 20, 21 | FTP data, FTP control | TCP |
| 22 | SSH (and SFTP) | TCP |
| 23 | Telnet | TCP |
| 25 | SMTP | TCP |
| 53 | DNS | UDP (TCP for large replies and zone transfers) |
| 67, 68 | DHCP server, client | UDP |
| 69 | TFTP | UDP |
| 80, 443 | HTTP, HTTPS | TCP (HTTP/3 runs over QUIC on UDP 443) |
| 110, 143 | POP3, IMAP | TCP |
| 123 | NTP | UDP |
| 161 | SNMP | UDP |

### Why does TCP need the full 4-tuple?
A web server listens on one port, 443. Thousands of clients connect to that same port at the same time. If the server looked only at the destination port, every segment would look the same. So TCP uses all four values: two connections are different if **any one** of the four differs.

### Worked example: demultiplexing at a busy server
Server 203.0.113.10 listens on port 443. Three segments arrive:

| Segment | Src IP | Src port | Dst IP | Dst port | Delivered to |
|---------|--------|----------|--------|----------|--------------|
| 1 | 10.0.0.5 | 50001 | 203.0.113.10 | 443 | Connection A |
| 2 | 10.0.0.5 | 50002 | 203.0.113.10 | 443 | Connection B (different src port) |
| 3 | 10.0.0.9 | 50001 | 203.0.113.10 | 443 | Connection C (different src IP) |

Segments 1 and 3 share the source port 50001, but the source IP differs, so they belong to different connections.

**UDP is different.** A UDP socket is found using only the **destination IP and destination port**. Two different clients that send datagrams to the same server port land in the **same** UDP socket; the server program reads the source address from each datagram if it wants to reply.

### Worked example: how many connections can one client open?
One client (one IP address) opens connections to one server at 203.0.113.10:443. Three of the four values (client IP, server IP, server port) never change, so only the client port can make each connection unique. If the client uses only the ephemeral range, it can have at most **65,535 − 49,152 + 1 = 16,384** connections to that one server port at once.

## 8.3 UDP (User Datagram Protocol)
**Connectionless, unreliable, fast, lightweight.** "Fire and forget."
*Analogy: Dropping a postcard in a letter box; no confirmation, no order guarantee.*

### UDP Header: only 8 bytes
```
| Source port (16) | Destination port (16) |
| Length (16)      | Checksum (16)         |
```
- **No** handshake, no sequencing, no retransmission, no flow/congestion control.
- Checksum optional in IPv4 (mandatory in IPv6).

### Why is the header so small?
Count the fields: four fields of 16 bits = 64 bits = **8 bytes**. UDP has nothing else to carry because it promises nothing else: no sequence numbers (it does not order), no ACK numbers (it does not confirm), no window (it does not control flow).

### The Length field, worked out
**Length = 8-byte header + data**, in bytes.
- A DNS query with 40 bytes of data → Length = 40 + 8 = **48**.
- Largest Length value = 65,535 (16 bits). Inside IPv4 (20-byte header, total length also limited to 65,535) the largest UDP data size is **65,535 − 20 − 8 = 65,507 bytes**.

### The checksum, worked out
The UDP (and TCP) checksum is the **ones' complement of the ones' complement sum** of all 16-bit words. It covers a **pseudo-header** (source and destination IP addresses, protocol, length), the UDP header and the data. Including the IP addresses means a datagram delivered to the wrong host is caught.

Example with three 16-bit words 0x9A3C, 0x7B21, 0x0F0F:

| Step | Working | Result |
|------|---------|--------|
| 1 | 0x9A3C + 0x7B21 | 0x1155D (17 bits: a carry out) |
| 2 | Wrap the carry: 0x155D + 0x1 | 0x155E |
| 3 | 0x155E + 0x0F0F | 0x246D |
| 4 | Flip every bit (ones' complement) | **0xDB92** |

The receiver adds all words **including** the checksum. 0x246D + 0xDB92 = 0xFFFF, so all 1s means "no error detected".

### Why is the checksum mandatory in IPv6?
The IPv4 header has its own checksum; the IPv6 header does not. Without the UDP checksum, nothing in IPv6 would catch a corrupted address, so IPv6 makes it compulsory.

### Uses
DNS queries, DHCP, VoIP, video calls and live streaming, online gaming, TFTP, SNMP, NTP, QUIC (HTTP/3). Good where **speed matters more than perfection**, or small request/reply messages.

### Why these apps choose UDP
- **Live voice and video:** a packet that arrives late is useless. Waiting for a retransmission would make the call freeze; skipping one 20 ms voice sample is barely heard.
- **DNS:** one question, one answer. A TCP handshake would add a whole round trip before the question is even sent. If the reply is lost, the client simply asks again.
- **DHCP:** the client has no IP address yet, so it must **broadcast**. TCP cannot broadcast.
- **Games:** the newest position replaces the old one, so resending an old position is pointless.
- **QUIC (HTTP/3):** builds its own reliability and encryption **in user space** on top of UDP, so it can be updated without changing operating-system kernels.

## 8.4 TCP (Transmission Control Protocol)
**Connection-oriented, reliable, ordered, byte-stream** service with flow and congestion control.
*Analogy: A phone call (connection first) plus registered mail with tracking (every part confirmed).*

### Features
- **Connection establishment/termination**
- **Reliable delivery:** sequence numbers, acknowledgements, retransmission
- **In-order delivery**
- **Flow control** (receiver window) and **congestion control**
- **Full duplex**; **byte-stream** (no message boundaries)
- Error checking with a checksum

### What "byte stream, no message boundaries" means
If an application calls `send()` three times with 100 bytes each, TCP may deliver all **300 bytes in one read**, or 150 + 150, or any other split. TCP numbers bytes, not messages. Applications that need messages (HTTP, for example) mark the boundaries themselves, with a length field or a delimiter. UDP keeps boundaries: one `sendto()` = one datagram = one `recvfrom()`.

### TCP Header: 20 to 60 bytes
```
| Source port (16) | Destination port (16)                          |
| Sequence number (32)                                              |
| Acknowledgement number (32)                                       |
| HLEN(4) | Reserved | Flags (URG ACK PSH RST SYN FIN) | Window (16) |
| Checksum (16)    | Urgent pointer (16)                            |
| Options (e.g., MSS, window scale, timestamps)                     |
```
| Field | Meaning |
|-------|---------|
| **Sequence number** | Number of the **first byte** of data in this segment |
| **ACK number** | Next byte the receiver **expects** (cumulative) |
| **Window** | Receiver's available buffer (flow control) |
| **SYN** | Start (synchronise) a connection |
| **ACK** | Acknowledgement field valid |
| **FIN** | Finish: sender has no more data |
| **RST** | Reset (abort) the connection |
| **PSH** | Push data to the application immediately |
| **URG** | Urgent data |

### Why 20 to 60 bytes? The HLEN field
Add up the fixed part: ports 4 bytes + sequence 4 + ACK 4 + (HLEN, reserved, flags, window) 4 + (checksum, urgent pointer) 4 = **20 bytes**.

**HLEN** (also called *data offset*) is 4 bits and counts the header in **32-bit words (4-byte units)**:
- Smallest legal value: 5 → 5 × 4 = **20 bytes** (no options).
- Largest value: 1111 in binary = 15 → 15 × 4 = **60 bytes**, so options can take at most 60 − 20 = **40 bytes**.
- A header with 12 bytes of options is 32 bytes → HLEN = 32 / 4 = **8**.

TCP has no "length" field like UDP because it is a stream; the data length is worked out from the IP packet: **TCP data = IP total length − IP header − TCP header**.

### Worked example: how much data is in this segment?
An IPv4 packet has total length 1500, a 20-byte IP header, and TCP HLEN = 8.
1. TCP header = 8 × 4 = 32 bytes.
2. Data = 1500 − 20 − 32 = **1448 bytes**.

### The flag bits as numbers
In byte 13 of the header the flags are bits: FIN = 1, SYN = 2, RST = 4, PSH = 8, ACK = 16, URG = 32. A SYN+ACK segment has 2 + 16 = 18 = **0x12**. A Python check:
```python
flags = 0x12
names = ["FIN", "SYN", "RST", "PSH", "ACK", "URG"]
print([n for i, n in enumerate(names) if flags & (1 << i)])   # ['SYN', 'ACK']
```

**Example of sequence/ack numbers:** A sends a segment with seq = 5000 carrying 1000 bytes. B replies **ACK = 6000** ("I have bytes up to 5999 and expect 6000 next").

### The two rules that answer most number questions
1. **Next seq = this seq + data bytes** (+1 more if the segment carries SYN or FIN).
2. **ACK = seq of the next byte expected** = last byte received + 1. Never "last byte received".

### Worked example: splitting data into segments
A client's first data byte has seq = 1001. It sends 4000 bytes with MSS = 1460.

| Segment | Seq | Data bytes | Bytes covered | ACK the receiver sends back |
|---------|-----|-----------|---------------|------------------|
| 1 | 1001 | 1460 | 1001–2460 | 2461 |
| 2 | 2461 | 1460 | 2461–3920 | 3921 |
| 3 | 3921 | 1080 | 3921–5000 | 5001 |

Check: 1460 + 1460 + 1080 = 4000, and 1001 + 4000 = 5001.

### Sequence numbers wrap around
The sequence number is 32 bits, so arithmetic is **modulo 2^32 = 4,294,967,296**. If the first data byte is 4,294,967,001 and 1000 bytes arrive, the ACK is (4,294,967,001 + 1000) − 4,294,967,296 = **705**. At 10 Gbit/s the whole space is used in 2^32 × 8 / 10^10 ≈ **3.4 seconds**, which is why fast links also use the **timestamps** option to tell old segments from new ones.

**MSS (Maximum Segment Size)** = MTU − IP header − TCP header = 1500 − 20 − 20 = **1460 bytes** typically.

### MSS in other situations
| Situation | Working | MSS / data per segment |
|-----------|---------|-----|
| Ethernet, IPv4 | 1500 − 20 − 20 | **1460** |
| Ethernet, IPv6 (40-byte header) | 1500 − 40 − 20 | **1440** |
| PPPoE link, MTU 1492, IPv4 | 1492 − 20 − 20 | **1452** |
| IPv4, every segment carries 12 bytes of timestamps | 1500 − 20 − 32 | **1448** data bytes |
| Old default, 576-byte datagrams | 576 − 20 − 20 | **536** |

MSS counts **data only**. It is not the segment size and not the frame size.

### Worked example: overhead of a small message
An app sends a 100-byte message over IPv4.

| Protocol | Transport header | IP header | IP packet size | Data share |
|----------|-----------------|-----------|----------------|-----------|
| UDP | 8 | 20 | 128 | 100/128 ≈ 78% |
| TCP (no options) | 20 | 20 | 140 | 100/140 ≈ 71% |

And TCP also needs a handshake before the first byte. For many tiny messages this is why UDP is chosen.

## 8.5 Connection Establishment: Three-Way Handshake
```
Client                         Server
  | --- SYN, seq = x --------->  |     "I want to connect; my starting number is x"
  | <-- SYN+ACK, seq = y, ack = x+1 |  "OK; mine is y; I expect x+1"
  | --- ACK, ack = y+1 ------->  |     "Got it; I expect y+1"
```
*Analogy: "Hello, can you hear me?" → "Yes, I hear you; can you hear me?" → "Yes, let's talk."*
- The SYN consumes **one sequence number**.
- Random initial sequence numbers (ISN) protect against old/duplicate segments and some attacks.
- **SYN flood attack:** attacker sends many SYNs and never completes handshakes, filling the server's queue. (Defence: SYN cookies.)

### Why three messages and not two?
Each side must pick its own starting number **and** learn that the other side received it. Two directions × (send ISN + get it confirmed) = 4 jobs. The middle message does two jobs at once (the server's SYN and its ACK of the client's SYN), so 3 messages are enough. With only two messages the server would never know the client got its ISN.

### Worked example: the handshake with real numbers
Client ISN = 2000, server ISN = 7000. The client then sends 500 bytes and the server replies with 300 bytes.

| # | Direction | Flags | Seq | ACK | Data |
|---|-----------|-------|-----|-----|------|
| 1 | C → S | SYN | 2000 | – | 0 |
| 2 | S → C | SYN, ACK | 7000 | 2001 | 0 |
| 3 | C → S | ACK | 2001 | 7001 | 0 |
| 4 | C → S | ACK, PSH | 2001 | 7001 | 500 |
| 5 | S → C | ACK, PSH | 7001 | 2501 | 300 |
| 6 | C → S | ACK | 2501 | 7301 | 0 |

Points to notice:
- Row 3 is a **pure ACK**: it carries no data and no SYN/FIN, so it uses **no** sequence number. That is why row 4 also starts at 2001.
- The first data byte is always **ISN + 1**, because the SYN used the ISN itself.
- The server's ACK in row 5 is 2001 + 500 = 2501.

### States during the handshake
| Side | Before | After sending/receiving |
|------|--------|------------------------|
| Server | CLOSED → LISTEN (after `listen()`) | SYN arrives, sends SYN+ACK → **SYN_RCVD** → final ACK arrives → **ESTABLISHED** |
| Client | CLOSED | sends SYN → **SYN_SENT** → gets SYN+ACK, sends ACK → **ESTABLISHED** |

### Why a SYN flood works, and how SYN cookies stop it
In SYN_RCVD the server has stored a record for a half-open connection. An attacker sends thousands of SYNs from fake addresses; the SYN+ACKs go nowhere, the final ACK never comes, and the backlog queue fills, so real clients are refused. With **SYN cookies** the server stores **nothing** for a new SYN. It encodes the needed facts into its own ISN y (a keyed hash of the 4-tuple and a time counter). Only when a valid ACK arrives carrying y + 1 does it rebuild the connection record.

## 8.6 Connection Termination: Four-Way
```
A --- FIN --------> B     (A has no more data)
A <-- ACK --------- B
A <-- FIN --------- B     (B finishes sending, then closes)
A --- ACK --------> B
A waits in TIME_WAIT (2 × MSL) before closing
```
- Each side closes its direction separately (**half-close**).
- **TIME_WAIT** ensures the last ACK arrives and old segments die out.
- **RST** abruptly terminates.

### Main TCP States
CLOSED → LISTEN (server waits) → SYN_SENT / SYN_RCVD → **ESTABLISHED** → FIN_WAIT_1 → FIN_WAIT_2 → TIME_WAIT → CLOSED (and CLOSE_WAIT, LAST_ACK on the other side).

### Worked example: the close with numbers and states
A has sent everything up to byte 8999 (next seq 9000). B's next seq is 4000. A closes first (A is the **active closer**).

| # | Segment | Seq | ACK | A's state after | B's state after |
|---|---------|-----|-----|-----------------|-----------------|
| 1 | A → B: FIN | 9000 | 4000 | FIN_WAIT_1 | CLOSE_WAIT (after receiving) |
| 2 | B → A: ACK | 4000 | **9001** | FIN_WAIT_2 | CLOSE_WAIT |
| – | B may still send data here (half-close) | | | | |
| 3 | B → A: FIN | 4000 | 9001 | TIME_WAIT (after it ACKs) | LAST_ACK |
| 4 | A → B: ACK | 9001 | **4001** | TIME_WAIT, then CLOSED after 2 × MSL | CLOSED |

The FIN uses one sequence number, just like the SYN. That is why B acknowledges 9001, not 9000.

### Why TIME_WAIT, and who waits?
Only the **active closer** (the side that sent the first FIN) enters TIME_WAIT. It waits 2 × MSL (Maximum Segment Lifetime) for two reasons:
1. If its last ACK is lost, B will resend its FIN; A must still be there to ACK it again.
2. Any delayed segment from this connection must die out before a new connection with the same 4-tuple can start, so it is not mistaken for new data.

If MSL = 30 s, TIME_WAIT lasts 2 × 30 = **60 s**. (RFC 793 suggested MSL = 2 minutes, giving 4 minutes.) A busy server that closes connections first builds up many sockets in TIME_WAIT.

### FIN vs RST
| | FIN | RST |
|---|-----|-----|
| Meaning | "I have finished sending" | "Abort this connection now" |
| Data in flight | Delivered first | Thrown away |
| Reply | ACK, then the other side's own FIN | No reply; connection is gone |
| Typical cause | Normal `close()` | SYN to a closed port, app crash, invalid segment |

A SYN sent to a TCP port with no listener gets an **RST** back. A UDP datagram sent to a closed port gets an **ICMP Port Unreachable** message instead, because UDP has no RST.

## 8.7 Reliable Delivery in TCP
1. Receiver sends **cumulative ACKs**.
2. Sender starts a **retransmission timer (RTO)** per segment/window. If no ACK before timeout → **retransmit**.
3. **Fast retransmit:** if the sender gets **3 duplicate ACKs**, it retransmits the missing segment immediately without waiting for the timeout.
4. Out-of-order segments are buffered at the receiver and reordered.

### Why cumulative ACKs?
"ACK = 6000" means "I have **every** byte before 6000". If one ACK is lost, the next one still covers the same bytes, so the sender does not need every ACK to arrive.

### Worked example: a lost segment and fast retransmit
Six segments of 100 bytes each start at seq 1, 101, 201, 301, 401, 501. Segment 2 (seq 101) is lost.

| Arrives | Receiver has | ACK sent | What the sender sees |
|---------|-------------|----------|----------------------|
| Seg 1 (1–100) | 1–100 | 101 | new ACK |
| Seg 3 (201–300) | 1–100, 201–300 (buffered) | 101 | duplicate ACK no. 1 |
| Seg 4 (301–400) | + 301–400 | 101 | duplicate ACK no. 2 |
| Seg 5 (401–500) | + 401–500 | 101 | duplicate ACK no. 3 → **fast retransmit of seq 101** |
| Seg 6 (501–600) | + 501–600 | 101 | (another duplicate) |
| Seg 2 resent (101–200) | 1–600, no gap | **601** | one ACK covers everything |

Note: the first ACK of 101 is not a duplicate; duplicates are the **repeats**. So three segments must arrive **after** the lost one before fast retransmit fires. Why wait for three and not one? Segments are sometimes just reordered; one or two duplicates may be harmless, but three strongly suggest a real loss.

### Selective ACK (SACK)
An option that lets the receiver report non-contiguous blocks received so the sender resends only what is missing.

Example: the receiver holds 1000–1999 and 3000–4999 but not 2000–2999. It sends **ACK = 2000** (the cumulative part cannot move past the gap) plus a SACK block saying "I also have 3000–4999". The sender resends only 2000–2999.

### RTT estimation and timeout
- **EstimatedRTT = (1 − α)·EstimatedRTT + α·SampleRTT**, α = 0.125
- **DevRTT = (1 − β)·DevRTT + β·|SampleRTT − EstimatedRTT|**, β = 0.25
- **RTO = EstimatedRTT + 4 × DevRTT**
- **Karn's algorithm:** don't take RTT samples from retransmitted segments.
- RTO doubles after each timeout (exponential backoff).

### Why a moving average and a safety margin?
One RTT sample can be unusually high or low. The weighted average keeps 87.5% of the old estimate and adds only 12.5% of the new sample, so the estimate moves smoothly. The **4 × DevRTT** margin makes the timeout longer when RTTs jump around a lot, so a slow but successful segment is not resent by mistake.

### Worked example: one RTT update
EstimatedRTT = 100 ms, DevRTT = 10 ms, and a new SampleRTT = 140 ms arrives.
1. EstimatedRTT = 0.875 × 100 + 0.125 × 140 = 87.5 + 17.5 = **105 ms**.
2. DevRTT (using the new EstimatedRTT, as in the Kurose and Ross textbook) = 0.75 × 10 + 0.25 × |140 − 105| = 7.5 + 8.75 = **16.25 ms**.
3. RTO = 105 + 4 × 16.25 = **170 ms**.

(RFC 6298 updates DevRTT first, using the old estimate, which gives a slightly different DevRTT. Exam questions usually give you the values to use.)

### Why Karn's algorithm?
If a segment is sent twice and then an ACK arrives, the sender cannot tell which copy is being acknowledged. Measuring from the first copy could give a far too long RTT; measuring from the second could give a far too short one. So retransmitted segments are simply not sampled.

### Worked example: exponential backoff
RTO = 1 s and the network goes silent. The segment is sent at t = 0.

| Event | Time | RTO after the event |
|-------|------|------|
| First timeout → retransmission 1 | t = 1 s | 2 s |
| Second timeout → retransmission 2 | t = 1 + 2 = 3 s | 4 s |
| Third timeout → retransmission 3 | t = 3 + 4 = 7 s | 8 s |

Doubling stops a congested network from being flooded with retransmissions.

## 8.8 TCP vs UDP
| Feature | TCP | UDP |
|---------|-----|-----|
| Connection | Connection-oriented (handshake) | Connectionless |
| Reliability | Reliable (ACK, retransmit) | Unreliable |
| Ordering | Guaranteed | Not guaranteed |
| Speed / overhead | Slower; 20+ byte header | Faster; 8 byte header |
| Flow & congestion control | Yes | No |
| Data unit | Byte stream (segments) | Message (datagrams) |
| Broadcast/multicast | No (unicast only) | Yes |
| Use cases | Web, email, file transfer, SSH | DNS, streaming, VoIP, games |

### Worked example: choosing the protocol
Ask three questions in order:
1. **Must every byte arrive, in order?** (files, web pages, payments, email) → TCP.
2. **Is late data worthless, or will newer data replace it?** (live voice, game positions, sensor readings every second) → UDP.
3. **Does it need broadcast or multicast, or is it one tiny request and reply?** (DHCP, IPTV multicast, DNS) → UDP.

| Scenario | Choice | Deciding reason |
|----------|--------|-----------------|
| Downloading a 2 GB ISO file | TCP | One wrong byte breaks the file |
| A thermometer sending a reading every second | UDP | A lost reading is replaced one second later |
| Sending a video stream to 300 screens at once | UDP | TCP cannot multicast |
| Submitting an online bank transfer | TCP | Must arrive exactly once, complete and in order |
| A multiplayer game's player positions | UDP | An old position is useless once a new one exists |

"UDP is unreliable" does not mean UDP apps must be unreliable: an app (or QUIC) can add its own sequence numbers and retransmission on top of UDP, keeping only the parts it needs.

## 8.9 Common Mistakes to Avoid
1. **ACK = last byte received.** Wrong: ACK is the **next byte expected** (last + 1). Bytes 5000–5999 received → ACK 6000.
2. **Forgetting that SYN and FIN each use one sequence number.** First data byte = ISN + 1; ACK of a FIN = FIN's seq + 1.
3. **Giving a pure ACK a sequence number.** A segment with no data and no SYN/FIN does not move the sequence number.
4. **Reading HLEN as bytes.** HLEN counts 4-byte words: 5 → 20 bytes, 15 → 60 bytes.
5. **Calling MSS the segment size.** MSS is the **data** only: 1500 − 20 − 20 = 1460.
6. **Counting the first ACK as a duplicate.** Fast retransmit needs three **repeats** of the same ACK, so three segments must arrive after the lost one.
7. **Thinking the passive closer waits in TIME_WAIT.** Only the side that sent the **first FIN** does. The other side goes through CLOSE_WAIT and LAST_ACK.
8. **Thinking one port = one connection.** Many connections share server port 443; the 4-tuple tells them apart.
9. **Thinking TCP keeps message boundaries.** It is a byte stream; three 100-byte sends may arrive as one 300-byte read.
10. **Thinking UDP has no checksum at all.** It has one; it is optional only in IPv4.
11. **Choosing TCP for broadcast/multicast.** TCP is unicast only.
12. **Taking RTT samples from retransmitted segments.** Karn's algorithm forbids it.

## 8.10 Check Yourself (answers below)
1. A segment has seq = 3000 and carries 700 bytes. What ACK does the receiver send if everything before 3000 has already arrived?
2. Client ISN = 500, server ISN = 9000. Write the seq and ACK of all three handshake segments, and the seq of the client's first data byte.
3. A TCP header has HLEN = 7. How many bytes of options does it carry?
4. What is the MSS on an Ethernet link (MTU 1500) using IPv6 with no options?
5. EstimatedRTT = 80 ms and DevRTT = 5 ms. What is the RTO?
6. Which side ends up in TIME_WAIT, and which in CLOSE_WAIT, when a client closes first?

**Answers:**

1. 3700 (3000 + 700; the receiver has bytes 3000–3699).
2. SYN: seq 500. SYN+ACK: seq 9000, ack 501. ACK: seq 501, ack 9001. First data byte: 501.
3. 8 bytes (7 × 4 = 28 bytes, minus the fixed 20).
4. 1440 (1500 − 40 − 20).
5. 100 ms (80 + 4 × 5).
6. The client (active closer) ends in TIME_WAIT; the server enters CLOSE_WAIT after receiving the client's FIN.

## 8.11 Quick Revision Box
- Port = process address; socket = IP + port; TCP connection = 4-tuple. UDP sockets are found by destination IP + port only.
- Ports: well-known 0–1023, registered 1024–49151, ephemeral 49152–65535 (16,384 ports).
- UDP header 8 B (Length = 8 + data; max IPv4 data 65,507 B); TCP header 20–60 B (HLEN × 4).
- 3-way handshake: SYN → SYN+ACK → ACK. Close: FIN/ACK each way, TIME_WAIT (2 × MSL) on the active closer.
- SYN and FIN use one sequence number each; a pure ACK uses none. First data byte = ISN + 1.
- ACK number = next byte expected. MSS = MTU − IP − TCP = 1460 (IPv4), 1440 (IPv6).
- RTO = EstRTT + 4·DevRTT; α = 0.125, β = 0.25; RTO doubles on timeout; Karn: no samples from retransmissions.
- 3 dup-ACKs → fast retransmit. SACK reports blocks beyond a gap.
- Closed port: TCP replies RST; UDP triggers ICMP Port Unreachable. SYN flood → SYN cookies.

---

# 9. Flow and Congestion Control

## 9.1 The Big Idea
A TCP sender must decide **how much data it may send before it stops and waits for ACKs**. Two different things can go wrong if it sends too much:
1. The **receiver** cannot keep up, and its buffer overflows. Stopping this is **flow control**.
2. The **network** (the routers' queues in between) cannot keep up, and packets are delayed and dropped. Stopping this is **congestion control**.

TCP handles both with **windows**: a number of bytes (or segments) the sender may have "in flight", sent but not yet acknowledged. The receiver tells the sender one window (**rwnd**), the sender works out the other one itself (**cwnd**), and the sender obeys the smaller of the two.

If you can (a) work out rwnd from a buffer, (b) trace cwnd round by round through slow start, congestion avoidance and losses, and (c) do the small throughput and window-size sums, you can answer almost every NSCT question on this topic.

> **How to study this chapter:** for every trace table, cover the right-hand column and fill it in yourself, then check. The test asks you to trace, not to recite.

## 9.2 Two Different Problems
| | Flow Control | Congestion Control |
|--|--------------|--------------------|
| **Problem** | A fast sender may overwhelm a slow **receiver** | Too many senders overwhelm the **network** (routers' queues) |
| **Who is protected** | The receiver | The network |
| **Mechanism** | Receiver advertises a window (**rwnd**) | Sender maintains a congestion window (**cwnd**) |
| **Scope** | End-to-end between two hosts | Whole-network, all flows |

### Analogy
- **Flow control:** You are pouring water into a bottle with a narrow neck: you pour at the speed the bottle can take (receiver's capacity).
- **Congestion control:** Many cars entering a motorway at once; if every driver floors it, a traffic jam builds up and everybody slows. Drivers must ease off when the road is jammed.

### Why are there two separate mechanisms?
The receiver **knows** its own free buffer space exactly, so it can simply tell the sender (rwnd). But nobody tells the sender how full the routers are. Routers carry millions of flows and do not send per-flow reports. So the sender has to **guess** the network's capacity from clues such as lost packets, and keep that guess in its own private variable, cwnd. One window is told; the other is inferred.

### Quick test: which problem is it?
| Situation | Problem | Window that reacts |
|-----------|---------|--------------------|
| A phone app reads slowly and its TCP buffer fills | Flow control | rwnd shrinks |
| A router queue overflows at peak hour | Congestion control | cwnd is cut |
| A server sends 1 Gbps into a 10 Mbps link | Congestion control | cwnd is cut after losses |
| A receiver app stops reading for a while | Flow control | rwnd falls to 0 |

## 9.3 Flow Control: Sliding Window and rwnd
- The receiver puts its free buffer space in the **Window** field of every ACK: **rwnd = RcvBuffer − (LastByteRcvd − LastByteRead)**.
- The sender keeps **LastByteSent − LastByteAcked ≤ rwnd**.
- If **rwnd = 0**, the sender stops, but periodically sends a **1-byte probe** (persist timer) so it learns when space opens.
- **Sliding window:** the window "slides" forward as ACKs arrive, allowing continuous transmission (pipelining).

### Why does the formula look like that?
Bytes that have **arrived** but have **not yet been read** by the application are still sitting in the buffer: that is LastByteRcvd − LastByteRead. Whatever is left over is free space. Bytes the application has already read have left the buffer, so they no longer count.

### Worked example: computing rwnd
RcvBuffer = 20,000 bytes, LastByteRcvd = 15,000, LastByteRead = 9,000.
1. Data waiting in the buffer = 15,000 − 9,000 = **6,000** bytes.
2. Free space = 20,000 − 6,000 = **14,000** bytes.
3. The receiver writes rwnd = 14,000 in its next ACK.

### Worked example: rwnd changing over time
Buffer = 4,096 bytes. Each row is one arriving segment and what the application reads at the same time.

| Step | Segment arrives | App reads | Total received | Total read | In buffer | rwnd advertised |
|------|-----------------|-----------|----------------|------------|-----------|-----------------|
| 1 | 1,000 | 0 | 1,000 | 0 | 1,000 | 3,096 |
| 2 | 1,500 | 500 | 2,500 | 500 | 2,000 | 2,096 |
| 3 | 1,200 | 0 | 3,700 | 500 | 3,200 | 896 |
| 4 | 800 | 2,000 | 4,500 | 2,500 | 2,000 | 2,096 |

Notice that rwnd can **grow again** (step 4) as soon as the application reads.

### Worked example: how much more may the sender send?
LastByteSent = 9,000, LastByteAcked = 5,000, rwnd = 6,000, cwnd = 10,000 bytes.
1. Window = min(rwnd, cwnd) = min(6,000, 10,000) = 6,000.
2. Already in flight = 9,000 − 5,000 = 4,000.
3. Room left = 6,000 − 4,000 = **2,000 bytes**.

### Why the persist timer is needed
Suppose the receiver says rwnd = 0, later frees space and sends an ACK saying rwnd = 8,000, and that ACK is **lost**. The sender has no data in flight, so no retransmission timer is running, and TCP never retransmits a pure ACK. The sender waits for a window update and the receiver waits for data: a **deadlock**. The persist timer breaks it: the sender probes the zero window from time to time, and the receiver's reply carries its current rwnd.

### Silly Window Syndrome
Tiny windows lead to tiny segments (20+ byte header with 1 byte of data = hugely inefficient).
- **Receiver side (Clark's solution):** don't advertise a tiny window; wait until a decent amount of space (e.g., min(MSS, half the buffer)) is free.
- **Sender side (Nagle's algorithm):** if there's unacknowledged data, buffer small writes until the ACK arrives or a full MSS is ready.

**How bad is it?** One byte of data with a 20-byte TCP header and a 20-byte IP header makes a 41-byte packet. Useful share = 1 / 41 ≈ **2.4%**. Over 97% of the link carries headers.

**Analogy:** sending a lorry across the country to deliver one envelope. Nagle says "wait until you have a full load (or the last lorry is back)"; Clark says "don't tell the depot you have room until there is room for a proper load".

**A catch with Nagle:** interactive programs that send tiny messages (games, some remote-control tools) can stall when Nagle waits for an ACK that the receiver is **delaying** (delayed ACKs can wait up to about 200 ms). Such programs turn Nagle off with the socket option **TCP_NODELAY**.

## 9.4 Sliding-Window Protocols: Go-Back-N and Selective Repeat
The sliding-window idea is also used by link-layer and textbook transport protocols. Two classic versions decide what happens when a frame is lost.

| | Go-Back-N (GBN) | Selective Repeat (SR) |
|--|-----------------|-----------------------|
| Receiver window | 1 (accepts only the next in-order frame) | N (buffers out-of-order frames) |
| Out-of-order frame | Discarded; last in-order frame re-ACKed | Buffered and ACKed individually |
| On loss, sender resends | The lost frame **and every frame after it** that was sent | **Only** the lost frame |
| Largest window with m-bit sequence numbers | **2^m − 1** | **2^(m−1)** |

### Why the window limits?
- **GBN:** with 3-bit numbers (0–7) and window 8, the sender could send frames 0–7, every ACK could be lost, and the resent frame 0 would look exactly like the next new frame 0. Window 7 always leaves one number unused, so this cannot happen.
- **SR:** the receiver's window must not overlap the sender's old window. Example with 2-bit numbers (0–3) and window 3: frames 0, 1, 2 are accepted, so the receiver now expects 3, 0, 1. If all ACKs are lost, the sender resends the old frame 0, and the receiver **accepts it as new data**. Window 2 = 2^(2−1) prevents this.

### Worked example: counting transmissions
GBN, window 4, frames 0–7, frame 3 lost once. Assume the timer fires only after the sender has filled its window.
1. Frames 0–3 are sent; ACKs for 0, 1, 2 slide the window, so 4, 5, 6 are sent too.
2. The receiver discards 4, 5, 6 (3 is missing).
3. Timeout: resend 3, 4, 5, 6 (**4 frames**), then send 7.
4. Total = 8 + 4 = **12**. With Selective Repeat: 8 + 1 = **9**.

GBN, window 4, frames 0–9, frames 1 and 6 each lost once: two separate window resends of 4 frames, so 10 + 4 + 4 = **18** (SR: 12).

Careful: with window 5 and losses at frames 2 and 6, the GBN resend of frames 2–6 already covers frame 6, so the total is 10 + 5 = **15**, not 20.

### Worked example: utilisation and window size
Frame 4,000 bits, link 2 Mbps, one-way propagation Tp = 25 ms, window N = 8.
1. Transmission time Tt = 4,000 / 2,000,000 = 2 ms.
2. a = Tp / Tt = 25 / 2 = 12.5.
3. One cycle (send a frame, its ACK returns) = Tt + 2Tp = 52 ms = **1 + 2a = 26** frame times.
4. Utilisation U = N / (1 + 2a) = 8 / 26 ≈ **31%** (capped at 100% when N ≥ 1 + 2a).

To keep the link fully busy, N must be at least 1 + 2a = 26 frames. For 80% you need N ≥ 0.8 × 26 = 20.8, so 21 frames (always round **up**).

## 9.5 Congestion: What and Why
**Congestion** = too much traffic for the network to handle → long queues → **delay increases** and **packets are dropped** → retransmissions add even more load → **congestion collapse**.

Signals of congestion TCP uses: **packet loss** (timeout or 3 duplicate ACKs) (and sometimes delay or ECN marks).

**Sender window = min(rwnd, cwnd)** — the sender obeys both limits.

### Why can congestion feed on itself?
Every dropped packet is sent again, and some packets that were only delayed are also resent. So the load on the network **grows exactly when the network can least handle it**. In the worst case links are busy carrying copies and almost no new data gets through. Congestion control exists to make senders back off **before** this happens.

### Worked example: which window limits?
| RTT | rwnd | cwnd | Window used = min | Limited by |
|-----|------|------|-------------------|------------|
| 1 | 30 | 10 | 10 | cwnd (network) |
| 2 | 18 | 20 | 18 | rwnd (receiver) |
| 3 | 6 | 40 | 6 | rwnd (receiver) |

## 9.6 TCP Congestion Control Algorithm
Key variables: **cwnd** (congestion window), **ssthresh** (slow-start threshold), **MSS**.

### Phase 1: Slow Start
- Start: **cwnd = 1 MSS**.
- For every ACK received, cwnd increases by 1 MSS → **cwnd doubles each RTT** (exponential growth).
- Continues until **cwnd ≥ ssthresh** → move to congestion avoidance (or until loss).
- It's called "slow" only because it starts small; growth is actually exponential.
*Analogy: A new driver on a motorway starts slowly and keeps speeding up as long as the road looks clear.*

**Why does +1 per ACK double the window?** With cwnd = 4, four segments go out and four ACKs come back. Each ACK adds 1, so cwnd becomes 8. Every segment "pays for" one more, so the window doubles every RTT.

### Phase 2: Congestion Avoidance (Additive Increase)
- When cwnd ≥ ssthresh, grow **linearly: +1 MSS per RTT** (cwnd += MSS × MSS/cwnd per ACK).

**Why MSS × MSS/cwnd per ACK?** About cwnd/MSS ACKs arrive in one RTT. Each adds MSS²/cwnd, and (cwnd/MSS) × (MSS²/cwnd) = MSS. So the total over one RTT is 1 MSS.

### Phase 3: Reacting to Loss (Multiplicative Decrease)
| Event | TCP **Tahoe** | TCP **Reno** |
|-------|---------------|--------------|
| **Timeout** (severe congestion) | ssthresh = cwnd/2; **cwnd = 1**; slow start | Same |
| **3 duplicate ACKs** (mild congestion) | ssthresh = cwnd/2; **cwnd = 1**; slow start | ssthresh = cwnd/2; **cwnd = ssthresh (+3 MSS)**; **fast recovery** → then congestion avoidance (linear) |

- **Fast retransmit:** retransmit the lost segment after 3 dup-ACKs, without waiting for the timer.
- **Fast recovery** (Reno): don't fall to 1; keep sending since dup ACKs show packets are still flowing.
- Newer variants: **NewReno, CUBIC (Linux default), BBR (Google)**, **Vegas** (delay-based).

### Why are duplicate ACKs "milder" than a timeout?
The receiver sends a duplicate ACK each time an **out-of-order** segment arrives. Three duplicates therefore prove that at least three later segments **got through**: one segment was lost, but the pipe is still flowing. A timeout means **nothing** came back for a long time, which points to heavy congestion, so TCP starts again from 1.

### Worked example: when is fast retransmit triggered?
Segments 1–8 are sent and segment 3 is lost. The receiver ACKs with the number of the next segment it expects.

| Segment arrives | ACK sent | Note |
|-----------------|----------|------|
| 1 | 2 | |
| 2 | 3 | original ACK 3 |
| 4 | 3 | duplicate 1 |
| 5 | 3 | duplicate 2 |
| 6 | 3 | duplicate 3 → fast retransmit of segment 3 |

### Fast recovery in more detail (RFC 5681 Reno)
Most exam questions just use "cwnd = ssthresh" after fast recovery. The full standard rule is:
1. On the 3rd duplicate ACK: ssthresh = cwnd / 2, resend the lost segment, cwnd = ssthresh + 3 (the 3 segments that have left the network).
2. For each **further** duplicate ACK: cwnd += 1 (one more segment has left the network).
3. When a **new** ACK arrives: cwnd = ssthresh ("deflate"), then congestion avoidance.

Example: cwnd = 20, 3 duplicates then 4 more. ssthresh = 10; cwnd = 13, then 17. The new ACK sets cwnd = **10**.

### AIMD
**Additive Increase, Multiplicative Decrease**: +1 per RTT, halve on loss → produces the famous **sawtooth** pattern of cwnd and gives **fairness** between competing flows.

**Why does AIMD lead to fairness?** Two flows share a 40-unit link, at 30 and 10. Additive increase adds the **same** amount to both, so it never changes the gap. Halving **halves** the gap.

| Event | Flow A | Flow B | Gap |
|-------|--------|--------|-----|
| Start (total 40) | 30 | 10 | 20 |
| Halve | 15 | 5 | 10 |
| +1 each until total 40 | 25 | 15 | 10 |
| Halve | 12.5 | 7.5 | 5 |
| +1 each until total 40 | 22.5 | 17.5 | 5 |
| Halve | 11.25 | 8.75 | 2.5 |

The gap shrinks towards zero: the flows approach equal shares. This argument assumes **equal RTTs**. A flow with a shorter RTT adds 1 MSS more often and recovers faster, so it tends to get **more** than an equal share.

### Worked Example (Reno-style)
Let ssthresh = 16 MSS initially, cwnd starts at 1.

| RTT round | Phase | cwnd |
|-----------|-------|------|
| 0 | Slow start | 1 |
| 1 | Slow start | 2 |
| 2 | Slow start | 4 |
| 3 | Slow start | 8 |
| 4 | Slow start | 16 (= ssthresh) |
| 5 | Congestion avoidance | 17 |
| 6 | CA | 18 |
| 7 | CA | 19 |
| 8 | CA | 20 |

**Timeout at cwnd = 20:** ssthresh = 20/2 = **10**, cwnd = **1** → slow start again: 1, 2, 4, 8, then **10** (capped by ssthresh), then **11, 12...**
**If instead 3 dup-ACKs occurred at cwnd = 20 (Reno):** ssthresh = 10, cwnd = 10 (then +3 for recovery) and continue linearly 11, 12...

### Worked example: Tahoe and Reno side by side
Both are at cwnd = 32 when three duplicate ACKs arrive. Both set ssthresh = 16.

| RTTs after the loss | Tahoe cwnd | Reno cwnd |
|---------------------|------------|-----------|
| 0 | 1 | 16 |
| 1 | 2 | 17 |
| 2 | 4 | 18 |
| 3 | 8 | 19 |
| 4 | 16 (capped) | 20 |
| 5 | 17 | 21 |
| 6 | 18 | 22 |

Reno stays ahead because it skips slow start after a mild loss.

### Worked example: a trace with two events (Reno)
ssthresh = 8, cwnd = 1 in round 0. Three duplicate ACKs end round 7; a timeout ends round 10.

| Round | cwnd | ssthresh | What happens |
|-------|------|----------|--------------|
| 0–3 | 1, 2, 4, 8 | 8 | slow start reaches ssthresh |
| 4–7 | 9, 10, 11, 12 | 8 | +1 per RTT; 3 dup ACKs at the end of round 7 |
| 8 | 6 | 6 | ssthresh = 12/2, cwnd = ssthresh |
| 9–10 | 7, 8 | 6 | +1 per RTT; timeout at the end of round 10 |
| 11 | 1 | 4 | ssthresh = 8/2, cwnd = 1 |
| 12–13 | 2, 4 | 4 | slow start, capped at 4 |
| 14 | 5 | 4 | +1 per RTT |

### Reading a trace backwards
Given cwnd per RTT: 1, 2, 4, 8, 16, 17, 18, 9, 10, 11, 12, 1, 2, 4, 6, 7.
- 18 → 9: halved but not to 1 → **3 duplicate ACKs** (Reno), ssthresh = 9.
- 12 → 1: back to 1 → **timeout**, ssthresh = 6.
- 1, 2, 4, then 6 (not 8): slow start stops at the new ssthresh 6, then linear 7.

### Worked example: how many RTTs to send a file?
30 segments, cwnd = 1, ssthresh = 8, one full window per RTT, no loss.

| RTT | Window | Total sent |
|-----|--------|------------|
| 1 | 1 | 1 |
| 2 | 2 | 3 |
| 3 | 4 | 7 |
| 4 | 8 | 15 |
| 5 | 9 | 24 |
| 6 | 10 | 34 → done |

Answer **6 RTTs**. Without the ssthresh cap (1, 2, 4, 8, 16) it would take 5.

## 9.7 Average TCP Throughput (Approximation)
If the window oscillates between W/2 and W (in MSS) per RTT:
- **Average throughput ≈ (3/4) × W × MSS / RTT.**
- With loss rate *p*: **throughput ≈ (1.22 × MSS) / (RTT × √p)** (the "square-root law").
Higher RTT or higher loss → lower TCP throughput.

### Why 3/4?
The sawtooth climbs in a straight line from W/2 to W. The average of a straight line is halfway: (W/2 + W) / 2 = 3W/4.

### Worked example: sawtooth average
W = 40 segments, MSS = 1,500 bytes, RTT = 120 ms.
1. Peak rate = 40 × 1,500 × 8 / 0.12 = 480,000 / 0.12 = 4 Mbps.
2. Average = 3/4 × 4 = **3 Mbps**.

### Worked example: square-root law
MSS = 1,460 bytes, RTT = 100 ms, p = 0.0001.
1. √p = 0.01; MSS = 11,680 bits.
2. Throughput = 1.22 × 11,680 / (0.1 × 0.01) = 14,249.6 / 0.001 ≈ **14.2 Mbps**.

Going backwards: to reach 1 Gbps with MSS = 1,500 bytes and RTT = 100 ms, √p = 1.22 × 12,000 / (0.1 × 10^9) = 1.464 × 10^-4, so p ≈ **2.1 × 10^-8**. Very low loss is needed for very high speed.

### Worked example: the window limits the rate
One window per RTT is the most a connection can send, so **throughput ≤ window / RTT**.
- rwnd = 32,768 bytes, RTT = 50 ms: 32,768 × 8 / 0.05 ≈ **5.24 Mbps**, however fast the link is.
- Satellite: 65,535-byte window (no window scaling), RTT = 600 ms: 65,535 × 8 / 0.6 ≈ **0.87 Mbps** on a 50 Mbps link.

### Worked example: bandwidth-delay product
To keep a 100 Mbps path with RTT 40 ms full, the window must hold one RTT's worth of data: 100,000,000 × 0.04 = 4,000,000 bits = **500,000 bytes**. A plain 16-bit Window field stops at 65,535 bytes, so TCP's **window scaling** option is needed.

### Worked example: time for slow start to reach rwnd
cwnd = 1, rwnd = 64 MSS, RTT = 50 ms: 64 = 2^6, so 6 RTTs = **300 ms**. (Linear growth would need 63 RTTs, over 3 seconds.)

## 9.8 Network-Assisted Congestion Control
- **Drop-tail queues:** routers drop packets when the buffer is full.
- **RED (Random Early Detection):** routers randomly drop/mark packets *before* the queue is full to warn senders early.
- **ECN (Explicit Congestion Notification):** routers mark packets (set bits in the IP header) instead of dropping, and the receiver echoes it to the sender.
- **Traffic shaping/policing:** **Leaky bucket** (smooth output at constant rate) and **Token bucket** (allows controlled bursts).

*Analogy: Leaky bucket = a bucket with a small hole; water leaves at a constant rate however fast you pour. Token bucket = you collect tokens at a steady rate and spend one per packet; saved tokens allow short bursts.*

### Why does RED help?
With drop-tail, a full queue drops packets from **many flows at the same moment**, so they all halve cwnd together and then all speed up together (global synchronisation). The link swings between overloaded and idle. RED drops or marks a **few random** packets as the **average** queue grows, so flows slow down at different times and the queue stays short.

A common RED rule: no drops below min_th, drop probability rising **linearly** to max_p at max_th. Example: min_th = 20, max_th = 60, max_p = 0.1, average queue 40. p = 0.1 × (40 − 20) / (60 − 20) = **0.05 (5%)**.

**Bufferbloat:** very large drop-tail buffers let TCP fill a long queue before any loss signal arrives, so every packet waits behind it and interactive traffic suffers long delays. Active queue management (RED with ECN) fixes this by signalling early.

### Why ECN is better than dropping
A drop throws away work that has already crossed part of the network, and the sender must wait to notice and retransmit. An ECN mark gives the same "slow down" message, but the packet is still delivered.

### Token bucket in numbers
A token bucket with rate r and size b allows at most **b + r × t** bits in any time t.
- r = 1 Mbps, b = 500 kbit, start full: in 2 s at most 0.5 + 2 = **2.5 Mbit**.

**How long can a full bucket send at link speed M?** During the burst, bits sent = saved tokens + new tokens: M × S = b + r × S, so **S = b / (M − r)**.
- b = 400 kbit, r = 10 Mbps, M = 50 Mbps: S = 400,000 / 40,000,000 = **10 ms**.

**Step by step (per tick):** bucket size 4, rate 2 tokens per tick, starts full; packets arriving per tick: 6, 0, 5, 1.

| Tick | Queue before | Tokens | Sent | Queue after | Tokens after (refill, max 4) |
|------|--------------|--------|------|-------------|------------------------------|
| 1 | 6 | 4 | 4 | 2 | 2 |
| 2 | 2 | 2 | 2 | 0 | 2 |
| 3 | 5 | 2 | 2 | 3 | 2 |
| 4 | 4 | 2 | 2 | 2 | 2 |

One burst of 4 from the saved tokens, then the steady rate of 2. A leaky bucket would send 2, 2, 2, 2.

**Design rule:** need a perfectly smooth output → leaky bucket. Need to allow short bursts but cap the long-term average (for example an ISP contract) → token bucket.

## 9.9 Common Mistakes to Avoid
1. **Mixing up who is protected.** rwnd protects the receiver; cwnd protects the network.
2. **Adding the windows.** The sender uses min(rwnd, cwnd), never the sum or the larger one.
3. **Forgetting that read bytes free space.** rwnd = RcvBuffer − (LastByteRcvd − LastByteRead), not RcvBuffer − LastByteRcvd.
4. **Doubling past ssthresh.** Slow start stops at ssthresh; after a timeout at 28 the trace is 1, 2, 4, 8, **14**, 15, not 16.
5. **Giving Tahoe fast recovery.** Tahoe drops to cwnd = 1 for **any** loss; only Reno uses cwnd = ssthresh after 3 duplicate ACKs.
6. **Treating a timeout like duplicate ACKs in Reno.** A timeout always means cwnd = 1, in Reno too.
7. **Not updating ssthresh at the second loss.** Each loss sets ssthresh = (current cwnd)/2.
8. **Counting the original ACK as a duplicate.** Fast retransmit needs three ACKs **after** the first ACK for that number.
9. **Bits and bytes.** Multiply bytes by 8 before dividing by time to get bit/s.
10. **Using one-way delay instead of RTT** (or the other way round) in window/RTT and bandwidth-delay sums.
11. **Rounding a window down.** "At least 80%" with N ≥ 24.8 means 25 frames.
12. **GBN resends only the lost frame.** No: it resends the lost frame and all frames sent after it. Only SR resends the lost frame alone.
13. **SR window = 2^m − 1.** No: SR allows only 2^(m−1); 2^m − 1 is the GBN limit.
14. **Thinking slow start is slow.** It is exponential; only its starting point is small.
15. **Token bucket burst = b / M.** Tokens keep arriving during the burst, so S = b / (M − r).

## 9.10 Check Yourself
Try each question before reading the answer.

1. RcvBuffer = 8,000 bytes, LastByteRcvd = 6,500, LastByteRead = 2,500. What rwnd is advertised?
   Answer: data in buffer = 6,500 − 2,500 = 4,000, so rwnd = 8,000 − 4,000 = 4,000 bytes.

2. TCP Reno is at cwnd = 26 MSS. Give ssthresh and cwnd after (a) three duplicate ACKs, (b) a timeout.
   Answer: (a) ssthresh = 13, cwnd = 13 (then linear growth). (b) ssthresh = 13, cwnd = 1 (then slow start up to 13).

3. ssthresh = 12, cwnd = 1 in round 0, no loss. List cwnd for rounds 0 to 6.
   Answer: 1, 2, 4, 8, 12, 13, 14. The doubling from 8 would give 16, but it stops at 12.

4. With 4-bit sequence numbers, what are the largest windows for Go-Back-N and Selective Repeat?
   Answer: GBN 2^4 − 1 = 15; SR 2^3 = 8.

5. A path is 20 Mbps with RTT 80 ms. How big must the window be to keep it full?
   Answer: 20,000,000 × 0.08 = 1,600,000 bits = 200,000 bytes (about 200 KB), which needs window scaling.

6. A token bucket has b = 1 Mbit, r = 5 Mbps, and the link is 25 Mbps. How long can a full bucket send at 25 Mbps?
   Answer: S = b / (M − r) = 1,000,000 / 20,000,000 = 0.05 s = 50 ms.

## 9.11 Quick Revision Box
- Flow control protects the **receiver** (rwnd); congestion control protects the **network** (cwnd).
- Send window = min(rwnd, cwnd). rwnd = RcvBuffer − (LastByteRcvd − LastByteRead). rwnd = 0 → persist-timer probes.
- Slow start (exponential) → congestion avoidance (+1/RTT). Timeout: ssthresh = cwnd/2, cwnd = 1. 3 dup ACKs in Reno: cwnd = ssthresh (Tahoe: cwnd = 1).
- Fast retransmit on the 3rd duplicate ACK; Reno fast recovery: ssthresh + 3, +1 per extra duplicate, deflate to ssthresh on a new ACK.
- AIMD → sawtooth and fairness (equal RTTs); shorter RTT flows get more.
- Throughput ≈ 3/4 × W × MSS / RTT; ≈ 1.22 × MSS / (RTT × √p); always ≤ window / RTT. Window to fill a path = bandwidth × RTT.
- GBN resends the lost frame and everything after it, window ≤ 2^m − 1; SR resends only the lost frame, window ≤ 2^(m−1). Utilisation = N / (1 + 2a).
- Nagle (sender, merge small writes; TCP_NODELAY turns it off); Clark (receiver, no tiny windows); silly window: 1 byte in 41 ≈ 2.4%.
- RED (early random drops/marks, avoids synchronisation); ECN (mark instead of drop, receiver echoes); leaky bucket = constant rate; token bucket = bursts, at most b + r × t, burst time b / (M − r).
- Variants: NewReno, CUBIC (Linux default), BBR (Google), Vegas (delay-based).

---

# 10. Application Layer Protocols

## 10.1 The Big Idea
The application layer is where **network applications** live: web browsing, email, file transfer, name lookups. It defines **message formats, rules and timing** used by application programs. Apps rely on transport (TCP/UDP) via **sockets**.

Think of the layers below as a postal service. They move envelopes from one address to another. The application layer decides **what is written inside the letter** and **how the two sides take turns**: who speaks first, what a request looks like, what a reply looks like, and what each number in the reply means. HTTP, DNS, SMTP and FTP are simply agreed "letter formats" for different jobs.

Every application protocol answers the same four questions:
1. **Who talks to whom?** (client-server or peer-to-peer)
2. **Which transport does it use?** (TCP for reliable delivery, UDP for speed)
3. **Which port does the server listen on?** (so the transport layer knows which program gets the data)
4. **What do the messages look like?** (text commands, headers, status codes)

> **How to study this chapter:** NSCT questions on this topic are of three kinds: (a) facts (ports, record types, status codes), (b) scenarios ("which protocol or code fits this situation?") and (c) calculations (HTTP page-load time in RTTs, DNS query counts, cache delay). Learn the tables, then work every worked example below on paper.

### Architectures
- **Client-Server:** an always-on server serves many clients (web, email). *Restaurant: one kitchen, many customers.*
- **Peer-to-Peer (P2P):** every device is both client and server (BitTorrent). Scales well, harder to manage.
- **Hybrid:** central directory + P2P transfer.

#### Why does P2P "scale well"?
In client-server, the server's upload link must carry a copy of the file to **every** client. Double the clients and the server's work doubles. In P2P, each new peer that downloads also **uploads** to others, so it brings new capacity with it.

#### Worked example: distributing one file to 20 users
A file of F = 200 Mbit must reach N = 20 users. The server uploads at us = 40 Mbps. Each user downloads at d = 50 Mbps and (in P2P) uploads at u = 10 Mbps.

| Step | Client-server | P2P |
|------|---------------|-----|
| Server must send | N × F = 4000 Mbit | at least one copy: F = 200 Mbit |
| Time for the server's part | 4000 / 40 = **100 s** | 200 / 40 = 5 s |
| Slowest client download | 200 / 50 = 4 s | 200 / 50 = 4 s |
| Total upload capacity | 40 Mbps (server only) | 40 + 20 × 10 = 240 Mbps |
| Time for all N copies | 100 s | 4000 / 240 ≈ **16.7 s** |
| Minimum distribution time | max(100, 4) = **100 s** | max(5, 4, 16.7) = **16.7 s** |

The rule used: the time is the **largest** of the bottlenecks. Client-server: max(N·F/us, F/d). P2P: max(F/us, F/d, N·F/(us + N·u)). Add more peers and the P2P time grows slowly, while the client-server time grows in a straight line.

### What an application needs from transport
Reliability (data loss tolerance), throughput, timing (delay), security. File transfer/email/web need **reliability (TCP)**; real-time voice/video tolerate loss but need low delay (**UDP**).

| Application | Can it lose data? | Needs low delay? | Usual transport |
|-------------|-------------------|------------------|-----------------|
| Web page, file transfer, email | No | Not critical | TCP |
| Live voice / video call | A little loss is fine | Yes | UDP (RTP) |
| DNS lookup | Retries itself | Yes, should be fast | UDP |
| Video on demand (YouTube, Netflix) | No | Buffering hides delay | TCP (HTTP/DASH) |

#### Why does a video call prefer UDP?
TCP never skips a lost packet: it waits for the retransmission and holds back everything after it. In a live call, a word that arrives half a second late is worse than a word that never arrives. UDP just delivers what it gets, and the codec hides a small gap.

## 10.2 HTTP (HyperText Transfer Protocol), the Web
- **Port 80** (HTTPS = **443**). Runs over **TCP**. **Client-server, request/response, stateless** (server doesn't remember previous requests).
- A web page = **base HTML file + referenced objects** (images, CSS, JS), each addressed by a **URL**: `https://www.example.com:443/path/page.html?id=5#top` → scheme, host, port, path, query, fragment.

| URL part | In the example | Meaning |
|----------|----------------|---------|
| Scheme | `https` | Protocol to use |
| Host | `www.example.com` | Server name (looked up with DNS) |
| Port | `443` | Optional; default 80 for http, 443 for https |
| Path | `/path/page.html` | Which resource on the server |
| Query | `id=5` | Extra parameters after `?` |
| Fragment | `top` | Part of the page after `#`; used by the browser only, **never sent to the server** |

#### Why "stateless"?
Each request carries everything the server needs, so the server keeps no memory of past requests. This makes servers simple and lets a crashed server restart without losing "conversations". The price is that features like login sessions need an extra trick: **cookies** (see below).

### HTTP Request / Response
```
GET /index.html HTTP/1.1          ← request line (method, URL, version)
Host: www.example.com             ← header lines
User-Agent: Chrome
(blank line)
```
```
HTTP/1.1 200 OK                   ← status line
Content-Type: text/html
Content-Length: 3050
(blank line)
<html>...</html>                  ← body
```
The **blank line** is how the receiver knows the headers have ended. `Content-Length` tells it how many bytes of body follow (here 3050 bytes). The `Host` header is required in HTTP/1.1 because one server IP address can host many websites.

### Methods
| Method | Use |
|--------|-----|
| **GET** | Retrieve a resource |
| **POST** | Send data to the server (forms) |
| **PUT** | Upload/replace a resource |
| **DELETE** | Remove a resource |
| **HEAD** | Like GET but only headers |
| OPTIONS, PATCH | Others |

How to choose:
- Reading something with no side effect → **GET** (safe to repeat, can be cached and bookmarked; parameters appear in the URL).
- Creating something new, such as submitting an order form → **POST** (data goes in the body; repeating it may create a second order).
- Replacing the resource at a known URL, such as `/users/17` → **PUT** (repeating it gives the same result).
- Checking size or last-modified date without downloading the body → **HEAD**.

### Status Codes
| Range | Meaning | Examples |
|-------|---------|----------|
| **1xx** | Informational | 100 Continue |
| **2xx** | Success | **200 OK**, 201 Created |
| **3xx** | Redirection | **301 Moved Permanently**, 302 Found, **304 Not Modified** |
| **4xx** | Client error | **400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found** |
| **5xx** | Server error | **500 Internal Server Error**, 502 Bad Gateway, **503 Service Unavailable** |

**Memory trick:** the first digit tells you whose fault it is. 2 = "all good", 3 = "look elsewhere", 4 = "you (the client) did something wrong", 5 = "we (the server) did something wrong".

Codes that are often confused:
| Pair | Difference |
|------|------------|
| 301 vs 302 | 301 = moved **for good** (update bookmarks and search links); 302 = moved **for now** |
| 304 vs 200 | 304 = "your cached copy is still fine", no body sent; 200 = here is the full body |
| 401 vs 403 | 401 = you have **not proved who you are** (log in); 403 = I know who you are, but you are **not allowed** |
| 500 vs 502 vs 503 | 500 = the server's own code failed; 502 = a gateway/proxy got a bad answer from the server behind it; 503 = server is overloaded or down for maintenance |

### Non-persistent vs Persistent
- **Non-persistent (HTTP/1.0):** a new TCP connection for **each** object. Time per object ≈ **2 RTT + transmission time** (1 RTT for handshake, 1 RTT for request/response).
- **Persistent (HTTP/1.1, default):** the connection stays open for many requests; **pipelining** possible.
- **HTTP/2:** multiplexing many streams on one connection, header compression. **HTTP/3:** runs over **QUIC (UDP)**, lower latency.

**RTT (round-trip time)** = the time for a tiny packet to go from the client to the server and back.

#### Why 2 RTT per object?
1. **First RTT:** TCP three-way handshake. The client sends SYN, the server answers SYN-ACK. (The client's ACK rides along with the request, so it costs no extra RTT.)
2. **Second RTT:** the client sends the HTTP request; the response comes back.
3. Plus the **transmission time** L/R to push the object's bits onto the link (often ignored for small objects).

#### The four formulas (page = 1 base file + N objects, transmission time ignored)
| Method | Total time |
|--------|-----------|
| Non-persistent, one connection at a time | 2 RTT × (N + 1) |
| Non-persistent, P parallel connections | 2 RTT (base) + ⌈N / P⌉ × 2 RTT |
| Persistent, no pipelining | 2 RTT (base) + N × 1 RTT = (N + 2) RTT |
| Persistent, with pipelining | 2 RTT (base) + 1 RTT (all objects together) = 3 RTT |

The base file always comes first: the browser cannot know which objects to fetch until it has read the HTML.

#### Worked example 1: base page + 3 images, RTT = 10 ms
| Method | Working | Time |
|--------|---------|------|
| Non-persistent, serial | 4 objects × 2 RTT = 8 RTT | **80 ms** |
| Persistent, no pipelining | 2 RTT + 3 × 1 RTT = 5 RTT | **50 ms** |
| Persistent, pipelining | 2 RTT + 1 RTT = 3 RTT | **30 ms** |

#### Worked example 2: parallel connections
Base page + 10 images, RTT = 20 ms, browser opens up to 5 parallel non-persistent connections.
1. Base HTML: 2 RTT = 40 ms.
2. Images: 10 / 5 = 2 rounds; each round is a new connection, so 2 RTT each: 2 × 40 = 80 ms.
3. Total = 40 + 80 = **120 ms** (6 RTT).

#### Worked example 3: transmission time matters for big objects
One 1.2 MB file (1 MB = 10⁶ bytes) over a new connection, RTT = 30 ms, link rate 8 Mbps.
1. Bits = 1.2 × 10⁶ × 8 = 9.6 × 10⁶ bits.
2. Transmission time = 9.6 × 10⁶ / 8 × 10⁶ = 1.2 s = 1200 ms.
3. Total = 2 RTT + transmission = 60 + 1200 = **1260 ms**.
Watch the units: bytes × 8 = bits, and Mbps means millions of **bits** per second.

#### Worked example 4: add the DNS lookup
Before the first request the browser must turn the host name into an IP address. If the DNS lookup takes 60 ms and the page (base + 4 small objects, persistent, no pipelining, RTT 20 ms) needs 2 RTT + 4 RTT = 120 ms, the user waits 60 + 120 = **180 ms**. The DNS time is paid **once**, before anything else, and is then cached.

#### Why HTTP/2 and HTTP/3?
- HTTP/1.1 pipelining had a weakness: responses must come back **in order**, so one slow object holds up the rest (**head-of-line blocking**).
- **HTTP/2** splits each response into frames and interleaves many **streams** on one TCP connection, so a slow object no longer blocks the others at the HTTP level. It also compresses repeated headers.
- But TCP itself still delivers bytes in order: one lost TCP segment stalls **all** streams until it is retransmitted.
- **HTTP/3** runs over **QUIC on UDP**. QUIC keeps each stream's ordering separately, so a loss stalls only the stream it belongs to. QUIC also combines the transport and TLS handshakes, so a secure connection starts faster.

### Cookies
Because HTTP is stateless, the server sends a `Set-Cookie` header with an ID; the browser sends the cookie back with later requests, enabling **login sessions, shopping carts, tracking**.

Trace of a shopping cart:
| Step | Message | What it carries |
|------|---------|-----------------|
| 1 | Browser → server | `GET /shop` (no cookie yet) |
| 2 | Server → browser | `200 OK` + `Set-Cookie: cart=8812` (server creates entry 8812 in its database) |
| 3 | Browser → server | `POST /add?item=pen` + `Cookie: cart=8812` |
| 4 | Server | looks up 8812 in its database and adds the pen to that cart |

The cookie holds only an **ID**; the cart itself lives in the server's database. The four parts: Set-Cookie header in the response, Cookie header in later requests, the cookie file kept by the browser, and the database at the server.

### Web Caching / Proxy
A **proxy/cache** stores copies of frequently requested pages to reduce delay and traffic. **Conditional GET** (`If-Modified-Since`) → server answers `304 Not Modified` if unchanged. **CDNs** (Content Delivery Networks) place copies of content near users.

*Analogy: the cache is the school library's copy of a popular book. Students borrow it there instead of ordering it from the publisher each time. Now and then the librarian phones the publisher: "Has a new edition come out since March?" If not (304), nothing is shipped.*

Conditional GET exchange:
```
GET /logo.png HTTP/1.1
Host: www.example.com
If-Modified-Since: Mon, 07 Dec 2026 09:00:00 GMT
(blank line)

HTTP/1.1 304 Not Modified          ← no body: the cached copy is still valid
(blank line)
```
If the object **has** changed, the server answers `200 OK` with the new body, and the cache replaces its old copy.

#### Worked example: average delay with a cache
A cache answers hits in 5 ms. A miss must go to the origin server and takes 1.5 s in total. The hit rate is 40%.
1. Average = hit rate × hit time + miss rate × miss time.
2. = 0.4 × 0.005 + 0.6 × 1.5 = 0.002 + 0.9 = **0.902 s**.

#### Worked example: access-link load with a cache
A campus makes 15 requests per second for objects of 1 Mbit each, over a 15 Mbps access link.
1. Traffic = 15 × 1 = 15 Mbps → link utilisation = 15 / 15 = **100%** (queues grow without limit, delays explode).
2. Install a cache with hit rate 0.4. Only misses (60%) cross the link: 0.6 × 15 = 9 Mbps.
3. Utilisation = 9 / 15 = **60%**, so delay on the link drops sharply. A cache is often cheaper than buying a faster link.

### HTTPS
HTTP + **TLS/SSL** encryption: provides **confidentiality, integrity, and server authentication** (via digital certificates). The lock icon in the browser.

What an eavesdropper on the same Wi-Fi can and cannot learn:
| Can still see | Cannot see or change undetected |
|---------------|-------------------------------|
| The server's IP address and that you talked to it | The URL path, query, cookies, form data, passwords |
| Roughly how much data moved, and when | The page content |

HTTPS does **not** make the server remember you, and it does **not** hide which server you contacted.

## 10.3 DNS (Domain Name System)
Translates **human names** (`www.google.com`) ↔ **IP addresses**.
*Analogy: the phone book/contacts list of the Internet.*

- **Port 53**, mostly **UDP** (queries), **TCP** for large responses and zone transfers.
- **Hierarchical, distributed** database:
```
              Root ( . )
        ┌───────┼────────┐
      .com     .org     .pk  ... (Top-Level Domains, TLD)
        │                 │
   google.com        edu.pk  ... (Authoritative servers)
        │
  www.google.com
```

#### Why distributed and not one big server?
One central server would be a single point of failure, would be far away from most users, and would have to handle every lookup on Earth. Splitting the database by name (each organisation runs the servers for its own names) spreads the load and lets each organisation update its own records.

#### Why UDP for queries?
A query and its answer each fit in one small packet. TCP would add a full RTT for the handshake before the question is even asked. If a UDP answer is lost, the resolver simply asks again. A **zone transfer** (a secondary server copying the whole zone from the primary) is large and must be complete, so it uses **TCP**.

### Types of servers
- **Root servers (13 logical)**, **TLD servers**, **Authoritative servers** (hold actual records), **Local/recursive resolver** (your ISP's or 8.8.8.8).

### Resolution Process
Example: browser wants `www.example.com`:
1. Checks browser/OS cache and hosts file.
2. Asks the **local resolver**.
3. Resolver asks **Root** → "ask .com TLD".
4. Asks **.com TLD** → "ask example.com's authoritative server".
5. Asks **authoritative** → returns the IP.
6. Resolver **caches** it (for the record's **TTL**) and replies to the client.

- **Recursive query:** the server does all the work and returns the final answer (client → local resolver).
- **Iterative query:** the server returns the *next server to ask* (resolver → root/TLD/authoritative).

*Analogy: you ask the school receptionist (local resolver) for a teacher's phone number. You wait while the receptionist makes the calls: that is a recursive request. The receptionist calls the head office, which says "call the science department"; the department says "call Ms Sana's office". Each of those answers is a referral: iterative.*

#### Worked example: counting DNS messages
Empty caches everywhere, the client looks up `www.example.com`.
| # | From → To | Type | Answer |
|---|-----------|------|--------|
| 1 | Client → resolver | recursive query | (waits) |
| 2, 3 | Resolver → root → resolver | iterative | "ask the .com TLD servers" |
| 4, 5 | Resolver → .com TLD → resolver | iterative | "ask example.com's servers" |
| 6, 7 | Resolver → authoritative → resolver | iterative | the A record |
| 8 | Resolver → client | reply | the IP address |

So: **3 queries** sent by the resolver, and **8 messages** in total (2 between client and resolver + 2 × 3 for the servers). If a name has more zone levels, for example `www.cs.uni.edu.pk` where `edu.pk`, `uni.edu.pk` and `cs.uni.edu.pk` are separate zones, the resolver needs one more query per extra zone.

#### Worked example: what caching saves
A minute later another user asks for `mail.example.com`. The resolver still has the NS record for example.com (TTL not expired), so it skips root and TLD and sends **one** query, straight to example.com's authoritative server. This is why the root servers see only a small share of all lookups: most answers come out of caches.

#### Worked example: TTL in action
The resolver caches `www.shop.pk A 203.0.113.10` at 10:00:00 with TTL = 600 s (10 minutes).
| Query time | Age of entry | Result |
|-----------|--------------|--------|
| 10:04:00 | 240 s < 600 | answered from cache |
| 10:09:59 | 599 s < 600 | answered from cache |
| 10:12:00 | 720 s > 600 | entry expired → resolver asks again |

TTL is in **seconds**. A long TTL means fewer lookups but slow updates; a short TTL means quick changes but more DNS traffic. Before moving a website to a new IP, admins **lower the TTL a day or more in advance** (at least as long as the old TTL), so that old cached entries expire quickly when the change happens.

### Common Resource Records
| Type | Meaning |
|------|---------|
| **A** | Name → IPv4 address |
| **AAAA** | Name → IPv6 address |
| **CNAME** | Alias → canonical name |
| **MX** | Mail server for the domain |
| **NS** | Name server of the domain |
| **PTR** | IP → name (reverse lookup) |
| **SOA** | Start of authority (zone info) |
| **TXT** | Free text (SPF, verification) |

Scenario guide:
| Need | Record |
|------|--------|
| `www.shop.pk` should go to 203.0.113.10 | A |
| The same site over IPv6, 2001:db8::10 | AAAA |
| `www.shop.pk` should follow whatever address `shop.cdnprovider.net` has | CNAME |
| Mail for `@shop.pk` must go to `mail.shop.pk` | MX |
| Which servers are authoritative for `shop.pk` | NS |
| A mail server checks which name owns 203.0.113.10 | PTR |
| Prove to Google you own the domain, or publish an SPF rule | TXT |

A CNAME chain is followed to the end: if `www.shop.pk CNAME shop.cdnprovider.net` and `shop.cdnprovider.net A 198.51.100.7`, the browser connects to **198.51.100.7**. This is how CDNs send each user to a nearby copy: the CDN's DNS returns different A records in different places.

## 10.4 Email: SMTP, POP3, IMAP
```
Sender's UA ──SMTP──► Sender's mail server ──SMTP──► Recipient's mail server ──POP3/IMAP/HTTP──► Recipient's UA
```
| Protocol | Role | Port |
|----------|------|------|
| **SMTP** | **Push**: sends/relays mail between servers (and from client to server) | **25** (server-to-server), **587** (submission), 465 (SMTPS) |
| **POP3** | **Pull**: downloads mail to the client, usually **deletes** from server; simple | **110** (995 secure) |
| **IMAP** | **Pull + sync**: mail stays on server; folders and state synchronised across devices | **143** (993 secure) |

- SMTP is a text-based protocol over **TCP** using commands like `HELO/EHLO`, `MAIL FROM`, `RCPT TO`, `DATA`, `QUIT`.
- **MIME** extends email to carry attachments, images, non-ASCII text.
- Webmail (Gmail) uses HTTP between you and the server; SMTP between servers.

*Analogy: SMTP = the postman who delivers mail to your post office; POP3/IMAP = you collecting it from the post office (POP3 takes it home; IMAP leaves a copy there).*

#### Why two kinds of protocol?
The recipient's computer may be switched off when mail arrives, so mail cannot be pushed all the way to it. SMTP pushes the message to a server that is **always on**. Later the recipient **pulls** it with POP3, IMAP or a webmail page.

#### Worked example: one email's journey
Ali uses Gmail in a browser and writes to Sara at `uni.edu.pk`; Sara reads mail in Outlook on her phone using IMAP.
| Hop | Protocol |
|-----|----------|
| Ali's browser → Gmail server | **HTTPS** (webmail) |
| Gmail server finds Sara's mail server | **DNS MX** lookup for `uni.edu.pk` |
| Gmail server → uni.edu.pk mail server | **SMTP** (port 25) |
| Sara's Outlook ← uni.edu.pk server | **IMAP** (993 with TLS) |

#### Worked example: an SMTP conversation
```
S: 220 mail.uni.edu.pk ESMTP ready
C: EHLO mail.gmail.com
S: 250 Hello mail.gmail.com
C: MAIL FROM:<ali@gmail.com>
S: 250 OK
C: RCPT TO:<sara@uni.edu.pk>
S: 250 OK
C: DATA
S: 354 End data with <CR><LF>.<CR><LF>
C: Subject: Meeting
C:
C: See you at 3.
C: .
S: 250 Message accepted
C: QUIT
S: 221 Bye
```
Order to remember: **greet (EHLO) → sender (MAIL FROM) → recipient(s) (RCPT TO, once per recipient) → message (DATA, ended by a line with a single dot) → QUIT**. The server's replies are numbered like HTTP's: 2xx good, 3xx "go on", 4xx/5xx errors.

#### POP3 or IMAP?
| Situation | Better choice |
|-----------|---------------|
| Same mailbox on phone, laptop and webmail; folders and read/unread must match | IMAP |
| One PC, small server quota, want everything stored locally | POP3 (download and delete) |
| User checks webmail and finds the inbox empty because an old client "took" the mail | The old client was set to POP3 |

#### Why MIME?
SMTP was designed for 7-bit ASCII text. A PDF or a photo is binary data. MIME adds headers such as `Content-Type: application/pdf` and encodes the binary data as text, usually with **base64**. Base64 turns every 3 bytes into 4 text characters, so an attachment grows by about **one third**: a 300-byte file becomes 400 characters, and a 3 MB photo travels as about 4 MB.

## 10.5 FTP (File Transfer Protocol)
- Uses **two TCP connections**:
  - **Control connection: port 21** (commands such as `USER`, `PASS`, `LIST`, `RETR`, `STOR`); stays open during the session ("**out-of-band**" control).
  - **Data connection: port 20** (active mode), opened for each file transfer.
- **Active mode:** server initiates the data connection back to the client. **Passive mode:** client initiates both (works through firewalls/NAT).
- Not encrypted → use **SFTP** (over SSH, port 22) or **FTPS**.
- **TFTP:** simple, UDP port 69.

#### Worked example: downloading two files
| Step | Connection | What happens |
|------|-----------|--------------|
| 1 | Control (client → server port 21) | `USER`, `PASS` (sent in plain text!) |
| 2 | Control | `RETR a.txt` |
| 3 | New data connection | file a.txt flows, then this connection closes |
| 4 | Control | `RETR b.txt` |
| 5 | Another new data connection | file b.txt flows, then closes |
| 6 | Control | `QUIT` |
One control connection for the whole session; **one data connection per file** (and per directory listing).

#### Why does active mode fail behind NAT?
In active mode the **server** opens the data connection back to the client. A home router (NAT) or firewall drops unexpected incoming connections, so commands such as `LIST` are accepted on the control connection but the data never arrives. In passive mode the client opens the data connection too, which outgoing-only firewalls allow.

## 10.6 Other Important Protocols and Ports
| Protocol | Port | Transport | Purpose |
|----------|------|-----------|---------|
| FTP | 20 (data), 21 (control) | TCP | File transfer |
| **SSH** | 22 | TCP | Secure remote login |
| **Telnet** | 23 | TCP | Remote login (**insecure**, plain text) |
| SMTP | 25 / 587 | TCP | Send mail |
| DNS | 53 | UDP/TCP | Name resolution |
| DHCP | 67 / 68 | UDP | Auto IP configuration |
| TFTP | 69 | UDP | Trivial file transfer |
| HTTP | 80 | TCP | Web |
| POP3 | 110 | TCP | Mail retrieval |
| NTP | 123 | UDP | Time synchronisation |
| IMAP | 143 | TCP | Mail retrieval/sync |
| SNMP | 161 / 162 | UDP | Network management (monitoring routers/switches) |
| LDAP | 389 | TCP | Directory services |
| HTTPS | 443 | TCP | Secure web |
| SMB | 445 | TCP | Windows file sharing |
| RDP | 3389 | TCP | Remote Desktop |

#### Pattern to remember the UDP ones
The UDP protocols are the short "ask one thing, get one answer" services: **DNS, DHCP, TFTP, NTP, SNMP**. Everything that moves files, mail, web pages or a login session uses TCP.

#### Secure replacements
| Insecure (plain text) | Secure replacement | Port |
|-----------------------|--------------------|------|
| Telnet (23) | SSH | 22 |
| FTP (21) | SFTP (runs over SSH) | 22 |
| HTTP (80) | HTTPS | 443 |
| POP3 (110) | POP3S | 995 |
| IMAP (143) | IMAPS | 993 |

## 10.7 Socket Programming (Concept)
A **socket** is the doorway between an application and the network.
- **UDP socket:** `sendto()` / `recvfrom()`; no connection.
- **TCP socket (server):** `socket() → bind() → listen() → accept() → recv()/send() → close()`. **Client:** `socket() → connect() → send()/recv() → close()`.
- The server's **welcoming socket** accepts requests and creates a **new connection socket** per client.

*Analogy: the welcoming socket is the receptionist at the front desk. Each visitor is handed to a separate staff member (a connection socket), and the receptionist goes back to wait for the next visitor.*

Python example (TCP echo server, for reading only):
```python
import socket
srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)   # TCP
srv.bind(("0.0.0.0", 5000))
srv.listen(5)
while True:
    conn, addr = srv.accept()      # blocks until a client connects; returns a NEW socket
    data = conn.recv(1024)
    conn.send(data.upper())
    conn.close()                   # closes this client's socket only
```
- With 3 clients connected at once, the server holds **4** sockets: 1 welcoming + 3 connection sockets.
- A **UDP** server has no `listen()` or `accept()`: after `bind()` it just loops on `recvfrom()`, which returns the data **and** the sender's address, and answers with `sendto()`.

## 10.8 Other Applications
- **P2P (BitTorrent):** files split into chunks, peers exchange chunks (rarest-first, tit-for-tat).
- **Streaming (DASH):** video split into short chunks at different qualities; the player picks based on bandwidth.
- **VoIP / Video conferencing:** RTP over UDP, SIP for signalling.
- **REST APIs / JSON** over HTTP.
- **VPN, proxies, firewalls.**

Why each design choice:
- **Rarest-first:** a peer first requests the chunks that the fewest neighbours have, so rare chunks get copied before their owners leave.
- **Tit-for-tat:** a peer uploads to the few neighbours that send to it fastest, which rewards sharing and discourages free-riding.
- **DASH worked example:** chunks exist at 1, 2.5, 4 and 6 Mbps. The player measures 3.2 Mbps, so it picks the highest rate that fits: **2.5 Mbps**. If the measured rate later rises to 5 Mbps, the next chunk is fetched at 4 Mbps. Picking a rate above the bandwidth would empty the buffer and the video would stall.
- **SIP vs RTP:** SIP sets up, changes and ends the call (ringing, who is calling, which codec). RTP carries the actual voice/video packets over UDP.

## 10.9 Common Mistakes to Avoid
1. **Calling HTTP "UDP-based"** because it is "fast". HTTP/1.1 and HTTP/2 use TCP; only HTTP/3 runs over QUIC on UDP.
2. **Forgetting the handshake RTT:** a non-persistent object costs 2 RTT, not 1.
3. **Forgetting the base file:** it is fetched first and costs 2 RTT before any image request can start.
4. **Treating 304 as an error:** it means "use your cached copy" and belongs to the 3xx (redirection) class.
5. **Mixing 401 and 403:** 401 = not authenticated yet; 403 = authenticated but not allowed.
6. **Thinking DNS uses only UDP:** zone transfers and large responses use TCP 53.
7. **Swapping recursive and iterative:** the client's query to its resolver is recursive; the resolver's queries to root, TLD and authoritative servers are iterative.
8. **Reading TTL as minutes:** DNS TTL is in seconds.
9. **Thinking SMTP delivers to the reader's device:** SMTP stops at the recipient's mail server; POP3/IMAP/HTTP fetch it from there.
10. **Using port 20 for FTP commands:** commands go on 21; port 20 is the data connection in active mode.
11. **Using MX to find a web server:** MX names the mail server; a browser uses A/AAAA (after following any CNAME).
12. **Thinking HTTPS hides which server you visited:** it hides the content, not the server's IP address.
13. **Calling accept() on a UDP socket:** UDP has no connections; use recvfrom().
14. **Mixing bits and bytes in timing questions:** multiply bytes by 8 before dividing by a rate in bits per second.

## 10.10 Check Yourself (answers below)
1. A page has a base file and 6 images. RTT = 15 ms; transmission time is ignored. How long does it take with (a) non-persistent serial HTTP, (b) persistent HTTP without pipelining, (c) persistent HTTP with pipelining?
2. A user's browser shows "403 Forbidden" after logging in. Will logging in again fix it? Why?
3. A resolver with empty caches resolves `www.example.org`. How many queries does it send, and to which servers?
4. A record is cached with TTL = 300 at 09:00:00. Is a query at 09:04:30 answered from the cache? A query at 09:06:00?
5. Which protocol carries a message from the sender's mail server to the recipient's mail server, and on which port?
6. Why does FTP passive mode work behind a home router when active mode fails?

**Answers:**

1. (a) 7 objects × 2 RTT = 14 RTT = 210 ms. (b) 2 RTT + 6 RTT = 8 RTT = 120 ms. (c) 3 RTT = 45 ms.
2. No. 403 means the server already knows who the user is but this account is not allowed to see the page. The permission must change, not the login.
3. 3 queries: root, the .org TLD server, then example.org's authoritative server.
4. 09:04:30 is 270 s after caching, which is less than 300, so yes, from the cache. 09:06:00 is 360 s later, so the entry has expired and the resolver asks again.
5. SMTP, port 25 (server to server).
6. In passive mode the client opens the data connection as well as the control connection. The router allows connections that start from inside, but it drops the incoming data connection that active mode needs.

## 10.11 Quick Revision Box
- HTTP: stateless, TCP 80; 200/301/304/404/500; cookies add state; HTTPS = HTTP + TLS (443).
- HTTP timing (base + N objects): non-persistent 2(N+1) RTT; persistent (N+2) RTT; pipelined 3 RTT; parallel P: 2 + 2⌈N/P⌉ RTT. Add L/R for big objects and DNS time once at the start.
- 401 = log in first; 403 = not allowed; 502 = bad answer from the server behind a proxy; 503 = overloaded or down.
- Conditional GET (If-Modified-Since) → 304 with no body if unchanged. Cache: average delay = h × hit time + (1 − h) × miss time.
- DNS: name → IP, hierarchical (root → TLD → authoritative), recursive vs iterative, A/AAAA/CNAME/MX/NS/PTR. UDP 53 for queries, TCP 53 for zone transfers. TTL in seconds. Empty cache: 3 resolver queries, 8 messages.
- Email: SMTP pushes (25), POP3 downloads (110), IMAP syncs (143). Submission 587; secure POP3 995, IMAP 993. MIME + base64 for attachments (about +33%).
- FTP: control 21, data 20. SSH 22 (secure), Telnet 23 (insecure). Passive mode for NAT. TFTP UDP 69.
- UDP services: DNS, DHCP (67/68), TFTP, NTP (123), SNMP (161/162). RDP 3389, SMB 445, LDAP 389.
- Sockets: TCP server socket → bind → listen → accept (new socket per client); UDP uses sendto/recvfrom.
- HTTP/2 multiplexes streams on one TCP connection; HTTP/3 uses QUIC over UDP (no TCP head-of-line blocking).

---

# 11. Performance Calculations

## 11.1 The Big Idea
Every "how fast is this network?" question comes down to a few simple ideas:
1. **How long does it take to push the bits out?** (transmission delay, L / R)
2. **How long do the bits take to travel?** (propagation delay, d / s)
3. **How long do they wait?** (queuing and processing)
4. **How much of the link's time is spent doing useful work?** (utilisation, efficiency, throughput)

Nearly every NSCT performance question is one of these four ideas plus careful **unit conversion**. Most wrong answers in this topic do not come from hard maths. They come from forgetting to multiply bytes by 8, mixing 1000 and 1024, or counting a delay once when it should be counted twice.

> **How to study this chapter:** for each worked example, cover the answer, write the formula, put in the numbers **with their units**, then check. Writing the units next to every number catches most mistakes.

## 11.2 Basic Terms
| Term | Meaning |
|------|---------|
| **Bandwidth** | Maximum capacity of a link (bits/second) |
| **Throughput** | Actual data rate achieved (always ≤ bandwidth) |
| **Latency (delay)** | Time for a bit/packet to travel from source to destination |
| **Jitter** | Variation in delay |
| **Packet loss** | Fraction of packets that don't arrive |
| **Goodput** | Useful application data per second (excludes headers/retransmissions) |

*Analogy (water pipe): Bandwidth = pipe width; latency = pipe length (time for the first drop to arrive); throughput = water actually flowing.*

### Why does throughput stay below bandwidth?
Bandwidth is what the link *could* carry if it were busy every microsecond. In real life the sender waits for ACKs, shares the link with others, loses packets and resends them, and spends bytes on headers. So:

**goodput ≤ throughput ≤ bandwidth**

### Worked example: throughput, utilisation and goodput
A 50 Mbit file (1 Mbit = 10⁶ bits) takes 10 s on a 10 Mbps link.
- Throughput = 50 Mbit / 10 s = **5 Mbps**
- Utilisation = 5 / 10 = **50 %**

Now a 10 Mbps link is kept fully busy with 1500-byte packets that each carry 40 bytes of TCP/IP headers.
- Useful bytes per packet = 1500 − 40 = 1460
- Goodput = 10 × 1460 / 1500 ≈ **9.73 Mbps**

### Unit conversions (be careful!)
- **Networking:** 1 Kbps = 10³ bps; 1 Mbps = 10⁶ bps; 1 Gbps = 10⁹ bps (powers of **10**).
- **Storage:** 1 KB = 2¹⁰ = 1024 bytes (powers of **2**), unless the question says 1 KB = 1000 B.
- **1 byte = 8 bits.** 1 ms = 10⁻³ s; 1 µs = 10⁻⁶ s.
- Lower-case **b** = bits, upper-case **B** = bytes. "40 Mbps" is 40 megabits per second = 5 megabytes per second (1 MB = 10⁶ B).

### Worked example: mixing the two conventions
A 4 KB file (1 KB = 1024 B) is sent on a 32 kbps link (1 kbps = 1000 bps).

| Step | Working | Result |
|------|---------|--------|
| File size in bytes | 4 × 1024 | 4096 B |
| File size in bits | 4096 × 8 | 32,768 bits |
| Link rate | 32 × 1000 | 32,000 bps |
| Time | 32,768 / 32,000 | **1.024 s** |

If you wrongly use 1000 for both (or 1024 for both) you get exactly 1 s, which is a common distractor.

## 11.3 The Four Delays at a Node
**Total nodal delay = d_proc + d_queue + d_trans + d_prop**

| Delay | Formula | Meaning |
|-------|---------|---------|
| **Processing** | (given) | Examining header, checking errors, choosing output link (µs) |
| **Queuing** | (depends on traffic) | Waiting in the buffer |
| **Transmission** | **L / R** | Time to push all bits onto the link (L = packet length in bits, R = bandwidth in bps) |
| **Propagation** | **d / s** | Time for a bit to travel across the link (d = distance, s = propagation speed) |

- Typical propagation speed: **2 × 10⁸ m/s** in copper/fibre, **3 × 10⁸ m/s** in air/vacuum.
- *Analogy: a convoy of cars on a highway. Transmission delay = time for the toll booth to let the whole convoy (all cars) through; propagation delay = time for a car to drive along the highway after passing the booth.*

### Why are transmission and propagation different?
- **Transmission** depends on **how many bits** and **how fast the link can clock them out**. It has nothing to do with distance. A 1 km cable and a 1000 km cable at the same rate take the same time to push the packet out.
- **Propagation** depends on **distance** and the **speed of the signal** in the medium. It has nothing to do with packet size or link rate. A faster link does not make light travel faster.

So: double the cable length → only propagation doubles. Double the bit rate → only transmission halves.

### Which delay matters most? Two cases side by side
| Case | Transmission (L/R) | Propagation (d/s) | Dominant |
|------|--------------------|-------------------|----------|
| LAN: 1500 B, 100 Mbps, 100 m of copper | 12,000 / 10⁸ = 120 µs | 100 / 2×10⁸ = 0.5 µs | Transmission |
| Long-haul: 1500 B, 1 Gbps, 10,000 km of fibre | 12,000 / 10⁹ = 12 µs | 10⁷ / 2×10⁸ = 50 ms | Propagation |

On short slow links, bandwidth matters. On long fast links, distance matters. That is why upgrading bandwidth does little for a small request sent across the world, but helps a lot for a big file.

### Queuing delay and traffic intensity
**Traffic intensity = L·a / R** (a = average packet arrival rate). If it is **> 1**, the queue grows without bound; as it approaches 1, delay rises sharply. Design so it's well below 1.

*Analogy: a supermarket checkout. If customers arrive faster than the cashier can serve them (intensity > 1), the line just keeps getting longer. Even at 80 % busy, random bursts make people wait.*

### Worked example: is the queue stable?
| Case | L·a | R | Intensity | Meaning |
|------|-----|---|-----------|---------|
| 1000-bit packets, 800 per s, 1 Mbps link | 800,000 bps | 1,000,000 bps | **0.8** | Bounded, but delay noticeable |
| 1500-byte packets, 1000 per s, 10 Mbps link | 12,000 × 1000 = 12,000,000 bps | 10,000,000 bps | **1.2** | Queue grows without bound, drops |

Note the second case: 1500 bytes is 12,000 bits. Using 1500 would wrongly give 0.15.

### Worked Example 1: Total delay
Packet = 1500 bytes, link = 10 Mbps, distance = 2000 km, speed = 2 × 10⁸ m/s. (Ignore processing/queuing.)
- L = 1500 × 8 = 12,000 bits
- Transmission = 12,000 / 10⁷ = **1.2 ms**
- Propagation = 2 × 10⁶ m / 2 × 10⁸ = **10 ms**
- Total = **11.2 ms**

### Worked example: all four delays
1000-byte packet, 2 Mbps link, 500 km, 2 × 10⁸ m/s, processing 0.1 ms, queuing 0.4 ms.
- Transmission = 8000 / (2 × 10⁶) = 4 ms
- Propagation = 5 × 10⁵ / (2 × 10⁸) = 2.5 ms
- Total = 0.1 + 0.4 + 4 + 2.5 = **7.0 ms**

### Worked Example 2: File download time
File = 10 MB (taking 1 MB = 10⁶ B), link = 8 Mbps.
Time = 10 × 10⁶ × 8 / (8 × 10⁶) = **10 s** (plus propagation delay).

### Worked example: satellite propagation
A geostationary satellite is about 36,000 km up. Ground A → satellite → ground B is 72,000 km. At 3 × 10⁸ m/s: 7.2 × 10⁷ / 3 × 10⁸ = **240 ms** one way. A full round trip (there and back to A) is about 480 ms. No bandwidth upgrade can remove this.

## 11.4 Store-and-Forward over Multiple Links
A packet must be **completely received** by a router before it is forwarded.

**One packet over N links** (each link rate R, ignore propagation): **delay = N × L/R**.

**P packets (equal size) over N links:** **delay = (N + P − 1) × L/R** (pipelining).

### Why (N + P − 1)?
Think of time in "slots" of L/R each. The first packet needs N slots to cross all N links. After that, the links are all busy at once with different packets, so one more packet pops out at the far end every slot. The remaining P − 1 packets therefore need P − 1 more slots. Total = N + (P − 1).

### Trace: 4 packets over 3 links (one slot = L/R)
| Slot | Link 1 | Link 2 | Link 3 | Arrived |
|------|--------|--------|--------|---------|
| 1 | P1 | – | – | – |
| 2 | P2 | P1 | – | – |
| 3 | P3 | P2 | P1 | P1 |
| 4 | P4 | P3 | P2 | P2 |
| 5 | – | P4 | P3 | P3 |
| 6 | – | – | P4 | P4 |

Last packet arrives after slot 6 = (3 + 4 − 1). ✔

### Worked Example 3: Why splitting into packets helps
A message of 8000 bits crosses **3 links** (2 routers), each 1 Mbps.
- **As one packet:** 3 × (8000/10⁶) = 3 × 8 ms = **24 ms**
- **Split into 4 packets of 2000 bits:** each packet takes 2 ms per link. Total = (3 + 4 − 1) × 2 ms = **12 ms**
*Analogy: moving a pile of bricks: passing them one brick at a time down a human chain is faster than moving the whole pile together.*

### Worked example: splitting still wins when headers are added
10,000 data bits, 3 links of 1 Mbps, sent as 10 packets of 1000 data bits + 100 header bits (1100 bits each).
- Per-link time per packet = 1100 / 10⁶ = 1.1 ms
- Delay = (3 + 10 − 1) × 1.1 = **13.2 ms**
- One big packet (10,100 bits): 3 × 10.1 = **30.3 ms**

### When links have different rates
N × L/R only works if every link has the same rate. Otherwise add each link's own time.
Example: 8000-bit packet over a 2 Mbps link then a 4 Mbps link: 4 ms + 2 ms = **6 ms**.

### Adding propagation
Each link costs its transmission time **and** its propagation time.
Example: 10,000 bits over 2 links, each 10 Mbps and 100 km (2 × 10⁸ m/s): per link 1 ms + 0.5 ms, total 2 × 1.5 = **3.0 ms**.

**Bottleneck/throughput:** end-to-end throughput = **min(R₁, R₂, ..., Rₙ)** (the slowest link).
Example: links 10 Mbps, 2 Mbps, 100 Mbps → throughput ≤ **2 Mbps**.

*Analogy: a three-lane motorway that narrows to one lane for a bridge. The traffic through the whole route is limited by the bridge, not by the wide parts.*

## 11.5 Bandwidth-Delay Product (BDP)
**BDP = Bandwidth × Delay** = the number of bits that can be "in flight" on the link (the volume of the pipe).
- Using **RTT**, BDP = the window size needed to **keep the pipe full**.

### Why RTT and not one-way delay?
The sender cannot send new data until the receiver's ACK comes back and frees up window space. The ACK takes one full round trip. To stay busy during that whole round trip, the sender needs R × RTT bits already sent but not yet acknowledged.

### Worked Example 4
Link = 100 Mbps, RTT = 40 ms → BDP = 100 × 10⁶ × 0.04 = 4 × 10⁶ bits = **500,000 bytes ≈ 488 KB**.
So to fully use the link, the TCP window should be at least ~500 KB. With the old 64 KB maximum window (no scaling), throughput would be limited (see 11.8).

### Worked example: BDP in packets
50 Mbps link, RTT = 60 ms.
- BDP = 50 × 10⁶ × 0.06 = 3,000,000 bits = **375,000 bytes**
- A full-size 1500-byte packet is 12,000 bits, so 3,000,000 / 12,000 = **250 packets** must be in flight.

## 11.6 Stop-and-Wait Performance
Let **Tt = L/R** (transmission time of a frame) and **Tp** = propagation delay.
Define **a = Tp / Tt**.

- Time per cycle (send one frame, get ACK; ignoring ACK transmission & processing) = **Tt + 2·Tp**.
- **Utilisation (efficiency) = Tt / (Tt + 2Tp) = 1 / (1 + 2a)**
- **Throughput = Efficiency × Bandwidth** (or = L / (Tt + 2Tp)).

### Why the "2"?
After the sender finishes sending (Tt), the last bit needs Tp to reach the receiver, and the ACK needs another Tp to come back. Only then can the next frame start. The sender is busy for Tt out of every Tt + 2Tp.

*Analogy: posting one letter at a time and waiting for the reply before posting the next. If the post takes days and writing takes minutes, you spend almost all your time waiting.*

### Worked Example 5
Tt = 1 ms, Tp = 9 ms → a = 9.
Efficiency = 1 / (1 + 18) = 1/19 ≈ **5.26 %**. On a 10 Mbps link → effective throughput ≈ **0.526 Mbps**.
(The sender is idle ~95% of the time!)

### Worked example: from raw numbers
4000-bit frames, 4 Mbps link, 3000 km, 2 × 10⁸ m/s.
| Step | Working | Result |
|------|---------|--------|
| Tt | 4000 / 4 × 10⁶ | 1 ms |
| Tp | 3 × 10⁶ / 2 × 10⁸ | 15 ms |
| a | 15 / 1 | 15 |
| Efficiency | 1 / (1 + 30) | ≈ 3.2 % |
| Throughput | 4000 bits every 31 ms | ≈ 129 kbps |

### How to improve stop-and-wait (if you cannot change the protocol)
Make **a** smaller, which means making **Tt bigger relative to Tp**: send **larger frames**. A faster link actually makes stop-and-wait efficiency **worse**, because Tt shrinks while Tp stays the same.
Example: on a 1 Mbps link with Tp = 10 ms, 50 % efficiency needs Tt ≥ 2Tp = 20 ms, so frames of at least **20,000 bits**.

## 11.7 Sliding Window Performance (GBN / SR)
With window size **N** frames:
- **Efficiency = N / (1 + 2a)** (if N < 1 + 2a), otherwise **100 % (capped at 1)**.
- **Window needed to reach 100 % = 1 + 2a** frames. (= BDP in frames.)

### Why does a window help?
Instead of one frame per round trip, the sender sends N frames per round trip. If N frames take at least as long to send as the round trip (N × Tt ≥ Tt + 2Tp), the first ACK comes back before the sender runs out of window, and the link never goes idle.

### Worked Example 6 (continuing a = 9)
- 1 + 2a = 19 → need **N ≥ 19** frames for full utilisation.
- If N = 7: efficiency = 7/19 ≈ **36.8 %**.
- **Sequence number bits:**
  - **GBN:** need sequence numbers ≥ N + 1 → 2ᵏ ≥ 20 → **k = 5 bits** (max window = 2ᵏ − 1 = 31).
  - **SR:** need 2ᵏ ≥ 2N = 38 → **k = 6 bits** (max window = 2ᵏ⁻¹ = 32).

### Trace: efficiency as the window grows (a = 9, so 1 + 2a = 19)
| N | N / 19 | Efficiency |
|---|--------|-----------|
| 1 | 1/19 | 5.3 % (stop-and-wait) |
| 4 | 4/19 | 21.1 % |
| 7 | 7/19 | 36.8 % |
| 19 | 19/19 | 100 % |
| 25 | 25/19 > 1 | 100 % (capped) |

### Why does SR need more sequence numbers than GBN?
In SR the receiver accepts and buffers frames out of order. If all ACKs are lost, the sender resends old frames. The receiver must be able to tell an old resent frame from a new one, so the old window and the new window must not share any numbers. That needs 2N numbers. In GBN the receiver accepts only the one frame it expects next, so N + 1 numbers are enough.

| k bits | Numbers | Max GBN window (2ᵏ − 1) | Max SR window (2ᵏ⁻¹) |
|--------|---------|------------------------|---------------------|
| 3 | 8 | 7 | 4 |
| 4 | 16 | 15 | 8 |
| 5 | 32 | 31 | 16 |

## 11.8 TCP Throughput and Window Size
**Throughput ≤ Window / RTT** (maximum when window-limited).
- Window = 64 KB = 65,536 B, RTT = 100 ms → throughput ≤ 65,536 × 8 / 0.1 = **5.24 Mbps** (even on a 1 Gbps link!). This is why **window scaling** and large windows are needed on high BDP ("long fat") networks.
- **Link utilisation = (Window / RTT) / Bandwidth**, capped at 100%.

### The full rule
**Throughput ≈ min(Window / RTT, bottleneck bandwidth)**. Work out both, take the smaller.

### Worked example: window-limited
Window = 32 KB = 32,768 B, RTT = 20 ms.
Throughput ≤ 32,768 × 8 / 0.02 = 262,144 / 0.02 ≈ **13.1 Mbps**.

### Worked example: does the window need scaling?
1 Gbps link, RTT = 30 ms. Window needed = BDP = 10⁹ × 0.03 = 3 × 10⁷ bits = **3,750,000 bytes**. The plain 16-bit window field holds at most 65,535 bytes, which would allow only 65,535 × 8 / 0.03 ≈ 17.5 Mbps. So the window scale option is needed.

## 11.9 Ethernet / CSMA-CD Calculations
- **Minimum frame length (bits) = 2 × Tp × Bandwidth.**
- Example: 10 Mbps Ethernet with round-trip (slot) time 51.2 µs → min frame = 51.2 × 10⁻⁶ × 10 × 10⁶ = **512 bits = 64 bytes** ✔.
- **Maximum cable length** ≈ (min frame / bandwidth) × speed / 2.
  Example: min frame 512 bits at 10 Mbps → Tt = 51.2 µs; max one-way distance = (Tt/2) × v = 25.6 µs × 2 × 10⁸ m/s ≈ **5.1 km** (theoretical; real standards allow much less, with repeater delays).
- **Efficiency of CSMA/CD ≈ 1 / (1 + 6.44a)** (a = Tp/Tt, with the textbook's contention analysis).
- **Frame (header) efficiency = payload / (payload + header + trailer)**. Ethernet with 1500 B payload, 18 B overhead → 1500/1518 ≈ **98.8 %**; with min payload 46 B → 46/64 = 71.9 %.

### Why must a frame be "long enough"?
A sender only detects a collision while it is still transmitting. The worst case: the collision happens at the far end just before the other station's signal arrives, and the noise must travel all the way back. That takes 2 × Tp. If the sender has already finished sending, it never learns its frame was destroyed. So Tt ≥ 2Tp, which gives L ≥ 2 × Tp × R.

### Worked example: 1 Gbps over 1 km
Tp = 1000 / 2 × 10⁸ = 5 µs. Min frame = 2 × 5 × 10⁻⁶ × 10⁹ = 10,000 bits = **1,250 bytes**.

### Worked example: same frame, faster link
Keep 512 bits, raise the rate to 100 Mbps: Tt = 5.12 µs, max one-way length = 2.56 µs × 2 × 10⁸ = **512 m**. Ten times the rate gives one tenth of the distance.

### Worked example: frames per second at wire speed
100 Mbps, 64-byte frames, plus 8-byte preamble and 12-byte inter-frame gap = 84 bytes = 672 bits per frame.
Max rate = 10⁸ / 672 ≈ **148,810 frames/s**.

## 11.10 ALOHA Throughput
- **Pure ALOHA:** S = G·e⁻²ᴳ, max **0.184 (18.4 %)** at G = 0.5.
- **Slotted ALOHA:** S = G·e⁻ᴳ, max **0.368 (36.8 %)** at G = 1.
(G = average number of frame transmissions attempted per frame time.)
Example: Slotted ALOHA, G = 1 on a 1 Mbps channel → throughput = 0.368 Mbps.

### Why does throughput fall when load rises?
At low G few frames are sent, so throughput is low. At high G almost every frame collides with another, so throughput is low again. The peak is in between. Slots help because a frame can only collide with frames that start in the same slot (vulnerable time 1 frame time instead of 2).

| G | Pure ALOHA S | Slotted ALOHA S |
|---|--------------|-----------------|
| 0.25 | 0.152 | 0.195 |
| 0.5 | **0.184** | 0.303 |
| 1 | 0.135 | **0.368** |
| 2 | 0.037 | 0.271 |

## 11.11 Channel Capacity Formulas (Recap from Physical and Data Link Layers)
- **Nyquist:** max bit rate = 2·B·log₂(L).
- **Shannon:** C = B·log₂(1 + SNR); SNR(dB) = 10·log₁₀(SNR).
- Example: B = 1 MHz, SNR = 63 → C = 10⁶ × log₂(64) = **6 Mbps**; to achieve it, with Nyquist: 6×10⁶ = 2×10⁶×log₂(L) → log₂ L = 3 → **L = 8 levels**.

### Worked example: convert dB first
B = 3 kHz, SNR = 30 dB. Step 1: 30 = 10 log₁₀(SNR) → SNR = 1000. Step 2: C = 3000 × log₂(1001) ≈ 3000 × 9.97 ≈ **29.9 kbps**. Using 30 directly would give a wrong 14.9 kbps.

## 11.12 Subnet and Address Calculations (Recap from IP Addressing and Subnetting)
- Usable hosts = 2ʰ − 2; subnets = 2ᵇ.
- Network = IP AND mask; broadcast = network + (block size − 1).

## 11.13 Other Handy Calculations
- **Mesh links:** n(n−1)/2.
- **Fragmentation:** data per fragment multiple of 8; offset = (bytes before)/8.
- **TCP RTO:** EstRTT + 4·DevRTT. **EstRTT_new = 0.875·EstRTT + 0.125·Sample.**
  - Example: EstRTT = 100 ms, Sample = 140 ms → new Est = 0.875×100 + 0.125×140 = 87.5 + 17.5 = **105 ms**. DevRTT old = 20 → new = 0.75×20 + 0.25×|140 − 100| = 15 + 10 = **25 ms**. RTO = 105 + 4×25 = **205 ms**.
  *(Note: the textbook formula uses the old EstimatedRTT for the deviation; either order is acceptable if the question states it.)*
- **Mean time for a full download (non-persistent HTTP):** per object ≈ 2·RTT + L/R; with a base page and *m* objects (no parallelism): (m + 1) × (2·RTT + transmission times).
- **Utilisation / Efficiency** = useful time / total time.

### Worked example: the next RTO update
Continue from above: EstRTT = 105 ms, DevRTT = 25 ms, next Sample = 85 ms (deviation uses the old Est).
| Step | Working | Result |
|------|---------|--------|
| New Est | 0.875 × 105 + 0.125 × 85 = 91.875 + 10.625 | 102.5 ms |
| New Dev | 0.75 × 25 + 0.25 × \|85 − 105\| = 18.75 + 5 | 23.75 ms |
| RTO | 102.5 + 4 × 23.75 | **197.5 ms** |

### Worked example: non-persistent HTTP page
Base page + 3 images, RTT = 50 ms, each object takes 10 ms to transmit.
Per object = 2 × 50 + 10 = 110 ms; 4 objects one after another = **440 ms**.
Why 2·RTT? One RTT to set up a new TCP connection, one RTT for the request and the start of the response.

## 11.14 Common Mistakes to Avoid
1. **Forgetting × 8.** Packet sizes are usually in bytes; link rates are in bits per second. Always turn bytes into bits first.
2. **Mixing 1000 and 1024.** Link rates (kbps, Mbps) use powers of 10. Storage (KB, MB) uses powers of 2 unless the question says otherwise.
3. **Using the wrong signal speed.** 2 × 10⁸ m/s in cable and fibre, 3 × 10⁸ m/s in air or space.
4. **Counting propagation once in stop-and-wait.** The ACK has to come back, so it is Tt + **2**Tp.
5. **Thinking a faster link always helps.** For stop-and-wait it lowers efficiency; for small messages over long distances the propagation delay hardly changes.
6. **Using one-way delay for BDP and window size.** The window must cover the whole RTT.
7. **Forgetting the cap at 100 %.** N / (1 + 2a) larger than 1 still means 100 %.
8. **Rounding the window down.** If 1 + 2a = 68.5, a window of 68 is not enough; you need 69.
9. **Swapping GBN and SR limits.** GBN: window ≤ 2ᵏ − 1. SR: window ≤ 2ᵏ⁻¹.
10. **Dropping the "− 1" in (N + P − 1)**, or multiplying N × P (that ignores pipelining).
11. **Using Tp once for the CSMA/CD minimum frame.** It is 2 × Tp × R.
12. **Plugging dB straight into Shannon.** Convert: SNR = 10^(dB/10).

## 11.15 Check Yourself
1. What is the transmission delay of a 2000-byte packet on a 4 Mbps link?
2. What is the propagation delay over 1200 km of fibre (2 × 10⁸ m/s)?
3. 5 equal packets cross 2 store-and-forward links. Each packet takes 1 ms per link. Ignoring propagation, when does the last packet arrive?
4. A stop-and-wait link has Tt = 4 ms and Tp = 6 ms. What is its efficiency, and what sliding window size gives 100 %?
5. A TCP window is 128 KB (131,072 bytes) and RTT is 80 ms. What is the maximum throughput?
6. What is the Pure ALOHA throughput at G = 0.25?

**Answers**
1. 2000 × 8 = 16,000 bits; 16,000 / 4 × 10⁶ = 4 ms.
2. 1.2 × 10⁶ m / 2 × 10⁸ m/s = 6 ms.
3. (N + P − 1) × 1 ms = (2 + 5 − 1) × 1 = 6 ms.
4. a = 6 / 4 = 1.5; efficiency = 1 / (1 + 3) = 25 %; window for 100 % = 1 + 2a = 4 frames.
5. 131,072 × 8 / 0.08 ≈ 13.1 Mbps (if the link itself is faster than that).
6. S = 0.25 × e^(−0.5) ≈ 0.152 (15.2 %).

## 11.16 Quick Revision Box
- Units: kbps/Mbps/Gbps use powers of 10; KB/MB use 1024 unless stated; 1 byte = 8 bits.
- Total delay = processing + queuing + **L/R** + **d/s**. Signal speed 2 × 10⁸ m/s in cable, 3 × 10⁸ m/s in air.
- Traffic intensity = L·a/R; above 1 the queue grows without bound.
- P packets over N links (store & forward): (N + P − 1) × L/R. Throughput = bottleneck link.
- BDP = bandwidth × RTT = bits in flight = window needed.
- Stop-and-wait: 1/(1 + 2a). Sliding window: N/(1 + 2a), capped at 100 %; window for 100% = 1 + 2a (round up).
- GBN: 2ᵏ ≥ N + 1. SR: 2ᵏ ≥ 2N.
- TCP throughput ≤ window/RTT, and ≤ bottleneck bandwidth.
- Min Ethernet frame = 2·Tp·B. Max cable length ∝ min frame / bit rate.
- Pure ALOHA max 18.4 % at G = 0.5; slotted ALOHA max 36.8 % at G = 1.
- Nyquist 2B·log₂L; Shannon B·log₂(1 + SNR), convert dB first.
- RTO = EstRTT + 4·DevRTT; non-persistent HTTP ≈ (m + 1)(2·RTT + L/R).

---

# 12. Master Formula and Fact Sheet

| Topic | Formula / Fact |
|-------|----------------|
| Addressing | Usable hosts = 2ʰ − 2; Subnets = 2ᵇ (b = borrowed bits) |
| Addressing | Network = IP AND mask; Broadcast = host bits all 1 |
| Addressing | Block size = 256 − mask octet; Private: 10/8, 172.16/12, 192.168/16 |
| Layers | OSI 7; TCP/IP 4; PDUs: bits, frame, packet, segment, data |
| Topology | Full mesh links = n(n−1)/2 |
| Physical | Nyquist: 2B·log₂L; Shannon: B·log₂(1 + SNR); SNR = 10^(dB/10) |
| Data link | CRC: append r zeros, modulo-2 divide; Hamming: 2ʳ ≥ m + r + 1 |
| Data link | Detect d errors: distance d + 1; correct d errors: 2d + 1 |
| ARQ | GBN window ≤ 2ᵏ − 1; SR window ≤ 2ᵏ⁻¹ |
| MAC | Pure ALOHA max 18.4%; Slotted ALOHA max 36.8%; CSMA/CD min frame = 2·Tp·B |
| Ethernet | Frame 64–1518 B; MTU 1500; MAC 48 bits |
| IPv4 | Header 20–60 B; protocol 6 TCP, 17 UDP, 1 ICMP; offset in 8-byte units |
| IPv6 | 128 bits; 40-byte header; no checksum; `::` used once |
| Routing | DV: Bellman-Ford (RIP, max 15 hops); LS: Dijkstra (OSPF); BGP: path vector, TCP 179 |
| TCP | Header 20–60 B; 3-way handshake; ACK = next expected byte; MSS = MTU − 40 |
| TCP | RTO = EstRTT + 4·DevRTT; α = 0.125, β = 0.25 |
| UDP | Header 8 B |
| Congestion | Slow start doubles per RTT; CA +1 MSS/RTT; loss: ssthresh = cwnd/2 |
| Window | Send window = min(rwnd, cwnd) |
| Delay | Total = proc + queue + L/R + d/s |
| Delay | (N + P − 1) × L/R for P packets over N links |
| BDP | Bandwidth × RTT |
| Stop & wait | Efficiency = 1/(1 + 2a), a = Tp/Tt |
| Sliding window | Efficiency = N/(1 + 2a); N for 100% = 1 + 2a |
| TCP throughput | ≤ Window / RTT |

### Port Quick Table
FTP 20/21 · SSH 22 · Telnet 23 · SMTP 25 · DNS 53 · DHCP 67/68 · TFTP 69 · HTTP 80 · POP3 110 · NTP 123 · IMAP 143 · SNMP 161/162 · BGP 179 · HTTPS 443 · RDP 3389
