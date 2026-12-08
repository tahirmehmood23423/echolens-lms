# NSCT Machine Learning: Complete Preparation Guide (BS AI Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Artificial Intelligence). It follows the HEC NSCT 2027 course outline for Machine Learning. Every topic has: **big idea → key concepts → analogy → worked examples → exam tips**.

## Course Map

| # | Topic |
|---|-------|
| 1 | Introduction to machine learning |
| 2 | Concept learning: version spaces and candidate elimination |
| 3 | Decision trees, overfitting and pruning |
| 4 | Naive Bayes and probabilistic classifiers |
| 5 | Linear and logistic regression |
| 6 | Support vector machines and k-nearest neighbours |
| 7 | Neural networks for supervised learning |
| 8 | Measuring classifier accuracy |
| 9 | Unsupervised learning: k-means, hierarchical clustering, SOM |
| 10 | Semi-supervised learning with EM |
| 11 | Reinforcement learning, MDPs and HMMs |
| 12 | Ensemble learning: bagging and boosting |
| 13 | Master formula and fact sheet |

---

# 1. Introduction to Machine Learning

## 1.1 The Big Idea
**Machine learning (ML)** builds programs that **improve at a task with experience**. Tom Mitchell's definition: *a program learns from experience E with respect to task T and performance measure P if its performance on T, measured by P, improves with E.*

**Example:** a spam filter. T = classify emails as spam or not; P = percentage classified correctly; E = a set of emails labelled by users.

### Analogy: a new cashier at a bakery
Nobody gives them a rule book for spotting fake notes. They see hundreds of real and fake notes, the manager says which is which, and slowly they learn the pattern. That is supervised learning.

## 1.2 Types of Learning

| Type | Training data | Goal | Example |
|---|---|---|---|
| **Supervised** | Inputs with **labels** | Predict labels for new inputs | Loan default yes/no, house price |
| **Unsupervised** | Inputs **without** labels | Find structure (groups, low-dimensional patterns) | Customer segmentation |
| **Semi-supervised** | Few labels + many unlabelled | Use both to learn better | Classifying web pages |
| **Reinforcement** | Rewards from interacting with an environment | Learn a policy that maximises reward | Game playing, robot control |

Supervised problems are either **classification** (discrete label) or **regression** (numeric value).

## 1.3 The ML Workflow
1. Define the problem and the performance measure.
2. Collect and clean data (handle missing values, outliers, duplicates).
3. **Feature engineering**: choose and transform inputs (scaling, encoding categories).
4. Split data: **training**, **validation**, **test**.
5. Train candidate models; tune **hyperparameters** on validation data.
6. Evaluate once on the **test** set.
7. Deploy and monitor (data drift).

## 1.4 Key Vocabulary
- **Instance / example:** one row of data. **Feature / attribute:** one column. **Label / target:** the value to predict.
- **Hypothesis h:** a candidate function mapping inputs to outputs. **Hypothesis space H:** all hypotheses the learner can choose from.
- **Inductive bias:** the assumptions a learner uses to generalise beyond the training data (e.g. "prefer shorter trees").
- **Generalisation:** performing well on **unseen** data, the real goal.
- **Parameters** are learned from data (weights). **Hyperparameters** are set before training (k in kNN, tree depth, learning rate).

## 1.5 Bias, Variance and the No Free Lunch Theorem
- **Bias:** error from overly simple assumptions → **underfitting**.
- **Variance:** error from sensitivity to the particular training set → **overfitting**.
- Total expected error ≈ bias² + variance + irreducible noise.
- **No Free Lunch theorem:** no single learning algorithm is best for every problem.

## 1.6 Exam Tips
- Identify T, P and E in a scenario.
- Predicting a number → regression; a category → classification.
- Hyperparameters are tuned on the **validation** set, never the test set.

---

# 2. Concept Learning: Version Spaces and Candidate Elimination

## 2.1 The Big Idea
**Concept learning** = inferring a boolean function (is it an example of the concept or not?) from positive and negative examples.

