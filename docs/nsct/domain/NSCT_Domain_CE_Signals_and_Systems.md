# NSCT Signals and Systems: Complete Preparation Guide (BS CE Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Computer Engineering). It follows the HEC NSCT 2027 course outline for Signals and Systems.

## Course Map

| # | Topic |
|---|-------|
| 1 | Signals: definition and classification |
| 2 | Basic signal operations and elementary signals |
| 3 | System properties |
| 4 | LTI systems and convolution |
| 5 | Continuous-time Fourier series |
| 6 | Continuous-time Fourier transform |
| 7 | Laplace transform |
| 8 | Sampling theorem |
| 9 | Discrete-time signals and systems |
| 10 | Z-transform |
| 11 | Frequency response and filters |
| 12 | Signal and system simulation (MATLAB / Python) |
| 13 | Master formula and fact sheet |

---

# 1. Signals: Definition and Classification

## 1.1 What Is a Signal?
A **signal** is a function of one or more independent variables (usually time) that carries information. Examples: voltage on a wire, speech, an ECG, a digital image (function of two space variables).

## 1.2 Classifications
| Pair | Meaning |
|------|---------|
| **Continuous-time (CT) vs discrete-time (DT)** | x(t) is defined for all real t; x[n] only at integers n |
| **Analog vs digital** | Analog amplitude is continuous; digital amplitude is quantised to a finite set |
| **Periodic vs aperiodic** | Periodic if x(t + T) = x(t) for all t; the smallest such T > 0 is the fundamental period T₀ |
| **Even vs odd** | Even: x(−t) = x(t) (cos). Odd: x(−t) = −x(t) (sin) |
| **Deterministic vs random** | Deterministic is fully known by a formula; random is described statistically (noise) |
| **Energy vs power** | Energy signal: finite energy, zero average power. Power signal: finite non-zero power, infinite energy |
| **Causal vs non-causal** | Causal signal is zero for t < 0 |

## 1.3 Even and Odd Parts
Every signal splits uniquely: xₑ(t) = ½[x(t) + x(−t)], xₒ(t) = ½[x(t) − x(−t)], with x = xₑ + xₒ.

## 1.4 Energy and Power
- Energy: E = ∫ |x(t)|² dt (CT), E = Σ |x[n]|² (DT).
- Power: P = lim (1/2T) ∫₋ₜᵀ |x(t)|² dt.
- A sinusoid A cos(ω₀t) has power **A²/2** and infinite energy, so it is a power signal.
- A decaying pulse e^(−at)u(t), a > 0, has energy 1/(2a): an energy signal.

## 1.5 Periodicity Rules
- cos(ω₀t) has period T₀ = 2π/ω₀.
- The sum of two periodic CT signals is periodic only if T₁/T₂ is a rational number; the period is the LCM.
- A DT sinusoid cos(Ω₀n) is periodic only if Ω₀/2π is rational (Ω₀/2π = m/N gives period N in lowest terms). cos(n) is **not** periodic.

**Exam tip:** "Which is a power signal?" Look for periodic signals or constants. "Which is an energy signal?" Look for pulses and decaying exponentials.

---

# 2. Basic Signal Operations and Elementary Signals

## 2.1 Operations on the Independent Variable
| Operation | Form | Effect |
|-----------|------|--------|
| Time shift | x(t − t₀) | Delay by t₀ if t₀ > 0 (shift right), advance if t₀ < 0 |
| Time reversal | x(−t) | Mirror about t = 0 |
| Time scaling | x(at) | Compress if \|a\| > 1, expand if \|a\| < 1 |

**Order for x(at − b):** shift first by b to get x(t − b), then scale by a, giving x(at − b). Or write x(a(t − b/a)): scale, then shift by b/a.

## 2.2 Operations on the Dependent Variable
Amplitude scaling (A·x(t)), addition, multiplication of signals, differentiation and integration.

