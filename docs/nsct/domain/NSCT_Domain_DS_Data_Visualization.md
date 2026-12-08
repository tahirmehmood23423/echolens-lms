# NSCT Data Visualization: Complete Preparation Guide (BS DS Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Data Science). It follows the HEC NSCT 2027 course outline for Data Visualization (exploratory data analysis and visualization).

## Course Map

| # | Topic |
|---|-------|
| 1 | Introduction to EDA and visualization: building blocks |
| 2 | Types of exploratory graphs and summaries |
| 3 | Distributions, histograms, outliers and variance |
| 4 | Probability mass functions |
| 5 | Cumulative distribution functions and percentiles |
| 6 | Modelling distributions: exponential, normal, lognormal, Pareto |
| 7 | Probability density functions and kernel density estimation |
| 8 | Relationships between variables: scatter plots, covariance, correlation |
| 9 | Estimation and hypothesis testing |
| 10 | Clustering for exploration: k-means and hierarchical |
| 11 | Time series and survival analysis |
| 12 | Visualization design principles |
| 13 | Implementing EDA in R and Python |
| 14 | Master formula and fact sheet |

---

# 1. Introduction to EDA and Visualization: Building Blocks

## 1.1 Exploratory Data Analysis (EDA)
**EDA** (John Tukey, 1977) is the approach of exploring data, mainly with graphs and summary statistics, to find patterns, spot anomalies, test assumptions and form hypotheses **before** formal modelling. It contrasts with **confirmatory data analysis** (testing a pre-stated hypothesis).

## 1.2 Goals of Visualization
- **Explore** (find what is in the data), **explain** (communicate findings), **monitor** (dashboards).
- Anscombe's quartet: four data sets with the same mean, variance, correlation and regression line but very different plots. Always **plot your data**.

## 1.3 Building Blocks
- **Data types:** categorical (nominal, ordinal) and quantitative (interval, ratio); univariate, bivariate, multivariate.
- **Marks:** points, lines, areas. **Channels (visual encodings):** position, length, angle, area, colour hue, colour saturation/lightness, shape, size, texture.
- **Ranking of channels for quantitative data (Cleveland & McGill):** position on a common scale > position on unaligned scales > length > angle/slope > area > volume > colour saturation/density. So bar charts beat pie charts for comparison.
- Hue suits categorical data; lightness/saturation suits ordered data.

## 1.4 Basic Operations
Filtering, sorting, grouping and aggregating, transforming (log scale), faceting (small multiples), zooming and details-on-demand. **Shneiderman's mantra:** "Overview first, zoom and filter, then details on demand."

---

# 2. Types of Exploratory Graphs and Summaries

## 2.1 Single-Dimension (Univariate) Summaries
| Data | Graph |
|------|-------|
| Categorical | bar plot, pie chart (few categories), dot plot |
| Quantitative | histogram, box plot, density plot, strip/dot plot, stem-and-leaf |

## 2.2 Five-Number Summary and Box Plot
- **Min, Q1, median, Q3, max.**
- Box from Q1 to Q3 (the **IQR**), line at the median, **whiskers** to the most extreme points within 1.5 × IQR of the box; points beyond are plotted as **outliers**.
- **Worked example:** data 2, 4, 4, 5, 6, 7, 8, 9, 30. Median = 6. Q1 = 4, Q3 = 8 (median of each half), IQR = 4. Fences: 4 − 6 = −2 and 8 + 6 = 14 → **30 is an outlier**; the upper whisker ends at 9.
- Side-by-side box plots compare groups.

## 2.3 Multi-Dimensional Summaries
- Two quantitative: **scatter plot**, hexbin plot, 2-D density.
- Quantitative vs categorical: grouped box plots, violin plots, strip plots.
- Two categorical: **contingency table**, grouped or **stacked bar chart**, mosaic plot.
- Many variables: **scatter-plot matrix (pairs plot)**, **heat map** (correlation matrix), **parallel coordinates**, **small multiples (facets)**, bubble chart (third variable as size), 3-D plots (use sparingly).
- Dimensionality reduction for visualisation: PCA, t-SNE, UMAP.

## 2.4 Other Charts
Line chart (trends over time), area chart, histogram vs bar plot (histogram bins continuous data with touching bars; bar plot shows categories with gaps), treemap (hierarchies), choropleth map (geographic), network graph.

