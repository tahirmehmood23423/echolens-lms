# NSCT Data Mining: Complete Preparation Guide (BS DS Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Data Science). It follows the HEC NSCT 2027 course outline for Data Mining.

## Course Map

| # | Topic |
|---|-------|
| 1 | Introduction to data mining and basic concepts |
| 2 | Data pre-processing techniques |
| 3 | Summary statistics and data exploration |
| 4 | Association rule mining: Apriori |
| 5 | Frequent pattern trees (FP-Growth) |
| 6 | Introduction to classification and evaluation |
| 7 | Decision trees |
| 8 | Naïve Bayes, k-nearest neighbours and SVM |
| 9 | Partitioning clustering: k-means and k-medians |
| 10 | Hierarchical clustering and self-organising maps |
| 11 | Outlier and anomaly detection |
| 12 | Web and social network mining |
| 13 | Data mining trends and research frontiers |
| 14 | Implementing data mining in Python |
| 15 | Master formula and fact sheet |

---

# 1. Introduction to Data Mining and Basic Concepts

## 1.1 What Data Mining Is
**Data mining** is the automatic discovery of interesting, non-trivial, previously unknown and potentially useful **patterns** from large data sets. It is the core step of **Knowledge Discovery in Databases (KDD)**.

## 1.2 The KDD Process
1. **Data cleaning** (remove noise and inconsistencies)
2. **Data integration** (combine sources)
3. **Data selection** (choose relevant data)
4. **Data transformation** (normalise, aggregate)
5. **Data mining** (apply algorithms)
6. **Pattern evaluation** (find truly interesting patterns)
7. **Knowledge presentation** (visualise and report)

**CRISP-DM** (industry standard): business understanding → data understanding → data preparation → modelling → evaluation → deployment.

## 1.3 Data Mining Tasks
| Task | Type | Example |
|------|------|---------|
| Classification | predictive, supervised | spam vs not spam |
| Regression | predictive | predict house price |
| Clustering | descriptive, unsupervised | customer segments |
| Association rules | descriptive | bread → butter |
| Anomaly detection | descriptive | credit card fraud |
| Sequential pattern / time series | descriptive/predictive | buying sequences, forecasting |

## 1.4 Kinds of Data and Attributes
- Data sources: relational databases, data warehouses, transactional data, text, web, graphs, time series, spatial, streams.
- **Attribute types:** **nominal** (colours, IDs), **binary** (symmetric or asymmetric), **ordinal** (small < medium < large), **numeric**: **interval** (temperature in °C, no true zero) and **ratio** (height, income; true zero).
- **Discrete** vs **continuous** attributes.

## 1.5 Challenges
Scalability, high dimensionality, heterogeneous and complex data, data quality, privacy, distributed data, interpreting patterns.

---

# 2. Data Pre-processing Techniques

Real data is **incomplete**, **noisy** and **inconsistent**. "Garbage in, garbage out."

## 2.1 Data Cleaning
- **Missing values:** ignore the tuple, fill manually, use a global constant, fill with the **mean/median** (or class-wise mean), or predict with regression/decision trees (most accurate).
- **Noisy data:** **binning** (smooth by bin means, medians or boundaries), regression, clustering to find outliers.
- **Binning example:** sorted prices 4, 8, 15, 21, 21, 24, 25, 28, 34 → equal-frequency bins of 3: {4, 8, 15}, {21, 21, 24}, {25, 28, 34}. Smoothing by means: 9, 9, 9 / 22, 22, 22 / 29, 29, 29.