## 2.3 Elementary Signals
| Signal | Definition | Notes |
|--------|------------|-------|
| Unit step u(t) | 1 for t ≥ 0, 0 for t < 0 | Switch-on |
| Unit impulse δ(t) | Zero except at t = 0, area 1 | δ(t) = du/dt |
| Ramp r(t) | t·u(t) | r = ∫ u |
| Rectangular pulse rect(t) | 1 for \|t\| < ½ | Width 1 |
| Sinc | sinc(t) = sin(πt)/(πt) | Fourier pair of rect |
| Complex exponential | e^(st), s = σ + jω | Grows, decays or oscillates |
| Sinusoid | A cos(ω₀t + φ) | |

## 2.4 Impulse Properties (frequently tested)
- **Sifting:** ∫ x(t) δ(t − t₀) dt = x(t₀).
- **Sampling:** x(t) δ(t − t₀) = x(t₀) δ(t − t₀).
- **Scaling:** δ(at) = (1/\|a\|) δ(t).
- DT impulse: δ[n] = 1 at n = 0, else 0; u[n] = Σ δ[n − k] for k ≥ 0; δ[n] = u[n] − u[n − 1].

## 2.5 Euler's Formula
e^(jθ) = cos θ + j sin θ, so cos θ = (e^(jθ) + e^(−jθ))/2 and sin θ = (e^(jθ) − e^(−jθ))/(2j).

---

# 3. System Properties

## 3.1 What Is a System?
A system maps an input signal x to an output signal y: y = T{x}. Systems can be connected in **series (cascade)**, **parallel**, and **feedback**.

## 3.2 The Six Properties
| Property | Test |
|----------|------|
| **Memoryless** | y(t) depends only on x at the same instant t. y = 3x² is memoryless; y(t) = x(t − 1) has memory |
| **Causal** | y(t) depends only on present and past inputs. y(t) = x(t + 1) is non-causal. Every memoryless system is causal |
| **Linear** | Additivity + homogeneity (superposition): T{a x₁ + b x₂} = a y₁ + b y₂. Zero input must give zero output |
| **Time-invariant** | A shift of input gives the same shift of output: x(t − t₀) → y(t − t₀) |
| **Stable (BIBO)** | Every bounded input gives a bounded output |
| **Invertible** | Distinct inputs give distinct outputs, so an inverse system exists |

## 3.3 Worked Checks
- y(t) = 2x(t) + 3: **not linear** (zero input gives 3; it is "incrementally linear"), time-invariant, memoryless, causal, stable.
- y(t) = t·x(t): linear, **time-varying** (coefficient depends on t), memoryless, causal, **unstable** (bounded x = 1 gives unbounded t).
- y(t) = x(2t): linear, **time-varying**, non-causal (y(1) needs x(2)), has memory.
- y[n] = x[−n]: linear, time-varying, non-causal.
- y(t) = ∫₋∞ᵗ x(τ) dτ (integrator): linear, time-invariant, causal, has memory, **unstable** (u(t) gives a ramp).
- y(t) = x²(t): non-linear, time-invariant, memoryless, stable, **not invertible** (x and −x give the same y).
- y(t) = cos(x(t)): non-linear, stable.

**Exam tip:** Scaling or reversing time (x(2t), x(−t)) almost always breaks time invariance. A t multiplying the signal breaks it too.

---

# 4. LTI Systems and Convolution

## 4.1 Why LTI Matters
A linear time-invariant system is completely described by its **impulse response** h(t), the output when the input is δ(t).

## 4.2 Convolution
- CT: y(t) = x(t) * h(t) = ∫ x(τ) h(t − τ) dτ.
- DT: y[n] = Σₖ x[k] h[n − k].
- Steps: flip h, shift by t, multiply, integrate (sum). Repeat for each t.

## 4.3 Properties of Convolution
| Property | Statement | System meaning |
|----------|-----------|----------------|
| Commutative | x * h = h * x | |
| Associative | (x * h₁) * h₂ = x * (h₁ * h₂) | Cascade: h = h₁ * h₂ (order does not matter) |
| Distributive | x * (h₁ + h₂) = x*h₁ + x*h₂ | Parallel: h = h₁ + h₂ |
| Identity | x * δ = x | |
| Shift | x(t) * δ(t − t₀) = x(t − t₀) | Pure delay |

