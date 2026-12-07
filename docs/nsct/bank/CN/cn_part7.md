# EchoLens NSCT Prep: Core Bank CN, Part 7 (Wave 1): subtopic 7

**Course:** Computer Networks (CN)
**Wave:** 1
**Holds:** new items for subtopic 7 (Transport layer: TCP, UDP, flow and congestion control, throughput)
**Seeding:** upsert by `item_id`, `set_type = 'bank'`, `wave = 1`.

## Self-check

- **Items in this part:** 33, from `0399` to `0431` with no gaps, all in subtopic 7.
- **Style:** 0 em dashes, 0 banned phrases, 0 code blocks over 15 lines (2 code blocks in this part), 0 long keys (no key is more than 15% longer than the longest distractor).
- **Running totals, wave 1 so far (existing B items + new items in parts 2 to 7):**

| Subtopic | U | Ap | An | E | Wave 1 so far (B + new) | Wave 1 plan | Whole bank target (U, Ap, An, E) |
|---|---|---|---|---|---|---|---|
| 1 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 32, 28 (144) |
| 2 | 12 | 13 | 10 | 8 | 43 | 43 | 40, 44, 32, 28 (144) |
| 3 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 31, 29 (144) |
| 4 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 31, 29 (144) |
| 5 | 12 | 13 | 9 | 9 | 43 | 43 | 40, 44, 31, 29 (144) |
| 6 | 12 | 13 | 10 | 9 | 44 | 44 | 40, 44, 31, 29 (144) |
| 7 | 12 | 14 | 9 | 8 | 43 | 43 | 40, 43, 31, 29 (143) |

- Each subtopic's level split matches its wave 1 plan in Part 1, and all its items are used in the Part 9 rosters.

---

#### EL-I-CN-07-0399
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** UDP header
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** Why does UDP add less overhead to each packet than TCP?

**A.** It sends no port numbers at all
**B.** It compresses the data in every datagram
**C.** It uses IPv6 addresses only
**D.** Its header is 8 bytes, not 20 or more

**Answer:** D

**Explanation:** A UDP header has just four fields: source port, destination port, length and checksum. TCP's header holds sequence numbers, ACKs, window size and flags, which is why it is at least 20 bytes.

**Why the other options are wrong:**
- **A.** UDP headers include source and destination ports.
- **B.** UDP does no compression.
- **C.** UDP works over IPv4 and IPv6.

---

#### EL-I-CN-07-0400
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Multiplexing
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A laptop runs a browser, an email app and a music stream at the same time over one IP address. How does the transport layer deliver each arriving segment to the right app?

**A.** By the MAC address of each app
**B.** By the order in which apps were opened
**C.** By the IP address of each app
**D.** By the destination port in the segment

**Answer:** D

**Explanation:** Each app's socket is bound to a port. The transport layer reads the port numbers in each segment and hands it to the matching socket. This is called demultiplexing.

**Why the other options are wrong:**
- **A.** Apps do not have MAC addresses.
- **B.** Order of launch plays no part in delivery.
- **C.** All the apps share one IP address.

---

#### EL-I-CN-07-0401
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** TIME WAIT
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** After closing a TCP connection, the side that closed first waits for a short period before fully releasing it. Why?

**A.** To resend the last ACK and let old segments die
**B.** To keep the connection open for reuse later
**C.** To encrypt the final ACK before sending it
**D.** To wait for the other side to reboot fully

**Answer:** A

**Explanation:** If the final ACK is lost, the other side resends its FIN, and the waiting side can ACK it again. The wait also lets delayed segments from the old connection die out, so they are not mistaken for a new connection on the same ports.

**Why the other options are wrong:**
- **B.** The connection is closing, not being kept.
- **C.** Encryption is not part of closing.
- **D.** No reboot is involved.

---

#### EL-I-CN-07-0402
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Connection refused
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A client tries to open a TCP connection to port 8080 on a server where no program is listening on that port. What does the server normally send back?

