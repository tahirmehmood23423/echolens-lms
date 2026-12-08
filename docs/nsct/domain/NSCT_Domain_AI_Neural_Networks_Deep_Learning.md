# NSCT Artificial Neural Networks & Deep Learning: Complete Preparation Guide (BS AI Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Artificial Intelligence). It follows the HEC NSCT 2027 course outline for Artificial Neural Networks & Deep Learning.

## Course Map

| # | Topic |
|---|-------|
| 1 | History and basic architecture of neural networks |
| 2 | Perceptron and Adaline |
| 3 | Classic learning rules: Hebbian, delta and drive-reinforcement |
| 4 | Associative memory, BAM, Hopfield, energy surfaces and Boltzmann machines |
| 5 | Kohonen self-organising maps |
| 6 | Multi-layer perceptrons and backpropagation |
| 7 | Training, generalisation and regularisation |
| 8 | Deep convolutional networks and modern architectures |
| 9 | Recurrent networks: BPTT, LSTM and GRU |
| 10 | Unsupervised deep learning: autoencoders, RBMs, DBNs and GANs |
| 11 | Computational cost and GPU programming |
| 12 | Master formula and fact sheet |

---

# 1. History and Basic Architecture of Neural Networks

## 1.1 The Big Idea
An **artificial neural network (ANN)** is a network of simple processing units (neurons) connected by weighted links. It learns by adjusting the weights from data, loosely inspired by biological neurons (dendrites → inputs, synapses → weights, cell body → summation, axon → output).

## 1.2 History in One Table
| Year | Milestone |
|---|---|
| 1943 | **McCulloch–Pitts neuron**: binary threshold unit; networks of them compute logic functions |
| 1949 | **Hebb's rule**: "cells that fire together wire together" |
| 1958 | **Rosenblatt's perceptron**: first trainable network |
| 1960 | **Widrow & Hoff: Adaline**, LMS (delta) rule |
| 1969 | Minsky & Papert, *Perceptrons*: single layer cannot solve XOR → first "AI winter" for ANNs |
| 1982 | **Hopfield network**; **Kohonen SOM** |
| 1985 | **Boltzmann machine** (Hinton & Sejnowski) |
| 1986 | **Backpropagation** popularised (Rumelhart, Hinton, Williams) |
| 1989–98 | **LeCun's CNNs** (LeNet) read handwritten digits and cheques |
| 1997 | **LSTM** (Hochreiter & Schmidhuber) |
| 2006 | **Deep belief networks** (Hinton): layer-wise pretraining revives deep learning |
| 2012 | **AlexNet** wins ImageNet using GPUs, ReLU and dropout |
| 2014 | **GANs** (Goodfellow); **GoogLeNet**, **VGG** |
| 2015 | **ResNet** (152 layers, residual connections); batch normalisation |
| 2017 onward | **Transformers**, large language models |

## 1.3 Basic Architecture
- **Input layer** (one unit per feature, no computation), **hidden layers**, **output layer**.
- **Feedforward**: information flows one way. **Recurrent**: has cycles (memory).
- **Fully connected (dense)** layer: every unit connects to every unit in the next layer.
- One neuron: **y = f(Σ wᵢxᵢ + b)**.
- **Shallow** network: 1 hidden layer. **Deep** network: many hidden layers that learn a **hierarchy of features** (edges → shapes → objects).

| | Shallow learning / classic ML | Deep learning |
|---|---|---|
| Features | Hand-engineered | Learned automatically |
| Data needed | Less | Much more |
| Compute | CPU fine | GPUs usually needed |
| Interpretability | Easier | Harder |

## 1.4 Exam Tips
- McCulloch–Pitts (1943) = first neuron model; Rosenblatt (1958) = perceptron.
- XOR needs a hidden layer (Minsky & Papert).
- AlexNet (2012) started the deep learning boom.

---

# 2. Perceptron and Adaline

## 2.1 Perceptron
- Output: o = 1 if wᵀx + b > 0 else 0 (or ±1).
- **Perceptron rule:** w ← w + η(t − o)x. Updates only on mistakes.
- **Perceptron convergence theorem:** if the data is linearly separable, the rule finds a separating hyperplane in a finite number of steps.