**Example task: "EnjoySport"** — attributes Sky, AirTemp, Humidity, Wind, Water, Forecast. Hypotheses are conjunctions of constraints, each being a specific value, **?** (any value is fine) or **∅** (no value acceptable).
- ⟨Sunny, ?, ?, Strong, ?, ?⟩ means "sky is sunny and wind is strong".
- Most general hypothesis: ⟨?, ?, ?, ?, ?, ?⟩. Most specific: ⟨∅, ∅, ∅, ∅, ∅, ∅⟩.

## 2.2 General-to-Specific Ordering
h₁ is **more general than or equal to** h₂ (h₁ ≥g h₂) if every instance that satisfies h₂ also satisfies h₁.
- ⟨Sunny, ?, ?, ?, ?, ?⟩ ≥g ⟨Sunny, ?, ?, Strong, ?, ?⟩.
- This partial order lets us search the hypothesis space without listing every hypothesis.

## 2.3 FIND-S
Start with the most specific h. For each **positive** example, minimally generalise h so it covers the example. **Ignores negatives.**
- Finds the most specific consistent hypothesis, but cannot tell whether it is the only one and fails with noisy data.

### Worked example
| # | Sky | Temp | Humidity | Wind | Water | Forecast | Enjoy |
|---|---|---|---|---|---|---|---|
| 1 | Sunny | Warm | Normal | Strong | Warm | Same | Yes |
| 2 | Sunny | Warm | High | Strong | Warm | Same | Yes |
| 3 | Rainy | Cold | High | Strong | Warm | Change | No |
| 4 | Sunny | Warm | High | Strong | Cool | Change | Yes |

- After 1: ⟨Sunny, Warm, Normal, Strong, Warm, Same⟩
- After 2: ⟨Sunny, Warm, **?**, Strong, Warm, Same⟩
- 3 is negative: ignored.
- After 4: ⟨Sunny, Warm, ?, Strong, **?**, **?**⟩

## 2.4 Version Space
The **version space** VS(H, D) is the set of all hypotheses in H consistent with the training data D. It is represented by two boundaries:
- **S (specific boundary):** the most specific consistent hypotheses.
- **G (general boundary):** the most general consistent hypotheses.
Every consistent hypothesis lies between S and G.

## 2.5 Candidate Elimination Algorithm
- Initialise S = {most specific}, G = {most general}.
- For a **positive** example: remove from G any hypothesis that does not cover it; **generalise** S minimally to cover it.
- For a **negative** example: remove from S any hypothesis that covers it; **specialise** G minimally so it excludes it.

### On the same data
- Final **S** = {⟨Sunny, Warm, ?, Strong, ?, ?⟩}
- Final **G** = {⟨Sunny, ?, ?, ?, ?, ?⟩, ⟨?, Warm, ?, ?, ?, ?⟩}
- The version space contains six hypotheses between them.

### Properties
- Converges to the correct concept if the data has **no errors** and the target is in H.
- **Noisy data** can make S and G cross, so the version space becomes empty.
- Choosing the next example that splits the version space in half is an **active learning** strategy.

## 2.6 Exam Tips
- FIND-S uses only **positive** examples.
- Candidate Elimination keeps **S and G** boundaries.
- Positive example → generalise S, prune G. Negative example → specialise G, prune S.

---

# 3. Decision Trees, Overfitting and Pruning

## 3.1 The Big Idea
A **decision tree** classifies an instance by asking a sequence of attribute questions from root to leaf. **ID3 / C4.5 / CART** build trees greedily, choosing at each node the attribute that best separates the classes.

### Analogy: a doctor's triage questions
"Fever? → yes → cough? → yes → test for flu." Each question narrows the possibilities.

## 3.2 Entropy and Information Gain
- **Entropy** of a set S with class proportions pᵢ: **H(S) = −Σ pᵢ log₂ pᵢ**. Pure set → 0; 50/50 → 1.
- **Information gain** of attribute A: **Gain(S, A) = H(S) − Σ (|Sᵥ|/|S|)·H(Sᵥ)**. Pick the attribute with the largest gain.
- **Gain ratio** (C4.5) divides by split information to avoid favouring attributes with many values (like an ID column).
- **Gini index** (CART): **Gini = 1 − Σ pᵢ²**.

