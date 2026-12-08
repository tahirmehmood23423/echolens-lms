# NSCT System & Network Administration: Complete Preparation Guide (BS IT Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Information Technology). It follows the HEC NSCT 2027 course outline for System & Network Administration.

## Course Map

| # | Topic |
|---|-------|
| 1 | Role of a system administrator |
| 2 | Installing and configuring Linux and Windows servers |
| 3 | User and group management |
| 4 | File systems and storage |
| 5 | Process and service management |
| 6 | Scripting for automation |
| 7 | Network configuration |
| 8 | Network services: DNS and DHCP |
| 9 | Network services: web and mail |
| 10 | Directory services |
| 11 | Monitoring and logging |
| 12 | Backup and recovery |
| 13 | Basic system hardening |
| 14 | Master fact sheet |

---

# 1. Role of a System Administrator

## 1.1 Responsibilities
A **system administrator (sysadmin)** installs, configures, maintains and secures an organisation's servers, networks and services so users can work reliably.
- Installing and upgrading OS and software; **patch management**.
- Managing users, groups, permissions and authentication.
- Configuring and monitoring servers, storage and network services (DNS, DHCP, web, mail, file shares, printers).
- **Backups and disaster recovery**.
- **Security:** hardening, firewalls, access control, audits.
- Monitoring performance and availability; **troubleshooting** incidents.
- Automation with scripts and configuration management.
- Documentation (network diagrams, runbooks, asset inventory) and user support.
- Capacity planning and budgeting.

## 1.2 Related Roles
Network administrator, database administrator, security administrator, **DevOps engineer**, **site reliability engineer (SRE)**, cloud administrator, help desk/IT support.

## 1.3 Professional Practices
- **ITIL** processes: **incident management** (restore service fast), **problem management** (find root causes), **change management** (controlled changes with approval and rollback plans), service desk, SLAs.
- Ticketing systems (Jira Service Management, ServiceNow, osTicket), **least privilege**, separation of test and production, change windows, ethics (respect user privacy, confidentiality), on-call rotations.

---

# 2. Installing and Configuring Linux and Windows Servers

## 2.1 Choosing a Server OS
- **Linux distributions:** Ubuntu Server, Debian, **Red Hat Enterprise Linux (RHEL)**, Rocky Linux/AlmaLinux, SUSE. Open source, stable, dominant for web servers and cloud.
- **Windows Server** (2019/2022/2025): Active Directory, file/print, IIS, Exchange, SQL Server, Hyper-V; editions Standard, Datacenter; Server Core (no GUI) vs Desktop Experience.
- Hardware requirements, licensing, support lifecycle (LTS releases).

## 2.2 Installation Steps
1. Plan: hostname, IP addressing, disk partitioning, roles.
2. Boot installer (USB/ISO, PXE network boot, or cloud image).
3. Partition disks: Linux `/boot`, `/` (root), `swap`, `/home`, `/var`; **LVM** for flexibility; UEFI with GPT.
4. Set time zone, locale, keyboard; create admin user; select packages/roles.
5. Post-install: update packages, configure network, enable SSH/RDP securely, set up NTP, firewall, monitoring agent, backups.

## 2.3 Virtualisation and Cloud
- **Hypervisors:** **Type 1 (bare metal)**: VMware ESXi, Microsoft Hyper-V, KVM, Xen; **Type 2 (hosted)**: VirtualBox, VMware Workstation.
- **Containers:** Docker, Podman, Kubernetes: share the host kernel; lighter than VMs.
- Cloud servers (AWS EC2, Azure VMs, Google Compute Engine) with images, security groups and key pairs.

## 2.4 Package Management
| Distribution | Low-level | High-level |
|--------------|-----------|------------|
| Debian/Ubuntu | `dpkg` (.deb) | **`apt`** (`apt update`, `apt upgrade`, `apt install nginx`, `apt remove`) |
| RHEL/Rocky/Fedora | `rpm` (.rpm) | **`dnf`/`yum`** (`dnf install httpd`) |
| Windows | MSI | **Server Manager** roles and features, PowerShell `Install-WindowsFeature`, **winget**, Chocolatey; Windows Update/WSUS |

