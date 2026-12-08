# NSCT DB Administration & Management: Complete Preparation Guide (BS IT Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Information Technology). It follows the HEC NSCT 2027 course outline for Database Administration & Management.

## Course Map

| # | Topic |
|---|-------|
| 1 | DBA roles and responsibilities |
| 2 | DBMS architecture |
| 3 | Installation and configuration |
| 4 | Storage structures |
| 5 | User and privilege management |
| 6 | Database security and auditing |
| 7 | Backup strategies |
| 8 | Recovery |
| 9 | Monitoring and performance tuning |
| 10 | Indexing and query optimisation |
| 11 | High availability and replication |
| 12 | Data migration |
| 13 | Hands-on administration (Oracle, SQL Server, PostgreSQL) |
| 14 | Master fact sheet |

---

# 1. DBA Roles and Responsibilities

## 1.1 What a DBA Does
A **database administrator (DBA)** keeps databases **available, secure, performant and recoverable**.
- Installing, configuring and upgrading DBMS software and patches.
- Designing physical storage; capacity planning.
- Creating and managing users, roles and privileges.
- **Backup and recovery** planning and testing.
- **Monitoring and performance tuning** (queries, indexes, memory, I/O).
- **Security**, auditing and compliance.
- High availability, replication and disaster recovery.
- Data migration, loading and integration.
- Supporting developers (schema changes, query reviews), documentation, troubleshooting.

## 1.2 Types of DBA
| Type | Focus |
|------|-------|
| **System/production (operational) DBA** | installation, backups, availability, patching |
| **Development (application) DBA** | schema design, SQL tuning, stored procedures |
| **Data architect / data administrator (DA)** | logical data models, standards, data governance (business view) |
| **Cloud DBA** | managed services (AWS RDS, Azure SQL), cost, automation |
| Database security administrator, performance specialist, **DevOps/DataOps** DBA (automation, IaC) | |

**Data administrator vs database administrator:** the DA manages data as a business resource (policies, definitions, models); the DBA manages the technical database environment.

## 1.3 Skills
SQL and procedural SQL (PL/SQL, T-SQL, PL/pgSQL), OS administration (Linux, Windows), storage and networking, scripting (Bash, PowerShell, Python), monitoring tools, problem-solving, communication, on-call responsibility.

---

# 2. DBMS Architecture

## 2.1 ANSI/SPARC Three-Schema Architecture
- **External level:** user views. **Conceptual level:** logical structure of the whole database (tables, relationships, constraints). **Internal level:** physical storage.
- **Logical data independence:** change the conceptual schema without changing external views. **Physical data independence:** change storage without changing the conceptual schema.

## 2.2 DBMS Components
- **Query processor:** parser (syntax and semantic checks) → **optimiser** (chooses an execution plan) → executor.
- **Storage manager:** **buffer manager** (cache of data pages in memory), file and space manager, **transaction manager** (concurrency control with locks/MVCC), **recovery manager** (logging).
- **Data dictionary / system catalog:** metadata about all objects.
- **Log files** (redo/WAL/transaction log).

