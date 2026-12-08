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

## 1.2 IPv4 Address Basics
- **32 bits**, written as 4 numbers (octets) separated by dots: `192.168.10.25`
- Each octet = 8 bits = value 0–255.
- Binary: `11000000.10101000.00001010.00011001`
- Total addresses = 2³² ≈ **4.29 billion**.

### Converting decimal ↔ binary (octet)
Bit weights: **128 64 32 16 8 4 2 1**
- 192 = 128 + 64 → `11000000`
- 168 = 128 + 32 + 8 → `10101000`
- 25 = 16 + 8 + 1 → `00011001`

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

## 1.6 CIDR (Classless Inter-Domain Routing)
Classful addressing wasted addresses. **CIDR** lets you use **any prefix length**, written **IP/prefix**, e.g., `203.0.113.0/26`.
- Prefix length = number of network bits.
- Allows **VLSM** and **route summarisation**.

## 1.7 Subnetting Step by Step
**Goal:** split one network into several smaller ones by **borrowing bits from the host part**.

### The Quick Method
1. Decide how many subnets or hosts are needed.
2. Find the new prefix length.
3. **Block size** (increment) = 256 − (the interesting octet of the mask) = 2^(host bits in that octet).
4. List subnet ranges: each starts at a multiple of the block size.
5. For each subnet: **Network** = first address; **Broadcast** = last address; **Usable** = everything between.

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

## 1.9 Supernetting / Route Summarisation
Combine several contiguous networks into **one bigger prefix** to keep routing tables small.
**Example:** 192.168.0.0/24, 192.168.1.0/24, 192.168.2.0/24, 192.168.3.0/24
- Third octet 0–3 = `000000xx` → first 6 bits common → summary **192.168.0.0/22**.

**Condition:** networks must be contiguous, equal-sized, and the first network address must be divisible by the block size.

## 1.10 Quick Revision Box
- IPv4 = 32 bits; Classes A/B/C/D/E by first octet.
- Hosts = 2ʰ − 2; Subnets = 2ᵇ (b = borrowed bits).
- Network = IP AND mask. Broadcast = all host bits 1.
- Private: 10/8, 172.16/12, 192.168/16. Loopback: 127/8.
- VLSM: largest subnet first. CIDR: any prefix length.

---

# 2. Network Models and Layers

## 2.1 The Big Idea
Communication is a huge job. To make it manageable we divide it into **layers**. Each layer does **one job**, relies on the layer below, and serves the layer above.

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

## 2.2 Key Terms
- **Protocol:** the set of rules that two peers follow to talk (like a language and etiquette).
- **Service:** what a layer offers to the layer above it.
- **Interface:** how adjacent layers interact.
- **PDU (Protocol Data Unit):** the "packet" at each layer.
- **Encapsulation:** each layer wraps the data from above with its own **header** (and sometimes trailer). **Decapsulation** is the reverse at the receiver.
- **Peer-to-peer communication:** layer *n* on the sender "talks" to layer *n* on the receiver (logically) using headers.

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

### OSI vs TCP/IP
| OSI | TCP/IP |
|-----|--------|
| 7 layers | 4 (or 5) layers |
| Theoretical reference model; protocol-independent | Practical, built around the protocols actually used |
| Strict layering | Looser layering |
| Presentation and session separate | Merged into application |
| Network layer supports both connectionless and connection-oriented service; transport layer supports only connection-oriented | Network (Internet) layer is connectionless only (IP); transport layer supports both (TCP and UDP) |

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

## 2.8 Switching Techniques (Overview, details in Switching and LANs)
- **Circuit switching:** a dedicated path is reserved for the whole conversation (old telephone).
- **Packet switching:** data is cut into packets, each routed independently (the Internet).

## 2.9 Quick Revision Box
- OSI = 7 layers; TCP/IP = 4 layers. Learn PDU names: bits, frame, packet, segment, data.
- Encapsulation adds headers going down; decapsulation removes them going up.
- L1 hub, L2 switch, L3 router.
- Mesh links = n(n−1)/2.

---

# 3. Physical and Data Link Layers

# Part A: Physical Layer

## 3.1 The Big Idea
The physical layer moves **raw bits** (0s and 1s) from one device to the next as **signals** (electrical, light, radio) over a **medium**.

## 3.2 Analog vs Digital Signals
- **Analog:** continuous waves (voice, radio).
- **Digital:** discrete values (0 and 1).
- **Bandwidth** (in Hz) = range of frequencies a channel can carry. **Data rate** (in bps) = how many bits per second. More bandwidth → higher data rate.
- **Baud rate** = signal changes per second. **Bit rate = baud rate × bits per signal element.**

## 3.3 Transmission Impairments
| Impairment | Meaning |
|------------|---------|
| **Attenuation** | Signal weakens with distance (use repeaters/amplifiers) |
| **Distortion** | Signal shape changes because different frequencies travel at different speeds |
| **Noise** | Unwanted signals: thermal, crosstalk, impulse (lightning, switching) |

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

## 3.5 Transmission Media
### Guided (wired)
| Medium | Description | Notes |
|--------|-------------|-------|
| **Twisted pair (UTP/STP)** | Pairs of twisted copper wires; twisting reduces interference | Cat5e: 1 Gbps, Cat6: up to 10 Gbps (short), max segment **100 m**; RJ-45 connector |
| **Coaxial cable** | Central conductor, insulation, shield | Cable TV, old Ethernet; better shielding than UTP |
| **Optical fibre** | Light pulses in glass; immune to electrical interference, very high bandwidth, long distance | **Single-mode** (laser, very long distance), **multi-mode** (LED, shorter) |

### Unguided (wireless)
Radio waves, microwaves, infrared, satellite.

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

## 3.7 Modulation (Digital → Analog)
To send digital data over analog channels (Wi-Fi, modems), change a carrier wave:
- **ASK:** amplitude shift keying. **FSK:** frequency. **PSK:** phase. **QAM:** amplitude + phase (used in Wi-Fi, cable).

## 3.8 Multiplexing
Sharing one link among many signals.
| Type | How | Analogy |
|------|-----|---------|
| **FDM** | Each signal gets its own frequency band | Radio stations on different frequencies |
| **WDM** | FDM for light (different colours/wavelengths) in fibre | Different coloured lanes in glass |
| **TDM** | Each signal gets a time slot in turn (synchronous) | Taking turns to speak |
| **Statistical TDM** | Slots given only to active users | Open-seat seating, not fixed seats |

## 3.9 Transmission Modes
- **Simplex:** one direction only (keyboard → computer, TV broadcast).
- **Half duplex:** both directions, one at a time (walkie-talkie).
- **Full duplex:** both at once (telephone).
- **Serial** (bit by bit over one wire) vs **parallel** (several bits at once on multiple wires).
- **Synchronous** vs **asynchronous** transmission.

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

## 3.11 Framing Methods
Receiver must know where one frame ends and the next begins.
1. **Character/byte count:** a field tells the frame length. (Fragile: if the count is corrupted, everything breaks.)
2. **Flag bytes with byte stuffing:** a special FLAG byte marks boundaries; if FLAG appears in the data, an **ESC** byte is stuffed before it.
3. **Flag bits with bit stuffing:** flag = `01111110`. Sender **inserts a 0 after every five consecutive 1s** in the data; the receiver removes it.
   - Data `0110111111011` → stuffed: `01101111101011` (after the five 1s, a 0 was inserted).