**A.** A SYN ACK, then silence
**B.** A FIN to close the connection politely
**C.** A segment with the RST flag set
**D.** An ICMP time exceeded message

**Answer:** C

**Explanation:** With no listening socket on the port, the server's TCP replies with a reset. The client reports "connection refused". If a firewall silently drops the SYN instead, the client sees a timeout.

**Why the other options are wrong:**
- **A.** Nothing is listening, so no handshake can start.
- **B.** FIN closes an open connection.
- **D.** That is sent when TTL runs out.

---

#### EL-I-CN-07-0403
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Receive window
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** Each TCP segment from a receiver carries a window field. What does this field tell the sender?

**A.** How many more bytes the receiver can take
**B.** How many routers lie on the whole path
**C.** The sender's congestion window
**D.** How many bytes have been lost so far

**Answer:** A

**Explanation:** The advertised receive window reports the free space in the receiver's buffer. The sender must not have more unacknowledged data in flight than this, which is flow control.

**Why the other options are wrong:**
- **B.** TCP does not count routers.
- **C.** The congestion window is kept by the sender itself.
- **D.** Losses are signalled with ACKs, not the window field.

---

#### EL-I-CN-07-0404
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Byte streams
- **Level:** Understand
- **GA:** GA2
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** A client calls send() twice with 100 bytes each over TCP. The server's first recv() returns all 200 bytes at once. Why?

**A.** TCP is a byte stream and keeps no message boundaries
**B.** TCP joins messages only when the network is idle
**C.** The server dropped the first send by mistake
**D.** UDP was used instead of TCP by accident

**Answer:** A

**Explanation:** TCP delivers an ordered stream of bytes, not separate messages. Reads may return part of a send or several sends together, so applications must mark message boundaries themselves, for example with a length prefix.

**Why the other options are wrong:**
- **B.** Joining can happen at any time.
- **C.** All 200 bytes arrived.
- **D.** UDP would keep the two datagrams separate.

---

#### EL-I-CN-07-0405
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Fast retransmit
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A TCP sender receives three duplicate ACKs for the same sequence number. What does fast retransmit do?

**A.** Resends the missing segment before its timeout
**B.** Closes the whole connection at once
**C.** Waits for the full timeout before acting
**D.** Resends every segment in the window

**Answer:** A

**Explanation:** Duplicate ACKs show later segments are arriving, so one segment is probably missing. Resending it at once avoids waiting for a long timeout.

**Why the other options are wrong:**
- **B.** A single loss does not close the connection.
- **C.** That is what fast retransmit avoids.
- **D.** Only the missing segment is resent.

---

#### EL-I-CN-07-0406
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Ephemeral ports
- **Level:** Understand
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A browser opens a connection to a web server on port 443. Which source port does the browser's side normally use?

**A.** A temporary high port chosen by the OS
**B.** Port 443, the same as the server side
**C.** Port 80, the plain HTTP port
**D.** Port 0, which means any port

**Answer:** A

**Explanation:** Clients get an ephemeral port, usually from the high range, for each connection. This lets many connections from one host to the same server stay separate.

**Why the other options are wrong:**
- **B.** The client side does not use the service port.
- **C.** 80 is a server port for plain HTTP.
- **D.** Port 0 is not used on the wire.

---

#### EL-I-CN-07-0407
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Handshake numbers
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A client starts a TCP connection with a SYN whose sequence number is 4,000. What acknowledgement number does the server's SYN ACK carry?

**A.** 4,000
**B.** 0
**C.** 4,001
**D.** 1

**Answer:** C

**Explanation:** A SYN counts as one byte in sequence space. The server acknowledges it by asking for the next number, 4,001.

**Why the other options are wrong:**
- **A.** The SYN itself uses up one sequence number.
- **B.** The server must acknowledge the client's SYN.
- **D.** The ACK refers to the client's numbers, not a fresh start.