## 2.5 Linux Essentials
- Filesystem hierarchy (**FHS**): `/etc` (configuration), `/var` (logs, variable data), `/home` (user homes), `/root`, `/bin` and `/usr/bin` (programs), `/sbin` (system binaries), `/dev` (devices), `/proc` and `/sys` (kernel info), `/tmp`, `/opt`, `/boot`, `/mnt` and `/media`.
- Commands: `ls`, `cd`, `pwd`, `cp`, `mv`, `rm`, `mkdir`, `cat`, `less`, `grep`, `find`, `tar`, `chmod`, `chown`, `ps`, `top`, `df`, `du`, `free`, `ip`, `ss`, `systemctl`, `journalctl`, `sudo`, `man`.
- Editors: `nano`, `vim`. Remote access: **SSH** (port 22) with key-based authentication.

---

# 3. User and Group Management

## 3.1 Linux
- Files: **`/etc/passwd`** (user accounts: name:x:UID:GID:comment:home:shell), **`/etc/shadow`** (hashed passwords, ageing; readable only by root), **`/etc/group`**, `/etc/gshadow`, `/etc/sudoers`.
- UID 0 = **root** (superuser); system accounts usually UID < 1000; regular users ≥ 1000.
- Commands:
```bash
sudo useradd -m -s /bin/bash -G developers ali   # create user with home, shell, group
sudo passwd ali                                   # set password
sudo usermod -aG sudo ali                         # add to group (append!)
sudo userdel -r ali                               # delete with home
sudo groupadd developers
id ali; groups ali
sudo chage -M 90 ali                              # password expires every 90 days
```
- **sudo** grants controlled admin rights (configured with `visudo`); avoid logging in as root.
- **Primary group** vs **supplementary groups**; skeleton files in `/etc/skel`.

## 3.2 Linux Permissions
- Three classes: **user (owner)**, **group**, **others**; three permissions: **read (r = 4)**, **write (w = 2)**, **execute (x = 1)**.
- `chmod 754 file` → owner rwx (7), group r-x (5), others r-- (4). `chmod u+x script.sh`. `chown ali:developers file`.
- Directories: r = list, w = create/delete files, x = enter (cd).
- **umask** sets default permissions: with umask 022, new files get 644 and directories 755.
- Special bits: **SUID** (run as file owner, e.g. `passwd`, 4xxx), **SGID** (run as group / new files inherit directory group, 2xxx), **sticky bit** (only owners can delete their files, e.g. `/tmp`, 1xxx).
- **ACLs** (`setfacl`, `getfacl`) for fine-grained permissions.

## 3.3 Windows
- **Local users and groups** (lusrmgr.msc; `net user`, PowerShell `New-LocalUser`), built-in **Administrator** and **Guest**, groups (Administrators, Users, Remote Desktop Users).
- In domains, users and groups are managed centrally in **Active Directory** (Section 10).
- **NTFS permissions:** Full Control, Modify, Read & Execute, List Folder Contents, Read, Write; inheritance; explicit **deny** overrides allow. **Share permissions** (Full Control, Change, Read): the effective permission over the network is the **most restrictive** of share and NTFS permissions.
- **User Account Control (UAC)**, password policies via Group Policy.

---

# 4. File Systems and Storage

## 4.1 File Systems
| OS | File systems |
|----|--------------|
| Linux | **ext4** (default on many distros, journaling), **XFS** (default on RHEL; large files), **Btrfs** (snapshots, checksums), ZFS, swap |
| Windows | **NTFS** (permissions, journaling, encryption, compression, quotas), **ReFS** (resilient, large volumes), FAT32 and exFAT (removable media) |
| Network | **NFS** (Unix/Linux), **SMB/CIFS** (Windows shares; Samba on Linux) |

**Journaling** records metadata changes before committing them, so the file system recovers quickly after crashes.