## 4.4 Length and Width Rules
- DT: if x has N₁ samples and h has N₂ samples, y has **N₁ + N₂ − 1** samples.
- CT: the width of x * h is the sum of the widths. Two equal rectangles convolve into a **triangle**.

## 4.5 LTI Properties from h
| Property | Condition on h |
|----------|----------------|
| Memoryless | h(t) = K δ(t) |
| Causal | h(t) = 0 for t < 0 |
| BIBO stable | ∫ \|h(t)\| dt < ∞ (DT: Σ \|h[n]\| < ∞) |
| Invertible | There is h_inv with h * h_inv = δ |

## 4.6 Step Response
s(t) = ∫₋∞ᵗ h(τ) dτ, and h(t) = ds/dt. DT: s[n] = Σ h[k] for k ≤ n, h[n] = s[n] − s[n − 1].

## 4.7 Worked Example (DT)
x[n] = {1, 2, 1} and h[n] = {1, 1} (both start at n = 0). y = {1, 3, 3, 1}, length 3 + 2 − 1 = 4.

## 4.8 Differential and Difference Equations
LTI systems are often given by linear constant-coefficient equations, for example y′(t) + a y(t) = x(t), with h(t) = e^(−at) u(t). These are LTI only with **initial rest** (zero initial conditions). The total response = zero-input response + zero-state response = natural + forced response.

## 4.9 Eigenfunctions
Complex exponentials are eigenfunctions of LTI systems: input e^(st) gives output H(s) e^(st). This is the reason Fourier and Laplace analysis works.

---

# 5. Continuous-Time Fourier Series

## 5.1 Idea
Any periodic signal with period T₀ (ω₀ = 2π/T₀) that meets the **Dirichlet conditions** can be written as a sum of harmonically related complex exponentials.

## 5.2 Exponential Form
- Synthesis: x(t) = Σₖ aₖ e^(jkω₀t).
- Analysis: aₖ = (1/T₀) ∫ over T₀ of x(t) e^(−jkω₀t) dt.
- a₀ is the **DC value** (average of x over one period).

## 5.3 Trigonometric Form
x(t) = a₀ + Σ [Aₖ cos(kω₀t) + Bₖ sin(kω₀t)], with Aₖ = (2/T₀)∫x cos(kω₀t) dt and Bₖ = (2/T₀)∫x sin(kω₀t) dt.

## 5.4 Symmetry Shortcuts
| Signal symmetry | Result |
|-----------------|--------|
| Real | a₋ₖ = aₖ* (conjugate symmetric) |
| Real and even | aₖ real and even; only cosine terms |
| Real and odd | aₖ purely imaginary and odd; only sine terms; a₀ = 0 |
| Half-wave symmetric x(t + T₀/2) = −x(t) | Only **odd** harmonics |

## 5.5 Parseval's Relation
Average power: (1/T₀) ∫ \|x(t)\|² dt = Σ \|aₖ\|².

## 5.6 Classic Results
- Square wave (±1, 50% duty): only odd harmonics, amplitude ∝ 1/k.
- Triangle wave: only odd harmonics, amplitude ∝ 1/k² (converges faster).
- **Gibbs phenomenon:** near a jump, the partial sum overshoots by about **9%** of the jump, however many terms are used.

## 5.7 LTI Response to a Periodic Input
If x(t) = Σ aₖ e^(jkω₀t), then y(t) = Σ aₖ H(jkω₀) e^(jkω₀t). Each harmonic is scaled by the frequency response at that frequency.

---

# 6. Continuous-Time Fourier Transform

## 6.1 Definition
- X(jω) = ∫ x(t) e^(−jωt) dt.
- x(t) = (1/2π) ∫ X(jω) e^(jωt) dω.
- The CTFT handles aperiodic signals; think of it as a Fourier series with T₀ → ∞.