---

# 3. Distributions, Histograms, Outliers and Variance

## 3.1 Distributions
A **distribution** describes which values a variable takes and how often. The simplest representation is a **histogram**: frequency (or relative frequency) of values in bins.

## 3.2 Reading a Histogram
- **Shape:** symmetric, **right (positively) skewed** (long tail to the right; mean > median), **left (negatively) skewed** (mean < median); **unimodal**, **bimodal** (two peaks suggest two groups), uniform.
- **Bin width** matters: too wide hides detail; too narrow is noisy. Rules: **Sturges** k = 1 + log₂ n; **Freedman–Diaconis** width = 2 × IQR × n^(−1/3).

## 3.3 Summary Statistics
- Mean x̄ = Σx/n. **Variance** s² = Σ(x − x̄)² / (n − 1) (sample) or divide by n (population). **Standard deviation** s = √s².
- **Worked example:** 2, 4, 6, 8 → mean 5; squared deviations 9, 1, 1, 9 = 20; population variance 20/4 = **5**, sample variance 20/3 ≈ **6.67**.
- **Mode**, **median**, **range**, **coefficient of variation** = s / x̄.
- **Skewness** (asymmetry) and **kurtosis** (tail heaviness).

## 3.4 Outliers
Values far from the rest: detect with box-plot fences, z-scores (|z| > 3) or domain knowledge. Decide whether they are errors (fix/remove) or real extreme values (keep and maybe use robust statistics such as the median and IQR).

---

# 4. Probability Mass Functions

## 4.1 Definition
For a **discrete** random variable X, the **PMF** gives P(X = x) for each value. Values are between 0 and 1 and sum to 1. An empirical PMF is a **normalised histogram** (frequency / n).

## 4.2 Visualising PMFs
Bar chart or step plot of probabilities. Comparing two groups' PMFs side by side (or plotting their **difference**) is fairer than comparing raw histograms when group sizes differ.

## 4.3 Common Discrete Distributions
| Distribution | PMF | Mean | Variance |
|--------------|-----|------|----------|
| Bernoulli(p) | p for 1, 1 − p for 0 | p | p(1 − p) |
| Binomial(n, p) | C(n,k) pᵏ(1 − p)ⁿ⁻ᵏ | np | np(1 − p) |
| Poisson(λ) | λᵏ e^(−λ) / k! | λ | λ |
| Geometric(p) | (1 − p)ᵏ⁻¹ p | 1/p | (1 − p)/p² |

**Example:** P(exactly 2 heads in 4 fair flips) = C(4,2)(0.5)⁴ = 6/16 = **0.375**.

## 4.4 Class Size Paradox
The mean class size reported by a college (per class) is smaller than the mean experienced by students (per student), because big classes have more students. Biased sampling changes the PMF.

---

# 5. Cumulative Distribution Functions and Percentiles

## 5.1 CDF
**CDF(x) = P(X ≤ x)**, a non-decreasing function from 0 to 1. The empirical CDF is the fraction of values ≤ x. CDFs avoid binning problems and make it easy to compare distributions.

## 5.2 Percentiles
- **Percentile rank** of x: percentage of values ≤ x. **Percentile** p: the value with percentile rank p (the inverse CDF).
- Median = 50th percentile, Q1 = 25th, Q3 = 75th, IQR = 75th − 25th.
- **Percentile-based statistics** are robust to outliers.
- **Example:** scores 55, 66, 77, 88, 99. Percentile rank of 88 = 4/5 = **80%**.

## 5.3 Random Numbers
- Generate random numbers from any distribution by **inverse transform sampling**: draw u ~ Uniform(0, 1), return CDF⁻¹(u).
- The percentile ranks of a sample from its own distribution are uniformly distributed.
- Use seeds (`set.seed`, `np.random.seed`) for reproducibility; **resampling** (bootstrap) draws with replacement.

---

# 6. Modelling Distributions: Exponential, Normal, Lognormal, Pareto

Analytic distributions summarise data with few parameters and allow smoothing and simulation. Check fit by plotting the empirical CDF against the model CDF.