### Worked example: learning AND (η = 1, start w = (0, 0), b = 0, output 1 if z > 0)
Only the mistakes are shown; each mistake applies w ← w + (t − o)x and b ← b + (t − o).

| Epoch | Mistakes and updates |
|---|---|
| 1 | (1,1): z = 0 → o = 0 ✗ → w = (1, 1), b = 1 |
| 2 | (0,0) ✗ → b = 0; (0,1) ✗ → w = (1, 0), b = −1; (1,1) ✗ → w = (2, 1), b = 0 |
| 3 | (0,1) ✗ → w = (2, 0), b = −1; (1,0) ✗ → w = (1, 0), b = −2; (1,1) ✗ → w = (2, 1), b = −1 |
| 4 | (1,0) ✗ → w = (1, 1), b = −2; (1,1) ✗ → w = (2, 2), b = −1 |
| 5 | (0,1) ✗ → w = (2, 1), b = −2 |
| 6 | No mistakes: **w = (2, 1), b = −2** separates AND (only (1,1) gives z = 1 > 0) |

## 2.2 Adaline (ADAptive LInear NEuron)
- Learns using the **linear output** (before thresholding) and minimises **squared error** E = ½ Σ (t − wᵀx)².
- **Delta / LMS / Widrow–Hoff rule:** **w ← w + η (t − wᵀx) x**.
- Because the error is continuous and differentiable, Adaline uses **gradient descent**; it converges to the **minimum-error** solution even when the data is not separable.

| | Perceptron | Adaline |
|---|---|---|
| Error used | Thresholded output (0/1) | Linear output (real number) |
| Updates when | Misclassified | Every example |
| Converges | Only if separable | To least-squares minimum |
| **Madaline** | | Many Adalines in layers |

## 2.3 Exam Tips
- Perceptron uses (t − o) with o **after** the step function; Adaline uses (t − net) **before** it.
- Delta rule = LMS = Widrow–Hoff.

---

# 3. Classic Learning Rules

## 3.1 Hebbian Learning
**Δwᵢⱼ = η · xᵢ · yⱼ**: strengthen a connection when the input and output are active together. Unsupervised, local.
- Problem: weights grow without bound. **Oja's rule** adds normalisation and makes the neuron learn the first **principal component**.
- **Anti-Hebbian:** Δw = −η x y (decorrelation).

## 3.2 Neo-Hebbian and Differential Hebbian
- **Neo-Hebbian (Grossberg):** adds a **forgetting (decay) term**: Δw = −F·w + η·x·y, so unused connections weaken.
- **Differential Hebbian (Kosko, Klopf):** uses **changes** in activity: Δw = η · Δx · Δy, so weights respond to correlated **changes**, useful for learning temporal sequences and causality.

## 3.3 Drive-Reinforcement Theory (Klopf)
- Weight change depends on the **change in input at earlier time steps** multiplied by the **change in output now**: Δw(t) = Δy(t) Σₖ cₖ |w(t−k)| Δx(t−k).
- Models **classical conditioning** (Pavlov): a neuron learns that an earlier signal predicts a later one.

## 3.4 Gradient Descent (Delta) Rule — the general version
For any differentiable loss L: **w ← w − η ∂L/∂w**. This is the basis of all modern training (backprop computes ∂L/∂w).

## 3.5 Exam Tips
- Hebb: Δw = η x y (no target). Delta: Δw = η (t − y) x (needs a target).
- Differential Hebbian uses **changes** in activations.

---

# 4. Associative Memory, BAM, Hopfield, Energy Surfaces and Boltzmann Machines

## 4.1 Associative Memory
Retrieve a stored pattern from a **partial or noisy cue**, like recognising a friend's voice from one word.
- **Auto-associative:** recall the same pattern (complete a damaged image).
- **Hetero-associative:** recall a different associated pattern (name → face).
- Stored with Hebbian outer products: **W = Σ xₖ yₖᵀ**.