### Worked example
14 days: 9 Play = Yes, 5 No. H(S) = −(9/14)log₂(9/14) − (5/14)log₂(5/14) ≈ **0.940**.
Attribute Wind: Weak → 8 days (6 Yes, 2 No), Strong → 6 days (3 Yes, 3 No).
- H(Weak) = −0.75 log₂ 0.75 − 0.25 log₂ 0.25 ≈ 0.811; H(Strong) = 1.
- Gain = 0.940 − (8/14)(0.811) − (6/14)(1) ≈ 0.940 − 0.463 − 0.429 = **0.048**.
Outlook has gain ≈ 0.246, so Outlook is chosen as the root.

## 3.3 Overfitting, Noisy Data and Pruning
A tree grown until every leaf is pure fits **noise** in the training data. Signs: training accuracy near 100%, test accuracy much lower.
- **Pre-pruning (early stopping):** stop splitting when depth reaches a limit, a node has too few samples, or gain is below a threshold.
- **Post-pruning:** grow the full tree, then remove subtrees that do not improve accuracy on a **validation set** (reduced-error pruning) or use **rule post-pruning** (C4.5) or **cost-complexity pruning** (CART).
- Handling **continuous** attributes: choose a threshold (e.g. Temperature > 72.5).
- **Missing values:** use the most common value or distribute fractionally.

## 3.4 Strengths and Weaknesses
- + Easy to interpret, handles mixed data types, little preprocessing.
- − Unstable (small data changes → different tree), greedy (not globally optimal), axis-parallel splits.
- Random forests (see *Ensemble Learning: Bagging and Boosting*) fix much of the instability.

## 3.5 Exam Tips
- Root = attribute with the **highest information gain**.
- Entropy of a 50/50 split = 1; pure = 0.
- Overfitting fix for trees = **pruning** (validation set).

---

# 4. Naive Bayes and Probabilistic Classifiers

## 4.1 The Big Idea
Choose the class with the highest posterior probability given the features:
**ĉ = argmax_c P(c) · Π P(xᵢ | c)**, assuming features are **conditionally independent given the class** (the "naive" assumption).

### Analogy: a cricket selector
They look at batting average, fitness and recent form separately and multiply the evidence, even though in reality these factors are related.

## 4.2 Bayes' Theorem
**P(c | x) = P(x | c) · P(c) / P(x)**. P(c) = prior, P(x | c) = likelihood, P(c | x) = posterior. P(x) is the same for every class, so it can be ignored when comparing.

## 4.3 Worked Example: spam filter
Training: 60% of emails are ham, 40% spam. P("free" | spam) = 0.30, P("free" | ham) = 0.02. P("win" | spam) = 0.20, P("win" | ham) = 0.01.
New email contains "free" and "win":
- Spam score: 0.40 × 0.30 × 0.20 = **0.024**
- Ham score: 0.60 × 0.02 × 0.01 = **0.00012**
- Predict **spam** (posterior ≈ 0.024 / 0.02412 ≈ 99.5%).

## 4.4 Practical Details
- **Zero-frequency problem:** a word never seen with a class makes the product 0. Fix with **Laplace (add-one) smoothing**: P(w | c) = (count(w, c) + 1) / (count(c) + |V|).
- Multiply many small probabilities → underflow; add **log probabilities** instead.
- Variants: **Multinomial** NB (word counts), **Bernoulli** NB (word present/absent), **Gaussian** NB (continuous features with mean and variance per class).
- Fast to train, works well for text, gives calibrated-ish probabilities; independence assumption is rarely true but the ranking is often still right.

## 4.5 MAP vs ML Hypotheses
- **Maximum a posteriori (MAP):** h = argmax P(D | h)P(h).
- **Maximum likelihood (ML):** h = argmax P(D | h) (assumes uniform prior).
- **Bayes optimal classifier:** weights every hypothesis by its posterior; no other method using the same H and prior does better on average.