## 2.2 Data Integration
Merge sources; resolve **schema** and **entity identification** problems (cust_id vs customer_no), detect **redundancy** with correlation (χ² test for nominal, Pearson's r for numeric) and resolve value conflicts (units, scales).

## 2.3 Data Reduction
- **Dimensionality reduction:** **PCA** (principal component analysis), wavelet transforms, attribute subset selection (forward selection, backward elimination, decision-tree induction).
- **Numerosity reduction:** regression models, histograms, clustering, **sampling** (simple random with or without replacement, stratified, cluster).
- **Data compression.**

## 2.4 Data Transformation and Discretisation
- **Min-max normalisation:** v' = (v − min) / (max − min) × (new_max − new_min) + new_min.
  - Example: income 73,600 with min 12,000, max 98,000 → (73,600 − 12,000) / 86,000 = **0.716** on [0, 1].
- **Z-score normalisation:** v' = (v − μ) / σ. Example: μ = 54,000, σ = 16,000 → (73,600 − 54,000) / 16,000 = **1.225**.
- **Decimal scaling:** v' = v / 10ʲ, the smallest j with max |v'| < 1.
- **Discretisation:** equal-width or equal-frequency binning, histogram, cluster or entropy-based; **concept hierarchies** (street → city → province → country).
- Smoothing, aggregation, attribute construction, one-hot encoding of nominal attributes.

---

# 3. Summary Statistics and Data Exploration

## 3.1 Central Tendency
- **Mean** (sensitive to outliers), **trimmed mean**, **median** (middle value), **mode** (most frequent), **midrange** = (min + max)/2.
- Distribution shape: symmetric (mean ≈ median ≈ mode), **positively skewed** (mean > median), **negatively skewed** (mean < median).

## 3.2 Dispersion
- **Range**, **quartiles** Q1, Q3, **IQR = Q3 − Q1**.
- **Five-number summary:** min, Q1, median, Q3, max, shown in a **box plot**.
- **Outlier rule:** values below Q1 − 1.5 × IQR or above Q3 + 1.5 × IQR.
- **Variance** σ² = Σ(x − μ)² / N and **standard deviation** σ.

## 3.3 Similarity and Dissimilarity
- **Euclidean distance:** √Σ(xᵢ − yᵢ)². **Manhattan:** Σ|xᵢ − yᵢ|. **Minkowski:** (Σ|xᵢ − yᵢ|ᵖ)^(1/p). **Supremum (Chebyshev):** max |xᵢ − yᵢ|.
  - Example: x = (1, 2), y = (3, 5): Euclidean = √(4 + 9) = **3.61**, Manhattan = **5**, supremum = **3**.
- **Cosine similarity** = (x · y) / (‖x‖‖y‖): used for text documents.
- **Jaccard coefficient** for asymmetric binary data = q / (q + r + s) (q = both 1, r and s = mismatches).
- **Simple matching coefficient** for symmetric binary data.

## 3.4 Visual Exploration
Histograms, box plots, quantile plots, Q-Q plots, scatter plots, scatter-plot matrices, heat maps.

---

# 4. Association Rule Mining: Apriori

## 4.1 Concepts
- **Itemset:** a set of items; a **k-itemset** has k items.
- **Support** of X = fraction of transactions containing X.
- Rule X → Y: **support** = P(X ∪ Y); **confidence** = support(X ∪ Y) / support(X).
- **Frequent itemset:** support ≥ **min_sup**. **Strong rule:** support ≥ min_sup and confidence ≥ **min_conf**.
- **Lift** = confidence(X → Y) / support(Y). Lift > 1: positive correlation; = 1: independent; < 1: negative.

## 4.2 Apriori Property
**All non-empty subsets of a frequent itemset must also be frequent** (anti-monotone / downward closure). If an itemset is infrequent, all its supersets are infrequent, so they are pruned.

## 4.3 Apriori Algorithm
1. Scan the database to find frequent 1-itemsets L₁.
2. **Join:** Lₖ₋₁ ⋈ Lₖ₋₁ generates candidates Cₖ.
3. **Prune:** remove candidates with any infrequent (k−1)-subset.
4. Scan the database to count support; keep those ≥ min_sup as Lₖ.
5. Repeat until no new frequent itemsets. Then generate rules from each frequent itemset.

## 4.4 Worked Example
Transactions: T1 {A, B, C}, T2 {A, C}, T3 {A, D}, T4 {B, E, F}. min_sup = 50% (2 transactions).
- L₁: A (3), B (2), C (2). D, E, F (1) are pruned.
- C₂: {A,B} 1, {A,C} 2, {B,C} 1 → L₂ = {A, C}.
- Rules: A → C: support 50%, confidence 2/3 = **66.7%**. C → A: confidence 2/2 = **100%**.

## 4.5 Weaknesses and Improvements
Many candidates and many database scans. Improvements: hash-based counting, transaction reduction, partitioning, sampling, dynamic itemset counting, and FP-Growth (no candidate generation). **Closed** itemsets (no superset with the same support) and **maximal** itemsets (no frequent superset) compress the output.

---

# 5. Frequent Pattern Trees (FP-Growth)

## 5.1 Idea
FP-Growth mines frequent itemsets **without candidate generation**, scanning the database only **twice**.

## 5.2 Building the FP-Tree
1. Scan 1: count item supports; discard infrequent items; sort the rest in **descending support** order (the F-list).
2. Scan 2: for each transaction, sort its frequent items by the F-list and insert them as a path from the root; shared prefixes share nodes and increase counts.
3. Keep a **header table** linking all nodes of each item (node-links).

## 5.3 Mining
For each item, starting from the least frequent:
1. Collect its **conditional pattern base** (prefix paths ending at that item, with counts).
2. Build a **conditional FP-tree** from those paths (dropping infrequent items).
3. Recursively mine it; append the item to every pattern found.

## 5.4 Apriori vs FP-Growth
| Apriori | FP-Growth |
|---------|-----------|
| breadth-first, candidate generate-and-test | depth-first, divide-and-conquer |
| many database scans | two scans |
| slow with long patterns or low support | compact tree, usually much faster |
| simple to implement | tree may not fit memory for huge sparse data |

Other algorithm: **ECLAT** uses a vertical (item → transaction-ID list) format and intersects TID lists.

---

# 6. Introduction to Classification and Evaluation

## 6.1 Classification
A two-step process: **learning (training)** a model from labelled data, then **classification (testing/prediction)** of new data. Supervised learning; the class label is categorical. (Predicting a numeric value is **regression**.)
- Types: **binary**, **multi-class**, **multi-label**; eager learners (decision trees, Naïve Bayes, SVM) vs **lazy learners** (k-NN).

## 6.2 Evaluation Methods
- **Holdout** (e.g. 2/3 train, 1/3 test), **random subsampling**, **k-fold cross-validation** (usually 10-fold), **leave-one-out**, **bootstrap** (.632 bootstrap).
- **Overfitting:** model fits noise in training data and generalises poorly; **underfitting:** too simple.

## 6.3 Confusion Matrix and Metrics
| | Predicted + | Predicted − |
|--|--|--|
| Actual + | TP | FN |
| Actual − | FP | TN |

- **Accuracy** = (TP + TN) / total. **Error rate** = 1 − accuracy.
- **Precision** = TP / (TP + FP). **Recall (sensitivity, TPR)** = TP / (TP + FN). **Specificity (TNR)** = TN / (TN + FP).
- **F1** = 2PR / (P + R).
- **Worked example:** TP 90, FN 10, FP 30, TN 870 → accuracy = 960/1000 = 96%, precision = 90/120 = **75%**, recall = 90/100 = **90%**, F1 = 2 × 0.75 × 0.9 / 1.65 ≈ **0.82**.
- With **class imbalance**, accuracy misleads; use precision, recall, F1, **ROC curve** (TPR vs FPR) and **AUC**.
- Ensembles improve accuracy: **bagging** (random forest), **boosting** (AdaBoost, gradient boosting), stacking.

---

# 7. Decision Trees

## 7.1 Structure
Internal nodes test attributes, branches are outcomes, leaves are class labels. Built top-down by **recursive partitioning** (greedy, divide and conquer). Stop when all tuples in a node are one class, no attributes remain, or no tuples remain.

## 7.2 Attribute Selection Measures
- **Entropy (information):** Info(D) = −Σ pᵢ log₂ pᵢ.
- **Information gain** (ID3): Gain(A) = Info(D) − Info_A(D), where Info_A(D) = Σ (|Dⱼ|/|D|) × Info(Dⱼ). Biased towards many-valued attributes.
- **Gain ratio** (C4.5) = Gain(A) / SplitInfo(A): corrects that bias.
- **Gini index** (CART): Gini(D) = 1 − Σ pᵢ²; choose the split with the lowest weighted Gini (binary splits).

## 7.3 Worked Example
14 tuples: 9 yes, 5 no. Info(D) = −(9/14)log₂(9/14) − (5/14)log₂(5/14) = **0.940 bits**.
Split on *age*: youth (2 yes, 3 no), middle (4 yes, 0 no), senior (3 yes, 2 no).
Info_age = (5/14)(0.971) + (4/14)(0) + (5/14)(0.971) = **0.694**. Gain(age) = 0.940 − 0.694 = **0.246** (the highest, so age is the root in the classic example).
Gini(D) = 1 − (9/14)² − (5/14)² = **0.459**.

## 7.4 Pruning and Properties
- **Pre-pruning** (stop early with thresholds) and **post-pruning** (grow fully, then remove branches: cost-complexity pruning in CART, pessimistic pruning in C4.5).
- Advantages: interpretable, handles mixed data, fast. Disadvantages: unstable, can overfit; fixed by **random forests**.

---

# 8. Naïve Bayes, k-Nearest Neighbours and SVM

## 8.1 Naïve Bayes
- **Bayes' theorem:** P(C | X) = P(X | C) P(C) / P(X).
- **Naïve assumption:** attributes are conditionally independent given the class: P(X | C) = Π P(xₖ | C).
- Predict the class with the highest P(X | C) P(C).
- **Zero-probability problem:** use the **Laplacian correction** (add 1 to each count).
- Continuous attributes use a Gaussian estimate.
- **Worked example:** P(yes) = 9/14, P(no) = 5/14. For X = (age = youth, income = medium, student = yes, credit = fair): P(X|yes) = 2/9 × 4/9 × 6/9 × 6/9 = 0.044; P(X|no) = 3/5 × 2/5 × 1/5 × 2/5 = 0.019. Scores: 0.044 × 0.643 = **0.028** vs 0.019 × 0.357 = **0.007** → predict **yes**.
- Fast, works well for text (spam filtering) even when independence is violated.

## 8.2 k-Nearest Neighbours (k-NN)
- Lazy learner: store training data; classify a new point by **majority vote** of its k nearest neighbours (distance-weighted voting optional). For regression, average their values.
- Choose k by cross-validation (odd k avoids ties in binary problems). Small k → noisy; large k → over-smoothed.
- **Normalise attributes** first so one scale does not dominate.
- Cost at prediction time is high; use k-d trees or indexing. Suffers from the **curse of dimensionality**.

## 8.3 Support Vector Machines (SVM)
- Find the **maximum-margin hyperplane** w·x + b = 0 separating the classes. The closest points are **support vectors**; margin = 2/‖w‖.
- **Soft margin** (slack variables, parameter C) tolerates misclassification.
- **Kernel trick** maps data to higher dimensions without computing it: linear, polynomial, **RBF (Gaussian)**, sigmoid.
- Accurate, robust in high dimensions; slow on very large data; multi-class via one-vs-rest or one-vs-one.

## 8.4 Other Classifiers
Rule-based (IF-THEN, sequential covering), logistic regression, neural networks (backpropagation), ensembles.

---

# 9. Partitioning Clustering: k-means and k-medians

## 9.1 Clustering Basics
Unsupervised grouping so that objects in a cluster are similar (high **intra-cluster similarity**) and different from other clusters (low **inter-cluster similarity**). Families: **partitioning**, **hierarchical**, **density-based** (DBSCAN), **grid-based** (STING), **model-based** (EM, Gaussian mixtures, SOM).

## 9.2 k-means
1. Choose k initial centroids (randomly or with **k-means++**).
2. Assign each point to the nearest centroid.
3. Recompute each centroid as the **mean** of its points.
4. Repeat 2–3 until assignments stop changing.
- Minimises **SSE** (sum of squared errors) = Σ Σ dist(p, cᵢ)².
- **Worked example (1-D):** points 2, 4, 10, 12, 3, 20, 30, 11, 25, k = 2, initial centroids 2 and 4. Iteration 1: {2, 3} mean 2.5; {4, 10, 11, 12, 20, 25, 30} mean 16. Iteration 2: {2, 3, 4} mean 3; {10, 11, 12, 20, 25, 30} mean 18. Iteration 3: {2, 3, 4, 10} mean 4.75; {11, 12, 20, 25, 30} mean 19.6. Iteration 4: {2, 3, 4, 10, 11, 12} mean 7; {20, 25, 30} mean 25. Iteration 5: no change → final.
- Complexity O(nkt). Weaknesses: must choose k (use the **elbow method** or **silhouette score**), sensitive to initial centroids and outliers, finds only convex (spherical) clusters, needs numeric data.

## 9.3 k-medians and k-medoids
- **k-medians:** use the **median** of each dimension as the centre and Manhattan distance: more robust to outliers.
- **k-medoids (PAM):** the centre is an actual data point (medoid); swap medoids with non-medoids if total cost drops. Robust but O(k(n − k)²) per iteration. **CLARA** and **CLARANS** scale it with sampling.
- **k-modes** handles categorical data.

---

# 10. Hierarchical Clustering and Self-Organising Maps

## 10.1 Hierarchical Clustering
Builds a tree of clusters shown as a **dendrogram**; cut it at a level to get clusters. No need to choose k in advance.
- **Agglomerative (AGNES, bottom-up):** start with each point as a cluster; repeatedly merge the two closest.
- **Divisive (DIANA, top-down):** start with one cluster; repeatedly split.
- **Linkage (inter-cluster distance):**
  - **Single link:** minimum distance between points (can chain).
  - **Complete link:** maximum distance (compact clusters).
  - **Average link:** average pairwise distance.
  - **Centroid** and **Ward's** method (minimum increase in SSE).
- Merges cannot be undone; O(n²) memory and O(n² log n) or worse time. **BIRCH** (CF-tree) and **CURE** and **Chameleon** improve scalability and shape handling.

**Example:** points A(1), B(2), C(6), D(8). Single link: merge A, B (distance 1); then C, D (2); then {A, B} with {C, D} (distance 4, from B to C).

## 10.2 Density-based (for comparison)
**DBSCAN:** parameters ε and MinPts; core, border and noise points; finds arbitrary shapes and handles noise.

## 10.3 Kohonen Self-Organising Maps (SOM)
- An unsupervised neural network that maps high-dimensional data onto a **2-D grid** of neurons, preserving **topology** (similar inputs map to nearby neurons).
- Training: for each input, find the **best matching unit (BMU)** (closest weight vector); update the BMU and its neighbours towards the input: w ← w + η(t) h(t)(x − w). Learning rate η and neighbourhood radius shrink over time.
- Uses: visualisation and clustering of high-dimensional data (competitive learning).

---

# 11. Outlier and Anomaly Detection

## 11.1 Types of Outliers
- **Global (point) outliers:** deviate from the whole data set.
- **Contextual (conditional) outliers:** abnormal in a context (30 °C in winter).
- **Collective outliers:** a group that is abnormal together (a burst of network packets).
- Outliers are not just noise: they can be the most interesting finding (fraud, intrusion, faults).

## 11.2 Methods
- **Statistical (parametric):** assume a distribution; z-score |z| > 3; Grubbs' test; box-plot IQR rule. **Non-parametric:** histograms, kernel density.
- **Proximity-based:** **distance-based** (an object is an outlier if few points lie within distance r), **density-based: LOF (Local Outlier Factor)**: compares local density with neighbours' density; LOF ≫ 1 means outlier.
- **Clustering-based:** points not in any cluster, in tiny clusters or far from centroids (DBSCAN noise points).
- **Classification-based:** supervised (labelled anomalies, imbalanced) or **one-class SVM**.
- **Isolation Forest:** anomalies are isolated with fewer random splits.
- High-dimensional outlier detection uses subspace methods.

## 11.3 Applications
Credit card fraud, network intrusion detection, medical diagnosis, sensor faults, manufacturing quality control.

---

# 12. Web and Social Network Mining

## 12.1 Web Mining
- **Web content mining:** extract knowledge from page text, images (text mining, classification of pages).
- **Web structure mining:** analyse the hyperlink graph.
  - **PageRank:** PR(A) = (1 − d)/N + d Σ PR(Tᵢ)/C(Tᵢ) over pages Tᵢ linking to A; C is out-link count; d ≈ 0.85 is the damping factor.
  - **HITS:** **hubs** (point to good authorities) and **authorities** (pointed to by good hubs).
- **Web usage mining:** analyse server logs and clickstreams: sessions, navigation patterns, recommendation, personalisation.

## 12.2 Text Mining Basics
Tokenisation, stop-word removal, stemming, **TF-IDF** weighting: tf × log(N/df); document clustering and classification, sentiment analysis.

## 12.3 Social Network Analysis
- Graph: nodes (people), edges (relationships); directed or undirected, weighted.
- **Centrality:** **degree** (number of links), **closeness** (inverse of average distance to others), **betweenness** (how often a node lies on shortest paths), **eigenvector** (connected to important nodes, like PageRank).
- **Community detection:** modularity, Girvan-Newman (remove high-betweenness edges), Louvain.
- **Link prediction**, influence maximisation, information diffusion. Properties: **small world**, **power-law (scale-free)** degree distribution, homophily.

---

# 13. Data Mining Trends and Research Frontiers

- **Mining complex data:** sequences, time series, graphs, spatial and spatio-temporal, multimedia, text, data streams (one pass, concept drift).
- **Big data mining:** distributed algorithms on Hadoop and Spark (MLlib).
- **Deep learning** for representation learning; AutoML.
- **Privacy-preserving data mining:** randomisation, k-anonymity, l-diversity, **differential privacy**, federated learning.
- **Fairness, accountability and explainability (XAI)** in models: LIME, SHAP.
- **Visual and interactive data mining**, recommender systems (collaborative filtering), ubiquitous and invisible data mining.
- Applications: business intelligence, bioinformatics, healthcare, finance, cyber security, e-commerce.
- **Ethics:** consent, data protection laws (GDPR), avoiding discrimination.

---

# 14. Implementing Data Mining in Python

## 14.1 Libraries
**NumPy** (arrays), **pandas** (DataFrames), **scikit-learn** (models), **mlxtend** (Apriori, FP-Growth), **matplotlib/seaborn** (plots), **NetworkX** (graphs), **MiniSom** (SOM). Also Weka, RapidMiner and Orange as GUI tools.

## 14.2 Typical Workflow
```python
import pandas as pd
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import classification_report

df = pd.read_csv("data.csv").dropna()
X, y = df.drop(columns="label"), df["label"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=42)
model = DecisionTreeClassifier(criterion="entropy", max_depth=4).fit(X_tr, y_tr)
print(classification_report(y_te, model.predict(X_te)))
print(cross_val_score(model, X, y, cv=10).mean())
```

## 14.3 Other Snippets
```python
from sklearn.cluster import KMeans, AgglomerativeClustering
km = KMeans(n_clusters=3, n_init=10).fit(X_scaled); km.labels_, km.inertia_  # inertia = SSE

from mlxtend.frequent_patterns import apriori, association_rules
freq = apriori(onehot_df, min_support=0.5, use_colnames=True)
rules = association_rules(freq, metric="confidence", min_threshold=0.6)

from sklearn.neighbors import LocalOutlierFactor
flags = LocalOutlierFactor(n_neighbors=20).fit_predict(X)  # -1 = outlier
```
Remember: `fit` learns, `predict` applies, `transform` changes data, `fit_transform` does both on training data only (avoid **data leakage**).

---

# 15. Master Formula and Fact Sheet

| Concept | Formula / Fact |
|---------|----------------|
| Min-max | (v − min)/(max − min) × (new range) + new_min |
| Z-score | (v − μ)/σ |
| IQR outlier | < Q1 − 1.5 IQR or > Q3 + 1.5 IQR |
| Euclidean | √Σ(xᵢ − yᵢ)² |
| Cosine | x·y / (‖x‖‖y‖) |
| Support | count(X ∪ Y) / N |
| Confidence | sup(X ∪ Y) / sup(X) |
| Lift | conf(X → Y) / sup(Y) |
| Apriori property | subsets of frequent itemsets are frequent |
| FP-Growth | 2 scans, no candidates |
| Entropy | −Σ pᵢ log₂ pᵢ |
| Gini | 1 − Σ pᵢ² |
| Gain ratio | Gain / SplitInfo (C4.5) |
| Naïve Bayes | argmax P(C) Π P(xₖ|C) |
| Precision / Recall | TP/(TP+FP) / TP/(TP+FN) |
| F1 | 2PR/(P+R) |
| k-means objective | minimise SSE |
| PageRank | (1 − d)/N + d Σ PR(T)/C(T), d ≈ 0.85 |
| TF-IDF | tf × log(N/df) |

**Quick facts**
- ID3 uses information gain; C4.5 gain ratio; CART Gini.
- k-NN is a lazy learner; normalise first.
- SVM maximises the margin; kernels handle non-linear data.
- Single link chains; complete link gives compact clusters.
- DBSCAN finds arbitrary shapes and labels noise.
- LOF compares local densities; LOF ≫ 1 = outlier.
- SOM preserves topology on a 2-D grid.