## 4.2 Hopfield Network
- Fully connected, **symmetric** weights (wᵢⱼ = wⱼᵢ), no self-loops, bipolar states (±1).
- Store patterns with W = Σ xₖxₖᵀ (diagonal set to 0). Recall: update neurons until the state stops changing.
- **Energy function:** **E = −½ Σᵢ Σⱼ wᵢⱼ sᵢ sⱼ** (plus bias terms). Each asynchronous update never increases E, so the network settles into a **local minimum** = a stored memory (attractor).
- **Capacity:** about **0.138 N** patterns for N neurons before recall fails. Too many patterns create **spurious states**.

### Energy surface picture
Think of a hilly landscape: each stored memory is a valley. A noisy cue is a ball placed on a slope; it rolls down to the nearest valley.

## 4.3 Bidirectional Associative Memory (BAM, Kosko)
- Two layers X and Y; W = Σ xₖ yₖᵀ. Recall goes back and forth: y = sign(Wᵀx), x = sign(Wy), until stable.
- A **hetero-associative**, two-layer Hopfield-like memory with its own energy function E = −xᵀWy.

## 4.4 Boltzmann Machine
- Like Hopfield but **stochastic**: a unit turns on with probability **σ(net/T)** (temperature T).
- Has **hidden units**, so it can learn probability distributions, not just store patterns.
- Uses **simulated annealing** to escape local minima on the energy surface.
- Training is very slow → **Restricted Boltzmann Machine (RBM)** removes connections within a layer (see *Unsupervised Deep Learning*).

## 4.5 Exam Tips
- Hopfield: symmetric weights, energy decreases, capacity ≈ 0.138N.
- BAM = hetero-associative, two layers.
- Boltzmann = stochastic Hopfield with hidden units + annealing.

---

# 5. Kohonen Self-Organising Maps

## 5.1 The Big Idea
A SOM maps high-dimensional inputs onto a 2-D grid so that **similar inputs land near each other** (topology preservation). It uses **competitive, unsupervised** learning.

## 5.2 Algorithm
1. Initialise each grid neuron's weight vector randomly.
2. For an input x, find the **Best Matching Unit (BMU)**: the neuron whose weights are closest to x.
3. Update the BMU and its neighbours: **w ← w + η(t) · h(BMU, j, t) · (x − w)**, where h is a neighbourhood function (e.g. Gaussian) that shrinks with grid distance.
4. Decrease η and the neighbourhood radius over time. Repeat.

### Worked example
BMU weight (0.2, 0.6), input (0.8, 0.2), η = 0.5, h = 1 for the BMU:
new w = (0.2, 0.6) + 0.5 · (0.6, −0.4) = **(0.5, 0.4)**.

## 5.3 Uses and Facts
- Visualising and clustering high-dimensional data (customer profiles, gene expression), **U-matrix** shows cluster boundaries.
- **Winner-take-all** competitive learning without neighbours = online k-means; the neighbourhood is what creates the map.
- **Learning Vector Quantisation (LVQ)** is a supervised variant.

## 5.4 Exam Tips
- SOM = unsupervised, competitive, BMU, shrinking neighbourhood, topology preserving.

---

# 6. Multi-layer Perceptrons and Backpropagation

## 6.1 Feedforward MLP
Layers of neurons with non-linear activations. Without non-linearity, any number of layers collapses into one linear map.

| Activation | f(z) | f′(z) | Notes |
|---|---|---|---|
| Sigmoid | 1/(1 + e^(−z)) | f(1 − f) | Saturates → vanishing gradient; max derivative 0.25 |
| Tanh | (e^z − e^(−z))/(e^z + e^(−z)) | 1 − f² | Zero-centred |
| **ReLU** | max(0, z) | 1 if z > 0 else 0 | Default; can "die" |
| Leaky ReLU | max(0.01z, z) | 0.01 or 1 | Fixes dying ReLU |
| Softmax | e^(zᵢ)/Σe^(zⱼ) | | Multi-class output, sums to 1 |