## 4.6 Exam Tips
- Zero probability problem → **Laplace smoothing**.
- Naive = **conditional independence** of features given the class.
- Compare classes using P(c)·ΠP(xᵢ|c); the denominator cancels.

---

# 5. Linear and Logistic Regression

## 5.1 Linear Regression
Predict a number: **ŷ = w₀ + w₁x₁ + … + wₙxₙ**. Choose weights to minimise **Mean Squared Error** MSE = (1/m) Σ (yᵢ − ŷᵢ)².
- **Closed form (normal equation):** w = (XᵀX)⁻¹Xᵀy.
- **Gradient descent:** wⱼ ← wⱼ − α · ∂MSE/∂wⱼ, with learning rate α.

### Worked example (one feature)
Points (1, 2), (2, 4), (3, 5). Means: x̄ = 2, ȳ = 11/3 ≈ 3.67.
- Slope w₁ = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)² = [(−1)(−1.67) + 0 + (1)(1.33)] / 2 = 3/2 = **1.5**.
- Intercept w₀ = ȳ − w₁x̄ = 3.67 − 3 = **0.67**. Prediction at x = 4: 0.67 + 6 = **6.67**.

## 5.2 Regularisation
- **Ridge (L2):** add λΣwⱼ²; shrinks weights.
- **Lasso (L1):** add λΣ|wⱼ|; can set weights to exactly 0 (feature selection).
- Larger λ → simpler model, more bias, less variance.
- **Polynomial regression** adds x², x³ … features; high degree overfits.

## 5.3 Logistic Regression (classification)
- Model the probability of class 1: **p = σ(z) = 1 / (1 + e^(−z))**, z = wᵀx + b.
- Predict 1 if p ≥ 0.5 (i.e. z ≥ 0). The **decision boundary** is linear.
- Trained by minimising **cross-entropy (log loss)**: −[y log p + (1 − y) log(1 − p)], with gradient descent. No closed form.
- **Odds** = p/(1 − p); logistic regression is linear in **log-odds**. A weight wⱼ means: one unit increase in xⱼ multiplies the odds by e^(wⱼ).
- Multi-class: one-vs-rest or **softmax regression**.

### Worked example
w = 2, b = −4, x = 3 → z = 2 → σ(2) = 1/(1 + e^(−2)) ≈ **0.88** → class 1.

## 5.4 Exam Tips
- Linear regression → MSE; logistic regression → **cross-entropy**.
- Logistic regression is a **classifier** despite its name.
- σ(0) = 0.5. L1 gives sparse weights.

---

# 6. Support Vector Machines and k-Nearest Neighbours

## 6.1 Support Vector Machines (SVM)
Find the separating hyperplane wᵀx + b = 0 with the **maximum margin** between the two classes.
- Margin width = **2 / ‖w‖**, so maximising the margin = minimising ‖w‖²/2 subject to yᵢ(wᵀxᵢ + b) ≥ 1.
- **Support vectors** are the training points on the margin; only they determine the boundary.
- **Soft margin:** slack variables ξᵢ allow some violations; parameter **C** trades margin width for training errors (large C → fewer errors, narrower margin, risk of overfitting).
- **Kernel trick:** replace dot products xᵢ·xⱼ by K(xᵢ, xⱼ) to learn non-linear boundaries without computing the high-dimensional mapping.
  - Linear, **Polynomial** (xᵢ·xⱼ + 1)^d, **RBF/Gaussian** exp(−γ‖xᵢ − xⱼ‖²), Sigmoid.
- Hinge loss: max(0, 1 − y·f(x)).

## 6.2 k-Nearest Neighbour (kNN)
- **Instance-based / lazy** learner: store the data; at prediction time find the k closest training points and take a **majority vote** (classification) or **average** (regression).
- Distance: Euclidean √Σ(xᵢ − yᵢ)², Manhattan Σ|xᵢ − yᵢ|. **Scale features** first.
- Small k → noisy, overfits. Large k → smooth, underfits. Odd k avoids ties in binary problems.
- **Distance-weighted kNN:** closer neighbours get weight 1/d².
- **Curse of dimensionality:** in many dimensions all points look far apart, so kNN degrades.
- Prediction cost O(n·d) per query without an index (k-d trees, ball trees help).