## 4.2 Disk Management (Linux)
```bash
lsblk; sudo fdisk -l             # list disks and partitions
sudo fdisk /dev/sdb              # or parted/gdisk for GPT
sudo mkfs.ext4 /dev/sdb1         # create file system
sudo mkdir /data && sudo mount /dev/sdb1 /data
echo '/dev/sdb1 /data ext4 defaults 0 2' | sudo tee -a /etc/fstab   # mount at boot (better: use UUID)
df -h; du -sh /var/log           # usage
```
- **MBR** (max 4 primary partitions, 2 TB) vs **GPT** (128 partitions, huge disks; UEFI).
- **LVM (Logical Volume Manager):** physical volumes (PV) → **volume groups (VG)** → **logical volumes (LV)**; resize volumes online and take snapshots (`pvcreate`, `vgcreate`, `lvcreate`, `lvextend -r`).
- **Quotas** limit user disk usage. `inodes` can run out even with free space (`df -i`).

## 4.3 RAID
| Level | Method | Min disks | Fault tolerance | Capacity |
|-------|--------|-----------|-----------------|----------|
| **RAID 0** | striping | 2 | none | 100% |
| **RAID 1** | mirroring | 2 | 1 disk | 50% |
| **RAID 5** | striping + distributed parity | 3 | 1 disk | (n − 1)/n |
| **RAID 6** | double parity | 4 | 2 disks | (n − 2)/n |
| **RAID 10** | mirrored stripes | 4 | 1 per mirror | 50% |
**Example:** RAID 5 with four 2 TB disks gives (4 − 1) × 2 = **6 TB** usable. RAID is **not a backup** (deletions and corruption are mirrored too). Software RAID: Linux `mdadm`, Windows Storage Spaces.

## 4.4 Storage Types
**DAS** (direct-attached), **NAS** (file-level over the network: NFS/SMB), **SAN** (block-level over Fibre Channel or **iSCSI**), cloud storage (object storage S3, block volumes EBS, file storage EFS), SSD vs HDD trade-offs.

---

# 5. Process and Service Management

## 5.1 Processes (Linux)
- Each process has a **PID**, parent (PPID), owner, state (running, sleeping, stopped, **zombie**).
- Viewing: `ps aux`, `ps -ef`, **`top`**/`htop` (CPU, memory, load average), `pstree`, `pgrep`.
- **Signals:** `kill PID` sends **SIGTERM (15)** (graceful); `kill -9 PID` sends **SIGKILL** (forced, cannot be caught); `SIGHUP (1)` often reloads configuration; `killall`, `pkill`.
- Priority: `nice -n 10 cmd`, `renice` (−20 highest to 19 lowest).
- Background jobs: `cmd &`, `jobs`, `fg`, `bg`, `nohup`, Ctrl+Z (suspend), Ctrl+C (SIGINT).
- **Load average** (1, 5, 15 minutes): compare with CPU core count.

## 5.2 Services with systemd
Most modern Linux distributions use **systemd** (PID 1) to manage services (**units**).
```bash
sudo systemctl start nginx         # start now
sudo systemctl enable nginx        # start at boot (--now to also start)
sudo systemctl status nginx
sudo systemctl restart|reload|stop nginx
systemctl list-units --type=service
journalctl -u nginx --since today  # service logs
```
- Unit files in `/etc/systemd/system/`; **targets** replace runlevels (multi-user.target, graphical.target). Older systems used SysV init scripts (`service nginx start`).

## 5.3 Scheduling
- **cron:** `crontab -e`; format `minute hour day-of-month month day-of-week command`.
  - `30 2 * * * /usr/local/bin/backup.sh` runs **every day at 02:30**.
  - `*/15 * * * *` every 15 minutes; `0 9 * * 1-5` weekdays at 09:00.
- `at` for one-time jobs; **systemd timers** as an alternative.