| Distribution | CDF / key formula | Typical data | Check |
|--------------|-------------------|--------------|-------|
| **Exponential(λ)** | CDF = 1 − e^(−λx); mean 1/λ | time between events (arrivals) | log of complementary CDF vs x is a straight line |
| **Normal(μ, σ)** | bell curve; 68–95–99.7 rule | heights, measurement errors | **normal probability plot (Q-Q)** is straight |
| **Lognormal** | log(x) is normal | incomes, adult weights, file sizes | normal plot of log(x) is straight |
| **Pareto(xₘ, α)** | CDF = 1 − (x/xₘ)^(−α) | city sizes, wealth (80/20 rule), long tails | log-log complementary CDF is straight |

## 6.1 Normal Distribution Facts
- About **68%** within μ ± σ, **95%** within μ ± 2σ, **99.7%** within μ ± 3σ.
- **Standard normal** z = (x − μ)/σ.
- **Example:** IQ ~ N(100, 15). P(IQ > 130) = P(z > 2) ≈ **2.5%**.
- **Central limit theorem:** the mean of many independent samples is approximately normal regardless of the population's shape.

## 6.2 Why Model
Data compression (two parameters instead of thousands of values), smoothing noise, insight into the generating process, and simulation. Remember models are approximations ("all models are wrong, some are useful").

---

# 7. Probability Density Functions and Kernel Density Estimation

## 7.1 PDF
For a **continuous** variable, the **PDF** f(x) is the derivative of the CDF. Densities are not probabilities; probability is the **area** under the curve: P(a ≤ X ≤ b) = ∫ₐᵇ f(x) dx. Total area = 1.

## 7.2 Kernel Density Estimation (KDE)
- Estimates a smooth PDF from a sample by placing a **kernel** (usually Gaussian) on each data point and summing: f̂(x) = (1/nh) Σ K((x − xᵢ)/h).
- **Bandwidth h** controls smoothness: small h → bumpy (overfit); large h → over-smoothed. Silverman's rule of thumb picks a default.
- Uses: visualisation (density plots, violin plots), interpolation, simulation.

## 7.3 PMF, CDF, PDF Summary
PMF (discrete) ↔ CDF by summing; PDF (continuous) ↔ CDF by integrating; differentiating the CDF gives the PDF. Binning a PDF gives a PMF.

## 7.4 Moments
Mean (1st moment), variance (2nd central moment), **skewness** (3rd standardised), kurtosis (4th). **Pearson's median skewness** = 3(mean − median)/σ: more robust.

---

# 8. Relationships Between Variables: Scatter Plots, Covariance, Correlation

## 8.1 Scatter Plots
Plot one variable against another to see the **form** (linear, curved), **direction** (positive, negative), **strength** and **outliers**. Remedies for overplotting: **jitter**, transparency (alpha), smaller markers, hexbin plots, 2-D histograms. Binning one variable and plotting percentiles of the other also helps.

## 8.2 Covariance
Cov(X, Y) = Σ(xᵢ − x̄)(yᵢ − ȳ) / (n − 1). Positive: they increase together. Its units are the product of the units, so its size is hard to interpret.

## 8.3 Correlation
- **Pearson's r** = Cov(X, Y) / (s_X s_Y), between −1 and +1; measures **linear** association only.
- **Spearman's rank correlation:** Pearson's r of the ranks; robust to outliers and captures monotonic relationships.
- **Worked example:** X = 1, 2, 3; Y = 2, 4, 7. x̄ = 2, ȳ = 4.33. Deviations: (−1, −2.33), (0, −0.33), (1, 2.67). Σ products = 2.33 + 0 + 2.67 = 5 → Cov = 5/2 = 2.5. s_X = 1, s_Y = √((5.44 + 0.11 + 7.11)/2) = √6.33 = 2.52 → r = 2.5 / 2.52 ≈ **0.99**.
- **Correlation does not imply causation:** look for confounders, reverse causation and chance.
- r = 0 does not mean no relationship (a U-shape has r ≈ 0).
- **Coefficient of determination R² = r²** for simple linear regression: the fraction of variance explained.

## 8.4 Linear Regression Basics
Least squares line ŷ = a + bx with b = Cov(X, Y)/Var(X), a = ȳ − b x̄. Check **residual plots** for patterns.

---

# 9. Estimation and Hypothesis Testing