## 6.2 Key Pairs
| x(t) | X(jω) |
|------|-------|
| δ(t) | 1 |
| 1 | 2π δ(ω) |
| e^(−at) u(t), a > 0 | 1/(a + jω) |
| e^(−a\|t\|) | 2a/(a² + ω²) |
| rect of width T (1 for \|t\| < T/2) | T sinc(ωT/2π) = 2 sin(ωT/2)/ω |
| sin(Wt)/(πt) | rect: 1 for \|ω\| < W |
| e^(jω₀t) | 2π δ(ω − ω₀) |
| cos(ω₀t) | π[δ(ω − ω₀) + δ(ω + ω₀)] |
| u(t) | 1/(jω) + π δ(ω) |
| Gaussian e^(−t²) | Gaussian (√π e^(−ω²/4)) |

## 6.3 Properties
| Property | Time | Frequency |
|----------|------|-----------|
| Linearity | a x + b y | a X + b Y |
| Time shift | x(t − t₀) | e^(−jωt₀) X(jω) (magnitude unchanged, linear phase) |
| Frequency shift (modulation) | e^(jω₀t) x(t) | X(j(ω − ω₀)) |
| Time scaling | x(at) | (1/\|a\|) X(jω/a) |
| Differentiation | dx/dt | jω X(jω) |
| Integration | ∫x | X/(jω) + π X(0) δ(ω) |
| **Convolution** | x * h | X · H |
| **Multiplication** | x · y | (1/2π) X * Y |
| Duality | X(t) | 2π x(−ω) |
| Parseval | ∫\|x\|² dt | (1/2π)∫\|X\|² dω |

## 6.4 Key Ideas
- **Time-bandwidth trade-off:** compressing a signal in time spreads its spectrum (and the reverse). A short pulse has a wide bandwidth.
- **Modulation:** x(t) cos(ω₀t) ↔ ½[X(j(ω − ω₀)) + X(j(ω + ω₀))]; this shifts the spectrum to ±ω₀ (the basis of AM).
- Real x(t) → \|X\| is even, phase is odd.
- Convolution in time = multiplication in frequency: Y(jω) = X(jω) H(jω). H(jω) is the **frequency response**.

---

# 7. Laplace Transform

## 7.1 Definition
- Bilateral: X(s) = ∫₋∞^∞ x(t) e^(−st) dt, s = σ + jω.
- Unilateral (for causal signals and initial-condition problems): X(s) = ∫₀⁻^∞ x(t) e^(−st) dt.
- The Fourier transform is the Laplace transform on the jω-axis (s = jω), when the ROC includes that axis.

## 7.2 Region of Convergence (ROC)
- The ROC is the set of s values for which the integral converges; it is a strip parallel to the jω-axis and contains **no poles**.
- Right-sided (causal) signal → ROC is to the **right** of the rightmost pole.
- Left-sided signal → ROC is to the left of the leftmost pole.
- Two-sided → a strip between poles.
- e^(−at)u(t) and −e^(−at)u(−t) have the **same** X(s) = 1/(s + a); only the ROC tells them apart.

## 7.3 Common Pairs
| x(t) | X(s) | ROC |
|------|------|-----|
| δ(t) | 1 | all s |
| u(t) | 1/s | Re(s) > 0 |
| t u(t) | 1/s² | Re(s) > 0 |
| tⁿ u(t) | n!/sⁿ⁺¹ | Re(s) > 0 |
| e^(−at) u(t) | 1/(s + a) | Re(s) > −a |
| t e^(−at) u(t) | 1/(s + a)² | Re(s) > −a |
| cos(ω₀t) u(t) | s/(s² + ω₀²) | Re(s) > 0 |
| sin(ω₀t) u(t) | ω₀/(s² + ω₀²) | Re(s) > 0 |
| e^(−at)cos(ω₀t) u(t) | (s + a)/((s + a)² + ω₀²) | Re(s) > −a |