## 5.4 Windows
- **Task Manager**, Resource Monitor, Performance Monitor; **Services console (services.msc)** with startup types Automatic, Automatic (Delayed Start), Manual, Disabled.
- PowerShell: `Get-Process`, `Stop-Process -Name notepad`, `Get-Service`, `Start-Service`, `Set-Service -StartupType Automatic`.
- **Task Scheduler** for scheduled jobs.

---

# 6. Scripting for Automation

## 6.1 Why Automate
Repeatability, fewer human errors, speed, consistency across servers, documentation as code.

## 6.2 Bash
```bash
#!/bin/bash
# backup.sh: archive web files and keep 7 days
SRC="/var/www"
DEST="/backups"
DATE=$(date +%F)
tar -czf "$DEST/www-$DATE.tar.gz" "$SRC" || { echo "Backup failed" >&2; exit 1; }
find "$DEST" -name "www-*.tar.gz" -mtime +7 -delete
for user in $(cut -d: -f1 /etc/passwd); do
  echo "User: $user"
done
if [ "$(df / --output=pcent | tail -1 | tr -dc '0-9')" -gt 90 ]; then
  echo "Disk almost full" | mail -s "Alert" admin@example.com
fi
```
- Shebang, variables, quoting, command substitution `$(...)`, exit codes (`$?`; 0 = success), conditionals (`if [ ]`, `[[ ]]`), loops (`for`, `while`), functions, arguments (`$1`, `$@`, `$#`), pipes `|`, redirection (`>`, `>>`, `2>&1`).
- Text tools: **grep**, **sed**, **awk**, cut, sort, uniq, wc, xargs.
- Make executable: `chmod +x backup.sh`.

## 6.3 PowerShell
```powershell
# Create users from a CSV
Import-Csv users.csv | ForEach-Object {
  New-ADUser -Name $_.Name -SamAccountName $_.Login -Enabled $true `
    -AccountPassword (ConvertTo-SecureString $_.Password -AsPlainText -Force)
}
Get-Service | Where-Object Status -eq 'Stopped' | Select-Object Name
```
Object-based pipeline, **Verb-Noun cmdlets** (Get-, Set-, New-, Remove-), `Get-Help`, `Get-Command`, remoting (`Invoke-Command`, WinRM), execution policies.

## 6.4 Python and Configuration Management
- **Python** for complex automation (APIs, parsing logs, cloud SDKs like boto3).
- **Configuration management / Infrastructure as Code:** **Ansible** (agentless, SSH, YAML playbooks), Puppet, Chef, SaltStack; **Terraform** for provisioning cloud infrastructure. **Idempotence:** running the same automation again leaves the system in the same state.
```yaml
- hosts: webservers
  become: yes
  tasks:
    - name: Install nginx
      apt: { name: nginx, state: present, update_cache: yes }
    - name: Ensure nginx is running
      service: { name: nginx, state: started, enabled: yes }