### Worked example (k = 3)
Query (4, 4). Training: A (1, 1) red, B (3, 4) blue, C (5, 5) blue, D (6, 1) red, E (4, 6) red.
Distances: A 4.24, B 1, C 1.41, D 3.61, E 2. Nearest three: B, C, E → **blue** (2 vs 1).

## 6.3 Exam Tips
- SVM boundary depends only on **support vectors**.
- Kernel trick → non-linear boundary with a linear algorithm.
- kNN has **no training phase**; it is slow at prediction time.

---

# 7. Neural Networks for Supervised Learning

## 7.1 The Big Idea
An **artificial neural network** stacks layers of simple units; each computes a weighted sum plus bias, then a non-linear activation. With one hidden layer and enough units, a network can approximate any continuous function (**universal approximation theorem**).

## 7.2 Perceptron Learning Rule
For a misclassified example: **wᵢ ← wᵢ + η (t − o) xᵢ** (t = target, o = output, η = learning rate).
- Converges if the data is **linearly separable**; cannot learn **XOR**.

### Worked example
Start with w = (0, 0), b = 0, η = 1, step output o = 1 if w·x + b > 0, else 0.
Example x = (1, 1) with target t = 1: w·x + b = 0 → o = 0 (wrong).
Update: w ← (0, 0) + 1·(1 − 0)·(1, 1) = **(1, 1)**, b ← 0 + 1·(1 − 0) = **1**. Now w·x + b = 3 > 0 → o = 1 (correct).

## 7.3 Multi-layer Networks and Backpropagation
- Forward pass computes outputs; the **loss** measures error.
- **Backpropagation** uses the chain rule to compute ∂Loss/∂w for every weight, layer by layer from output to input.
- **Gradient descent** updates the weights. Mini-batches of 32 to 256 examples are common.
- Activations: sigmoid, tanh, **ReLU** (default for hidden layers), softmax (multi-class output).
- Overfitting controls: **early stopping**, weight decay (L2), dropout, more data.

## 7.4 Exam Tips
- Single perceptron → only linearly separable problems.
- Backprop computes gradients; gradient descent applies them.
- More details are in the Deep Learning course.

---

# 8. Measuring Classifier Accuracy

## 8.1 Confusion Matrix and Metrics
| | Predicted + | Predicted − |
|---|---|---|
| Actual + | TP | FN |
| Actual − | FP | TN |

- Accuracy = (TP + TN)/N. **Precision** = TP/(TP + FP). **Recall (sensitivity)** = TP/(TP + FN). **Specificity** = TN/(TN + FP). **F1** = 2PR/(P + R).
- **ROC curve:** TPR vs FPR as the threshold varies; **AUC** = 0.5 random, 1.0 perfect.
- Imbalanced data: accuracy misleads; use precision, recall, F1, AUC, or the **precision-recall curve**.

### Worked example
Fraud model on 10,000 transactions: TP = 80, FN = 20, FP = 400, TN = 9,500.
- Accuracy = 9,580/10,000 = **95.8%**; Precision = 80/480 = **16.7%**; Recall = 80/100 = **80%**; F1 ≈ 0.276.
- High accuracy hides a very low precision.

## 8.2 Estimating Accuracy Reliably
- **Holdout:** e.g. 70/30 split. Simple but depends on the split.
- **k-fold cross-validation:** k parts, train on k−1, test on 1, average over k runs. **Stratified** CV keeps class proportions.
- **Leave-one-out (LOOCV):** k = n; nearly unbiased, expensive.
- **Bootstrap:** sample n with replacement; about **63.2%** distinct examples are in the training sample; the rest (out-of-bag) are used for testing.
- **Confidence interval** for error rate e on n test examples: e ± 1.96·√(e(1 − e)/n) at 95%.