4. **Physical-layer coding violations.**

## 3.12 Error Detection and Correction
Errors happen due to noise. Types: **single-bit** and **burst** errors.

### (a) Parity Check
- Add **one extra bit** so total number of 1s is even (even parity) or odd (odd parity).
- Detects all **odd** number of bit errors; misses even numbers.
- Example (even parity): data `1011001` has four 1s → parity bit **0** → `10110010`. Data `1011101` has five 1s → parity bit **1**.
- **2D parity** (row and column parity) can detect and correct a single-bit error.

### (b) Checksum (used by IP, TCP, UDP)
1. Divide data into 16-bit words.
2. Add them using **one's complement** addition (wrap the carry around).
3. Take the one's complement of the sum → checksum.
4. Receiver adds everything including the checksum → result should be all 1s (or after complement, 0).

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

### (d) Hamming Distance and Hamming Code
- **Hamming distance** = number of bit positions in which two codewords differ.
- To **detect d** errors you need minimum distance **d + 1**. To **correct d** errors you need **2d + 1**.
- **Hamming code** adds parity bits at positions that are **powers of 2** (1, 2, 4, 8...) so a single-bit error can be located and corrected.
- Number of parity bits *r* needed for *m* data bits: **2ʳ ≥ m + r + 1**. Example: m = 4 → r = 3 → (7,4) Hamming code.

## 3.13 Data Link Flow Control and ARQ (Automatic Repeat reQuest)
Flow control stops a fast sender from drowning a slow receiver. Error control uses ACKs and retransmission.

### Stop-and-Wait
Sender sends **one frame**, waits for ACK, then sends the next. If no ACK arrives before a **timeout**, it resends.
- Simple, but wastes bandwidth on long links (poor utilisation: see *Performance Calculations*).
- *Analogy: reading one SMS and waiting for the reply before sending the next one.*

### Sliding Window Protocols
Send several frames before waiting for ACKs (**pipelining**), improving utilisation. Frames are numbered with *k*-bit sequence numbers.

| Protocol | Sender window | Receiver window | Behaviour on error | Max sender window |
|----------|---------------|------------------|--------------------|-------------------|
| **Go-Back-N (GBN)** | N | 1 (accepts in order only) | Resends the lost frame **and all following** frames; uses cumulative ACKs | **2ᵏ − 1** |
| **Selective Repeat (SR)** | N | N (buffers out-of-order frames) | Resends **only the lost frame** | **2ᵏ⁻¹** |

*Analogy: A teacher dictating a passage. GBN: "You missed line 5? I'll repeat from line 5 onward." SR: "Only line 5 again."*

- GBN: simple receiver, wasteful retransmissions. SR: efficient, more complex (buffer + timers per frame).
- **Piggybacking:** sending ACK inside a data frame going the other way.

## 3.14 Medium Access Control (MAC): Sharing a Channel
When many nodes share one channel, we need rules to avoid collisions. (Analogy: many people talking in one room.)

### Random-Access Protocols
**ALOHA**
- **Pure ALOHA:** send any time; if a collision (no ACK), wait a random time and retry.
  - Vulnerable period = **2T** (T = frame time). Throughput **S = G·e⁻²ᴳ**, max **≈ 18.4 %** at G = 0.5.
- **Slotted ALOHA:** time divided into slots; frames may start only at slot boundaries.
  - Vulnerable period = **T**. Throughput **S = G·e⁻ᴳ**, max **≈ 36.8 %** at G = 1.

**CSMA (Carrier Sense Multiple Access):** "Listen before you talk."
- **1-persistent:** if idle send immediately; if busy keep listening and send as soon as idle.
- **Non-persistent:** if busy, wait a random time before checking again.
- **p-persistent:** if idle, send with probability p (slotted).

**CSMA/CD (Collision Detection)**: used by **classic wired Ethernet (half duplex)**
1. Listen; if idle, transmit.
2. While transmitting, keep listening for a collision.
3. On collision: send a short **jam signal**, stop, then wait a random time using **binary exponential backoff** (after the *n*-th collision pick a random number in 0 … 2ⁿ − 1 slot times).
- **Key rule:** frame transmission time ≥ 2 × propagation delay, so the sender is still transmitting when the collision signal returns. → **minimum frame size = 2 × Tp × Bandwidth.** (Ethernet 10 Mbps: min frame 64 bytes, slot time 51.2 µs.)

**CSMA/CA (Collision Avoidance)**: used by **Wi-Fi** (see *Wireless Networks*).

### Controlled Access
- **Polling:** a master asks each station in turn.
- **Token passing:** a token circulates; only the holder may send (Token Ring).
- **Reservation:** stations book slots first.

### Channelisation
FDMA, TDMA, CDMA (each user gets a code; used in 3G).

## 3.15 Quick Revision Box
- Physical layer = bits, signals, media; Nyquist (noiseless) and Shannon (noisy).
- DLL = framing, MAC addressing, error detection (parity, checksum, CRC), flow control, MAC.
- CRC: append r zeros, divide (XOR), remainder = CRC. Bit stuffing: add 0 after five 1s.
- GBN window ≤ 2ᵏ − 1; SR window ≤ 2ᵏ⁻¹.
- Pure ALOHA max 18.4%, Slotted ALOHA max 36.8%. CSMA/CD: min frame = 2·Tp·B.

---

# 4. Switching and LANs

## 4.1 Switching: Moving Data Through a Network
A big network can't connect every pair of devices directly, so **switches/routers** in between forward the data.

### (a) Circuit Switching
A **dedicated end-to-end path** is set up before data flows (setup → transfer → teardown). Resources are reserved for the whole call.
- ✔ Guaranteed bandwidth and constant delay.
- ✘ Wasteful: the line is idle during silence; setup delay.
- *Analogy: A telephone call. The line is yours until you hang up.*

### (b) Packet Switching
Data is divided into **packets**; each carries a header with addresses. Packets share links and use **store-and-forward**: a router receives the whole packet before forwarding.
- ✔ Efficient use of links (statistical multiplexing), robust.
- ✘ Variable delay (queuing), possible loss/reordering.
- *Analogy: Sending a long book by posting its chapters as separate envelopes; each may take a different route.*

Two flavours:
| Datagram (connectionless) | Virtual Circuit (connection-oriented) |
|---------------------------|----------------------------------------|
| Each packet routed independently using the destination address | A path is set up first; packets carry a short VC number |
| Packets may arrive out of order | Packets arrive in order |
| No setup; IP works this way | Setup needed; ATM, Frame Relay, MPLS |

### (c) Message Switching
The whole message is stored and forwarded at each node (rare today).

## 4.2 Local Area Networks (LANs) and Ethernet
A **LAN** covers a small area (home, office, campus). **Ethernet (IEEE 802.3)** is the dominant wired LAN technology.

### Ethernet Standards
| Name | Speed | Medium |
|------|-------|--------|
| 10BASE-T | 10 Mbps | UTP |
| 100BASE-TX (Fast Ethernet) | 100 Mbps | UTP Cat5 |
| 1000BASE-T (Gigabit) | 1 Gbps | UTP Cat5e/6 |
| 10GBASE-SR/LR | 10 Gbps | Fibre |