---

#### EL-I-CN-07-0408
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Window limited throughput
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** A TCP connection between Islamabad and Karachi has a fixed window of 32,000 bytes and a round trip time of 40 ms. What is its maximum throughput?

**A.** 0.8 Mbps
**B.** 64 Mbps
**C.** 3.2 Mbps
**D.** 6.4 Mbps

**Answer:** D

**Explanation:** At most one window is sent per round trip. 32,000 × 8 = 256,000 bits per 0.04 s = 6,400,000 bps = 6.4 Mbps.

**Why the other options are wrong:**
- **A.** This forgets to convert bytes to bits.
- **B.** This divides by 4 ms instead of 40 ms.
- **C.** This uses an 80 ms round trip time.

---

#### EL-I-CN-07-0409
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Sizing the window
- **Level:** Apply
- **GA:** GA2
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A backup job runs over a 50 Mbps path with an 80 ms round trip time. What TCP window, in bytes, is needed to keep the path full?

**A.** 4,000,000 bytes
**B.** 250,000 bytes
**C.** 500,000 bytes
**D.** 62,500 bytes

**Answer:** C

**Explanation:** Bandwidth × RTT = 50 × 10⁶ × 0.08 = 4 × 10⁶ bits = 500,000 bytes. A smaller window leaves the path idle while waiting for ACKs.

**Why the other options are wrong:**
- **A.** That is the bandwidth delay product in bits, not bytes.
- **B.** This uses the one way delay, not the round trip.
- **D.** This uses 10 ms instead of 80 ms.

---

#### EL-I-CN-07-0410
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Slow start and avoidance
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** A TCP connection starts with a congestion window of 1 segment and a threshold of 8. It doubles each round trip in slow start, then adds 1 per round trip. With no losses, what is the window at the start of the 6th round trip?

**A.** 32 segments
**B.** 16 segments
**C.** 10 segments
**D.** 9 segments

**Answer:** C

**Explanation:** The window at the start of rounds 1 to 4 is 1, 2, 4 and 8; at 8 it reaches the threshold. Then it grows by 1: 9 in round 5 and 10 in round 6.

**Why the other options are wrong:**
- **A.** This keeps doubling past the threshold.
- **B.** Growth turns linear once the threshold is reached.
- **D.** That is the window at the start of the 5th round trip.

---

#### EL-I-CN-07-0411
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Selective Repeat window
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A Selective Repeat protocol uses 3 bit sequence numbers (0 to 7). What is the largest window that avoids confusing old and new frames?

**A.** 7
**B.** 4
**C.** 8
**D.** 3

**Answer:** B

**Explanation:** For Selective Repeat, the window can be at most half the sequence space: 2³ ÷ 2 = 4. Go Back N allows 2³ − 1 = 7.

**Why the other options are wrong:**
- **A.** That is the Go Back N limit.
- **C.** A window of 8 lets old and new frames share numbers.
- **D.** A window of 4 is safe here.

---

#### EL-I-CN-07-0412
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Cumulative ACKs
- **Level:** Apply
- **GA:** GA2
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** A sender transmits four 500 byte segments with sequence numbers 1,000, 1,500, 2,000 and 2,500. The segment at 2,000 is lost. What ACK number does the receiver send when the segment at 2,500 arrives?

**A.** 3,000
**B.** 2,500
**C.** 1,500
**D.** 2,000

**Answer:** D

**Explanation:** TCP ACKs are cumulative and name the next byte expected. Bytes up to 1,999 have arrived, so every later arrival is acknowledged with 2,000. These duplicate ACKs tell the sender something is missing.

**Why the other options are wrong:**
- **A.** The receiver cannot acknowledge past a gap.
- **B.** The ACK names the next byte expected, which is still 2,000.
- **C.** The segment at 1,500 has already been received.

---

#### EL-I-CN-07-0413
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Reviewing AI generated code
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Medium