## 6.2 Backpropagation
1. **Forward pass:** compute activations layer by layer.
2. **Output error:** δᴸ = ∂L/∂aᴸ ⊙ f′(zᴸ). For softmax + cross-entropy, δᴸ = ŷ − y.
3. **Backward pass:** δˡ = (Wˡ⁺¹)ᵀ δˡ⁺¹ ⊙ f′(zˡ).
4. **Gradients:** ∂L/∂Wˡ = δˡ (aˡ⁻¹)ᵀ, ∂L/∂bˡ = δˡ.
5. **Update:** W ← W − η ∂L/∂W.

### Worked example (one sigmoid neuron, squared error)
x = 1, w = 0.5, b = 0, target t = 1, η = 0.1.
- z = 0.5, y = σ(0.5) ≈ 0.622. L = ½(t − y)² ≈ 0.071.
- ∂L/∂w = −(t − y) · y(1 − y) · x = −0.378 × 0.235 ≈ −0.089.
- w ← 0.5 − 0.1 × (−0.089) = **0.509** (moves towards a higher output).

## 6.3 Loss Functions
- Regression: **MSE**. Binary classification: **binary cross-entropy**. Multi-class: **categorical cross-entropy** with softmax.

## 6.4 Optimisers
- **SGD**, **mini-batch** SGD, **momentum** (adds velocity), **RMSProp**, **Adam** (momentum + adaptive learning rates; common default).
- **Learning-rate schedules:** step decay, cosine, warm-up.

## 6.5 Exam Tips
- Sigmoid derivative = f(1 − f), max 0.25 → many layers multiply small numbers → **vanishing gradient**.
- Softmax + cross-entropy gradient = ŷ − y.

---

# 7. Training, Generalisation and Regularisation

## 7.1 Theory of Generalisation
- Goal: low error on **unseen** data. **Training / validation / test** sets.
- **Bias–variance trade-off**; **VC dimension** measures model capacity (a linear classifier in d dimensions has VC dimension d + 1). More capacity needs more data.
- **Learning curves:** plot training and validation loss; a growing gap = overfitting.

## 7.2 Data Preparation
- **Normalisation / standardisation:** scale inputs to zero mean and unit variance (or [0, 1]) so gradients behave.
- **Data augmentation:** create new training examples by flips, crops, rotations, colour jitter, noise; **elastic distortions** (small random warps) were key for handwritten digits.
- **Weight initialisation:** Xavier/Glorot (tanh, sigmoid), **He** (ReLU). All-zero initialisation makes every unit identical (symmetry is never broken).

## 7.3 Regularisation Techniques
| Technique | How it works |
|---|---|
| **L2 weight decay** | Penalise large weights |
| **Early stopping** | Stop when validation loss starts rising |
| **Dropout** | Randomly set a fraction p of activations to 0 during training; scale at test time. Acts like an ensemble of thinned networks |
| **DropConnect** | Randomly drop individual **weights** instead of activations |
| **Batch normalisation** | Normalise each layer's inputs per mini-batch, then scale and shift with learned γ, β. Faster, more stable training; mild regularisation |
| **Data augmentation** | More (synthetic) data |

## 7.4 Exam Tips
- Dropout drops **units**; DropConnect drops **weights**.
- Batch norm uses the mini-batch mean and variance during training, running averages at test time.

---

# 8. Deep Convolutional Networks and Modern Architectures

## 8.1 Why Convolution?
A 224×224×3 image fully connected to 1,000 units needs 150 million weights. A **convolutional layer** uses small shared filters, so it has far fewer parameters and detects a pattern anywhere in the image (**translation equivariance**).

## 8.2 Building Blocks
- **Convolution:** slide a k×k filter; output size **O = (N − F + 2P)/S + 1** (N input, F filter, P padding, S stride).
- **Parameters per conv layer:** (F × F × C_in + 1) × C_out.
- **Pooling:** max or average over windows (e.g. 2×2, stride 2) halves width and height; no parameters.
- **Receptive field** grows with depth.
- Typical stack: [Conv → ReLU → (BatchNorm) → Pool] × n → Flatten / global average pool → Dense → Softmax.

### Worked example
Input 32×32×3, 10 filters of 5×5, stride 1, no padding → output **28×28×10**. Parameters = (5·5·3 + 1) × 10 = **760**.
With padding 2 ("same"): output 32×32×10.