### MAC (Physical/Hardware) Address
- **48 bits** (6 bytes), written in hex: `00-1A-2B-3C-4D-5E`.
- First 24 bits = **OUI** (vendor), last 24 bits = device serial.
- Burned into the NIC; flat (no network/host split). Broadcast MAC = `FF-FF-FF-FF-FF-FF`.
- *Analogy: IP address = where you live now (changes when you move); MAC address = your CNIC number (stays with you).*

### Ethernet Frame (IEEE 802.3 / DIX)
```
| Preamble 7B | SFD 1B | Dest MAC 6B | Src MAC 6B | Type/Length 2B | Data 46–1500 B | FCS (CRC-32) 4B |
```
- **Minimum frame = 64 bytes** (header 14 + data 46 + FCS 4), **maximum = 1518 bytes** (excluding preamble/SFD). **MTU = 1500 bytes** of payload.
- If data < 46 bytes → **padding** added.
- Minimum size exists so that CSMA/CD can detect collisions.

### Half-duplex vs Full-duplex
Modern switched Ethernet is **full duplex** → **no collisions and no CSMA/CD needed**.

## 4.3 LAN Devices: Hub, Bridge, Switch
### Hub
Layer-1 repeater: whatever comes in one port is sent to **all** others. **One collision domain, one broadcast domain.** Half-duplex, shares bandwidth, insecure. (Obsolete.)

### Switch
Layer-2 device that forwards frames **only to the destination port** using a **MAC address table (CAM table)**.

**How a switch learns (transparent bridge algorithm):**
1. **Learn:** when a frame arrives, record *source MAC → incoming port* in the table (with an ageing timer).
2. **Forward:** if the destination MAC is in the table → send out only that port.
3. **Flood:** if destination is unknown or broadcast → send out all ports **except** the incoming one.
4. **Filter:** if destination is on the same port as the source → drop (no need to forward).

*Analogy: A receptionist who writes down in a notebook "Ahmed sits in Room 3" whenever he sees Ahmed come from there. Later, mail for Ahmed goes straight to Room 3.*

**Switching methods:**
- **Store-and-forward:** receive whole frame, check CRC, then forward (error-free, higher latency).
- **Cut-through:** begin forwarding after reading the destination MAC (fast, may forward bad frames).
- **Fragment-free:** read first 64 bytes.

### Collision Domain vs Broadcast Domain
| Device | Collision domains | Broadcast domains |
|--------|-------------------|-------------------|
| Hub | 1 (all ports) | 1 |
| Switch | 1 per port | 1 (unless VLANs) |
| Router | 1 per interface | 1 per interface |

**Rule of thumb:** each switch port = one collision domain; each router interface = one broadcast domain. Example: one 8-port switch connected to a hub-free LAN = 8 collision domains but still only 1 broadcast domain; add a router with 2 interfaces and you get 2 broadcast domains.

## 4.4 VLANs (Virtual LANs)
A **VLAN** logically divides one physical switch into **several separate LANs**.
- Each VLAN is its own **broadcast domain**. Devices in different VLANs need a **router** (or L3 switch) to communicate ("router-on-a-stick").
- Benefits: security, smaller broadcast domains, flexible grouping (e.g., Accounts, Teachers, Students) regardless of physical location.
- **IEEE 802.1Q** inserts a **4-byte VLAN tag** into the frame. A **trunk port** carries traffic of many VLANs between switches; an **access port** belongs to one VLAN.

*Analogy: One big office floor divided by partitions into departments; each department has its own announcement system.*

## 4.5 Spanning Tree Protocol (STP, 802.1D)
Redundant links between switches are good for reliability but create **loops**, causing **broadcast storms**. STP **blocks some ports** to build a **loop-free tree**:
1. Elect a **root bridge** (lowest Bridge ID = priority + MAC).
2. Each non-root switch picks a **root port** (best path to root).
3. Each segment picks a **designated port**.
4. All other ports are **blocked** (activated if a link fails).
*Analogy: Road system with many roundabouts: some are closed so traffic doesn't circle forever.*

## 4.6 ARP (Address Resolution Protocol)
The network layer knows the **IP** of the next hop, but the frame needs a **MAC**. ARP maps IP → MAC.
1. Host A wants to reach IP B on the same LAN and checks its **ARP cache**.
2. If missing, it **broadcasts** an *ARP request*: "Who has IP B? Tell A."
3. Host B **unicasts** an *ARP reply* with its MAC.
4. A caches it and sends the frame.

To reach a host on **another network**, A ARPs for the **default gateway's** MAC (not the remote host's).
- **RARP** (reverse) is obsolete (replaced by DHCP). **Gratuitous ARP** announces one's own mapping.

## 4.7 Other LAN Concepts
- **Power over Ethernet (PoE):** power and data over one cable (IP cameras, APs).
- **Link aggregation (802.3ad / LACP):** combine several links into one logical link.
- **Port security:** limit MAC addresses per port.
- **Network Interface Card (NIC):** hardware connecting a device to the LAN.

## 4.8 Quick Revision Box
- Circuit (dedicated) vs packet (shared, store-and-forward); datagram vs VC.
- Ethernet frame 64–1518 bytes; MAC = 48 bits.
- Switch: learn, forward, flood, filter. Each port = collision domain. VLAN = broadcast domain.
- STP removes loops. ARP: IP → MAC (broadcast request, unicast reply).

---

# 5. Wireless Networks

## 5.1 The Big Idea
Wireless networks send data **through the air** using radio waves instead of cables. The air is a **shared, noisy, unreliable medium**, so wireless needs different rules from Ethernet.

### Analogy: A noisy party
At a party everybody shares the same "air". You can't hear well if someone shouts nearby, you can't always tell who else is talking, and you must speak at the right moment.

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

### Architecture
- **Station (STA):** any Wi-Fi device.
- **Access Point (AP):** connects wireless stations to the wired network.
- **BSS (Basic Service Set):** one AP + its stations. **BSSID** = AP's MAC.
- **ESS (Extended Service Set):** several BSSs connected by a distribution system (campus Wi-Fi with roaming). Same **SSID** (network name).
- **Infrastructure mode** (via AP) vs **Ad hoc mode / IBSS** (devices talk directly).
- Wi-Fi frames have up to **4 address fields** (source, destination, transmitter, receiver).

### Joining a network
Scanning (passive: listen for **beacons**, or active: **probe request**) → Authentication → Association with the AP.

## 5.4 CSMA/CA: How Wi-Fi Avoids Collisions
Since a wireless station can't detect collisions while sending, Wi-Fi tries to **avoid** them:
1. **Sense the channel.** If idle for **DIFS** (a short fixed time), start a **random backoff** counter.
2. Countdown decreases only while the channel is idle; when it reaches zero, **transmit**.
3. Receiver replies with an **ACK** after **SIFS** (shorter than DIFS so the ACK gets priority).
4. No ACK → assume collision → double the contention window (**exponential backoff**) and retry.

Inter-frame spaces: **SIFS < PIFS < DIFS** (shorter = higher priority).

### Hidden Terminal Problem
A and C are both in range of B but **cannot hear each other**. Both sense an idle channel and send to B → collision at B.
*Analogy: Two people on opposite sides of a hill both shouting to a friend in the middle.*