**Question:** An AI assistant wrote this code to send an exam marks file from a lab PC to a results server. What is the main risk?

```python
import socket
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
with open("marks.csv", "rb") as f:
    while chunk := f.read(1000):
        s.sendto(chunk, ("10.0.0.5", 9000))
s.close()
```

**A.** The file is encrypted twice on the way
**B.** The code opens a TCP connection that is never closed
**C.** Chunks may be lost or reordered with no detection
**D.** Chunks of 1,000 bytes are too large for UDP

**Answer:** C

**Explanation:** The socket type is UDP, which gives no delivery, ordering or duplicate checks. Some marks could silently go missing. A file like this should go over TCP, or the app must add sequence numbers and ACKs.

**Why the other options are wrong:**
- **A.** Nothing in the code encrypts the data.
- **B.** The datagram socket type means UDP, and it is closed.
- **D.** UDP datagrams can carry much more than this.

---

#### EL-I-CN-07-0414
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Choosing a socket inspection tool
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A web app on a server fails to start because "port 8080 is already in use". Which class of tool shows what is holding the port, and what is its limit?

**A.** A path tracer; it lists every port on the path
**B.** A DNS lookup tool; it maps ports to programs
**C.** A cable tester; it shows ports in use
**D.** A socket listing tool; it shows this host only

**Answer:** D

**Explanation:** Tools that list sockets show each listening port with its process. They report only the machine they run on, so a remote port needs a different check.

**Why the other options are wrong:**
- **A.** Path tracers show routers, not local sockets.
- **B.** DNS maps names to addresses.
- **C.** Cable testers check cables.

---

#### EL-I-CN-07-0415
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Checking AI firewall rules
- **Level:** Apply
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** An AI tool wrote a firewall rule letting lab PCs reach the campus DNS server on TCP port 53 only. Afterwards, most name lookups fail. What fix is needed?

**A.** Allow TCP port 80 to the DNS server
**B.** Allow ICMP only, since DNS runs over ICMP
**C.** Move DNS to port 443 for all PCs
**D.** Also allow UDP port 53 to the DNS server

**Answer:** D

**Explanation:** Normal DNS queries use UDP port 53, with TCP for large replies. A rule for TCP alone blocks most lookups.

**Why the other options are wrong:**
- **A.** DNS does not use port 80.
- **B.** DNS runs over UDP and TCP.
- **C.** Ordinary DNS clients use port 53.

---

#### EL-I-CN-07-0416
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Choosing a throughput tester
- **Level:** Apply
- **GA:** GA5
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** An engineer wants to compare TCP and UDP throughput between two campuses over the new link. Which class of tool fits, and what is its limit?

**A.** A traffic generator; it needs software at both ends
**B.** A ping utility; it measures TCP throughput exactly
**C.** A DNS lookup tool; it reports link speed
**D.** A path tracer; it reports UDP loss per hop

**Answer:** A

**Explanation:** Throughput testers run a sender on one host and a receiver on the other, and report rate, loss and jitter for TCP or UDP. Without access to both ends, they cannot be used.

**Why the other options are wrong:**
- **B.** Ping measures delay, not throughput.
- **C.** DNS tools do not measure speed.
- **D.** A path tracer shows hops and delays.

---

#### EL-I-CN-07-0417
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Reviewing AI generated code
- **Level:** Apply
- **GA:** GA5
- **Competency:** Code reading and debugging
- **Difficulty:** Hard

**Question:** An AI assistant wrote this TCP server code. Large orders sometimes fail to parse, while small ones always work. What is the bug?

```python
import socket, json
srv = socket.socket()
srv.bind(("0.0.0.0", 7000))
srv.listen()
conn, addr = srv.accept()
data = conn.recv(4096)
order = json.loads(data)
```

**A.** One recv() may return only part of the message
**B.** json.loads cannot parse bytes from sockets
**C.** listen() must come after accept()
**D.** TCP limits every message to 4,096 bytes