## 8.3 Landmark Architectures
| Network | Year | Key idea |
|---|---|---|
| LeNet-5 | 1998 | Conv + pool for digits |
| AlexNet | 2012 | ReLU, dropout, GPUs, 8 layers |
| VGG | 2014 | Stacks of 3×3 convs, 16–19 layers |
| **GoogLeNet / Inception** | 2014 | **Inception module**: parallel 1×1, 3×3, 5×5 convs; **1×1 convs** cut channels; 22 layers, few parameters |
| **ResNet** | 2015 | **Residual (skip) connections**: y = F(x) + x, so very deep nets (152+ layers) train; solves degradation problem |
| DenseNet, MobileNet, EfficientNet | 2016+ | Dense connections; depthwise separable convs for phones; compound scaling |

## 8.4 Transfer Learning
Reuse a network pretrained on ImageNet; replace the final layer and fine-tune on a small dataset (e.g. classifying crop diseases in Punjab with a few thousand photos).

## 8.5 Exam Tips
- Output size formula (N − F + 2P)/S + 1.
- 1×1 convolution changes the **number of channels**.
- Residual connection = **identity shortcut**, eases gradient flow.

---

# 9. Recurrent Networks: BPTT, LSTM and GRU

## 9.1 Simple RNN
hₜ = tanh(W_hh hₜ₋₁ + W_xh xₜ + b); yₜ = W_hy hₜ. The **same weights** are used at every time step.
- Tasks: many-to-one (sentiment), one-to-many (captioning), many-to-many (translation, tagging).

## 9.2 Backpropagation Through Time (BPTT)
Unroll the RNN over the sequence and backpropagate through all time steps. **Truncated BPTT** limits the number of steps for long sequences.
- Gradients multiply by W_hh repeatedly → **vanishing** (|eigenvalues| < 1) or **exploding** (> 1). Fix exploding with **gradient clipping**.

## 9.3 LSTM
A **cell state** cₜ carries information with additive updates, controlled by gates (sigmoid outputs between 0 and 1):
- **Forget gate** fₜ: what to erase from cₜ₋₁.
- **Input gate** iₜ and candidate c̃ₜ: what to write.
- **Output gate** oₜ: what to expose as hₜ.
- cₜ = fₜ ⊙ cₜ₋₁ + iₜ ⊙ c̃ₜ; hₜ = oₜ ⊙ tanh(cₜ). The additive path lets gradients flow over long ranges.

## 9.4 GRU and Bidirectional RNNs
- **GRU:** update and reset gates; no separate cell state; fewer parameters, similar accuracy.
- **Bidirectional RNN:** one RNN reads left-to-right, another right-to-left; useful when the whole sequence is available (tagging).
- **Sequence-to-sequence** with an **attention** mechanism led to Transformers.

## 9.5 Exam Tips
- BPTT = backprop on the unrolled network.
- LSTM fixes vanishing gradients via the **cell state** and gates; gradient clipping fixes exploding gradients.

---

# 10. Unsupervised Deep Learning: Autoencoders, RBMs, DBNs and GANs

## 10.1 Autoencoders
Encoder compresses x to a code z; decoder reconstructs x̂; minimise reconstruction error ‖x − x̂‖².
- **Undercomplete** (small bottleneck) → learns compressed features (non-linear PCA).
- **Sparse autoencoder:** penalise activations so few units fire (**sparse coding** idea: represent data as a combination of a few basis elements).
- **Denoising autoencoder:** input is corrupted, target is clean → robust features.
- **Variational autoencoder (VAE):** encodes a probability distribution; can **generate** new samples.
- Uses: anomaly detection (high reconstruction error = unusual transaction), pretraining, compression.

## 10.2 Restricted Boltzmann Machines (RBM)
- Two layers: visible v and hidden h; **no connections within a layer**, so all hidden units are conditionally independent given v (and vice versa).
- Energy E(v, h) = −aᵀv − bᵀh − vᵀWh. Trained with **Contrastive Divergence (CD-k)**.