**Solution: RTS/CTS handshake**
1. Sender sends **RTS** (Request To Send).
2. Receiver (AP) replies **CTS** (Clear To Send), which **every station in its range hears** and so stays silent for the stated duration (**NAV**, Network Allocation Vector, a virtual carrier sense).
3. Sender sends data → ACK.

### Exposed Terminal Problem
A station refrains from sending because it hears a neighbour's transmission, although its own transmission would not interfere at the intended receiver, a wasted opportunity.

## 5.5 Wi-Fi Security
| Standard | Status |
|----------|--------|
| **WEP** | Broken; never use |
| **WPA** | Interim fix (TKIP); obsolete |
| **WPA2** | AES-CCMP; widely used |
| **WPA3** | Stronger handshake (SAE) protection against password guessing; newest |
- **WPA2-Personal:** shared passphrase (PSK). **WPA2-Enterprise:** per-user login via 802.1X / RADIUS.
- Good practice: strong password, disable WPS, update firmware, hide nothing (hiding SSID isn't real security).

## 5.6 Other Wireless Technologies
| Technology | Range | Use |
|------------|-------|-----|
| **Bluetooth (802.15.1)** | ~10 m | Earbuds, keyboards; forms a **piconet** (1 master + up to 7 active slaves); 2.4 GHz with frequency hopping |
| **Zigbee (802.15.4)** | 10–100 m | Low-power IoT, smart homes |
| **NFC** | ~4 cm | Contactless payment |
| **RFID** | cm–m | Tags, tracking |
| **WiMAX (802.16)** | km | Wireless broadband (largely replaced by LTE) |
| **Satellite** | Global | Remote areas; high latency (GEO ≈ 250+ ms one way) |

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

## 5.8 Spread Spectrum and Modulation Concepts
- **FHSS:** hops between frequencies (Bluetooth).
- **DSSS:** spreads each bit over a wider band using a code (802.11b, CDMA).
- **OFDM:** splits data over many orthogonal subcarriers (Wi-Fi a/g/n/ac/ax, LTE).
- **MIMO:** multiple antennas to increase speed/reliability.

## 5.9 Mobile IP (Brief)
Allows a device to keep its IP while moving between networks: **Home agent** (in home network) forwards packets to the **Foreign agent** / care-of address where the device currently is.

## 5.10 Quick Revision Box
- Wireless = shared and noisy; uses **CSMA/CA** (not CD).
- Hidden terminal → fix with RTS/CTS; NAV = virtual carrier sensing; SIFS < DIFS.
- Wi-Fi: 802.11b/a/g/n/ac/ax; 2.4 GHz channels 1, 6, 11 don't overlap.
- Security: WPA2/WPA3; WEP is broken.
- Bluetooth: piconet; cellular: cells, handoff, 1G→5G.

---

# 6. IPv4 and IPv6

## 6.1 The Big Idea
The **Network layer** delivers packets **end-to-end across many networks**. **IP (Internet Protocol)** is its main protocol: **connectionless, best-effort, unreliable** ("it will try its best, but no guarantees"): like regular postal mail without tracking. Reliability is left to TCP above.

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

## 6.4 ICMP (Internet Control Message Protocol)
Reports **errors and diagnostics** (carried inside IP, protocol 1).
- **Echo request/reply** → `ping` (tests reachability and RTT).
- **Time Exceeded** (TTL reached 0) → used by `traceroute` (it sends packets with TTL = 1, 2, 3... and reads the replies to discover each router).
- **Destination Unreachable**, **Redirect**.

## 6.5 DHCP (Dynamic Host Configuration Protocol)
Automatically gives a device its **IP address, subnet mask, default gateway, and DNS server**. Uses **UDP ports 67 (server) / 68 (client)**.

**DORA process:**
1. **D**iscover: client broadcasts "Is there a DHCP server?"
2. **O**ffer: server offers an address.
3. **R**equest: client asks for that offer.
4. **A**cknowledge: server confirms (with a **lease time**).
*Analogy: Checking into a hotel: you arrive without a room, reception offers one, you accept, they hand over the key for a stay period.*

## 6.6 NAT (Network Address Translation)
Many private devices share **one public IP**. The NAT router rewrites the source address/port of outgoing packets and keeps a **translation table** to reverse it for replies.
- **PAT / NAT overload:** uses **different port numbers** to tell the internal hosts apart (e.g., 192.168.1.5:50000 → 203.0.113.9:40001).
- ✔ Saves public addresses, hides internal hosts.
- ✘ Breaks end-to-end principle, trouble for incoming connections (needs port forwarding) and some protocols.
*Analogy: An office receptionist; callers dial one main number, and the receptionist maps calls to the right desk.*

## 6.7 IPv4 Exhaustion → IPv6
IPv4's 4.3 billion addresses ran out. Solutions: CIDR, NAT, private addressing, and finally **IPv6**.

## 6.8 IPv6
### Address
- **128 bits**, written as **8 groups of 4 hex digits** separated by colons:
  `2001:0db8:0000:0000:0000:ff00:0042:8329`
- Total addresses = 2¹²⁸ ≈ **3.4 × 10³⁸**.

### Shortening rules
1. **Drop leading zeros** in each group: `2001:db8:0:0:0:ff00:42:8329`
2. Replace **one** run of consecutive all-zero groups with `::` (only **once** per address): `2001:db8::ff00:42:8329`
- Loopback: `::1`. Unspecified: `::`.

### Prefix notation
`2001:db8:abcd::/48` means the first 48 bits are the network prefix. A typical LAN subnet is **/64** (64-bit prefix + 64-bit interface ID).

### Address types
| Type | Meaning | Example |
|------|---------|---------|
| **Unicast** | One-to-one | Global unicast `2000::/3` |
| **Link-local** | Valid on the local link only; auto-configured | `fe80::/10` |
| **Unique local** | Private-like | `fc00::/7` |
| **Multicast** | One-to-many | `ff00::/8` |
| **Anycast** | Delivered to the **nearest** of a group | (assigned from unicast space) |
| **No broadcast** in IPv6, replaced by multicast |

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

### Auto-configuration (SLAAC)
A host creates its own address: **network prefix** (learned from the router's Router Advertisement) + **interface ID** (from MAC via EUI-64 or random for privacy).

### Transition from IPv4 to IPv6
1. **Dual stack:** devices run both IPv4 and IPv6.
2. **Tunnelling:** IPv6 packets are wrapped inside IPv4 packets to cross IPv4-only networks.
3. **Translation (NAT64/DNS64):** converts between the two.

## 6.9 Quick Revision Box
- IPv4 header min 20 B; TTL, protocol (6 TCP, 17 UDP, 1 ICMP), MF/DF flags, offset in 8-byte units.
- Fragmentation: reassembled only at destination; data per fragment multiple of 8.
- DHCP = DORA (UDP 67/68). NAT/PAT saves addresses. ICMP = ping/traceroute.
- IPv6 = 128 bits, 40-byte fixed header, no checksum, no router fragmentation, `::` once only.

---

# 7. Routing Protocols

## 7.1 The Big Idea
**Routing** = deciding the **best path** for a packet from source to destination across many routers. **Forwarding** = actually moving a packet from an input port to the right output port using the routing table.

### Analogy: Google Maps
Routing = the map app working out the best route (using road info). Forwarding = you turning at each junction based on that plan.

## 7.2 Routing Table
Each router keeps a table of entries: **destination network/prefix → next hop (and outgoing interface) → metric**.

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

## 7.3 Static vs Dynamic Routing
| Static | Dynamic |
|--------|---------|
| Administrator enters routes manually | Routers exchange information and learn routes automatically |
| No overhead, predictable; doesn't adapt to failures | Adapts to changes; uses CPU/bandwidth; more complex |
| Good for small/stub networks | Good for large networks |

## 7.4 Autonomous Systems and Hierarchy
An **Autonomous System (AS)** = a group of networks under **one administrative control** (an ISP, a university) with a unified routing policy; identified by an **AS number**.
- **IGP (Interior Gateway Protocol)** routes **inside** an AS: RIP, OSPF, EIGRP, IS-IS.
- **EGP (Exterior Gateway Protocol)** routes **between** ASes: **BGP**.
*Analogy: Inside a country, each province plans its roads (IGP); between countries, governments negotiate border crossings (BGP).*

## 7.5 Two Algorithm Families

### (A) Distance Vector Routing (Bellman-Ford)
- Each router tells **only its neighbours** its **whole routing table (distance to every destination)** periodically.
- Router learns "**how far** and in **which direction (vector)**".
- **Update rule:** D_x(y) = min over neighbours v of [ c(x,v) + D_v(y) ].
- *Analogy: "Rumour/gossip routing": you only know what your neighbours tell you. You trust their word.*

**Example:** Router B is directly connected to A (cost 1) and C (cost 3). A announces "I can reach D with cost 4". B calculates cost to D via A = 1 + 4 = **5**. If C announces D with cost 1, via C = 3 + 1 = 4 → better, so B chooses **C** as the next hop for D.

**Problem: Count-to-Infinity.** "Good news travels fast, bad news travels slowly": after a link failure, routers keep bouncing outdated routes between each other, with costs slowly counting upward.
**Fixes:**
- **Split horizon:** don't advertise a route back to the neighbour from which you learned it.
- **Poison reverse:** advertise it back with infinite cost.
- **Hold-down timers, triggered updates.**
- Define a small "infinity" (RIP uses 16).

### RIP (Routing Information Protocol)
- Distance vector, metric = **hop count**, **max 15 hops (16 = unreachable)**.
- Sends full table every **30 seconds** to neighbours (UDP port 520).
- RIPv1 classful, RIPv2 classless (supports CIDR, multicast 224.0.0.9). Simple but slow convergence and only for small networks.

### (B) Link State Routing (Dijkstra)
- Each router discovers its neighbours, measures link costs, and **floods** a **Link State Advertisement (LSA/LSP)** to **all routers** in the area.
- Every router builds the **same complete map (topology database)** and runs **Dijkstra's shortest-path algorithm** itself.
- *Analogy: Everybody gets the same city map, and each person plans their own best route.*
- ✔ Fast convergence, loop-free, scalable. ✘ More memory and CPU.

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

### OSPF (Open Shortest Path First)
- Link-state IGP; metric = **cost** (typically inversely related to bandwidth).
- Runs **directly over IP (protocol 89)**; uses multicast 224.0.0.5 / 224.0.0.6.
- **Hello packets** discover neighbours; **DR/BDR** elected on multi-access LANs.
- **Areas:** network divided into areas around **Area 0 (backbone)** to reduce flooding.
- Supports CIDR/VLSM, authentication, equal-cost multipath.

### Distance Vector vs Link State
| | Distance Vector | Link State |
|--|-----------------|-----------|
| Knowledge | Only neighbours' view ("routing by rumour") | Whole topology |
| Algorithm | Bellman-Ford | Dijkstra |
| Updates | Periodic, to neighbours only | Triggered, flooded to all |
| Convergence | Slow; count-to-infinity | Fast |
| Resources | Light | Heavy |
| Examples | RIP, (EIGRP: advanced DV) | OSPF, IS-IS |

## 7.6 BGP (Border Gateway Protocol)
The protocol that **glues the Internet together** by exchanging reachability between ASes.
- **Path-vector** protocol: advertises the **full AS path** (list of ASes) to a prefix, which prevents loops (a router rejects a path containing its own AS).
- Runs over **TCP port 179**.
- **Policy-based**, not simply shortest-path: business relationships (customer/provider/peer) decide what to advertise and prefer.
- **eBGP** (between ASes) and **iBGP** (inside an AS).
- Key attributes: AS-PATH, NEXT-HOP, LOCAL-PREF, MED.
*Analogy: Airlines sharing flight connections: each says "I can get you to X via these airports", and routes are picked by business deals, not only distance.*

## 7.7 Other Routing Concepts
- **Convergence:** time for all routers to agree on the new network state after a change.
- **Metric:** hop count, bandwidth, delay, cost, load, reliability.
- **Administrative distance:** trust ranking between sources of routes (e.g., connected 0, static 1, OSPF 110, RIP 120).
- **Multicast routing** (PIM), **hierarchical routing**, **broadcast** (flooding, reverse path forwarding).

## 7.8 Quick Revision Box
- Routing = choose path; forwarding = move packet. Longest prefix match.
- DV (Bellman-Ford, RIP, count-to-infinity, split horizon); LS (Dijkstra, OSPF, flooding).
- RIP: hops, max 15, 30 s. OSPF: cost, areas, protocol 89. BGP: path vector, TCP 179, between ASes.

---

# 8. TCP and UDP

## 8.1 The Big Idea
The **Transport layer** provides **process-to-process (end-to-end) communication**. IP gets data to the right *computer*; the transport layer gets it to the right *application* on that computer using **port numbers**.

### Analogy: An apartment building
- **IP address** = the building's street address.
- **Port number** = the flat number.
- Mail first reaches the building (IP), then the right flat (port).

## 8.2 Ports and Sockets
- **Port:** 16-bit number (0–65,535).
  - **Well-known:** 0–1023 (HTTP 80, HTTPS 443, FTP 21, SSH 22, SMTP 25, DNS 53...)
  - **Registered:** 1024–49151
  - **Dynamic/ephemeral:** 49152–65535 (clients pick one for each connection)
- **Socket** = **IP address + port number** (e.g., 192.168.1.5:50000). A TCP connection is uniquely identified by the **4-tuple (src IP, src port, dst IP, dst port)**.
- **Multiplexing** (many apps → one network stream) and **demultiplexing** (deliver to the right app).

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
### Uses
DNS queries, DHCP, VoIP, video calls and live streaming, online gaming, TFTP, SNMP, NTP, QUIC (HTTP/3). Good where **speed matters more than perfection**, or small request/reply messages.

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

**Example of sequence/ack numbers:** A sends a segment with seq = 5000 carrying 1000 bytes. B replies **ACK = 6000** ("I have bytes up to 5999 and expect 6000 next").

**MSS (Maximum Segment Size)** = MTU − IP header − TCP header = 1500 − 20 − 20 = **1460 bytes** typically.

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

## 8.7 Reliable Delivery in TCP
1. Receiver sends **cumulative ACKs**.
2. Sender starts a **retransmission timer (RTO)** per segment/window. If no ACK before timeout → **retransmit**.
3. **Fast retransmit:** if the sender gets **3 duplicate ACKs**, it retransmits the missing segment immediately without waiting for the timeout.
4. Out-of-order segments are buffered at the receiver and reordered.

### RTT estimation and timeout
- **EstimatedRTT = (1 − α)·EstimatedRTT + α·SampleRTT**, α = 0.125
- **DevRTT = (1 − β)·DevRTT + β·|SampleRTT − EstimatedRTT|**, β = 0.25
- **RTO = EstimatedRTT + 4 × DevRTT**
- **Karn's algorithm:** don't take RTT samples from retransmitted segments.
- RTO doubles after each timeout (exponential backoff).

### Selective ACK (SACK)
An option that lets the receiver report non-contiguous blocks received so the sender resends only what is missing.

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

## 8.9 Quick Revision Box
- Port = process address; socket = IP + port; TCP connection = 4-tuple.
- UDP header 8 B; TCP header 20–60 B.
- 3-way handshake: SYN → SYN+ACK → ACK. Close: FIN/ACK each way, TIME_WAIT.
- ACK number = next byte expected. RTO = EstRTT + 4·DevRTT. 3 dup-ACKs → fast retransmit.

---

# 9. Flow and Congestion Control

## 9.1 Two Different Problems
| | Flow Control | Congestion Control |
|--|--------------|--------------------|
| **Problem** | A fast sender may overwhelm a slow **receiver** | Too many senders overwhelm the **network** (routers' queues) |
| **Who is protected** | The receiver | The network |
| **Mechanism** | Receiver advertises a window (**rwnd**) | Sender maintains a congestion window (**cwnd**) |
| **Scope** | End-to-end between two hosts | Whole-network, all flows |

### Analogy
- **Flow control:** You are pouring water into a bottle with a narrow neck: you pour at the speed the bottle can take (receiver's capacity).
- **Congestion control:** Many cars entering a motorway at once; if every driver floors it, a traffic jam builds up and everybody slows. Drivers must ease off when the road is jammed.

## 9.2 Flow Control: Sliding Window and rwnd
- The receiver puts its free buffer space in the **Window** field of every ACK: **rwnd = RcvBuffer − (LastByteRcvd − LastByteRead)**.
- The sender keeps **LastByteSent − LastByteAcked ≤ rwnd**.
- If **rwnd = 0**, the sender stops, but periodically sends a **1-byte probe** (persist timer) so it learns when space opens.
- **Sliding window:** the window "slides" forward as ACKs arrive, allowing continuous transmission (pipelining).

### Silly Window Syndrome
Tiny windows lead to tiny segments (20+ byte header with 1 byte of data = hugely inefficient).
- **Receiver side (Clark's solution):** don't advertise a tiny window; wait until a decent amount of space (e.g., min(MSS, half the buffer)) is free.
- **Sender side (Nagle's algorithm):** if there's unacknowledged data, buffer small writes until the ACK arrives or a full MSS is ready.

## 9.3 Congestion: What and Why
**Congestion** = too much traffic for the network to handle → long queues → **delay increases** and **packets are dropped** → retransmissions add even more load → **congestion collapse**.

Signals of congestion TCP uses: **packet loss** (timeout or 3 duplicate ACKs) (and sometimes delay or ECN marks).

**Sender window = min(rwnd, cwnd)** — the sender obeys both limits.

## 9.4 TCP Congestion Control Algorithm
Key variables: **cwnd** (congestion window), **ssthresh** (slow-start threshold), **MSS**.

### Phase 1: Slow Start
- Start: **cwnd = 1 MSS**.
- For every ACK received, cwnd increases by 1 MSS → **cwnd doubles each RTT** (exponential growth).
- Continues until **cwnd ≥ ssthresh** → move to congestion avoidance (or until loss).
- It's called "slow" only because it starts small; growth is actually exponential.
*Analogy: A new driver on a motorway starts slowly and keeps speeding up as long as the road looks clear.*

### Phase 2: Congestion Avoidance (Additive Increase)
- When cwnd ≥ ssthresh, grow **linearly: +1 MSS per RTT** (cwnd += MSS × MSS/cwnd per ACK).

### Phase 3: Reacting to Loss (Multiplicative Decrease)
| Event | TCP **Tahoe** | TCP **Reno** |
|-------|---------------|--------------|
| **Timeout** (severe congestion) | ssthresh = cwnd/2; **cwnd = 1**; slow start | Same |
| **3 duplicate ACKs** (mild congestion) | ssthresh = cwnd/2; **cwnd = 1**; slow start | ssthresh = cwnd/2; **cwnd = ssthresh (+3 MSS)**; **fast recovery** → then congestion avoidance (linear) |

- **Fast retransmit:** retransmit the lost segment after 3 dup-ACKs, without waiting for the timer.
- **Fast recovery** (Reno): don't fall to 1; keep sending since dup ACKs show packets are still flowing.
- Newer variants: **NewReno, CUBIC (Linux default), BBR (Google)**, **Vegas** (delay-based).

### AIMD
**Additive Increase, Multiplicative Decrease**: +1 per RTT, halve on loss → produces the famous **sawtooth** pattern of cwnd and gives **fairness** between competing flows.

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

## 9.5 Average TCP Throughput (Approximation)
If the window oscillates between W/2 and W (in MSS) per RTT:
- **Average throughput ≈ (3/4) × W × MSS / RTT.**
- With loss rate *p*: **throughput ≈ (1.22 × MSS) / (RTT × √p)** (the "square-root law").
Higher RTT or higher loss → lower TCP throughput.

## 9.6 Network-Assisted Congestion Control
- **Drop-tail queues:** routers drop packets when the buffer is full.
- **RED (Random Early Detection):** routers randomly drop/mark packets *before* the queue is full to warn senders early.
- **ECN (Explicit Congestion Notification):** routers mark packets (set bits in the IP header) instead of dropping, and the receiver echoes it to the sender.
- **Traffic shaping/policing:** **Leaky bucket** (smooth output at constant rate) and **Token bucket** (allows controlled bursts).

*Analogy: Leaky bucket = a bucket with a small hole; water leaves at a constant rate however fast you pour. Token bucket = you collect tokens at a steady rate and spend one per packet; saved tokens allow short bursts.*

## 9.7 Quick Revision Box
- Flow control protects the **receiver** (rwnd); congestion control protects the **network** (cwnd).
- Send window = min(rwnd, cwnd).
- Slow start (exponential) → congestion avoidance (+1/RTT). Timeout: ssthresh = cwnd/2, cwnd = 1. 3 dup ACKs in Reno: cwnd = ssthresh.
- AIMD; Nagle; RED; ECN; leaky/token bucket.

---

# 10. Application Layer Protocols

## 10.1 The Big Idea
The application layer is where **network applications** live: web browsing, email, file transfer, name lookups. It defines **message formats, rules and timing** used by application programs. Apps rely on transport (TCP/UDP) via **sockets**.

### Architectures
- **Client-Server:** an always-on server serves many clients (web, email). *Restaurant: one kitchen, many customers.*
- **Peer-to-Peer (P2P):** every device is both client and server (BitTorrent). Scales well, harder to manage.
- **Hybrid:** central directory + P2P transfer.

### What an application needs from transport
Reliability (data loss tolerance), throughput, timing (delay), security. File transfer/email/web need **reliability (TCP)**; real-time voice/video tolerate loss but need low delay (**UDP**).

## 10.2 HTTP (HyperText Transfer Protocol), the Web
- **Port 80** (HTTPS = **443**). Runs over **TCP**. **Client-server, request/response, stateless** (server doesn't remember previous requests).
- A web page = **base HTML file + referenced objects** (images, CSS, JS), each addressed by a **URL**: `https://www.example.com:443/path/page.html?id=5#top` → scheme, host, port, path, query, fragment.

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

### Methods
| Method | Use |
|--------|-----|
| **GET** | Retrieve a resource |
| **POST** | Send data to the server (forms) |
| **PUT** | Upload/replace a resource |
| **DELETE** | Remove a resource |
| **HEAD** | Like GET but only headers |
| OPTIONS, PATCH | Others |

### Status Codes
| Range | Meaning | Examples |
|-------|---------|----------|
| **1xx** | Informational | 100 Continue |
| **2xx** | Success | **200 OK**, 201 Created |
| **3xx** | Redirection | **301 Moved Permanently**, 302 Found, **304 Not Modified** |
| **4xx** | Client error | **400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found** |
| **5xx** | Server error | **500 Internal Server Error**, 502 Bad Gateway, **503 Service Unavailable** |

### Non-persistent vs Persistent
- **Non-persistent (HTTP/1.0):** a new TCP connection for **each** object. Time per object ≈ **2 RTT + transmission time** (1 RTT for handshake, 1 RTT for request/response).
- **Persistent (HTTP/1.1, default):** the connection stays open for many requests; **pipelining** possible.
- **HTTP/2:** multiplexing many streams on one connection, header compression. **HTTP/3:** runs over **QUIC (UDP)**, lower latency.

### Cookies
Because HTTP is stateless, the server sends a `Set-Cookie` header with an ID; the browser sends the cookie back with later requests, enabling **login sessions, shopping carts, tracking**.

### Web Caching / Proxy
A **proxy/cache** stores copies of frequently requested pages to reduce delay and traffic. **Conditional GET** (`If-Modified-Since`) → server answers `304 Not Modified` if unchanged. **CDNs** (Content Delivery Networks) place copies of content near users.

### HTTPS
HTTP + **TLS/SSL** encryption: provides **confidentiality, integrity, and server authentication** (via digital certificates). The lock icon in the browser.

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

## 10.5 FTP (File Transfer Protocol)
- Uses **two TCP connections**:
  - **Control connection: port 21** (commands such as `USER`, `PASS`, `LIST`, `RETR`, `STOR`); stays open during the session ("**out-of-band**" control).
  - **Data connection: port 20** (active mode), opened for each file transfer.
- **Active mode:** server initiates the data connection back to the client. **Passive mode:** client initiates both (works through firewalls/NAT).
- Not encrypted → use **SFTP** (over SSH, port 22) or **FTPS**.
- **TFTP:** simple, UDP port 69.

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

## 10.7 Socket Programming (Concept)
A **socket** is the doorway between an application and the network.
- **UDP socket:** `sendto()` / `recvfrom()`; no connection.
- **TCP socket (server):** `socket() → bind() → listen() → accept() → recv()/send() → close()`. **Client:** `socket() → connect() → send()/recv() → close()`.
- The server's **welcoming socket** accepts requests and creates a **new connection socket** per client.

## 10.8 Other Applications
- **P2P (BitTorrent):** files split into chunks, peers exchange chunks (rarest-first, tit-for-tat).
- **Streaming (DASH):** video split into short chunks at different qualities; the player picks based on bandwidth.
- **VoIP / Video conferencing:** RTP over UDP, SIP for signalling.
- **REST APIs / JSON** over HTTP.
- **VPN, proxies, firewalls.**

## 10.9 Quick Revision Box
- HTTP: stateless, TCP 80; 200/301/304/404/500; cookies add state; HTTPS = HTTP + TLS (443).
- DNS: name → IP, hierarchical (root → TLD → authoritative), recursive vs iterative, A/AAAA/CNAME/MX/NS/PTR.
- Email: SMTP pushes (25), POP3 downloads (110), IMAP syncs (143).
- FTP: control 21, data 20. SSH 22 (secure), Telnet 23 (insecure).

---

# 11. Performance Calculations

## 11.1 Basic Terms
| Term | Meaning |
|------|---------|
| **Bandwidth** | Maximum capacity of a link (bits/second) |
| **Throughput** | Actual data rate achieved (always ≤ bandwidth) |
| **Latency (delay)** | Time for a bit/packet to travel from source to destination |
| **Jitter** | Variation in delay |
| **Packet loss** | Fraction of packets that don't arrive |
| **Goodput** | Useful application data per second (excludes headers/retransmissions) |

*Analogy (water pipe): Bandwidth = pipe width; latency = pipe length (time for the first drop to arrive); throughput = water actually flowing.*

### Unit conversions (be careful!)
- **Networking:** 1 Kbps = 10³ bps; 1 Mbps = 10⁶ bps; 1 Gbps = 10⁹ bps (powers of **10**).
- **Storage:** 1 KB = 2¹⁰ = 1024 bytes (powers of **2**), unless the question says 1 KB = 1000 B.
- **1 byte = 8 bits.** 1 ms = 10⁻³ s; 1 µs = 10⁻⁶ s.

## 11.2 The Four Delays at a Node
**Total nodal delay = d_proc + d_queue + d_trans + d_prop**

| Delay | Formula | Meaning |
|-------|---------|---------|
| **Processing** | (given) | Examining header, checking errors, choosing output link (µs) |
| **Queuing** | (depends on traffic) | Waiting in the buffer |
| **Transmission** | **L / R** | Time to push all bits onto the link (L = packet length in bits, R = bandwidth in bps) |
| **Propagation** | **d / s** | Time for a bit to travel across the link (d = distance, s = propagation speed) |

- Typical propagation speed: **2 × 10⁸ m/s** in copper/fibre, **3 × 10⁸ m/s** in air/vacuum.
- *Analogy: a convoy of cars on a highway. Transmission delay = time for the toll booth to let the whole convoy (all cars) through; propagation delay = time for a car to drive along the highway after passing the booth.*

### Queuing delay and traffic intensity
**Traffic intensity = L·a / R** (a = average packet arrival rate). If it is **> 1**, the queue grows without bound; as it approaches 1, delay rises sharply. Design so it's well below 1.

### Worked Example 1: Total delay
Packet = 1500 bytes, link = 10 Mbps, distance = 2000 km, speed = 2 × 10⁸ m/s. (Ignore processing/queuing.)
- L = 1500 × 8 = 12,000 bits
- Transmission = 12,000 / 10⁷ = **1.2 ms**
- Propagation = 2 × 10⁶ m / 2 × 10⁸ = **10 ms**
- Total = **11.2 ms**

### Worked Example 2: File download time
File = 10 MB (taking 1 MB = 10⁶ B), link = 8 Mbps.
Time = 10 × 10⁶ × 8 / (8 × 10⁶) = **10 s** (plus propagation delay).

## 11.3 Store-and-Forward over Multiple Links
A packet must be **completely received** by a router before it is forwarded.

**One packet over N links** (each link rate R, ignore propagation): **delay = N × L/R**.

**P packets (equal size) over N links:** **delay = (N + P − 1) × L/R** (pipelining).

### Worked Example 3: Why splitting into packets helps
A message of 8000 bits crosses **3 links** (2 routers), each 1 Mbps.
- **As one packet:** 3 × (8000/10⁶) = 3 × 8 ms = **24 ms**
- **Split into 4 packets of 2000 bits:** each packet takes 2 ms per link. Total = (3 + 4 − 1) × 2 ms = **12 ms**
*Analogy: moving a pile of bricks: passing them one brick at a time down a human chain is faster than moving the whole pile together.*

**Bottleneck/throughput:** end-to-end throughput = **min(R₁, R₂, ..., Rₙ)** (the slowest link).
Example: links 10 Mbps, 2 Mbps, 100 Mbps → throughput ≤ **2 Mbps**.

## 11.4 Bandwidth-Delay Product (BDP)
**BDP = Bandwidth × Delay** = the number of bits that can be "in flight" on the link (the volume of the pipe).
- Using **RTT**, BDP = the window size needed to **keep the pipe full**.

### Worked Example 4
Link = 100 Mbps, RTT = 40 ms → BDP = 100 × 10⁶ × 0.04 = 4 × 10⁶ bits = **500,000 bytes ≈ 488 KB**.
So to fully use the link, the TCP window should be at least ~500 KB. With the old 64 KB maximum window (no scaling), throughput would be limited (see 11.7).

## 11.5 Stop-and-Wait Performance
Let **Tt = L/R** (transmission time of a frame) and **Tp** = propagation delay.
Define **a = Tp / Tt**.

- Time per cycle (send one frame, get ACK; ignoring ACK transmission & processing) = **Tt + 2·Tp**.
- **Utilisation (efficiency) = Tt / (Tt + 2Tp) = 1 / (1 + 2a)**
- **Throughput = Efficiency × Bandwidth** (or = L / (Tt + 2Tp)).

### Worked Example 5
Tt = 1 ms, Tp = 9 ms → a = 9.
Efficiency = 1 / (1 + 18) = 1/19 ≈ **5.26 %**. On a 10 Mbps link → effective throughput ≈ **0.526 Mbps**.
(The sender is idle ~95% of the time!)

## 11.6 Sliding Window Performance (GBN / SR)
With window size **N** frames:
- **Efficiency = N / (1 + 2a)** (if N < 1 + 2a), otherwise **100 % (capped at 1)**.
- **Window needed to reach 100 % = 1 + 2a** frames. (= BDP in frames.)

### Worked Example 6 (continuing a = 9)
- 1 + 2a = 19 → need **N ≥ 19** frames for full utilisation.
- If N = 7: efficiency = 7/19 ≈ **36.8 %**.
- **Sequence number bits:**
  - **GBN:** need sequence numbers ≥ N + 1 → 2ᵏ ≥ 20 → **k = 5 bits** (max window = 2ᵏ − 1 = 31).
  - **SR:** need 2ᵏ ≥ 2N = 38 → **k = 6 bits** (max window = 2ᵏ⁻¹ = 32).

## 11.7 TCP Throughput and Window Size
**Throughput ≤ Window / RTT** (maximum when window-limited).
- Window = 64 KB = 65,536 B, RTT = 100 ms → throughput ≤ 65,536 × 8 / 0.1 = **5.24 Mbps** (even on a 1 Gbps link!). This is why **window scaling** and large windows are needed on high BDP ("long fat") networks.
- **Link utilisation = (Window / RTT) / Bandwidth**, capped at 100%.

## 11.8 Ethernet / CSMA-CD Calculations
- **Minimum frame length (bits) = 2 × Tp × Bandwidth.**
- Example: 10 Mbps Ethernet with round-trip (slot) time 51.2 µs → min frame = 51.2 × 10⁻⁶ × 10 × 10⁶ = **512 bits = 64 bytes** ✔.
- **Maximum cable length** ≈ (min frame / bandwidth) × speed / 2.
  Example: min frame 512 bits at 10 Mbps → Tt = 51.2 µs; max one-way distance = (Tt/2) × v = 25.6 µs × 2 × 10⁸ m/s ≈ **5.1 km** (theoretical; real standards allow much less, with repeater delays).
- **Efficiency of CSMA/CD ≈ 1 / (1 + 6.44a)** (a = Tp/Tt, with the textbook's contention analysis).
- **Frame (header) efficiency = payload / (payload + header + trailer)**. Ethernet with 1500 B payload, 18 B overhead → 1500/1518 ≈ **98.8 %**; with min payload 46 B → 46/64 = 71.9 %.

## 11.9 ALOHA Throughput
- **Pure ALOHA:** S = G·e⁻²ᴳ, max **0.184 (18.4 %)** at G = 0.5.
- **Slotted ALOHA:** S = G·e⁻ᴳ, max **0.368 (36.8 %)** at G = 1.
(G = average number of frame transmissions attempted per frame time.)
Example: Slotted ALOHA, G = 1 on a 1 Mbps channel → throughput = 0.368 Mbps.

## 11.10 Channel Capacity Formulas (Recap from Physical and Data Link Layers)
- **Nyquist:** max bit rate = 2·B·log₂(L).
- **Shannon:** C = B·log₂(1 + SNR); SNR(dB) = 10·log₁₀(SNR).
- Example: B = 1 MHz, SNR = 63 → C = 10⁶ × log₂(64) = **6 Mbps**; to achieve it, with Nyquist: 6×10⁶ = 2×10⁶×log₂(L) → log₂ L = 3 → **L = 8 levels**.

## 11.11 Subnet and Address Calculations (Recap from IP Addressing and Subnetting)
- Usable hosts = 2ʰ − 2; subnets = 2ᵇ.
- Network = IP AND mask; broadcast = network + (block size − 1).

## 11.12 Other Handy Calculations
- **Mesh links:** n(n−1)/2.
- **Fragmentation:** data per fragment multiple of 8; offset = (bytes before)/8.
- **TCP RTO:** EstRTT + 4·DevRTT. **EstRTT_new = 0.875·EstRTT + 0.125·Sample.**
  - Example: EstRTT = 100 ms, Sample = 140 ms → new Est = 0.875×100 + 0.125×140 = 87.5 + 17.5 = **105 ms**. DevRTT old = 20 → new = 0.75×20 + 0.25×|140 − 100| = 15 + 10 = **25 ms**. RTO = 105 + 4×25 = **205 ms**.
  *(Note: the textbook formula uses the old EstimatedRTT for the deviation; either order is acceptable if the question states it.)*
- **Mean time for a full download (non-persistent HTTP):** per object ≈ 2·RTT + L/R; with a base page and *m* objects (no parallelism): (m + 1) × (2·RTT + transmission times).
- **Utilisation / Efficiency** = useful time / total time.

## 11.13 Quick Revision Box
- Total delay = processing + queuing + **L/R** + **d/s**.
- P packets over N links (store & forward): (N + P − 1) × L/R. Throughput = bottleneck link.
- BDP = bandwidth × RTT.
- Stop-and-wait: 1/(1 + 2a). Sliding window: N/(1 + 2a); window for 100% = 1 + 2a.
- GBN: 2ᵏ ≥ N + 1. SR: 2ᵏ ≥ 2N.
- TCP throughput ≤ window/RTT.
- Min Ethernet frame = 2·Tp·B.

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