**Answer:** A

**Explanation:** TCP is a byte stream, so one recv() returns whatever has arrived, up to 4,096 bytes. Large orders arrive in pieces. The server must loop until the whole message is read, for example using a length prefix.

**Why the other options are wrong:**
- **B.** It can parse bytes once the full text has arrived.
- **C.** listen() must come first.
- **D.** TCP has no message size limit; the buffer is the app's choice.

---

#### EL-I-CN-07-0418
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Long fat networks
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** A 1 Gbps link joins Lahore and a data centre in London with a 150 ms round trip time. A transfer using a fixed 64,000 byte window reaches only about 3.4 Mbps. What limits it?

**A.** The 1 Gbps link is congested
**B.** Fibre slows down over long distances
**C.** The window is far too small for the path
**D.** TCP limits every flow to 3.4 Mbps

**Answer:** C

**Explanation:** One window per round trip gives 512,000 bits ÷ 0.15 s ≈ 3.4 Mbps. Filling 1 Gbps needs about 10⁹ × 0.15 ÷ 8 ≈ 19 MB in flight, so window scaling and larger buffers are needed.

**Why the other options are wrong:**
- **A.** The link is mostly idle.
- **B.** Signal speed does not drop with distance.
- **D.** There is no such limit.

---

#### EL-I-CN-07-0419
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** SYN floods
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Secure engineering
- **Difficulty:** Medium

**Question:** An attacker sends thousands of SYN segments per second to a university portal from fake addresses and never completes the handshakes. Real students soon cannot connect. Why?

**A.** The SYN segments carry malware
**B.** Half open connections fill the queue
**C.** The server's IP address is changed
**D.** TCP limits each server to 100 users

**Answer:** B

**Explanation:** For each SYN, the server stores a half open connection and waits for the final ACK, which never comes. The queue fills, so real SYNs are dropped. SYN cookies and rate limiting help.

**Why the other options are wrong:**
- **A.** SYNs carry no application data.
- **C.** IP addresses stay the same.
- **D.** There is no such fixed limit.

---

#### EL-I-CN-07-0420
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Head of line blocking
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** Over one TCP connection, a page loads several images. One early segment is lost, and every image stalls, even though later segments have arrived. Why?

**A.** In order delivery makes later data wait
**B.** Lost segments make TCP close the connection
**C.** Images must always load one at a time
**D.** The receiver discards all later segments

**Answer:** A

**Explanation:** TCP hands data to the app strictly in order. Until the missing segment is resent, nothing after it can be delivered, even data for other images. Newer protocols send streams independently to avoid this.

**Why the other options are wrong:**
- **B.** One loss does not close it.
- **C.** Several can share a connection.
- **D.** TCP buffers them until the gap is filled.

---

#### EL-I-CN-07-0421
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Loss signals
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** TCP Reno halves its window after three duplicate ACKs, but drops to 1 segment after a timeout. Why treat these cases differently?

**A.** Duplicate ACKs mean the receiver's buffer is full
**B.** Timeouts mean the receiver has crashed
**C.** Duplicate ACKs show later segments still arrive
**D.** Duplicate ACKs come only from a different server

**Answer:** C

**Explanation:** Duplicate ACKs mean the network is still delivering, so only mild congestion is likely and halving is enough. A timeout means nothing is getting through, a sign of serious congestion, so TCP restarts carefully from 1.

**Why the other options are wrong:**
- **A.** A full buffer shows in the window field.
- **B.** A timeout points to heavy loss or blocking, not a crash.
- **D.** They come from the same receiver.

---

#### EL-I-CN-07-0422
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Privileged ports
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Easy

**Question:** A student's web server starts fine on port 8080, but fails with a permission error on port 80 when run from a normal user account. Why?

**A.** Port 80 works only over UDP traffic
**B.** Ports below 1024 need admin rights
**C.** Port 80 is reserved for routers
**D.** Port 8080 is faster than port 80