### Worked example
Error 0.20 on 100 test cases: 0.20 ± 1.96·√(0.16/100) = 0.20 ± 0.078 → **[0.12, 0.28]**.

## 8.3 Comparing Classifiers
- Use the **same folds** for both, then a **paired t-test** on the fold errors.
- Look at cost: a false negative in cancer screening costs more than a false positive → use a **cost matrix** or move the threshold.

## 8.4 Exam Tips
- Precision has FP in the denominator; recall has FN.
- Bootstrap leaves about **36.8%** of examples out-of-bag.
- Never tune on the test set (**data leakage**).

---

# 9. Unsupervised Learning: k-Means, Hierarchical Clustering, SOM

## 9.1 k-Means (partitional clustering)
1. Pick k initial centroids.
2. **Assign** each point to the nearest centroid.
3. **Update** each centroid to the mean of its points.
4. Repeat until assignments stop changing.
- Minimises the **within-cluster sum of squares (WCSS / SSE)**. Always converges, but to a **local** optimum; run several random starts or use **k-means++** seeding.
- Choose k with the **elbow method** or **silhouette score**.
- Assumes roughly spherical, similar-size clusters; sensitive to outliers (k-medoids is more robust).

### Worked example (1-D, k = 2)
Points 2, 4, 10, 12, 3, 20, 30, 11, 25; initial centroids 2 and 4.
- Iteration 1 (3 is equally close to both; ties go to the first centroid): cluster A = {2, 3} (mean 2.5), cluster B = {4, 10, 12, 20, 30, 11, 25} (mean 16).
- Iteration 2: A = {2, 3, 4} (mean 3), B = {10, 11, 12, 20, 25, 30} (mean 18).
- Iteration 3: A = {2, 3, 4, 10} (mean 4.75), B = {11, 12, 20, 25, 30} (mean 19.6).
- Iteration 4: A = {2, 3, 4, 10, 11, 12} (mean 7), B = {20, 25, 30} (mean 25). Next iteration does not change → done.

## 9.2 Hierarchical Agglomerative Clustering (HAC)
Start with every point as its own cluster; repeatedly **merge the two closest clusters** until one remains. The result is a **dendrogram**; cut it at a height to get clusters.

| Linkage | Distance between clusters | Effect |
|---|---|---|
| **Single** | Closest pair of points | Long, chain-like clusters |
| **Complete** | Farthest pair | Compact clusters |
| **Average** | Average of all pairs | In between |
| **Ward** | Increase in SSE after merging | Similar to k-means |

- No need to choose k in advance; O(n²) memory and O(n² log n) to O(n³) time.
- **Divisive** clustering works top-down instead.

## 9.3 Self-Organising Maps (SOM, Kohonen)
- A 2-D grid of neurons, each with a weight vector. For each input, find the **best matching unit (BMU)** (closest weight vector), then move the BMU **and its grid neighbours** towards the input.
- Learning rate and neighbourhood radius shrink over time.
- Result: a **topology-preserving** map: similar inputs land on nearby grid cells. Used for visualisation and clustering of high-dimensional data.

## 9.4 Other Ideas
- **DBSCAN**: density-based, finds arbitrary-shaped clusters and labels noise.
- **PCA**: dimensionality reduction to the directions of largest variance.
- Cluster quality: silhouette (−1 to 1, higher is better), Davies–Bouldin (lower is better).

## 9.5 Exam Tips
- k-means: assign → update; minimises SSE; local optimum.
- Single linkage → chaining; complete linkage → compact clusters.
- SOM: competitive learning with a **BMU** and a **neighbourhood**.

---

# 10. Semi-Supervised Learning with EM

## 10.1 The Big Idea
Labels are expensive (a doctor must label each X-ray) but unlabelled data is cheap. **Semi-supervised learning** uses a few labelled examples plus many unlabelled ones.