## 7.4 Properties
- Time shift: x(t − t₀) ↔ e^(−st₀) X(s).
- s-shift: e^(−at) x(t) ↔ X(s + a).
- Differentiation (unilateral): x′(t) ↔ sX(s) − x(0⁻); x″ ↔ s²X − s x(0⁻) − x′(0⁻).
- Integration: ∫₀ᵗ x ↔ X(s)/s.
- Convolution: x * h ↔ X(s) H(s).
- **Initial value theorem:** x(0⁺) = lim s→∞ sX(s).
- **Final value theorem:** x(∞) = lim s→0 sX(s), valid only if all poles of sX(s) are in the left half-plane.

## 7.5 Transfer Function, Poles and Stability
- H(s) = Y(s)/X(s) = Laplace transform of h(t).
- **Poles** make H infinite; **zeros** make it zero.
- A causal LTI system is stable if and only if **all poles are in the left half-plane** (Re(s) < 0). In general, stable means the ROC includes the jω-axis.
- Poles on the jω-axis (simple) → marginally stable (sustained oscillation).

## 7.6 Solving Circuits and ODEs
Take the Laplace transform, solve algebraically for Y(s), use **partial fractions**, and invert using the table. Example: y′ + 2y = u(t), y(0) = 0 → Y = 1/(s(s + 2)) = ½(1/s − 1/(s + 2)) → y(t) = ½(1 − e^(−2t))u(t). Final value ½ (check: sY at s = 0 gives ½).

---

# 8. Sampling Theorem

## 8.1 Sampling
Ideal sampling multiplies x(t) by an impulse train with period Tₛ: xₚ(t) = Σ x(nTₛ) δ(t − nTₛ). The sampling frequency is fₛ = 1/Tₛ (ωₛ = 2π/Tₛ).

## 8.2 Effect in Frequency
The spectrum of the sampled signal is X(jω) **repeated** every ωₛ (and scaled by 1/Tₛ).

## 8.3 Nyquist–Shannon Sampling Theorem
A band-limited signal with highest frequency f_max (X = 0 for \|f\| > f_max) is **uniquely recovered** from its samples if
**fₛ > 2 f_max**.
- **Nyquist rate** = 2 f_max (minimum sampling rate).
- **Nyquist frequency** = fₛ/2 (highest frequency that can be represented at a given fₛ).
- Examples: voice band-limited to 4 kHz → 8 kHz sampling (telephony). Audio CD: 44.1 kHz covers up to about 20 kHz.

## 8.4 Aliasing
If fₛ < 2 f_max, the repeated spectra overlap and high frequencies fold into low ones: **aliasing**. An alias of frequency f appears at \|f − k fₛ\| for the integer k that brings it into [0, fₛ/2].
- Example: a 7 kHz tone sampled at 10 kHz appears at 3 kHz.
- Remedy: an analog **anti-aliasing low-pass filter** before the sampler.

## 8.5 Reconstruction
- Ideal: pass the samples through an ideal low-pass filter with cutoff fₛ/2 (sinc interpolation).
- Practical: **zero-order hold** (staircase, DAC) followed by a smoothing filter.

## 8.6 Quantisation (digital conversion)
- An ADC samples, then quantises to 2ᴮ levels with B bits.
- SQNR ≈ **6.02 B + 1.76 dB** for a full-scale sinusoid; each extra bit adds about 6 dB.

---

# 9. Discrete-Time Signals and Systems

## 9.1 DT Signals
x[n] is defined only for integer n. Elementary DT signals: δ[n], u[n], aⁿu[n], e^(jΩn).

## 9.2 Key Differences from CT
- DT frequency Ω is in radians per sample; e^(jΩn) is **periodic in Ω with period 2π**. So only Ω in (−π, π] are distinct; Ω = π is the highest DT frequency.
- Relation to CT: Ω = ω Tₛ = 2π f/fₛ.
- Time scaling in DT: x[2n] (decimation) loses samples; x[n/2] (interpolation) needs new values.

