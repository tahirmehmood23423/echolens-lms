# NSCT Big Data Analytics: Complete Preparation Guide (BS DS Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Data Science). It follows the HEC NSCT 2027 course outline for Big Data Analytics.

## Course Map

| # | Topic |
|---|-------|
| 1 | Introduction and overview of big data systems |
| 2 | Platforms for big data and Hadoop as a platform |
| 3 | Hadoop Distributed File System (HDFS) |
| 4 | MapReduce framework |
| 5 | Resource management with YARN |
| 6 | Scala basics |
| 7 | Advanced Scala: functional programming and collections |
| 8 | Resilient Distributed Datasets (RDDs) |
| 9 | Apache Spark architecture and execution |
| 10 | Spark SQL and DataFrames |
| 11 | Data analytics on Hadoop and Spark |
| 12 | Machine learning on Hadoop and Spark (MLlib) |
| 13 | Spark Streaming |
| 14 | Other components of the Hadoop ecosystem |
| 15 | Master fact sheet |

---

# 1. Introduction and Overview of Big Data Systems

## 1.1 What Big Data Is
Data sets too large, fast or varied for traditional single-machine databases and tools to store and process in acceptable time.

## 1.2 The Vs
- **Volume:** terabytes to petabytes and beyond.
- **Velocity:** speed of generation and processing (streams, sensors, clicks).
- **Variety:** structured (tables), **semi-structured** (JSON, XML, logs), **unstructured** (text, images, video).
- **Veracity:** uncertainty and quality of data.
- **Value:** the useful insight extracted. (Some sources add variability and visualisation.)

## 1.3 Why New Systems
- **Scale up (vertical):** bigger machine, limited and expensive. **Scale out (horizontal):** many commodity machines: cheaper and nearly unlimited, but machines fail, so software must handle failures.
- **Move computation to data** (data locality) instead of moving huge data over the network.
- Disk throughput limits: reading 1 TB at 100 MB/s takes ~3 hours on one disk but minutes across 100 disks in parallel.

## 1.4 Types of Analytics
**Descriptive** (what happened), **diagnostic** (why), **predictive** (what will happen), **prescriptive** (what should we do).

## 1.5 Processing Styles
- **Batch processing:** large stored data, high latency (MapReduce, Spark batch).
- **Stream processing:** continuous data, low latency (Spark Streaming, Flink, Storm, Kafka Streams).
- **Interactive queries:** SQL on big data (Hive, Impala, Spark SQL, Presto).
- **Lambda architecture:** batch layer + speed layer + serving layer. **Kappa architecture:** everything as a stream.

## 1.6 Storage Concepts
**Data lake** (raw data of any type, schema-on-read) vs **data warehouse** (structured, cleaned, schema-on-write). **NoSQL** databases: key-value (Redis, DynamoDB), document (MongoDB), column-family (HBase, Cassandra), graph (Neo4j). **CAP theorem** trade-offs and **BASE** (basically available, soft state, eventually consistent).

---

# 2. Platforms for Big Data and Hadoop as a Platform