## 10.2 Expectation–Maximisation (EM)
EM finds maximum-likelihood parameters when some data is **hidden or missing** (here, the labels of unlabelled examples).
1. **Initialise** the model (e.g. train Naive Bayes on the labelled data only).
2. **E-step:** use the current model to compute **probabilistic (soft) labels** P(c | x) for each unlabelled example.
3. **M-step:** re-estimate the model parameters from labelled data plus the soft-labelled data.
4. Repeat until the likelihood stops improving. EM never decreases the likelihood, but it can stop at a **local** maximum.

- Nigam et al. (2000) used EM + Naive Bayes for text: with few labelled documents, adding unlabelled ones cut error substantially.
- EM is also how **Gaussian Mixture Models** are fitted (soft k-means).
- It helps only when the model's assumptions fit the data; a wrong model can make unlabelled data hurt.

## 10.3 Other Semi-Supervised Methods
- **Self-training:** train, label the most confident unlabelled examples, add them, retrain.
- **Co-training:** two classifiers on two independent feature views label data for each other.
- **Label propagation:** spread labels over a similarity graph.

## 10.4 Exam Tips
- E-step = compute expected (soft) labels; M-step = re-estimate parameters.
- EM converges to a **local** optimum.

---

# 11. Reinforcement Learning, MDPs and HMMs

## 11.1 The Big Idea
An **agent** interacts with an **environment**: at each step it observes state s, takes action a, receives reward r and moves to s′. It learns a **policy** π(s) → a that maximises **cumulative discounted reward** Σ γᵗ rₜ (0 ≤ γ < 1).

### Analogy: training a puppy
No one tells the puppy the right action; it tries things and gets treats (positive reward) or a "no" (negative reward).

## 11.2 Markov Decision Processes (MDP)
An MDP is (S, A, P, R, γ): states, actions, transition probabilities P(s′ | s, a), reward R(s, a), discount γ. **Markov property:** the next state depends only on the current state and action.
- **Value function** V^π(s): expected return from s following π. **Q-function** Q(s, a): expected return after taking a in s.
- **Bellman optimality equation:** V*(s) = max_a [R(s, a) + γ Σ P(s′|s, a) V*(s′)].
- **Value iteration** and **policy iteration** solve an MDP when P and R are known (dynamic programming).

## 11.3 Learning Without a Model
- **Monte Carlo** methods: run full episodes, average the actual returns observed for each state (or state-action). Need episodes to end.
- **Temporal Difference / Q-learning:** Q(s, a) ← Q(s, a) + α [r + γ max_a′ Q(s′, a′) − Q(s, a)]. Off-policy; learns from each step.
- **SARSA:** on-policy version using the action actually taken next.

### Worked example (one Q-learning update)
Q(s, a) = 2, r = 5, γ = 0.9, max Q(s′, ·) = 4, α = 0.5.
Target = 5 + 0.9 × 4 = 8.6. New Q = 2 + 0.5 × (8.6 − 2) = **5.3**.

## 11.4 Exploration vs Exploitation
- **Exploit:** choose the best-known action. **Explore:** try others that might be better.
- **ε-greedy:** with probability ε pick a random action, otherwise the best one; decay ε over time.
- **Softmax/Boltzmann** exploration, **UCB** (upper confidence bound) in bandit problems.

## 11.5 Hidden Markov Models (HMM)
States are **hidden**; we see only **observations** emitted by them. Parameters: initial probabilities π, transition matrix A, emission matrix B.

| Problem | Question | Algorithm |
|---|---|---|
| Evaluation | P(observations \| model)? | **Forward** algorithm |
| Decoding | Most likely hidden state sequence? | **Viterbi** (dynamic programming) |
| Learning | Best A, B, π from observations? | **Baum–Welch** (an EM algorithm) |

Used in speech recognition, POS tagging, bioinformatics. **Monte Carlo inference** (sampling methods such as particle filtering and MCMC) approximates these probabilities when exact computation is too expensive.

## 11.6 Exam Tips
- γ close to 1 → far-sighted agent.
- Q-learning update formula; know how to compute one step.
- Viterbi → most likely state sequence; Baum–Welch → learning HMM parameters.