## 9.1 Estimation
- A **statistic** estimates a population **parameter**. Point estimates: x̄ for μ, s² (n − 1 denominator, unbiased) for σ².
- Good estimators are **unbiased**, have low **mean squared error** and are consistent.
- **Sampling distribution** and **standard error** SE = σ/√n.
- **Confidence interval:** x̄ ± z* × SE (z* = 1.96 for 95%). With small samples use the t-distribution.
- **Example:** n = 100, x̄ = 50, s = 10 → SE = 1, 95% CI = 50 ± 1.96 = **(48.04, 51.96)**.
- **Bootstrap:** resample with replacement many times to estimate the sampling distribution of any statistic.

## 9.2 Hypothesis Testing
1. State **H₀** (null: no effect) and **H₁** (alternative).
2. Choose a test statistic and significance level **α** (often 0.05).
3. Compute the **p-value**: probability of results at least as extreme as observed if H₀ is true.
4. If p < α, **reject H₀** (statistically significant); otherwise fail to reject.
- **Type I error (α):** rejecting a true H₀ (false positive). **Type II error (β):** failing to reject a false H₀ (false negative). **Power** = 1 − β.
- Tests: **z-test**, **t-test** (one-sample, two-sample, paired), **chi-square test** (categorical independence / goodness of fit), **ANOVA** (several means), **permutation test** (shuffle labels to simulate H₀).
- Beware **p-hacking** and multiple comparisons (use corrections such as Bonferroni).

---

# 10. Clustering for Exploration: k-means and Hierarchical

## 10.1 Why Cluster in EDA
Find natural groups, summarise data, detect outliers and generate hypotheses. Visualise clusters by colouring scatter plots or PCA projections.

## 10.2 k-means
Choose k; assign points to the nearest centroid; recompute centroids as means; repeat until stable. Minimises within-cluster sum of squares. Scale variables first. Choose k with the **elbow plot** (WSS vs k) or **silhouette** width (−1 to 1; higher is better). Sensitive to starting points (use multiple starts / k-means++).

## 10.3 Hierarchical Clustering
Agglomerative: start with each point alone and merge the closest clusters using **single, complete, average** or **Ward** linkage. Shown as a **dendrogram**; cut the tree at a height to get clusters. **Heat maps with dendrograms** (clustered heat maps) reorder rows and columns to reveal structure.

## 10.4 Comparison
| k-means | Hierarchical |
|---------|-------------|
| need k up front | choose k after seeing the dendrogram |
| fast, scalable | O(n²) memory, slower |
| spherical clusters | any linkage-defined shape |
| random start | deterministic |

---

# 11. Time Series and Survival Analysis

## 11.1 Time Series
Observations ordered in time.
- **Components:** **trend** (long-term direction), **seasonality** (fixed-period pattern), **cyclic** (irregular long waves), **noise/residual**. **Decomposition:** additive (y = T + S + R) or multiplicative (y = T × S × R).
- **Smoothing:** **moving average** (rolling mean), **exponentially weighted moving average (EWMA)**: sₜ = αxₜ + (1 − α)sₜ₋₁.
- **Autocorrelation (ACF):** correlation of the series with lagged copies; reveals seasonality. PACF for AR order.
- **Stationarity:** constant mean and variance over time; achieved by differencing.
- Models: AR, MA, **ARIMA**, exponential smoothing (Holt-Winters). Plots: line plots, seasonal plots, lag plots.
- Handle missing values by interpolation; beware spurious correlation between trending series.

## 11.2 Survival Analysis
Models **time until an event** (death, machine failure, customer churn, marriage).
- **Survival function S(t) = P(T > t) = 1 − CDF(t).**
- **Hazard function h(t):** the instantaneous event rate at t given survival to t.
- **Censoring:** for some subjects the event has not happened yet (right-censored), so simple averages are biased.
- **Kaplan–Meier estimator:** S(t) = Π (1 − dᵢ/nᵢ) over event times tᵢ ≤ t, where dᵢ = events and nᵢ = at risk. Plotted as a step curve.
- **Example:** 10 at risk, 2 events at t = 1 → S = 0.8; then 8 at risk, 1 event at t = 3 → S = 0.8 × 7/8 = **0.7**.
- Compare groups with the **log-rank test**; model covariates with **Cox proportional hazards** regression.