## 9.3 Difference Equations
y[n] = Σ bₖ x[n − k] − Σ aₖ y[n − k].
| Type | Structure | Impulse response | Stability |
|------|-----------|------------------|-----------|
| **FIR** (non-recursive) | Only x terms | Finite length | Always stable |
| **IIR** (recursive) | Uses past outputs (feedback) | Infinite length | Stable only if poles are inside the unit circle |

Example: y[n] = 0.5 y[n − 1] + x[n] → h[n] = (0.5)ⁿ u[n], IIR, stable (Σ\|h\| = 2). Moving average y[n] = (x[n] + x[n − 1])/2 is FIR.

## 9.4 DT Fourier Analysis
- **DTFS** for periodic sequences (N coefficients).
- **DTFT:** X(e^(jΩ)) = Σ x[n] e^(−jΩn); periodic in Ω with period 2π; continuous in Ω.
- **DFT:** N samples of the DTFT, X[k] = Σₙ₌₀ᴺ⁻¹ x[n] e^(−j2πkn/N). Frequency resolution = fₛ/N.
- **FFT** computes the DFT in O(N log N) instead of O(N²). Radix-2 needs N a power of 2.
- Multiplying DFTs gives **circular** convolution; zero-pad to at least N₁ + N₂ − 1 to get linear convolution.

## 9.5 Correlation
Cross-correlation r_xy[l] = Σ x[n] y[n − l] measures similarity at lag l; autocorrelation peaks at lag 0. Used in radar, sonar and pattern matching.

---

# 10. Z-Transform

## 10.1 Definition
X(z) = Σₙ x[n] z⁻ⁿ, with z a complex variable. On the unit circle (z = e^(jΩ)) it gives the DTFT, if the ROC includes the unit circle.

## 10.2 ROC Rules
- The ROC is a ring (annulus) centred at the origin; it contains no poles.
- Right-sided (causal) → ROC is **outside** the outermost pole: \|z\| > r_max.
- Left-sided → inside the innermost pole.
- Finite-length → whole z-plane, except possibly z = 0 or ∞.
- aⁿu[n] and −aⁿu[−n − 1] both give z/(z − a); the ROC separates them.

## 10.3 Common Pairs
| x[n] | X(z) | ROC |
|------|------|-----|
| δ[n] | 1 | all z |
| δ[n − k] | z⁻ᵏ | all z except 0 (k > 0) |
| u[n] | 1/(1 − z⁻¹) = z/(z − 1) | \|z\| > 1 |
| aⁿ u[n] | 1/(1 − a z⁻¹) | \|z\| > \|a\| |
| n aⁿ u[n] | a z⁻¹/(1 − a z⁻¹)² | \|z\| > \|a\| |
| cos(Ω₀n) u[n] | (1 − z⁻¹cos Ω₀)/(1 − 2z⁻¹cos Ω₀ + z⁻²) | \|z\| > 1 |

## 10.4 Properties
- Time shift: x[n − k] ↔ z⁻ᵏ X(z). A **unit delay** is z⁻¹.
- Scaling by aⁿ: aⁿ x[n] ↔ X(z/a).
- Convolution: x * h ↔ X(z) H(z).
- Differentiation in z: n x[n] ↔ −z dX/dz.
- Initial value: x[0] = lim z→∞ X(z) (causal x).
- Final value: x[∞] = lim z→1 (z − 1) X(z), if the poles of (z − 1)X(z) are inside the unit circle.

## 10.5 Transfer Function and Stability
- H(z) = Y(z)/X(z). From y[n] − 0.5y[n − 1] = x[n]: H(z) = 1/(1 − 0.5z⁻¹), pole at z = 0.5.
- A causal DT LTI system is stable if and only if **all poles are inside the unit circle** (\|z\| < 1). In general: the ROC includes the unit circle.
- Mapping from the s-plane: z = e^(sTₛ). The left half s-plane maps inside the unit circle, the jω-axis to the unit circle.