---

# 12. Ensemble Learning: Bagging and Boosting

## 12.1 The Big Idea
A **committee** of models usually beats any single member, provided the members are reasonably accurate and **make different errors**.

### Analogy: a panel of judges
Five judges independently scoring a qawwali performance are more reliable together than any one judge alone.

## 12.2 Bagging (Bootstrap Aggregating)
- Train each model on a **bootstrap sample** (n draws with replacement); combine by **majority vote** (classification) or **average** (regression).
- Mainly **reduces variance**; works best with unstable learners (deep trees).
- **Random forest** = bagging of decision trees + a random subset of features at each split. Out-of-bag error estimates test error without a separate validation set.

## 12.3 Boosting
- Train models **sequentially**; each new model focuses on examples the previous ones got wrong.
- **AdaBoost:** start with equal weights; after each weak learner with weighted error ε, its vote weight is **α = ½ ln((1 − ε)/ε)**; increase the weights of misclassified examples, decrease the others, normalise.
- **Gradient boosting** (XGBoost, LightGBM): each model fits the **residual errors** (negative gradient of the loss).
- Mainly **reduces bias**; can overfit noisy data if run for too many rounds.

### Worked example
A weak learner has weighted error ε = 0.2. α = ½ ln(0.8/0.2) = ½ ln 4 ≈ **0.69**. A learner with ε = 0.5 gets α = 0 (no better than chance).

## 12.4 Stacking and Voting
- **Voting:** hard (majority) or soft (average probabilities).
- **Stacking:** a meta-model learns how to combine the base models' predictions.

| | Bagging | Boosting |
|---|---|---|
| Training | Parallel, independent | Sequential, dependent |
| Sample weights | Equal (bootstrap) | Increased on mistakes |
| Reduces | Variance | Bias (and variance) |
| Example | Random forest | AdaBoost, XGBoost |

## 12.5 Exam Tips
- Bagging = bootstrap + vote, reduces variance. Boosting = reweight mistakes, reduces bias.
- AdaBoost weight α = ½ ln((1−ε)/ε).

---

# 13. Master Formula and Fact Sheet

| Topic | Formula / Fact |
|---|---|
| Definition | Learning = improve on T, measured by P, with experience E (Mitchell) |
| Concept learning | FIND-S uses positives only; Candidate Elimination keeps S and G |
| Trees | H = −Σ p log₂ p; Gain = H(S) − Σ(|Sᵥ|/|S|)H(Sᵥ); Gini = 1 − Σp² |
| Naive Bayes | ĉ = argmax P(c)ΠP(xᵢ|c); Laplace: (count + 1)/(total + |V|) |
| Linear regression | Minimise MSE; w = (XᵀX)⁻¹Xᵀy; L1 sparse, L2 shrinks |
| Logistic regression | σ(z) = 1/(1 + e^(−z)); cross-entropy loss; σ(0) = 0.5 |
| SVM | Margin = 2/‖w‖; support vectors; kernel trick; C trades margin vs errors |
| kNN | Lazy; scale features; small k overfits |
| Perceptron | w ← w + η(t − o)x; linearly separable only |
| Metrics | Precision TP/(TP+FP); Recall TP/(TP+FN); F1 = 2PR/(P+R); AUC 0.5 = random |
| Evaluation | k-fold CV; bootstrap ~63.2% in-bag; CI e ± 1.96√(e(1−e)/n) |
| k-means | Assign → update; minimises SSE; local optimum; elbow method |
| HAC | Single (chaining), complete (compact), average, Ward |
| SOM | BMU + shrinking neighbourhood; topology preserving |
| EM | E-step soft labels; M-step re-estimate; local optimum |
| RL | Return Σγᵗr; Q ← Q + α[r + γ max Q′ − Q]; ε-greedy |
| HMM | Forward (evaluate), Viterbi (decode), Baum–Welch (learn) |
| Ensembles | Bagging reduces variance; boosting reduces bias; AdaBoost α = ½ ln((1−ε)/ε) |