**Answer:** B

**Explanation:** Many operating systems restrict well known ports, 0 to 1023, to privileged processes. Ports such as 8080 are open to normal users, which is why development servers often use them.

**Why the other options are wrong:**
- **A.** HTTP on port 80 uses TCP.
- **C.** Any host can run a web server on 80.
- **D.** Port numbers do not affect speed.

---

#### EL-I-CN-07-0423
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Zero window
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** A download stalls for long periods. A capture shows the receiver advertising a window of 0 while its app is busy writing to a slow disk. What is happening?

**A.** Congestion control: routers are dropping packets
**B.** Flow control: the receiver's buffer is full
**C.** The sender's IP address has changed
**D.** The connection was reset by a firewall

**Answer:** B

**Explanation:** The receiver advertises how much buffer space it has. When the app does not read fast enough, the buffer fills and the window drops to 0. The sender pauses and probes until space frees up.

**Why the other options are wrong:**
- **A.** A zero window comes from the receiver, not the network.
- **C.** Addresses are not involved.
- **D.** A reset would end the connection.

---

#### EL-I-CN-07-0424
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Parallel connections
- **Level:** Analyze
- **GA:** GA3
- **Competency:** Performance and capacity estimation
- **Difficulty:** Hard

**Question:** On a shared 100 Mbps hostel link, one student's download tool opens 10 TCP connections while 9 other students use one connection each. All flows share fairly per connection. About what share does the tool get?

**A.** About 10 Mbps
**B.** About 53 Mbps
**C.** About 100 Mbps
**D.** About 5 Mbps

**Answer:** B

**Explanation:** There are 10 + 9 = 19 connections, each getting about 100 ÷ 19 ≈ 5.3 Mbps. The tool's 10 connections get about 53 Mbps, more than half the link. TCP fairness is per connection, not per user.

**Why the other options are wrong:**
- **A.** That would be a fair share per user, not per connection.
- **C.** The other students still get their share.
- **D.** This divides by 20 connections.

---

#### EL-I-CN-07-0425
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Transport for sensors
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Easy

**Question:** A smart meter sends a tiny reading every second, and a lost reading is fine because the next one arrives soon. Which transport protocol fits best?

**A.** TCP, as every reading must be guaranteed
**B.** TCP, as UDP cannot carry small messages
**C.** UDP, as resending old readings has no value
**D.** UDP, as it guarantees delivery and order

**Answer:** C

**Explanation:** UDP adds little overhead and needs no connection, which suits tiny, frequent, replaceable readings. TCP's handshakes and resends cost more than they help here.

**Why the other options are wrong:**
- **A.** A missing reading is acceptable here.
- **B.** UDP carries small messages very well.
- **D.** UDP guarantees neither.

---

#### EL-I-CN-07-0426
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Transport for file sync
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Easy

**Question:** A file sync app copies students' assignments to a cloud server. Which transport protocol fits best?

**A.** UDP, since it is faster for files
**B.** TCP, as every byte must arrive in order
**C.** UDP, since the files are fairly small
**D.** Raw IP with no transport layer

**Answer:** B

**Explanation:** Files must arrive complete and in order. TCP provides this with retransmission, ordering and flow control, so a corrupted assignment is avoided.

**Why the other options are wrong:**
- **A.** Lost or reordered bytes would corrupt files.
- **C.** Size does not remove the need for reliability.
- **D.** Apps need ports and reliability.

---

#### EL-I-CN-07-0427
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Transport for games
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** An online racing game sends player positions 30 times per second, and also sends rare events such as "race finished". Which design fits best?

**A.** TCP for everything, to make all data reliable
**B.** UDP for everything, with no recovery at all
**C.** UDP, with the app resending only key events
**D.** Email for events and UDP for positions

**Answer:** C

**Explanation:** Old position updates are useless once newer ones arrive, so UDP suits them. Important events need delivery, so the game adds acknowledgements for those few messages. Many real time apps work this way.