## 2.1 Platforms
- **Apache Hadoop** (open source, Doug Cutting and Mike Cafarella, inspired by Google's GFS and MapReduce papers, 2003–2004).
- **Apache Spark** (UC Berkeley AMPLab, in-memory processing).
- Cloud platforms: **AWS EMR**, Google Cloud Dataproc and BigQuery, Azure HDInsight and Databricks; distributions from Cloudera.
- Stream platforms: Kafka, Flink, Storm.

## 2.2 Hadoop Core Components
| Component | Role |
|-----------|------|
| **HDFS** | distributed, fault-tolerant storage |
| **MapReduce** | batch processing programming model |
| **YARN** | cluster resource management and job scheduling (Hadoop 2+) |
| **Hadoop Common** | shared libraries and utilities |

## 2.3 Hadoop Design Principles
Commodity hardware, failure is normal (replication and re-execution), data locality, write-once-read-many, simple programming model, linear scalability.

## 2.4 Hadoop Modes
**Standalone (local)**, **pseudo-distributed** (all daemons on one machine), **fully distributed** (cluster). Configured via `core-site.xml`, `hdfs-site.xml`, `mapred-site.xml`, `yarn-site.xml`.

---

# 3. Hadoop Distributed File System (HDFS)

## 3.1 Architecture (master–worker)
- **NameNode (master):** stores the **namespace and metadata** (file names, permissions, block locations) in memory; the **fsimage** and **edit log** persist it. A single point of failure in Hadoop 1.
- **DataNodes (workers):** store actual **blocks** on local disks; send **heartbeats** (every 3 s) and **block reports** to the NameNode.
- **Secondary NameNode:** periodically merges the edit log into fsimage (**checkpointing**); it is *not* a hot standby.
- **HA (Hadoop 2+):** active and standby NameNodes with shared edits (JournalNodes) and ZooKeeper failover. **HDFS Federation:** several NameNodes for separate namespaces.

## 3.2 Blocks and Replication
- Files are split into large blocks: **128 MB default** (64 MB in Hadoop 1). Large blocks reduce seek overhead and metadata.
- **Replication factor default 3.** **Rack-aware placement:** first replica on the writer's node (or a random node), second on a node in a **different rack**, third on a different node in the **same rack as the second**.
- **Example:** a 300 MB file → 3 blocks (128 + 128 + 44 MB); with replication 3 it uses 900 MB of raw storage and 9 block replicas. The last block only uses 44 MB on disk.

## 3.3 Reads and Writes
- **Write:** client asks the NameNode for DataNodes, then streams data through a **pipeline** of DataNodes; acknowledgements flow back.
- **Read:** client gets block locations from the NameNode, then reads directly from the nearest DataNode.
- The NameNode never carries file data itself.

## 3.4 Characteristics
Good for very large files and streaming (sequential) access with high throughput. Not good for low-latency access, many small files (each uses NameNode memory) or random in-place updates (files are append-only).

## 3.5 Commands
`hdfs dfs -ls /`, `-mkdir`, `-put local hdfs`, `-get`, `-cat`, `-rm`, `-du`, `-setrep`; `hdfs fsck /` checks health; `hdfs dfsadmin -report`.

---

# 4. MapReduce Framework

## 4.1 Model
A job processes key-value pairs in two user-defined functions:
- **map(k1, v1) → list(k2, v2)**
- **reduce(k2, list(v2)) → list(k3, v3)**

Between them the framework performs **shuffle and sort**: all values with the same key go to the same reducer, sorted by key.

## 4.2 Word Count Example
Input lines: "big data big" and "data is big".
- Map emits: (big, 1), (data, 1), (big, 1), (data, 1), (is, 1), (big, 1).
- Shuffle groups: big → [1, 1, 1], data → [1, 1], is → [1].
- Reduce outputs: (big, 3), (data, 2), (is, 1).

## 4.3 Execution Flow
1. **InputFormat** splits input into **input splits** (usually one per block); **RecordReader** produces key-value records.
2. One **map task** per split, run where the data lives when possible.
3. Map output is buffered in memory, **partitioned** (default hash(key) mod R), sorted and spilled to local disk.
4. Optional **combiner** ("mini-reducer") aggregates map output locally to cut network traffic (only for associative, commutative operations such as sum or max, not average directly).
5. **Shuffle:** reducers fetch their partitions over the network and **merge-sort** them.
6. Reducers write results to HDFS (part-r-00000 …) via **OutputFormat**.

## 4.4 Fault Tolerance
Failed tasks are re-executed on other nodes; **speculative execution** launches backup copies of slow tasks (stragglers). Intermediate map output is on local disk, final output on HDFS.

## 4.5 Patterns and Limits
- Patterns: filtering, summarisation (counting, averages), **inverted index**, joins (**reduce-side join**, **map-side/replicated join**), sorting (TeraSort), top-N.
- Limits: disk I/O between every job, poor for **iterative** algorithms (machine learning, graphs) and interactive queries, verbose Java code. Spark addresses these.

---

# 5. Resource Management with YARN

## 5.1 Why YARN
In Hadoop 1, the **JobTracker** handled both resource management and job monitoring, limiting scalability (~4000 nodes) and only supporting MapReduce. **YARN (Yet Another Resource Negotiator)** in Hadoop 2 separates these concerns so many engines (MapReduce, Spark, Tez, Flink) can share a cluster.

## 5.2 Components
| Component | Role |
|-----------|------|
| **ResourceManager (RM)** | global master; contains the **Scheduler** (allocates resources) and **ApplicationsManager** (accepts jobs, starts ApplicationMasters) |
| **NodeManager (NM)** | per-node agent; launches and monitors **containers**, reports resource usage |
| **ApplicationMaster (AM)** | one per application; negotiates containers from the RM and tracks its tasks |
| **Container** | a bundle of resources (CPU vcores, memory) on a node |

## 5.3 Application Flow
Client submits → RM allocates a container for the AM → AM registers and requests containers → NMs launch tasks in containers → AM monitors progress → AM unregisters when finished.

## 5.4 Schedulers
- **FIFO scheduler:** simple queue order.
- **Capacity scheduler:** hierarchical queues with guaranteed capacity shares per organisation.
- **Fair scheduler:** all running apps get an equal share over time.

---

# 6. Scala Basics

## 6.1 Why Scala
Spark is written in **Scala**; Scala runs on the **JVM**, interoperates with Java, and combines **object-oriented** and **functional** programming with concise, statically typed code and type inference.

## 6.2 Basics
```scala
val name: String = "NSCT"   // immutable (preferred)
var count = 0                // mutable; type inferred as Int
def square(x: Int): Int = x * x
val add = (a: Int, b: Int) => a + b   // anonymous function (lambda)
if (count > 0) "positive" else "non-positive"   // if is an expression
for (i <- 1 to 5) println(i)          // 1 to 5 inclusive; 1 until 5 excludes 5
```
- Types: Int, Long, Double, Boolean, Char, String, Unit (like void), Any (top type), Nothing (bottom type).
- Everything is an expression; the last expression is the return value.
- String interpolation: `s"Hello $name"`.

## 6.3 Classes and Objects
```scala
class Student(val name: String, var gpa: Double) {
  def isHonours: Boolean = gpa >= 3.5
}
object Main { def main(args: Array[String]): Unit = println("hi") }  // singleton object
case class Point(x: Int, y: Int)   // immutable data class with equals, toString, pattern matching
trait Shape { def area: Double }   // like an interface with optional implementation
```
**Companion object:** an object with the same name as a class, holding static-like members and factory `apply` methods.

---

# 7. Advanced Scala: Functional Programming and Collections

## 7.1 Collections
Immutable by default: `List`, `Vector`, `Set`, `Map`, `Array` (mutable), tuples `(1, "a")`, `Option` (`Some(x)` / `None`) instead of null.

## 7.2 Higher-Order Functions
```scala
val nums = List(1, 2, 3, 4, 5)
nums.map(_ * 2)                 // List(2, 4, 6, 8, 10)
nums.filter(_ % 2 == 0)         // List(2, 4)
nums.reduce(_ + _)              // 15
nums.foldLeft(0)(_ + _)         // 15 with an initial value
List("a b", "c").flatMap(_.split(" "))   // List(a, b, c)
nums.groupBy(_ % 2)             // Map(1 -> List(1,3,5), 0 -> List(2,4))
nums.zip(List("a","b"))         // List((1,a), (2,b))
```
These same operations appear in Spark's API.

## 7.3 Pattern Matching
```scala
x match {
  case 0 => "zero"
  case n if n < 0 => "negative"
  case Point(a, b) => s"point $a,$b"
  case _ => "other"
}
```

## 7.4 Other Advanced Features
**Closures**, **currying** (`def add(a: Int)(b: Int)`), **lazy val**, **implicits/givens**, generics with variance (+T, −T), **traits** for mixins, `Future` for concurrency, **tail recursion** (`@tailrec`). Functional principles: immutability, pure functions (no side effects), functions as first-class values.

---

# 8. Resilient Distributed Datasets (RDDs)

## 8.1 What an RDD Is
An **RDD** is Spark's core abstraction: an **immutable, partitioned collection of records** distributed across the cluster, which can be rebuilt after failures.
- **Resilient:** recomputed from its **lineage** (the graph of transformations that created it) instead of replicating data.
- **Distributed:** split into **partitions** processed in parallel.
- **Lazy evaluation:** transformations only build a plan; nothing runs until an **action**.

## 8.2 Creating RDDs
`sc.parallelize(Seq(1, 2, 3))`, `sc.textFile("hdfs://…")`, or by transforming another RDD.

## 8.3 Transformations vs Actions
| Transformations (lazy, return RDD) | Actions (trigger execution, return value/write) |
|-----------------------------------|----------------------------------------------|
| map, flatMap, filter, distinct, sample | collect, count, first, take(n), reduce |
| union, intersection, cartesian | foreach, saveAsTextFile |
| groupByKey, reduceByKey, aggregateByKey, sortByKey | countByKey, takeOrdered |
| join, cogroup, mapValues, repartition, coalesce | |

## 8.4 Narrow vs Wide Dependencies
- **Narrow:** each parent partition feeds at most one child partition (map, filter): pipelined in one stage, no shuffle.
- **Wide:** child partitions depend on many parent partitions (groupByKey, reduceByKey, join): need a **shuffle** and create a **stage boundary**.
- Prefer **reduceByKey** over **groupByKey**: it combines locally before shuffling.

## 8.5 Word Count in Spark (Scala)
```scala
val counts = sc.textFile("in.txt")
  .flatMap(_.split(" "))
  .map(w => (w, 1))
  .reduceByKey(_ + _)
counts.saveAsTextFile("out")
```

## 8.6 Persistence
`cache()` (memory) or `persist(StorageLevel.MEMORY_AND_DISK)` keeps an RDD for reuse: essential for iterative algorithms. `unpersist()` releases it. **Broadcast variables** share read-only data efficiently; **accumulators** aggregate counters from workers.

---

# 9. Apache Spark Architecture and Execution

## 9.1 Why Spark
In-memory computation (up to ~100× faster than MapReduce for iterative jobs), a unified engine for batch, SQL, streaming, ML and graphs, and APIs in **Scala, Java, Python (PySpark), R and SQL**.

## 9.2 Architecture
- **Driver program:** runs `main`, creates the **SparkSession/SparkContext**, builds the **DAG** and schedules tasks.
- **Cluster manager:** standalone, **YARN**, Kubernetes or Mesos; allocates resources.
- **Executors:** JVM processes on worker nodes that run tasks and cache data.

## 9.3 Execution Model
Application → **jobs** (one per action) → **stages** (split at shuffle boundaries by the **DAG scheduler**) → **tasks** (one per partition, sent by the **task scheduler** to executors).

## 9.4 Spark Stack
| Library | Purpose |
|---------|---------|
| Spark Core | RDDs, scheduling, memory, fault recovery |
| **Spark SQL** | structured data, DataFrames, SQL |
| **Spark Streaming / Structured Streaming** | stream processing |
| **MLlib** | machine learning |
| **GraphX** | graph processing (PageRank, connected components) |

## 9.5 Spark vs MapReduce
| MapReduce | Spark |
|-----------|-------|
| disk between steps | in-memory between steps |
| map and reduce only | rich operators, DAG |
| batch only | batch, interactive, streaming, ML |
| verbose Java | concise Scala/Python |
| fault tolerance by re-execution and HDFS | fault tolerance by lineage |

---

# 10. Spark SQL and DataFrames

## 10.1 DataFrames and Datasets
- **DataFrame:** a distributed table with named columns and a schema (like a pandas or SQL table).
- **Dataset:** typed version (Scala/Java). DataFrame = Dataset[Row].
- Optimised by the **Catalyst optimiser** (logical plan → optimised logical plan → physical plan, with predicate pushdown and column pruning) and the **Tungsten** execution engine (memory management, code generation). Usually faster than raw RDDs.

## 10.2 Examples (PySpark)
```python
from pyspark.sql import SparkSession, functions as F
spark = SparkSession.builder.appName("nsct").getOrCreate()
df = spark.read.option("header", True).csv("sales.csv", inferSchema=True)
df.printSchema(); df.show(5)
df.filter(F.col("amount") > 1000).groupBy("region").agg(F.sum("amount").alias("total")).orderBy(F.desc("total")).show()
df.createOrReplaceTempView("sales")
spark.sql("SELECT region, AVG(amount) FROM sales GROUP BY region").show()
df.write.mode("overwrite").parquet("out/sales.parquet")
```

## 10.3 Data Sources and Formats
CSV, JSON, **Parquet** (columnar, compressed, default for Spark), ORC, Avro, JDBC databases, Hive tables, Delta Lake. Columnar formats speed up analytic queries that read few columns.

## 10.4 Useful Operations
select, filter/where, withColumn, groupBy/agg, join (inner, left, broadcast join for small tables), window functions (rank, lag), union, dropna/fillna, explain() to see the plan.

---

# 11. Data Analytics on Hadoop and Spark

## 11.1 Typical Pipeline
Ingest (Sqoop, Flume, Kafka) → store raw data in HDFS/data lake → clean and transform (Spark, Hive, Pig) → analyse (Spark SQL, Hive, Impala) → visualise (Tableau, Superset, Zeppelin/Jupyter notebooks).

## 11.2 Common Analytics Tasks
- Aggregations: totals, averages, counts per group; top-N; distinct counts (approx with HyperLogLog).
- **Joins** of large tables: shuffle (sort-merge) joins vs **broadcast joins** when one table is small.
- **Window analytics:** running totals, moving averages, sessionisation.
- Log analysis, clickstream analysis, ETL, sentiment analysis of text.

## 11.3 Performance Tips
- Choose the right number of **partitions** (2–4 per core); repartition/coalesce sensibly.
- Avoid **data skew** (a few keys with huge counts): use salting.
- Cache reused data; filter early; use Parquet and partitioned tables; prefer DataFrames over RDDs; avoid `collect()` on big data.
- Hive on Tez/Spark and **partitioning/bucketing** tables speed SQL queries.

---

# 12. Machine Learning on Hadoop and Spark (MLlib)

## 12.1 Why Distributed ML
Training data that doesn't fit one machine; iterative algorithms benefit from Spark caching. **Apache Mahout** was the early MapReduce-based ML library (slow for iterations); **Spark MLlib** replaced it.

## 12.2 MLlib Contents
- **Classification/regression:** logistic and linear regression, decision trees, random forests, gradient-boosted trees, naïve Bayes, linear SVM.
- **Clustering:** k-means (k-means|| initialisation), Gaussian mixture, bisecting k-means, LDA (topic modelling).
- **Recommendation:** **ALS (alternating least squares)** collaborative filtering.
- **Frequent pattern mining:** FP-Growth.
- **Feature engineering:** Tokenizer, HashingTF, IDF, StringIndexer, OneHotEncoder, VectorAssembler, StandardScaler, PCA.

## 12.3 Pipelines
```python
from pyspark.ml import Pipeline
from pyspark.ml.feature import StringIndexer, VectorAssembler
from pyspark.ml.classification import LogisticRegression
from pyspark.ml.evaluation import BinaryClassificationEvaluator
pipe = Pipeline(stages=[StringIndexer(inputCol="label_str", outputCol="label"),
                        VectorAssembler(inputCols=["age", "income"], outputCol="features"),
                        LogisticRegression(maxIter=20)])
train, test = df.randomSplit([0.8, 0.2], seed=42)
model = pipe.fit(train)
print(BinaryClassificationEvaluator().evaluate(model.transform(test)))  # AUC
```
- **Transformer** (`transform`: DataFrame → DataFrame), **Estimator** (`fit`: produces a Transformer/model), **Pipeline** chains stages, **ParamGridBuilder + CrossValidator** tune hyperparameters.
- Distributed deep learning: TensorFlow on Spark, Horovod; graph analytics with GraphX/GraphFrames.

---

# 13. Spark Streaming

## 13.1 Concepts
- **Spark Streaming (DStreams):** splits the live stream into **micro-batches** (e.g. every 1 s); each batch is an RDD. A **DStream** is a sequence of RDDs.
- **Structured Streaming (newer):** treats a stream as an **unbounded table** that grows; you write DataFrame queries and Spark runs them incrementally. Supports **event-time** processing, **watermarks** for late data and **exactly-once** guarantees with checkpointing.

## 13.2 Sources and Sinks
Sources: **Kafka**, files, sockets, Kinesis. Sinks: files, Kafka, console, memory, databases (foreachBatch). Output modes: **append**, **complete**, **update**.

## 13.3 Windows
- **Tumbling window:** fixed, non-overlapping (every 10 minutes).
- **Sliding window:** window length + slide interval (10-minute window every 5 minutes).
- Stateful operations: `updateStateByKey`, `mapGroupsWithState`.

```python
lines = spark.readStream.format("socket").option("host", "localhost").option("port", 9999).load()
words = lines.select(F.explode(F.split(lines.value, " ")).alias("word"))
counts = words.groupBy("word").count()
counts.writeStream.outputMode("complete").format("console").start().awaitTermination()
```

## 13.4 Fault Tolerance
**Checkpointing** of metadata and state to reliable storage, write-ahead logs, replayable sources (Kafka offsets). Alternatives: **Apache Flink** (true record-at-a-time streaming, low latency), Storm, Kafka Streams.

---

# 14. Other Components of the Hadoop Ecosystem

| Tool | Purpose |
|------|---------|
| **Hive** | SQL-like queries (HiveQL) on HDFS data; data warehouse; metastore holds schemas; schema-on-read |
| **Pig** | data-flow scripting language (Pig Latin) compiled to MapReduce/Tez |
| **HBase** | column-family NoSQL database on HDFS (modelled on Google Bigtable); random real-time read/write |
| **Sqoop** | bulk import/export between relational databases and HDFS |
| **Flume** | collects and moves streaming log data into HDFS |
| **Kafka** | distributed publish-subscribe messaging / event streaming (topics, partitions, brokers, producers, consumers) |
| **ZooKeeper** | distributed coordination: configuration, naming, leader election, locks |
| **Oozie** | workflow scheduler for Hadoop jobs (DAG of actions) |
| **Ambari** | cluster provisioning, management and monitoring |
| **Mahout** | scalable machine learning (older) |
| **Tez** | DAG execution engine faster than MapReduce for Hive/Pig |
| **Impala / Presto (Trino) / Drill** | low-latency interactive SQL |
| **Cassandra** | wide-column NoSQL, masterless, high availability |
| **Airflow** | modern workflow orchestration |

**Example question:** Which tool imports data from MySQL into HDFS? → **Sqoop**. Which coordinates distributed services? → **ZooKeeper**. Which provides random real-time access on HDFS? → **HBase**.

---

# 15. Master Fact Sheet

| Topic | Key fact |
|-------|----------|
| 5 Vs | volume, velocity, variety, veracity, value |
| HDFS block | 128 MB default (64 MB in Hadoop 1) |
| Replication | 3 by default, rack-aware |
| NameNode | metadata; DataNodes store blocks |
| Secondary NameNode | checkpointing, not failover |
| MapReduce | map → shuffle & sort → reduce |
| Combiner | local reduce; associative + commutative ops |
| Partitioner | default hash(key) mod reducers |
| YARN | ResourceManager, NodeManager, ApplicationMaster, containers |
| Schedulers | FIFO, Capacity, Fair |
| Scala | JVM, OO + functional; val immutable, var mutable |
| RDD | immutable, partitioned, lazy, lineage-based recovery |
| Narrow vs wide | no shuffle vs shuffle (stage boundary) |
| reduceByKey vs groupByKey | reduceByKey combines before shuffle |
| Spark job → stage → task | action → shuffle boundary → partition |
| Catalyst / Tungsten | query optimiser / execution engine |
| Parquet | columnar, compressed |
| MLlib | Transformer, Estimator, Pipeline; ALS for recommendations |
| Structured Streaming | unbounded table, micro-batches, watermarks |
| Hive / Pig / HBase / Sqoop / Flume / ZooKeeper / Oozie | SQL / dataflow / NoSQL / RDBMS import / log ingest / coordination / workflows |