```

---

# 7. Network Configuration

## 7.1 IP Addressing Refresher
- **IPv4:** 32 bits, dotted decimal. **Private ranges (RFC 1918):** 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. Loopback 127.0.0.1. APIPA 169.254.x.x (no DHCP response).
- **CIDR and subnetting:** /24 = 255.255.255.0 = 256 addresses, **254 usable hosts** (minus network and broadcast). Hosts = 2^(32 − prefix) − 2.
  - Example: 192.168.10.0/26 → block size 64; subnets .0, .64, .128, .192; first subnet hosts .1–.62, broadcast .63; 62 usable hosts.
- **IPv6:** 128 bits, hexadecimal (2001:db8::1), link-local fe80::/10, ::1 loopback; SLAAC or DHCPv6.
- **Default gateway** (router for other networks), **DNS servers**, **NAT** (private ↔ public addresses).

## 7.2 Linux Network Configuration
```bash
ip addr show; ip link; ip route        # addresses, interfaces, routes (replaces ifconfig/route)
sudo ip addr add 192.168.1.10/24 dev eth0
ping -c 4 8.8.8.8; traceroute example.com; dig example.com; nslookup example.com
ss -tulpn                              # listening ports (replaces netstat)
cat /etc/resolv.conf; cat /etc/hosts
```
- Persistent config: **Netplan** YAML on Ubuntu (`/etc/netplan/*.yaml`, `netplan apply`), **NetworkManager** (`nmcli`) on RHEL, `/etc/network/interfaces` on older Debian.
```yaml
network:
  version: 2
  ethernets:
    eth0:
      addresses: [192.168.1.10/24]
      routes: [{ to: default, via: 192.168.1.1 }]
      nameservers: { addresses: [1.1.1.1, 8.8.8.8] }
```

## 7.3 Windows Network Configuration
`ipconfig /all`, `ipconfig /release` and `/renew`, `ipconfig /flushdns`, `ping`, `tracert`, `nslookup`, `netstat -ano`, `route print`; PowerShell `Get-NetIPAddress`, `New-NetIPAddress`, `Test-NetConnection -Port 443`.

## 7.4 Network Devices and Concepts
Switches (layer 2, **VLANs**), routers (layer 3, static and dynamic routing: OSPF, BGP), firewalls, wireless access points, load balancers; **port numbers** (SSH 22, DNS 53, DHCP 67/68, HTTP 80, HTTPS 443, SMTP 25/587, IMAP 143/993, POP3 110/995, LDAP 389/636, RDP 3389, SMB 445).

## 7.5 Troubleshooting Approach
Bottom-up through the OSI model: physical link (cable, lights) → IP configuration → ping gateway → ping external IP → DNS resolution → port/service reachability → application. Tools: ping, traceroute, dig, ss/netstat, tcpdump/Wireshark, curl.

---

# 8. Network Services: DNS and DHCP

## 8.1 DNS (Domain Name System)
- Translates names to IP addresses. Hierarchy: root → TLD (.com, .pk) → authoritative servers. **Recursive resolvers** (caching) vs **authoritative** servers. UDP/TCP **port 53**.
- **Records:** **A** (IPv4), **AAAA** (IPv6), **CNAME** (alias), **MX** (mail exchanger with priority), **NS** (name servers), **PTR** (reverse lookup), **TXT** (SPF, DKIM, verification), **SOA** (start of authority: serial, refresh, retry, expire, TTL), SRV (services, used by Active Directory).
- **Forward** vs **reverse** zones (in-addr.arpa). **Primary (master)** and **secondary (slave)** servers; **zone transfers** (AXFR/IXFR); **TTL** controls caching.
- Software: **BIND** (`named`), Unbound, dnsmasq, **Windows DNS Server** (AD-integrated zones), cloud DNS (Route 53, Cloudflare).
```
; BIND zone file example
$TTL 3600
@    IN SOA ns1.example.com. admin.example.com. (2026120801 3600 900 604800 3600)
     IN NS  ns1.example.com.
     IN MX  10 mail.example.com.
ns1  IN A   192.168.1.2
www  IN A   192.168.1.10
mail IN A   192.168.1.20
ftp  IN CNAME www
```
- Test with `dig www.example.com`, `dig -x 192.168.1.10`, `nslookup`; check config with `named-checkconf`, `named-checkzone`.

## 8.2 DHCP (Dynamic Host Configuration Protocol)
- Automatically assigns IP address, subnet mask, gateway, DNS servers and lease time. UDP ports **67 (server)** and **68 (client)**.
- **DORA process:** **Discover** (client broadcast) → **Offer** (server) → **Request** (client) → **Acknowledge** (server).
- **Scope/pool** (range of addresses), **exclusions**, **reservations** (fixed IP for a MAC address: printers, servers), **lease** duration and renewal (at 50% of lease time), options (003 router, 006 DNS).
- **DHCP relay agent (IP helper)** forwards broadcasts across subnets.
- Software: ISC DHCP / **Kea**, dnsmasq, **Windows DHCP Server** (authorised in AD); failover pairs for redundancy.
- Security: **DHCP snooping** on switches blocks rogue DHCP servers.

---

# 9. Network Services: Web and Mail

## 9.1 Web Servers
- **Apache HTTP Server** (`httpd`/`apache2`): modules, **virtual hosts**, `.htaccess`; **Nginx**: event-driven, high performance, common as **reverse proxy** and load balancer; **IIS** on Windows.
```nginx
server {
    listen 80;
    server_name example.com www.example.com;
    return 301 https://$host$request_uri;          # redirect to HTTPS
}
server {
    listen 443 ssl;
    server_name example.com;
    ssl_certificate     /etc/letsencrypt/live/example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;
    root /var/www/example;
    location /api/ { proxy_pass http://127.0.0.1:3000; }   # app server behind proxy
}
```
- **TLS certificates** from CAs (free via **Let's Encrypt** with `certbot`); HTTPS on port 443; HSTS.
- Logs: access and error logs (`/var/log/nginx/`, `/var/log/apache2/`). Test configuration: `nginx -t`, `apachectl configtest`.
- Performance: caching, gzip/Brotli compression, load balancing (round robin, least connections), CDNs.

## 9.2 Mail Services
- **Components:** **MUA** (mail user agent: Outlook, Thunderbird), **MTA** (mail transfer agent: **Postfix**, Exim, Sendmail, Microsoft Exchange) transfers mail between servers via **SMTP**, **MDA** (delivery agent) stores mail, **IMAP/POP3** servers (**Dovecot**) let clients read mail.
- **Ports:** SMTP **25** (server-to-server), **587** (submission with STARTTLS), 465 (SMTPS); **IMAP 143 / 993 (TLS)** (mail stays on server, synced across devices); **POP3 110 / 995 (TLS)** (downloads and usually deletes).
- **MX records** tell senders which server accepts mail for a domain.
- **Email authentication:** **SPF** (TXT record listing allowed sending IPs), **DKIM** (cryptographic signature in headers with a public key in DNS), **DMARC** (policy for failures: none/quarantine/reject, plus reports). Reverse DNS (PTR) for mail servers.
- Anti-spam and anti-virus filtering (SpamAssassin, Rspamd, ClamAV), open relay prevention, mail queues (`postqueue -p`, `mailq`), webmail (Roundcube), hosted alternatives (Microsoft 365, Google Workspace).

---

# 10. Directory Services

## 10.1 Concepts
A **directory service** is a centralised, hierarchical database of network objects (users, groups, computers, printers) used for **authentication, authorisation** and management. **LDAP** (Lightweight Directory Access Protocol, port **389**; LDAPS **636**) is the standard access protocol.
- LDAP names: **DN** (distinguished name), e.g. `CN=Ali Khan,OU=IT,DC=example,DC=com`; **CN** (common name), **OU** (organisational unit), **DC** (domain component).

## 10.2 Microsoft Active Directory (AD DS)
- **Domain** (security boundary, e.g. example.local), **domain controllers (DCs)** host the AD database (NTDS.dit) and authenticate users with **Kerberos** (port 88); **tree** (domains sharing a namespace), **forest** (collection of trees; top security boundary), **trusts**.
- **Organisational units (OUs)** organise objects and delegate administration.
- **Group Policy Objects (GPOs)** enforce settings (password policy, software deployment, drive mappings, security settings) linked to sites, domains or OUs. Processing order: **Local → Site → Domain → OU** (**LSDOU**; later wins).
- Groups: **security** vs **distribution**; scopes **domain local**, **global**, **universal** (AGDLP strategy: Accounts → Global groups → Domain Local groups → Permissions).
- **FSMO roles:** Schema Master, Domain Naming Master (forest-wide); RID Master, PDC Emulator, Infrastructure Master (domain-wide).
- AD depends on **DNS** (SRV records). **Replication** between DCs (multi-master), **sites** for WAN topology.
- Tools: Active Directory Users and Computers (ADUC), Group Policy Management Console, PowerShell `Get-ADUser`, `New-ADUser`. **Azure AD / Microsoft Entra ID** for cloud identity.

## 10.3 Linux Directory Services
**OpenLDAP** (slapd), **FreeIPA** (LDAP + Kerberos + DNS + certificates, like AD for Linux), **SSSD** and **realmd** to join Linux machines to AD; Samba as an AD-compatible domain controller. **Single sign-on (SSO)**, centralised sudo rules and SSH keys.

---

# 11. Monitoring and Logging

## 11.1 Monitoring
- **What:** availability (up/down), CPU, memory, disk space and I/O, network traffic, service health, response times, application metrics, temperatures, SSL certificate expiry, backup jobs.
- **Tools:** **Nagios**, **Zabbix**, **Prometheus** + **Grafana** (metrics and dashboards), Icinga, PRTG, Cacti (SNMP graphs), Netdata, cloud monitoring (CloudWatch, Azure Monitor), uptime services.
- **SNMP** (Simple Network Management Protocol, UDP 161; traps on 162): monitors network devices via MIBs; v3 adds authentication and encryption.
- **Alerting:** thresholds (disk > 90%), escalation, avoid alert fatigue; on-call notifications.
- Command-line: `top`, `htop`, `vmstat`, `iostat`, `free -h`, `df -h`, `uptime`, `sar`.

## 11.2 Logging
- **Linux:** `/var/log/` (`syslog` or `messages`, `auth.log`/`secure` (logins, sudo), `kern.log`, `dmesg`, application logs); **rsyslog/syslog-ng**; **journald** (`journalctl -xe`, `-u service`, `-f` follow, `--since`).
- **Syslog severity levels (0–7):** Emergency, Alert, Critical, Error, Warning, Notice, Informational, Debug.
- **logrotate** rotates, compresses and deletes old logs.
- **Windows Event Viewer:** **System**, **Application**, **Security** (audit: logon 4624, failed logon 4625, account lockout 4740), Setup logs; event forwarding.
- **Centralised logging:** send logs to a central server or stack: **ELK/Elastic Stack** (Elasticsearch, Logstash, Kibana), Graylog, Loki, Splunk; **SIEM** for security correlation.
- **Time synchronisation (NTP/chrony)** is essential for correlating logs.

---

# 12. Backup and Recovery

## 12.1 Strategy
- **Backup types:** **full**, **incremental** (since last backup), **differential** (since last full), snapshots, image (bare-metal) backups, file-level backups.
- **3-2-1 rule:** three copies, two media types, one off-site (preferably **immutable/offline** copies against ransomware).
- **RPO** (acceptable data loss) and **RTO** (acceptable downtime) drive frequency and method.
- Rotation schemes: **Grandfather-Father-Son** (daily, weekly, monthly), retention policies.
- **Test restores regularly**; document recovery procedures (runbooks).

## 12.2 Tools
- Linux: **rsync** (`rsync -avz --delete /data/ backup:/srv/backup/data/`), **tar**, `dd` (disk images), LVM/ZFS/Btrfs snapshots, Bacula, Bareos, Amanda, **BorgBackup**, Restic, Duplicity, Timeshift.
- Windows: **Windows Server Backup**, Volume Shadow Copy Service (**VSS**), System State backup (AD), Veeam, Acronis.
- Databases need consistent backups (dumps or DB-aware tools).
- Cloud: AWS Backup, Azure Backup, object storage with versioning.

## 12.3 Recovery
- File restore, full system/bare-metal recovery, AD restores (authoritative vs non-authoritative), VM snapshots/rollbacks.
- **Disaster recovery (DR)** sites: **hot** (running, ready immediately), **warm** (partially ready), **cold** (space and power only); DR drills; **business continuity plan (BCP)**.
- High availability (clustering, load balancing, redundant power/network) reduces downtime but doesn't replace backups.

---

# 13. Basic System Hardening

## 13.1 Principles
**Reduce the attack surface**, **least privilege**, **defence in depth**, secure defaults, patch promptly, monitor and audit. Follow **CIS Benchmarks** and vendor security guides (DISA STIGs).

## 13.2 Linux Hardening Checklist
- Keep the system updated (`apt upgrade`, unattended-upgrades / `dnf-automatic`).
- Remove unnecessary packages and services; close unused ports (`ss -tulpn`).
- **SSH:** use keys, disable password and root login (`PasswordAuthentication no`, `PermitRootLogin no` in `/etc/ssh/sshd_config`), change/limit access with AllowUsers, use **fail2ban** against brute force.
- **Firewall:** `ufw` (Ubuntu: `ufw default deny incoming; ufw allow 22/tcp; ufw allow 443/tcp; ufw enable`), **firewalld** (RHEL: zones, `firewall-cmd --permanent --add-service=https`), iptables/nftables.
- Strong password policies (PAM), account lockout, sudo instead of root, disable unused accounts.
- File permissions, no world-writable files, secure `/tmp` mount options (noexec, nosuid).
- Mandatory access control: **SELinux** (RHEL; enforcing mode) or **AppArmor** (Ubuntu).
- Logging and auditing (**auditd**), intrusion detection (**AIDE** file integrity, OSSEC/Wazuh), antivirus (ClamAV) for file servers.
- Encrypt disks (LUKS) and data in transit (TLS, SSH).
- Kernel parameters with `sysctl` (disable IP forwarding unless routing, enable SYN cookies).

## 13.3 Windows Hardening
Windows Update/WSUS patching, **Windows Defender Firewall** and **Microsoft Defender Antivirus**, disable SMBv1 and unused roles/features, rename or disable the built-in Administrator, **LAPS** (unique local admin passwords), Group Policy security baselines, account lockout policies, **BitLocker** encryption, AppLocker/WDAC application control, restrict RDP (Network Level Authentication, VPN-only), audit policies, least-privilege admin tiers.

## 13.4 Network Hardening
Network segmentation (VLANs, DMZ), firewalls with default deny, VPN for remote administration, disable unused switch ports, change default device passwords, SNMPv3, secure management interfaces, **802.1X** network access control, regular vulnerability scans (OpenVAS, Nessus) and penetration tests.

---

# 14. Master Fact Sheet

| Topic | Key fact |
|-------|----------|
| /etc/passwd vs /etc/shadow | accounts vs hashed passwords |
| root UID | 0 |
| chmod 754 | rwx r-x r-- |
| r / w / x | 4 / 2 / 1 |
| umask 022 | files 644, directories 755 |
| SUID / SGID / sticky | 4 / 2 / 1 (sticky on /tmp) |
| usermod -aG | append supplementary group |
| Share + NTFS permission | most restrictive wins |
| ext4 / XFS / NTFS | Linux default / RHEL default / Windows |
| MBR vs GPT | 4 primary, 2 TB vs 128 partitions, large disks |
| LVM | PV → VG → LV |
| RAID 5 capacity | (n − 1) × disk size |
| RAID ≠ backup | yes |
| SIGTERM vs SIGKILL | 15 graceful vs 9 forced |
| systemctl enable | start at boot |
| cron fields | min hour dom month dow |
| Hosts per /24 | 254 |
| Private IPv4 | 10/8, 172.16/12, 192.168/16 |
| DNS port | 53 |
| DHCP | DORA; ports 67/68 |
| MX / PTR / CNAME | mail / reverse / alias |
| SMTP / IMAP / POP3 | 25 (587) / 143 (993) / 110 (995) |
| SPF / DKIM / DMARC | allowed senders / signature / policy |
| LDAP / LDAPS | 389 / 636 |
| Kerberos | port 88 |
| GPO order | LSDOU (local, site, domain, OU) |
| AD security boundary | forest |
| Syslog levels | 0 emergency … 7 debug |
| Windows failed logon event | 4625 |
| 3-2-1 backup | 3 copies, 2 media, 1 off-site |
| Hot / warm / cold site | ready / partial / empty |
| SSH hardening | keys, no root login, fail2ban |
| SELinux / AppArmor | mandatory access control |