## 10.6 Inverse Z-Transform
Methods: partial fractions (on X(z)/z), power series (long division), and the contour integral. Example: X(z) = z/(z − 0.5), \|z\| > 0.5 → x[n] = (0.5)ⁿ u[n].

---

# 11. Frequency Response and Filters

## 11.1 Frequency Response
- CT: H(jω) = H(s) at s = jω. DT: H(e^(jΩ)) = H(z) at z = e^(jΩ).
- A sinusoid input A cos(ω₀t) to a stable LTI system gives A\|H(jω₀)\| cos(ω₀t + ∠H(jω₀)). Same frequency, new amplitude and phase.
- **Magnitude response** \|H\| and **phase response** ∠H. Group delay τ(ω) = −d∠H/dω.

## 11.2 Bode Plots
- Magnitude in dB: 20 log₁₀\|H\|. A factor of 2 ≈ 6 dB; a factor of 10 = 20 dB; the half-power point is −3 dB (1/√2).
- A simple pole contributes **−20 dB/decade** after its corner frequency and −90° of phase overall; a simple zero contributes +20 dB/decade and +90°.
- First-order low-pass H(s) = 1/(1 + s/ω_c): −3 dB at ω_c, phase −45° at ω_c.
- An RC low-pass filter has ω_c = 1/(RC).

## 11.3 Ideal Filters
| Filter | Passes |
|--------|--------|
| Low-pass (LPF) | Below cutoff |
| High-pass (HPF) | Above cutoff |
| Band-pass (BPF) | A band between two cutoffs |
| Band-stop / notch | Rejects a band (e.g., 50 Hz mains hum) |
| All-pass | All frequencies, changes only phase |
Ideal filters are **non-causal** (their impulse response is a sinc that extends to t < 0), so they cannot be built exactly. Practical filters have a transition band.

## 11.4 Practical Analog Filter Families
| Family | Feature |
|--------|---------|
| Butterworth | Maximally flat passband, no ripple |
| Chebyshev I | Ripple in the passband, sharper roll-off |
| Chebyshev II | Ripple in the stopband |
| Elliptic | Ripple in both, sharpest transition for a given order |
| Bessel | Most linear phase (least waveform distortion) |

## 11.5 Digital Filters
- **FIR:** always stable, can have exactly **linear phase** (symmetric coefficients); design by windowing (rectangular, Hamming, Hann, Blackman) or frequency sampling.
- **IIR:** fewer coefficients for a sharp response, but non-linear phase and possible instability; design from analog prototypes using the **bilinear transform** (s = (2/T)(1 − z⁻¹)/(1 + z⁻¹)) or impulse invariance.

## 11.6 Distortionless Transmission
y(t) = K x(t − t_d) requires \|H(jω)\| = K (constant) and ∠H = −ω t_d (linear phase) over the signal band.

---

# 12. Signal and System Simulation (MATLAB / Python)

## 12.1 Why Simulate?
Simulation checks hand analysis, shows spectra and responses visually, and is required for practical DSP design. The HEC outline expects familiarity with MATLAB or Python (NumPy, SciPy, Matplotlib).

## 12.2 Core Operations
| Task | MATLAB | Python (NumPy / SciPy) |
|------|--------|------------------------|
| Time vector | t = 0:1/fs:1; | t = np.arange(0, 1, 1/fs) |
| Plot | plot(t, x) / stem(n, x) | plt.plot(t, x) / plt.stem(n, x) |
| Convolution | conv(x, h) | np.convolve(x, h) |
| FFT | fft(x) | np.fft.fft(x) |
| Frequency axis | (0:N-1)*fs/N | np.fft.fftfreq(N, 1/fs) |
| Filter a signal | filter(b, a, x) | scipy.signal.lfilter(b, a, x) |
| Frequency response | freqz(b, a) | scipy.signal.freqz(b, a) |
| Poles and zeros | zplane(b, a), roots(a) | np.roots(a) |
| Transfer function | tf(num, den) | scipy.signal.TransferFunction(num, den) |
| Step / impulse response | step(sys), impulse(sys) | scipy.signal.step(sys), scipy.signal.impulse(sys) |
| Filter design | butter(N, Wn) | scipy.signal.butter(N, Wn) |
| Laplace / Z symbolic | laplace, ztrans (Symbolic Toolbox) | sympy.laplace_transform |