---

# 12. Visualization Design Principles

- **Tufte:** maximise the **data-ink ratio**, avoid **chartjunk** (3-D effects, heavy grids, decoration), keep graphical integrity: the **lie factor** = size of effect in graphic / size of effect in data should be ≈ 1.
- Start bar chart axes at **zero**; label axes and units; include a clear title and source.
- Choose the right chart: comparison (bar), trend (line), distribution (histogram/box/density), relationship (scatter), composition (stacked bar; pie only for a few parts).
- **Colour:** sequential palettes for ordered data, diverging for data with a midpoint, qualitative for categories; colour-blind-safe palettes (viridis); don't use too many hues.
- **Gestalt principles:** proximity, similarity, enclosure, connection, continuity.
- Use **small multiples** with common scales; sort categories meaningfully; annotate key points.
- Interactive dashboards: Tableau, Power BI, Shiny, Plotly Dash; storytelling with data.

---

# 13. Implementing EDA in R and Python

## 13.1 R
```r
df <- read.csv("data.csv")
summary(df); str(df); fivenum(df$age)
hist(df$age, breaks = 20); boxplot(age ~ gender, data = df)
plot(density(df$income)); qqnorm(df$height); qqline(df$height)
cor(df$x, df$y, method = "pearson"); t.test(score ~ group, data = df)
library(ggplot2)
ggplot(df, aes(x = height, y = weight, colour = gender)) + geom_point(alpha = 0.4) + geom_smooth(method = "lm")
km <- kmeans(scale(df[, c("x", "y")]), centers = 3, nstart = 25)
hc <- hclust(dist(scale(df[, c("x", "y")])), method = "complete"); plot(hc)
library(survival); fit <- survfit(Surv(time, status) ~ group, data = df); plot(fit)
```
ggplot2 follows the **grammar of graphics**: data + aesthetic mappings + geoms + stats + scales + coordinates + facets.

## 13.2 Python
```python
import pandas as pd, seaborn as sns, matplotlib.pyplot as plt
df = pd.read_csv("data.csv"); df.describe(); df.info()
sns.histplot(df["age"], kde=True); sns.boxplot(x="gender", y="age", data=df)
sns.scatterplot(x="height", y="weight", hue="gender", data=df); sns.pairplot(df)
sns.heatmap(df.corr(numeric_only=True), annot=True, cmap="coolwarm")
df["sales"].rolling(7).mean().plot()
from scipy import stats; stats.ttest_ind(a, b); stats.pearsonr(x, y)
```
Other tools: Plotly (interactive), Bokeh, Altair; lifelines (survival); statsmodels (time series).

---

# 14. Master Formula and Fact Sheet

| Concept | Formula / Fact |
|---------|----------------|
| Five-number summary | min, Q1, median, Q3, max |
| Outlier fences | Q1 − 1.5 IQR, Q3 + 1.5 IQR |
| Sample variance | Σ(x − x̄)²/(n − 1) |
| Binomial PMF | C(n,k) pᵏ(1−p)ⁿ⁻ᵏ |
| CDF | P(X ≤ x) |
| Exponential CDF | 1 − e^(−λx), mean 1/λ |
| Normal rule | 68–95–99.7 |
| z-score | (x − μ)/σ |
| Pareto CDF | 1 − (x/xₘ)^(−α) |
| KDE | (1/nh) Σ K((x − xᵢ)/h) |
| Pearson r | Cov / (s_X s_Y) |
| R² | r² for simple regression |
| Standard error | σ/√n |
| 95% CI | x̄ ± 1.96 SE |
| Type I / II | α false positive / β false negative |
| EWMA | αxₜ + (1 − α)sₜ₋₁ |
| Survival | S(t) = 1 − CDF(t) |
| Kaplan–Meier | Π(1 − dᵢ/nᵢ) |
| Lie factor | effect in graphic / effect in data |

**Quick facts**
- Tukey introduced EDA and the box plot.
- Position beats angle and area for accurate comparison.
- Right skew: mean > median.
- Lognormal: log of data is normal; Pareto: straight line on log-log CCDF.
- Correlation ≠ causation; r measures only linear association.
- Small KDE bandwidth overfits; large bandwidth oversmooths.
- Censoring is why survival analysis needs Kaplan–Meier.