## 10.3 Deep Belief Networks (DBN)
- A stack of RBMs trained **greedily layer by layer** (unsupervised), then fine-tuned with backpropagation. This is how Hinton (2006) trained deep nets before ReLU and better initialisation.

## 10.4 Generative Adversarial Networks (GAN)
- **Generator G** makes fake samples from noise; **discriminator D** tries to tell real from fake. They play a **minimax game**: min_G max_D E[log D(x)] + E[log(1 − D(G(z)))].
- At equilibrium G's samples match the real data distribution and D outputs 0.5.
- Problems: unstable training, **mode collapse** (G produces little variety). Variants: DCGAN, CycleGAN, StyleGAN.

## 10.5 Exam Tips
- Autoencoder target = its own input.
- RBM: no intra-layer connections; trained with contrastive divergence.
- GAN: generator vs discriminator; mode collapse.

---

# 11. Computational Cost and GPU Programming

## 11.1 Complexity of Feedforward and Convolutional Networks
- A dense layer with n_in inputs and n_out outputs: **O(n_in × n_out)** multiply-adds per example; same number of weights.
- A conv layer: **O(H_out × W_out × F² × C_in × C_out)** operations, but only F²·C_in·C_out weights (weight sharing).
- Training costs roughly **3×** a forward pass (forward + backward for activations and weights).
- Memory: activations of every layer must be stored for backprop; batch size multiplies this.

### Worked example
Dense 784 → 512 → 10 network: weights = 784·512 + 512 + 512·10 + 10 = **407,050** parameters, about 0.4 million multiply-adds per image.

## 11.2 GPUs and cuDNN
- Neural network maths is mostly **matrix multiplication**, which is massively parallel. A GPU has thousands of simple cores; a CPU has a few powerful ones.
- **CUDA:** NVIDIA's programming model (kernels run by many threads in blocks).
- **cuDNN:** NVIDIA's library of tuned deep-learning primitives (convolution, pooling, normalisation, RNNs) that frameworks such as PyTorch and TensorFlow call.
- Tricks: larger batches for throughput, **mixed precision** (FP16/BF16) training, data loading in parallel, multi-GPU data parallelism.
- **TPUs** (Google) are specialised matrix accelerators.

## 11.3 Exam Tips
- Count parameters: dense = in×out + out; conv = (F·F·C_in + 1)·C_out.
- cuDNN = GPU-accelerated deep learning primitives.

---

# 12. Master Formula and Fact Sheet

| Topic | Formula / Fact |
|---|---|
| Neuron | y = f(Σwᵢxᵢ + b) |
| Perceptron | w ← w + η(t − o)x; converges if linearly separable |
| Adaline / delta | w ← w + η(t − net)x; minimises squared error |
| Hebb | Δw = η x y; Oja adds normalisation |
| Hopfield | Symmetric W, E = −½ΣΣwᵢⱼsᵢsⱼ, capacity ≈ 0.138N |
| BAM | W = Σxₖyₖᵀ, hetero-associative |
| Boltzmann | Stochastic units, hidden units, annealing |
| SOM | w ← w + η h (x − w); BMU; shrinking neighbourhood |
| Backprop | δˡ = (Wˡ⁺¹)ᵀδˡ⁺¹ ⊙ f′(zˡ); softmax+CE gradient ŷ − y |
| Sigmoid | f′ = f(1 − f) ≤ 0.25 → vanishing gradients |
| Regularisation | L2, early stopping, dropout (units), DropConnect (weights), batch norm, augmentation |
| CNN | Output (N − F + 2P)/S + 1; params (F·F·C_in + 1)·C_out |
| Architectures | GoogLeNet: Inception + 1×1 convs; ResNet: y = F(x) + x |
| RNN | BPTT; LSTM gates forget/input/output; clipping for exploding gradients |
| Autoencoder | Reconstruct input; sparse, denoising, variational |
| RBM / DBN | No intra-layer links; CD-k; greedy layer-wise pretraining |
| GAN | min_G max_D; mode collapse |
| GPU | Matrix multiply in parallel; CUDA; cuDNN |