## 12.3 Example (Python)
```python
import numpy as np
from scipy import signal
fs = 1000
t = np.arange(0, 1, 1/fs)
x = np.sin(2*np.pi*50*t) + 0.5*np.sin(2*np.pi*120*t)
X = np.fft.fft(x)
f = np.fft.fftfreq(len(x), 1/fs)      # peaks at 50 Hz and 120 Hz
b, a = signal.butter(4, 80, fs=fs)    # 4th-order low-pass, 80 Hz cutoff
y = signal.lfilter(b, a, x)           # removes the 120 Hz component
```

## 12.4 Points to Remember
- The FFT output index k corresponds to frequency k·fₛ/N; the second half holds negative frequencies.
- Use stem() for DT signals and plot() for CT approximations.
- In MATLAB, filter(b, a, x) takes numerator b and denominator a of H(z) in powers of z⁻¹.
- Windowing (np.hanning) reduces spectral leakage when the signal is not periodic in the FFT frame.

---

# 13. Master Formula and Fact Sheet

| Item | Fact |
|------|------|
| Period of cos(ω₀t) | 2π/ω₀ |
| DT sinusoid periodic | Only if Ω₀/2π is rational |
| Power of A cos(ω₀t) | A²/2 |
| Sifting property | ∫ x(t)δ(t − t₀)dt = x(t₀) |
| δ(at) | δ(t)/\|a\| |
| Linear test | Superposition; zero in → zero out |
| Time-invariant breakers | x(2t), x(−t), t·x(t) |
| Causal LTI | h(t) = 0 for t < 0 |
| Stable LTI | ∫\|h\| < ∞ |
| DT convolution length | N₁ + N₂ − 1 |
| Rect * rect | Triangle |
| Cascade / parallel | h₁ * h₂ / h₁ + h₂ |
| Fourier series DC term | a₀ = average over one period |
| Half-wave symmetry | Only odd harmonics |
| Gibbs overshoot | ≈ 9% |
| rect ↔ | sinc |
| δ(t) ↔ | 1 (flat spectrum) |
| Time shift (FT) | Multiply by e^(−jωt₀) |
| Convolution theorem | Time convolution ↔ frequency product |
| e^(−at)u(t) ↔ | 1/(s + a) (Laplace), 1/(a + jω) (Fourier) |
| u(t) ↔ | 1/s |
| Stable causal CT | All poles in left half s-plane |
| Final value theorem | lim s→0 sX(s) |
| Nyquist rate | 2 f_max |
| Aliasing | fₛ < 2 f_max |
| SQNR | ≈ 6.02B + 1.76 dB |
| DT frequency range | Ω in (−π, π]; Ω = 2πf/fₛ |
| aⁿu[n] ↔ | z/(z − a), \|z\| > \|a\| |
| Unit delay | z⁻¹ |
| Stable causal DT | All poles inside unit circle |
| s to z mapping | z = e^(sT) |
| FIR | Always stable, linear phase possible |
| −3 dB point | Half power, 1/√2 magnitude |
| Single pole roll-off | −20 dB/decade |
| RC low-pass cutoff | ω_c = 1/RC |
| Butterworth | Maximally flat passband |
| Bessel | Most linear phase |
| FFT complexity | O(N log N) |
| DFT resolution | fₛ/N |

**Final exam tips:**
1. For system-property questions, test each property separately with a quick counter-example.
2. For "stable?" questions, find the poles: left half-plane (CT) or inside the unit circle (DT).
3. For sampling questions, compute 2 × the highest frequency present after any modulation or squaring (x²(t) doubles the bandwidth).
4. Remember that the same algebraic transform can belong to different signals; the ROC decides.