**Why the other options are wrong:**
- **A.** Resending old positions causes lag.
- **B.** Key events could then be lost.
- **D.** Email is far too slow for game events.

---

#### EL-I-CN-07-0428
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Tuning long transfers
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Performance and capacity estimation
- **Difficulty:** Medium

**Question:** Nightly backups from Karachi to a disaster recovery site run over a 200 Mbps path with a 60 ms round trip, but only reach 20 Mbps. The link is otherwise idle. Which change helps most?

**A.** Larger TCP windows with window scaling enabled
**B.** Buying a 1 Gbps link instead
**C.** Switching the backup to UDP with no checks
**D.** Making each file smaller before sending

**Answer:** A

**Explanation:** Filling 200 Mbps at 60 ms needs about 200 × 10⁶ × 0.06 ÷ 8 = 1.5 MB in flight. A small window caps throughput far below the link rate, so larger windows fix it.

**Why the other options are wrong:**
- **B.** The current link is mostly idle, so capacity is not the limit.
- **C.** Backups must be complete and correct.
- **D.** File size does not change the window limit.

---

#### EL-I-CN-07-0429
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Transport for trading
- **Level:** Evaluate
- **GA:** GA4
- **Competency:** Software and system design
- **Difficulty:** Medium

**Question:** A brokerage app sends many small buy and sell orders during market hours, and each must arrive exactly once. Opening a new connection per order adds noticeable delay. Which design fits best?

**A.** UDP with no checks, to save time
**B.** A new TCP connection for every order
**C.** Plain TCP without encryption, for speed
**D.** One reused TCP connection with TLS

**Answer:** D

**Explanation:** Reusing one secure connection avoids handshake delays for each order while keeping TCP's reliability. The app must still guard against duplicates when reconnecting, for example with order IDs.

**Why the other options are wrong:**
- **A.** Orders could be lost or duplicated.
- **B.** Each handshake adds delay.
- **C.** Orders need protection from tampering.

---

#### EL-I-CN-07-0430
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Judging AI advice on congestion control
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Medium

**Question:** An AI assistant suggests turning off TCP congestion control on a campus download server "to make every transfer faster". What is the best judgement?

**A.** Good, since congestion control only slows TCP
**B.** Good, since packet loss cannot happen on campus
**C.** Harmful: it would flood shared links and hurt others
**D.** Harmful, since TCP cannot work without encryption

**Answer:** C

**Explanation:** Congestion control lets TCP flows share links and back off when queues fill. Without it, the server would keep links full, causing heavy loss for everyone and possibly congestion collapse.

**Why the other options are wrong:**
- **A.** It protects the shared network.
- **B.** Campus links can congest too.
- **D.** Encryption is unrelated.

---

#### EL-I-CN-07-0431
- **Course:** Computer Networks
- **Subtopic:** 7. Transport layer: TCP, UDP, flow and congestion control, throughput
- **Topic:** Judging AI advice on timers
- **Level:** Evaluate
- **GA:** GA5
- **Competency:** Networking and operations
- **Difficulty:** Hard

**Question:** An AI assistant suggests raising a TCP app's minimum retransmission timeout to 60 seconds "to avoid duplicate packets". The path's round trip time is about 50 ms. What is the best judgement?

**A.** Good, since duplicates are worse than delays
**B.** Good, since TCP never resends segments
**C.** Poor, since TCP has no retransmission timer
**D.** Poor: each loss could stall for a minute

**Answer:** D

**Explanation:** The timeout should be a little above the measured round trip time. At 60 seconds, every loss not caught by duplicate ACKs would stall the connection for a minute. TCP already adapts its timer to the path.

**Why the other options are wrong:**
- **A.** Long stalls are far more harmful here.
- **B.** TCP does resend lost segments.
- **C.** TCP uses one.

---

# END OF PART 7