## 2.3 Transactions and ACID
- **Atomicity** (all or nothing), **Consistency** (constraints preserved), **Isolation** (concurrent transactions don't interfere), **Durability** (committed changes survive failures).
- **Isolation levels** (SQL standard): **Read Uncommitted** (dirty reads possible), **Read Committed** (default in Oracle, PostgreSQL, SQL Server), **Repeatable Read** (default in MySQL InnoDB), **Serializable** (strictest).
- Anomalies: **dirty read**, **non-repeatable read**, **phantom read**, lost update.
- **Concurrency control:** two-phase locking (2PL), shared (S) and exclusive (X) locks, **deadlock** detection (victim rolled back), **MVCC** (multi-version concurrency control: readers don't block writers; PostgreSQL, Oracle).

## 2.4 Example Architectures
- **Oracle:** an **instance** (memory structures: **SGA** with buffer cache, shared pool, redo log buffer; **PGA** per process; background processes: **DBWn** (writes dirty buffers), **LGWR** (writes redo), **CKPT** (checkpoints), **SMON** (instance recovery), **PMON** (process cleanup), **ARCn** (archiver)) + a **database** (data files, control files, online redo log files). Multitenant: CDB with PDBs.
- **SQL Server:** instance with databases; each database has data files (.mdf, .ndf) and a transaction log (.ldf); system databases **master**, **model**, **msdb** (jobs, backups history), **tempdb**; SQL Server Agent for jobs.
- **PostgreSQL:** a **cluster** (one server instance managing many databases) with a postmaster process forking a backend per connection; **shared_buffers**, **WAL** (write-ahead log), background writer, checkpointer, **autovacuum**, WAL writer.
- **MySQL:** pluggable **storage engines** (**InnoDB**: transactional, row-level locking, foreign keys; MyISAM: older, table locks); binary log for replication.

---

# 3. Installation and Configuration

## 3.1 Planning
Choose DBMS edition and version (licensing: Oracle and SQL Server are commercial with free Express/XE editions; PostgreSQL and MySQL open source), sizing (CPU, RAM, storage IOPS), OS compatibility, file layout (separate disks for data, logs, backups), character set (**UTF-8**), collation, time zone, network ports, high availability needs.

## 3.2 Installation Steps
1. Prepare the OS: user accounts (e.g. `postgres`, `oracle`), kernel parameters, required packages, disk mounts.
2. Install software (package managers: `apt install postgresql`, Oracle Universal Installer, SQL Server setup wizard).
3. Initialise the database cluster/instance (`initdb`, DBCA for Oracle).
4. Configure memory, connections, logging and authentication.
5. Secure: change default passwords, restrict network access, enable TLS.
6. Start services and enable automatic start; verify connectivity.
7. Apply patches; document the configuration.

## 3.3 Key Configuration Parameters
| DBMS | Examples |
|------|----------|
| PostgreSQL (`postgresql.conf`, `pg_hba.conf`) | `listen_addresses`, `port` (5432), `max_connections`, `shared_buffers` (~25% of RAM), `work_mem`, `maintenance_work_mem`, `effective_cache_size`, `wal_level`, `archive_mode`; `pg_hba.conf` controls client authentication (host, database, user, address, method: scram-sha-256) |
| MySQL (`my.cnf`) | `port` (3306), `innodb_buffer_pool_size` (often 50–70% of RAM on a dedicated server), `max_connections`, `log_bin` |
| SQL Server | port 1433, max server memory, MAXDOP, tempdb files, recovery model |
| Oracle | port 1521 (listener), `SGA_TARGET`, `PGA_AGGREGATE_TARGET`, `PROCESSES`, `listener.ora`, `tnsnames.ora` |

---

# 4. Storage Structures

## 4.1 Physical Storage Hierarchy
Data is stored in **pages/blocks** (PostgreSQL 8 KB, SQL Server 8 KB pages grouped in 64 KB **extents**, Oracle configurable block size often 8 KB), grouped into extents and segments, within files.
- **Oracle logical structure:** **tablespace** → segments (table, index, undo, temporary) → extents → data blocks. Tablespaces: SYSTEM, SYSAUX, UNDO, TEMP, USERS.
- **SQL Server:** filegroups containing data files; pages and extents.
- **PostgreSQL:** each table/index is a file (split at 1 GB) in the data directory; **tablespaces** map to directories; **TOAST** stores large values; **heap** tables with tuples; **free space map** and **visibility map**.

## 4.2 File Organisations
- **Heap (unordered)** files: fast inserts, slow searches without indexes.
- **Sorted/clustered** files: rows ordered by a key.
- **Hashed** files.
- **Index-organised tables** (Oracle IOT), **clustered index tables** (SQL Server, InnoDB: table data stored in primary-key order).

## 4.3 Records and Pages
Fixed vs variable-length records; slotted page structure; row headers; **row chaining/migration** when rows don't fit; **fill factor** (leave free space for updates); **fragmentation** (internal and external) and reorganisation.

## 4.4 Special Storage Concepts
- **Undo/rollback segments** (Oracle) or MVCC old row versions (PostgreSQL) support read consistency and rollback; PostgreSQL needs **VACUUM** to reclaim dead tuples and prevent **transaction ID wraparound**.
- **Redo/WAL/transaction logs** support recovery.
- **Temporary space** (sorts, hashes): TEMP tablespace, tempdb.
- **Partitioning:** split large tables by **range** (dates), **list** (regions) or **hash**; improves manageability and performance (**partition pruning**).
- **Compression** and columnstore storage for analytics.
- RAID levels (RAID 1 for logs, RAID 10 for data), SSDs, SAN/NAS, cloud block storage.

---

# 5. User and Privilege Management

## 5.1 Accounts and Authentication
- Create users/logins: `CREATE USER alice WITH PASSWORD '...';` (PostgreSQL), `CREATE USER alice IDENTIFIED BY ...;` (Oracle), `CREATE LOGIN ... ; CREATE USER ... FOR LOGIN ...;` (SQL Server: **logins** at server level, **users** at database level).
- Authentication: database passwords, OS/Windows authentication, LDAP/Active Directory, Kerberos, certificates; password policies (complexity, expiry, lockout).

## 5.2 Privileges
- **System privileges:** perform actions (CREATE TABLE, CREATE USER, BACKUP DATABASE).
- **Object privileges:** on specific objects (SELECT, INSERT, UPDATE, DELETE, EXECUTE, REFERENCES).
```sql
GRANT SELECT, INSERT ON students TO alice;
GRANT SELECT ON students TO bob WITH GRANT OPTION;   -- bob may grant it on
REVOKE INSERT ON students FROM alice;
```
- `WITH GRANT OPTION` (object privileges) / `WITH ADMIN OPTION` (system privileges/roles in Oracle).

## 5.3 Roles
Group privileges into **roles** and grant roles to users (**role-based access control**):
```sql
CREATE ROLE readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO readonly;   -- PostgreSQL
GRANT readonly TO reporting_user;
```
Predefined roles: Oracle **DBA**, CONNECT, RESOURCE; SQL Server fixed server roles (**sysadmin**, securityadmin, serveradmin) and database roles (**db_owner**, db_datareader, db_datawriter); PostgreSQL superuser, `pg_read_all_data`, `pg_monitor`.

## 5.4 Best Practices
**Principle of least privilege**, separate accounts for applications and humans, no shared accounts, avoid using superuser for applications, **views** and **stored procedures** to restrict access, **row-level security** (PostgreSQL RLS policies, Oracle VPD), schema separation, regular access reviews, remove inactive accounts.

---

# 6. Database Security and Auditing

## 6.1 Threats
SQL injection, privilege abuse and excessive privileges, weak/default passwords, unpatched vulnerabilities, unencrypted data and backups, insider threats, misconfiguration (exposed ports), malware/ransomware, denial of service.

## 6.2 Security Controls
- **Authentication and authorisation** (Section 5).
- **Encryption at rest:** **TDE (Transparent Data Encryption)** in Oracle and SQL Server; disk/file-system encryption; column-level encryption for sensitive fields; encrypted backups.
- **Encryption in transit:** TLS/SSL connections.
- **Data masking** (dynamic or static) and **tokenisation** for non-production copies; **anonymisation**.
- **Network security:** firewalls, private subnets, restrict listener addresses, VPN/bastion access.
- **Patch management**, secure configuration baselines (CIS Benchmarks), removing sample schemas, disabling unused features.
- **Application side:** parameterised queries to stop SQL injection.

## 6.3 Auditing
- Record who did what and when: logins (successful and failed), privilege changes, DDL, access to sensitive data.
- Tools: **Oracle Unified Auditing**, **SQL Server Audit**, PostgreSQL **pgAudit** extension and logging (`log_statement`, `log_connections`), MySQL audit plugins, triggers for change history, **database activity monitoring (DAM)** tools.
- Store audit logs securely (separate, tamper-evident), review regularly, forward to SIEM.
- **Compliance:** GDPR, PCI DSS (card data), HIPAA, SOX, local data-protection laws; **segregation of duties** (DBA vs security auditor).

---

# 7. Backup Strategies

## 7.1 Why Back Up
Protect against hardware failure, human error (accidental DELETE/DROP), software bugs, corruption, ransomware and disasters.

## 7.2 Types of Backup
| Type | Description |
|------|-------------|
| **Full** | entire database |
| **Incremental** | changes since the **last backup of any type**; small and fast to take; restore needs full + all incrementals |
| **Differential** | changes since the **last full backup**; grows over time; restore needs full + latest differential |
| **Transaction log / archived redo / WAL archive** | log records; enable **point-in-time recovery (PITR)** |
| **Logical** | SQL statements or exports (pg_dump, mysqldump, Oracle Data Pump expdp); portable, slower for large DBs |
| **Physical** | copies of data files (pg_basebackup, RMAN, SQL Server BACKUP DATABASE); faster restore |
| **Hot (online)** vs **cold (offline)** | taken while running vs with the database shut down |
| Snapshots | storage/cloud snapshots |

**Example:** full backup Sunday; incrementals Mon–Sat. Failure Thursday → restore Sunday full + Mon, Tue, Wed incrementals (+ logs). With **differentials**, restore Sunday full + Wednesday's differential only.

## 7.3 Planning
- **RPO (Recovery Point Objective):** maximum acceptable data loss (e.g. 15 minutes → log backups every 15 minutes).
- **RTO (Recovery Time Objective):** maximum acceptable downtime.
- **3-2-1 rule:** 3 copies, 2 different media, 1 off-site (or immutable/cloud).
- Retention policies, backup encryption, verification (checksums), and **regular restore tests**: a backup is only good if it restores.
- SQL Server **recovery models:** **Simple** (no log backups; recover to last full/differential), **Full** (log backups; PITR), **Bulk-logged**.
- Oracle **RMAN** (Recovery Manager), archive log mode; PostgreSQL continuous archiving (`archive_command`) + base backups; tools like pgBackRest, Barman.

---

# 8. Recovery

## 8.1 Failure Types
**Transaction failure** (logical error, deadlock), **system/instance crash** (power loss, OS crash: memory lost, disk intact), **media failure** (disk lost or corrupted), user error, disaster (site lost).

## 8.2 Log-Based Recovery Concepts
- **Write-ahead logging (WAL):** log records are written to stable storage **before** the corresponding data pages.
- **Undo** (roll back uncommitted changes) and **redo** (reapply committed changes not yet written to data files).
- **Checkpoints** limit how much log must be replayed after a crash.
- **ARIES** algorithm: analysis → redo → undo.
- **Crash (instance) recovery** is automatic on restart (roll forward with redo, then roll back uncommitted transactions).

## 8.3 Media Recovery and PITR
1. Restore the last full (and differential/incremental) backup.
2. Apply archived logs/WAL **roll forward** to the desired point (latest, a specific time, or before a bad transaction).
3. Open the database.
- PostgreSQL: restore base backup + set `restore_command` and `recovery_target_time`.
- Oracle RMAN: `RESTORE DATABASE; RECOVER DATABASE UNTIL TIME ...; ALTER DATABASE OPEN RESETLOGS;`
- SQL Server: `RESTORE DATABASE ... WITH NORECOVERY;` then `RESTORE LOG ... WITH STOPAT = '...', RECOVERY;`
- Logical recovery of single objects from exports or Oracle **Flashback** features (flashback query, flashback table, recycle bin).

## 8.4 Disaster Recovery
Standby databases in another site (Oracle Data Guard, PostgreSQL streaming replicas, SQL Server Always On/log shipping), DR runbooks and drills, failover and failback procedures.

---

# 9. Monitoring and Performance Tuning

## 9.1 What to Monitor
- **Availability** (is it up?), connections and sessions, **CPU**, **memory** (buffer cache hit ratio), **disk I/O** (latency, IOPS, throughput), disk space and growth, **locks, blocking and deadlocks**, long-running and **slow queries**, replication lag, error logs, backup success.
- Baselines let you spot anomalies; set alerts with thresholds.

## 9.2 Tools
- PostgreSQL: `pg_stat_activity`, `pg_stat_statements`, `pg_stat_user_tables`, `pg_locks`, logs (`log_min_duration_statement`), pgAdmin, pgBadger.
- Oracle: **AWR** (Automatic Workload Repository) and **ADDM** reports, ASH, Enterprise Manager, `V$` views (V$SESSION, V$SQL).
- SQL Server: **DMVs** (sys.dm_exec_requests, sys.dm_exec_query_stats), **Query Store**, Activity Monitor, Extended Events, SQL Profiler (deprecated).
- MySQL: slow query log, Performance Schema, `SHOW PROCESSLIST`.
- General: Prometheus + Grafana, Zabbix, Datadog, cloud monitoring.

## 9.3 Tuning Methodology
1. Identify the problem (slow query, high CPU, waits) using **wait events** and statistics.
2. Find the top resource-consuming SQL.
3. Analyse execution plans.
4. Fix at the right level: **SQL and indexes first** (biggest gains), then schema design, then instance configuration (memory, parallelism), then OS/hardware.
5. Measure again; change one thing at a time.

## 9.4 Common Tuning Actions
Add/adjust indexes, rewrite queries, update statistics, tune memory (buffer pool/shared_buffers, sort/work memory), connection pooling (PgBouncer), partitioning, caching, archive old data, **VACUUM/ANALYZE** (PostgreSQL), index rebuild/reorganise (fragmentation), reduce lock contention (shorter transactions), separate OLTP and reporting workloads (read replicas).

---

# 10. Indexing and Query Optimisation

## 10.1 Indexes
- An **index** is a data structure that speeds lookups at the cost of storage and slower writes (INSERT/UPDATE/DELETE must maintain indexes).
- **B-tree / B+-tree** (default; equality and range queries, sorting), **hash** (equality only), **bitmap** (low-cardinality columns in data warehouses; Oracle), **GIN/GiST** (full-text, arrays, JSON, spatial in PostgreSQL), **full-text** indexes, **columnstore**.
- **Clustered index** (table rows stored in index order; one per table: SQL Server, InnoDB primary key) vs **non-clustered/secondary** indexes (separate structure pointing to rows).
- **Composite (multi-column) index:** column order matters (**leftmost prefix rule**): an index on (last_name, first_name) helps `WHERE last_name = ?` but not `WHERE first_name = ?` alone.
- **Covering index** (all needed columns in the index → index-only scan; INCLUDE columns), **unique** indexes, **partial/filtered** indexes, **function-based/expression** indexes (`LOWER(email)`).
- Index columns used in WHERE, JOIN, ORDER BY, and foreign keys; avoid indexing tiny tables or very low-selectivity columns; drop unused indexes.

## 10.2 Query Processing and the Optimiser
- Steps: parse → rewrite → **optimise** → execute.
- **Cost-based optimiser (CBO)** estimates costs using **statistics** (row counts, distinct values, histograms) and chooses access paths (full table/sequential scan vs index scan vs index-only scan), **join methods** (**nested loop**: good for small inputs with index; **hash join**: large unsorted inputs, equality; **merge join**: sorted inputs) and **join order**.
- Keep statistics current (`ANALYZE`, `DBMS_STATS.GATHER_TABLE_STATS`, `UPDATE STATISTICS`).
- View plans: **`EXPLAIN` / `EXPLAIN ANALYZE`** (PostgreSQL, MySQL), `EXPLAIN PLAN` + DBMS_XPLAN (Oracle), actual execution plan / `SET STATISTICS IO ON` (SQL Server).

## 10.3 Writing Efficient SQL
- Select only needed columns (avoid `SELECT *`).
- Make predicates **sargable**: avoid functions on indexed columns (`WHERE YEAR(order_date) = 2025` prevents index use; use `order_date >= '2025-01-01' AND order_date < '2026-01-01'`), avoid leading wildcards (`LIKE '%abc'`), implicit type conversions.
- Use joins instead of row-by-row loops (set-based operations); `EXISTS` vs `IN` appropriately; avoid unnecessary DISTINCT and ORDER BY.
- Paginate with keyset pagination for large offsets; batch bulk operations; use bind variables (plan reuse, security).
- **Denormalisation** and **materialised views** for heavy read workloads.

**Example:** `SELECT * FROM orders WHERE customer_id = 42;` on 10 million rows performs a **sequential scan** without an index; after `CREATE INDEX idx_orders_customer ON orders(customer_id);` the plan becomes an **index scan** reading only matching rows.

---

# 11. High Availability and Replication

## 11.1 Availability Targets
**Availability = uptime / total time.** "Nines": 99.9% ≈ **8.76 hours** downtime per year; **99.99% ≈ 52.6 minutes**; 99.999% ≈ 5.26 minutes.

## 11.2 Replication
- Copies data from a **primary (master)** to one or more **replicas (standby/secondary/slaves)**.
- **Synchronous:** commit waits for the replica: **no data loss** (RPO = 0) but higher latency. **Asynchronous:** faster, possible small data loss on failover (**replication lag**).
- **Physical (streaming/log shipping)** replication copies WAL/redo: exact copy. **Logical** replication copies row changes: selective tables, cross-version upgrades.
- Topologies: primary–standby, **read replicas** (scale reads), cascading, **multi-master** (writes on several nodes; conflict resolution needed).
- Products: PostgreSQL streaming replication and logical replication (Patroni for automatic failover), MySQL binlog replication and Group Replication/InnoDB Cluster, **Oracle Data Guard** (physical/logical standby) and **GoldenGate**, **SQL Server Always On Availability Groups**, log shipping, mirroring (deprecated).

## 11.3 Clustering and Failover
- **Failover cluster** (shared storage, one active node: SQL Server FCI, Oracle RAC is active-active with shared storage), **shared-nothing** clusters.
- **Automatic failover** with health checks and a witness/quorum to avoid **split-brain**; virtual IPs or connection routing (HAProxy, PgBouncer, listeners).
- **Sharding:** horizontally partition data across servers by a shard key for write scalability (MongoDB, Citus, Vitess).
- **CAP theorem:** under a network partition, choose consistency or availability.
- Cloud managed HA: AWS RDS Multi-AZ, Aurora, Azure SQL, Google Cloud SQL.

---

# 12. Data Migration

## 12.1 Types
- **Storage migration** (move to new hardware), **database migration** (upgrade version or change DBMS: Oracle → PostgreSQL), **application migration**, **cloud migration** (on-premises → cloud), **schema migrations** during development.

## 12.2 Process
1. **Assess and plan:** inventory objects, data volumes, dependencies, compatibility (data types, SQL dialect, stored procedures), downtime tolerance, rollback plan.
2. **Profile and cleanse** data (quality issues, duplicates).
3. **Map** source to target (schema conversion, data type mapping: Oracle NUMBER → PostgreSQL NUMERIC; VARCHAR2 → VARCHAR).
4. **Extract, transform, load (ETL)** or replicate.
5. **Validate:** row counts, checksums, sample comparisons, application testing.
6. **Cut over** (big bang or phased/trickle with change data capture), then monitor; decommission the old system.

## 12.3 Tools and Methods
pg_dump/pg_restore, mysqldump, Oracle Data Pump (expdp/impdp), SQL Server Import/Export Wizard and **SSIS**, `bcp`, **AWS DMS** and Schema Conversion Tool, Azure Database Migration Service, ora2pg, pgloader, ETL tools (Talend, Informatica), **CDC** (change data capture: Debezium) for near-zero downtime; schema migration tools in development: **Flyway**, **Liquibase**, framework migrations (Rails, Django, Prisma).

## 12.4 Risks
Data loss or corruption, downtime overrun, character set/encoding problems, performance regressions on the new platform, incompatible features, security gaps during transfer (encrypt data in transit).

---

# 13. Hands-on Administration (Oracle, SQL Server, PostgreSQL)

## 13.1 PostgreSQL
```bash
sudo systemctl start postgresql
sudo -u postgres psql
```
```sql
\l                      -- list databases      \du  -- list roles
\c school               -- connect             \dt  -- list tables
CREATE DATABASE school;
CREATE ROLE app LOGIN PASSWORD 'S3cure!';
GRANT CONNECT ON DATABASE school TO app;
SELECT pid, usename, state, query FROM pg_stat_activity;
SELECT pg_size_pretty(pg_database_size('school'));
VACUUM (ANALYZE) students;
EXPLAIN ANALYZE SELECT * FROM students WHERE roll_no = 101;
```
```bash
pg_dump -U postgres -F c school > school.dump          # logical backup
pg_restore -U postgres -d school_restore school.dump
pg_basebackup -D /backups/base -Fp -Xs -P               # physical backup
```

## 13.2 SQL Server
```sql
CREATE LOGIN app_login WITH PASSWORD = 'S3cure!';
USE School; CREATE USER app_user FOR LOGIN app_login;
ALTER ROLE db_datareader ADD MEMBER app_user;
BACKUP DATABASE School TO DISK = 'D:\bak\School_full.bak' WITH COMPRESSION, CHECKSUM;
BACKUP LOG School TO DISK = 'D:\bak\School_log.trn';
RESTORE DATABASE School FROM DISK = 'D:\bak\School_full.bak' WITH NORECOVERY;
RESTORE LOG School FROM DISK = 'D:\bak\School_log.trn' WITH RECOVERY;
DBCC CHECKDB('School');                         -- integrity check
SELECT * FROM sys.dm_exec_requests;             -- running requests
```
Tools: **SQL Server Management Studio (SSMS)**, Azure Data Studio, SQL Server Agent (scheduled jobs and maintenance plans).

## 13.3 Oracle
```sql
sqlplus / as sysdba
STARTUP; SHUTDOWN IMMEDIATE;
CREATE TABLESPACE app_data DATAFILE '/u01/oradata/app01.dbf' SIZE 500M AUTOEXTEND ON;
CREATE USER app IDENTIFIED BY "S3cure!" DEFAULT TABLESPACE app_data QUOTA UNLIMITED ON app_data;
GRANT CREATE SESSION, CREATE TABLE TO app;
SELECT username, status FROM v$session;
SELECT tablespace_name, ROUND(SUM(bytes)/1024/1024) MB FROM dba_data_files GROUP BY tablespace_name;
```
```bash
rman target /
RMAN> BACKUP DATABASE PLUS ARCHIVELOG;
RMAN> LIST BACKUP;
expdp system DIRECTORY=dp_dir DUMPFILE=app.dmp SCHEMAS=app
```
Shutdown modes: NORMAL (wait for users), TRANSACTIONAL, **IMMEDIATE** (roll back active transactions), ABORT (instance recovery needed at next startup). Startup stages: **NOMOUNT** (instance started) → **MOUNT** (control file read) → **OPEN**.

## 13.4 Routine DBA Checklist
Daily: check availability, backups, error logs, disk space, replication lag, blocking. Weekly: review slow queries, index maintenance, statistics, security events. Monthly/quarterly: capacity planning, patching, restore tests, access reviews, DR drills.

---

# 14. Master Fact Sheet

| Topic | Key fact |
|-------|----------|
| DA vs DBA | business data policies vs technical database management |
| Three-schema architecture | external, conceptual, internal |
| ACID | atomicity, consistency, isolation, durability |
| Isolation levels | read uncommitted, read committed, repeatable read, serializable |
| MVCC | readers don't block writers |
| Oracle instance | SGA + background processes (DBWn, LGWR, CKPT, SMON, PMON, ARCn) |
| SQL Server system DBs | master, model, msdb, tempdb |
| Default ports | PostgreSQL 5432, MySQL 3306, SQL Server 1433, Oracle 1521 |
| Oracle storage | tablespace → segment → extent → block |
| PostgreSQL maintenance | VACUUM and ANALYZE (autovacuum) |
| Least privilege | grant only what is needed |
| WITH GRANT OPTION | grantee can grant onward |
| TDE | transparent encryption at rest |
| Incremental vs differential | since last backup vs since last full |
| PITR | base backup + archived logs |
| RPO / RTO | data loss / downtime limits |
| 3-2-1 rule | 3 copies, 2 media, 1 off-site |
| WAL | log before data |
| Recovery | redo committed, undo uncommitted |
| Tuning order | SQL and indexes first |
| B-tree | equality and range |
| Bitmap index | low cardinality, warehouses |
| Clustered index | one per table; rows in key order |
| Leftmost prefix | composite index column order matters |
| EXPLAIN ANALYZE | shows actual plan and timing |
| Join methods | nested loop, hash, merge |
| Sargable | no functions on indexed columns |
| 99.99% availability | ~52.6 minutes downtime/year |
| Sync vs async replication | no data loss vs possible lag |
| Oracle HA | Data Guard, RAC |
| SQL Server HA | Always On Availability Groups |
| Migration tools | Data Pump, pg_dump, AWS DMS, Flyway/Liquibase |
| Oracle startup | NOMOUNT → MOUNT → OPEN |
