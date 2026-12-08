# NSCT Evolutionary Biology: Complete Preparation Guide (BS BI Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Bioinformatics). It follows the HEC NSCT 2027 course outline for Evolutionary Biology.

## Course Map

| # | Topic |
|---|-------|
| 1 | Origin of life |
| 2 | History of evolutionary thought |
| 3 | Natural selection |
| 4 | Genetic drift, gene flow and mutation |
| 5 | Population genetics and Hardy-Weinberg equilibrium |
| 6 | Speciation |
| 7 | Molecular evolution and molecular clocks |
| 8 | Phylogenetics and tree construction |
| 9 | Comparative genomics |
| 10 | Human evolution |
| 11 | Computational tools for evolutionary analysis |
| 12 | Master formula and fact sheet |

---

# 1. Origin of Life

## 1.1 Early Earth
- Earth formed about **4.6 billion years ago (bya)**. The earliest evidence of life (microbial mats, **stromatolites**, chemical signatures) dates to about **3.5–3.8 bya**.
- The early atmosphere was **reducing** (little or no free O₂): water vapour, CO₂, N₂, CH₄, NH₃, H₂.

## 1.2 Abiogenesis Hypotheses
- **Oparin–Haldane hypothesis (1920s):** organic molecules formed from simple gases using energy (lightning, UV) and accumulated in a "**primordial soup**".
- **Miller–Urey experiment (1953):** passing electric sparks through CH₄, NH₃, H₂ and water produced **amino acids**, supporting the hypothesis.
- **Hydrothermal vents:** deep-sea alkaline vents supply energy and catalytic minerals.
- **Panspermia:** organic molecules or life arrived from space (meteorites carry amino acids, e.g. Murchison meteorite).

## 1.3 Steps to Life
1. Abiotic synthesis of monomers (amino acids, nucleotides).
2. Polymerisation into macromolecules (on clay or mineral surfaces).
3. Packaging into membrane-bound **protocells** (lipid vesicles) with a separate internal chemistry.
4. Self-replicating molecules: the **RNA world hypothesis**: RNA can store information **and** catalyse reactions (**ribozymes**), so it likely came before DNA and proteins.

## 1.4 Major Milestones
| Event | Approximate time |
|-------|------------------|
| Prokaryotes (bacteria, archaea) | ~3.5 bya |
| Photosynthesis (cyanobacteria) → **Great Oxidation Event** | ~2.4 bya |
| Eukaryotes (via **endosymbiosis**: mitochondria from α-proteobacteria, chloroplasts from cyanobacteria) | ~1.8–2 bya |
| Multicellular eukaryotes | ~1.2 bya |
| **Cambrian explosion** (most animal phyla) | ~540 mya |
| Colonisation of land (plants, then animals) | ~470–400 mya |
| Mass extinction ending dinosaurs (K-Pg) | 66 mya |
| *Homo sapiens* | ~300,000 years ago |

**Endosymbiotic theory** (Lynn Margulis) evidence: mitochondria and chloroplasts have their own circular DNA, 70S ribosomes, double membranes, and divide by binary fission.

---

# 2. History of Evolutionary Thought

## 2.1 Before Darwin
- **Aristotle:** scala naturae (fixed ladder of life). **Linnaeus:** binomial nomenclature and hierarchical classification (species were fixed).
- **Cuvier:** fossils and **catastrophism**; extinction is real.
- **Hutton** and **Lyell:** **uniformitarianism**: slow, continuous geological processes over immense time.
- **Lamarck (1809):** evolution by **use and disuse** and **inheritance of acquired characteristics** (giraffe stretching its neck): mechanism rejected, but he recognised species change.
- **Malthus:** populations grow faster than resources, causing a struggle for existence.

## 2.2 Darwin and Wallace
- **Charles Darwin** (voyage of HMS Beagle, Galápagos finches and tortoises) and **Alfred Russel Wallace** independently proposed **natural selection** (joint presentation 1858). Darwin published *On the Origin of Species* in **1859**: "descent with modification".
- Main ideas: all species share common ancestry; natural selection causes adaptation; change is gradual over long time.

## 2.3 Modern Synthesis and Beyond
- **Mendel (1866):** particulate inheritance (rediscovered 1900).
- **Modern Synthesis (1930s–40s):** combined Darwinian selection with Mendelian genetics and population genetics (Fisher, Haldane, Wright, Dobzhansky, Mayr, Simpson).
- **Neutral theory (Kimura, 1968):** most molecular changes are selectively neutral and fixed by drift.
- **Punctuated equilibrium (Eldredge & Gould, 1972):** long stasis broken by rapid change, vs **phyletic gradualism**.
- **Evo-devo:** changes in developmental genes (Hox genes) explain body-plan evolution. Extended synthesis adds epigenetics, niche construction.

## 2.4 Evidence for Evolution
Fossil record and transitional forms (*Archaeopteryx*, *Tiktaalik*), **homologous structures** (vertebrate forelimbs: common ancestry), **analogous structures** (wings of birds and insects: convergent evolution), **vestigial structures** (human appendix, whale pelvis), embryology, biogeography (island species), **molecular evidence** (shared genetic code, DNA similarity), and directly observed evolution (antibiotic resistance, peppered moth).

---

# 3. Natural Selection

## 3.1 Conditions (Darwin's Postulates)
1. **Variation:** individuals differ in traits.
2. **Heritability:** some variation is inherited.
3. **Overproduction:** more offspring are produced than can survive.
4. **Differential survival and reproduction:** individuals with favourable traits leave more offspring.
Result: favourable heritable traits become more common: **adaptation**.

## 3.2 Fitness
- **Fitness** = relative reproductive success (number of offspring contributing to the next generation), not strength.
- **Relative fitness w** = fitness of a genotype / fitness of the best genotype. **Selection coefficient s = 1 − w.**
- **Example:** genotype A leaves 10 offspring, B leaves 8 → w_A = 1, w_B = 0.8, s_B = **0.2**.

## 3.3 Modes of Selection
| Mode | Effect on trait distribution | Example |
|------|------------------------------|---------|
| **Directional** | favours one extreme; mean shifts | antibiotic resistance, peppered moth |
| **Stabilising** | favours intermediates; variance falls | human birth weight |
| **Disruptive (diversifying)** | favours both extremes; can lead to speciation | African seedcracker finch beak sizes |
| **Balancing** | keeps several alleles | **heterozygote advantage** (sickle-cell allele protects against malaria); frequency-dependent selection |

## 3.4 Other Forms
- **Sexual selection:** intrasexual (competition, e.g. antlers) and intersexual (mate choice, e.g. peacock tail).
- **Kin selection:** helping relatives; **Hamilton's rule: rB > C** (relatedness × benefit > cost).
- **Artificial selection:** breeding by humans (dogs, crops).
- **Coevolution** (predator–prey, host–parasite, Red Queen hypothesis), **convergent evolution**, **adaptive radiation** (Darwin's finches).
- Selection acts on **phenotypes**, but evolution is a change in **allele frequencies** in populations; individuals do not evolve.

---

# 4. Genetic Drift, Gene Flow and Mutation

## 4.1 Mutation
- The ultimate source of new genetic variation: point mutations (substitutions: **transitions** A↔G, C↔T; **transversions** purine↔pyrimidine), insertions/deletions (frameshifts), duplications, inversions, translocations, polyploidy.
- Effects: neutral, deleterious or beneficial. Mutation rates are low (about 10⁻⁸ per base per generation in humans), so mutation alone changes allele frequencies slowly.
- **Gene duplication** creates new genes (paralogues) that can acquire new functions (neofunctionalisation).

## 4.2 Genetic Drift
- **Random changes** in allele frequencies from chance sampling of gametes; strongest in **small populations**.
- Leads to loss of variation and random **fixation** of alleles (even harmful ones). Probability that a new neutral allele becomes fixed = its frequency (1/2N for a new mutation).
- **Bottleneck effect:** population size crashes (northern elephant seals, cheetahs) → low diversity.
- **Founder effect:** a few individuals colonise a new area (Amish population and Ellis–van Creveld syndrome).
- **Effective population size (Ne)** is usually smaller than the census size.

## 4.3 Gene Flow (Migration)
- Movement of alleles between populations via migration of individuals or gametes (pollen).
- **Homogenises** populations (reduces differences between them) and introduces new alleles; can counteract local adaptation.
- Measured by migration rate m; **F_ST** measures population differentiation (0 = no differentiation, 1 = complete).

## 4.4 Non-random Mating
**Inbreeding** increases homozygosity (inbreeding depression) without changing allele frequencies; **assortative mating** (like with like).

## 4.5 Summary
The five forces of evolution: **mutation, natural selection, genetic drift, gene flow, non-random mating**. Only natural selection consistently produces adaptation.

---

# 5. Population Genetics and Hardy-Weinberg Equilibrium

## 5.1 Definitions
- **Population:** interbreeding individuals of one species in an area. **Gene pool:** all alleles in a population.
- **Allele frequency:** p (dominant A) and q (recessive a), p + q = 1.
- **Genotype frequencies:** AA, Aa, aa.

## 5.2 Hardy-Weinberg Principle
In a large, randomly mating population with **no mutation, no migration, no selection and no drift**, allele and genotype frequencies stay constant from generation to generation:
**p² + 2pq + q² = 1** (AA, Aa, aa) and p + q = 1.

## 5.3 Worked Examples
- **Example 1:** 16% of a population shows a recessive phenotype (aa). q² = 0.16 → q = **0.4**, p = 0.6. Carriers (Aa) = 2pq = 2 × 0.6 × 0.4 = **0.48 (48%)**; AA = p² = 0.36.
- **Example 2:** counts AA 360, Aa 480, aa 160 (N = 1000). p = (2 × 360 + 480) / 2000 = 1200/2000 = **0.6**; q = 0.4. Expected under HWE: 360, 480, 160 → the population **is** in equilibrium.
- **Testing:** use a **chi-square test** comparing observed and expected genotype counts (degrees of freedom = number of genotypes − number of alleles = 1 for two alleles).

## 5.4 Uses
Null model for detecting evolution; estimating carrier frequencies of genetic diseases; checking genotyping quality in GWAS (deviations may indicate errors).

## 5.5 Extensions
- Selection changes allele frequency: Δq depends on s and dominance.
- **Mutation-selection balance**, **inbreeding coefficient F** (observed heterozygosity H_O = H_E(1 − F)).
- **Linkage disequilibrium:** non-random association of alleles at different loci.
- **Quantitative genetics:** heritability h² = V_A/V_P.

---

# 6. Speciation

## 6.1 Species Concepts
- **Biological species concept (Mayr):** groups of actually or potentially **interbreeding** natural populations reproductively isolated from others. Fails for asexual organisms and fossils.
- **Morphological**, **ecological** (niche), **phylogenetic** (smallest monophyletic group sharing derived traits) species concepts.

## 6.2 Reproductive Isolation
- **Prezygotic barriers:** **habitat** isolation, **temporal** (breeding at different times), **behavioural** (courtship songs), **mechanical** (incompatible genitalia/flowers), **gametic** isolation (sperm–egg incompatibility).
- **Postzygotic barriers:** **reduced hybrid viability**, **reduced hybrid fertility** (mule is sterile), **hybrid breakdown** (later generations weak or sterile).

## 6.3 Modes of Speciation
| Mode | Geography | Mechanism | Example |
|------|-----------|-----------|---------|
| **Allopatric** | separated by a physical barrier | drift and selection in isolation | snapping shrimp across the Isthmus of Panama |
| **Peripatric** | small peripheral population | founder effect | island species |
| **Parapatric** | adjacent populations with a narrow contact zone | selection along a gradient | grasses on mine tailings |
| **Sympatric** | same area | **polyploidy** (common in plants), habitat/host shifts, sexual selection | apple maggot fly, cichlid fishes |

- **Adaptive radiation:** rapid diversification into many niches (Darwin's finches, Hawaiian honeycreepers, cichlids).
- **Hybrid zones:** reinforcement (strengthening of barriers), fusion, or stability.
- Tempo: gradualism vs punctuated equilibrium.

## 6.4 Macroevolution
Evolution above the species level: major transitions, **mass extinctions** (five major: end-Ordovician, Late Devonian, end-Permian (largest, ~96% of marine species), end-Triassic, end-Cretaceous), adaptive radiations after extinctions, and **exaptation** (feathers first for insulation, later flight).

---

# 7. Molecular Evolution and Molecular Clocks

## 7.1 Molecular Evolution
Studies how DNA, RNA and protein sequences change over time.
- **Synonymous (silent) substitutions** do not change the amino acid; **non-synonymous** do.
- **dN/dS ratio (ω)** = rate of non-synonymous / synonymous substitutions per site:
  - ω < 1: **purifying (negative) selection** (most genes)
  - ω ≈ 1: **neutral** evolution
  - ω > 1: **positive (Darwinian) selection**
- Functionally important regions evolve slowly (conserved); pseudogenes and introns evolve fast.
- **Neutral theory (Kimura):** most fixed mutations are neutral; substitution rate = neutral mutation rate.
- **Homology:** **orthologues** (genes separated by **speciation**) vs **paralogues** (genes separated by **duplication**). Xenologues come from horizontal gene transfer.
- **Horizontal (lateral) gene transfer** is common in bacteria (antibiotic resistance via plasmids).

## 7.2 Substitution Models
Observed differences underestimate true changes because of **multiple hits** at the same site.
- **p-distance** = differing sites / total sites.
- **Jukes–Cantor (JC69):** d = −(3/4) ln(1 − (4/3)p). Example: p = 0.25 → d = −0.75 ln(1 − 0.333) = −0.75 × ln(0.667) = 0.75 × 0.405 = **0.304** substitutions per site.
- More complex: **K2P** (Kimura 2-parameter: different transition/transversion rates), HKY, GTR, gamma-distributed rate variation (+Γ).

## 7.3 Molecular Clocks
- The idea (**Zuckerkandl & Pauling, 1962**) that sequences accumulate substitutions at a roughly **constant rate**, so genetic distance estimates time since divergence.
- **Calibration** with fossils or biogeographic events. Divergence time **T = d / (2r)** (d = distance between two species, r = rate per lineage per year; factor 2 because both lineages change).
- **Example:** d = 0.04 substitutions/site, r = 1 × 10⁻⁹ per site per year → T = 0.04 / (2 × 10⁻⁹) = **20 million years**.
- Problems: rate variation among lineages and genes (generation time, metabolic rate), saturation. **Relaxed clocks** (BEAST) allow rates to vary.

---

# 8. Phylogenetics and Tree Construction

## 8.1 Tree Terminology
- **Phylogenetic tree:** a hypothesis of evolutionary relationships. **Leaves (tips/terminal nodes)** = taxa; **internal nodes** = hypothetical common ancestors; **branches** = lineages; **branch lengths** = amount of change or time; **root** = most recent common ancestor of all taxa.
- **Rooted** (direction of time; root via an **outgroup**) vs **unrooted** trees.
- **Clade** (monophyletic group): an ancestor and **all** its descendants. **Paraphyletic:** ancestor and some descendants (traditional "reptiles" without birds). **Polyphyletic:** members from different ancestors (grouped by convergent traits, e.g. "warm-blooded animals").
- **Sister taxa** share an immediate ancestor. **Polytomy:** unresolved node with more than two descendants.
- **Cladogram** (branching only), **phylogram** (branch lengths = change), **chronogram** (branch lengths = time).
- Characters: **ancestral (plesiomorphic)** vs **derived (apomorphic)**; **synapomorphies** (shared derived traits) define clades; **homoplasy** = similarity from convergence or reversal.
- Number of possible unrooted trees for n taxa = (2n − 5)!!; rooted = (2n − 3)!!. For 5 taxa: 15 unrooted, 105 rooted. The number explodes, so heuristics are needed.

## 8.2 Distance-Based Methods
Compute a pairwise distance matrix, then build the tree.
- **UPGMA** (Unweighted Pair Group Method with Arithmetic mean): repeatedly join the closest pair, average distances; produces a **rooted, ultrametric** tree; assumes a constant molecular clock.
- **Neighbour-joining (NJ):** does not assume a clock; minimises total branch length; produces an **unrooted** tree; fast and widely used.

**UPGMA example:** d(A,B) = 2, d(A,C) = 6, d(B,C) = 6. Join A and B first (height 1 each). Then d(AB, C) = (6 + 6)/2 = 6 → join at height 3.

## 8.3 Character-Based Methods
- **Maximum parsimony (MP):** choose the tree requiring the **fewest evolutionary changes**. Simple, but suffers from **long-branch attraction**.
- **Maximum likelihood (ML):** choose the tree that maximises the probability of the observed data under a substitution model. Accurate, computationally heavy (RAxML, IQ-TREE, PhyML).
- **Bayesian inference:** computes **posterior probabilities** of trees using **MCMC** sampling (MrBayes, BEAST).

## 8.4 Assessing Confidence
**Bootstrap** resampling of alignment columns (e.g. 1000 replicates): support ≥ 70% usually considered good; **posterior probabilities** in Bayesian analysis; jackknife.

## 8.5 Workflow
Collect homologous sequences → **multiple sequence alignment** (Clustal Omega, MUSCLE, MAFFT) → trim poorly aligned regions → choose a substitution model (ModelTest/ModelFinder by AIC/BIC) → build tree(s) → assess support → root with an outgroup → interpret and visualise.

---

# 9. Comparative Genomics

## 9.1 Definition and Aims
Comparing whole genomes of different species to understand gene function, genome evolution and the genetic basis of traits.

## 9.2 Genome Features Compared
- **Genome size** varies hugely and is not proportional to complexity (**C-value paradox**: some amoebae and lilies have far larger genomes than humans) because of non-coding DNA and repeats.
- **Gene number** (humans ~20,000 protein-coding genes; *E. coli* ~4,300; yeast ~6,000; rice ~40,000).
- **Synteny:** conserved order of genes on chromosomes between species; **collinearity**; genome rearrangements (inversions, translocations).
- **Conserved non-coding elements** often regulate genes; ultra-conserved elements.
- **Gene families**, gene duplication, **whole-genome duplication** (common in plants; two rounds early in vertebrates), gene loss, horizontal gene transfer.
- **Transposable elements** (LINEs, SINEs such as *Alu*, DNA transposons) make up ~45% of the human genome.
- **Pan-genome** (core + accessory genes) in bacteria.

## 9.3 Methods and Tools
- Whole-genome alignment (MUMmer, LASTZ), **BLAST** for homologues, orthologue databases (OrthoMCL, OrthoFinder, Ensembl Compara), synteny tools (MCScanX), genome browsers (**UCSC**, **Ensembl**), **VISTA** plots for conservation.
- Phylogenetic footprinting to find regulatory elements.

## 9.4 Insights
- Human and chimpanzee genomes differ by about **1.2%** in single-nucleotide substitutions (~4% including indels).
- Many developmental genes are deeply conserved (Hox genes from flies to humans).
- Model organisms (mouse, fruit fly, yeast, *C. elegans*, zebrafish) are useful because of conserved genes.
- Comparative genomics identifies disease genes, drug targets and genes under positive selection.

---

# 10. Human Evolution

## 10.1 Primate Context
Humans are primates; closest living relatives are **chimpanzees and bonobos** (common ancestor ~6–7 mya), then gorillas and orangutans. Hominins = the human lineage after the split from chimpanzees.

## 10.2 Key Hominins
| Hominin | Time (approx.) | Notes |
|---------|----------------|-------|
| *Sahelanthropus tchadensis* | ~7 mya | possibly earliest hominin |
| *Ardipithecus ramidus* | ~4.4 mya | "Ardi"; mixed walking and climbing |
| ***Australopithecus afarensis*** | 3.9–2.9 mya | "**Lucy**"; **bipedal**, small brain (~400–500 cc); Laetoli footprints |
| *Paranthropus* | 2.7–1.2 mya | robust jaws, side branch |
| ***Homo habilis*** | 2.4–1.4 mya | "handy man"; Oldowan stone tools |
| ***Homo erectus*** | 1.9 mya–~110,000 ya | first to leave Africa; Acheulean hand axes; use of fire; ~900 cc |
| *Homo heidelbergensis* | 700–300 kya | likely ancestor of Neanderthals and modern humans |
| ***Homo neanderthalensis*** | 400–40 kya | Europe and West Asia; large brains; buried dead |
| Denisovans | ~ until 50 kya | known mainly from DNA (Siberia, Tibet) |
| ***Homo sapiens*** | ~300 kya–present | earliest fossils from Jebel Irhoud, Morocco; brain ~1350 cc |

## 10.3 Models of Modern Human Origins
- **Out of Africa (recent African origin):** *H. sapiens* arose in Africa and spread worldwide (~60–70 kya), replacing earlier humans. Supported by **mitochondrial DNA** ("Mitochondrial Eve") and Y-chromosome data showing greatest diversity in Africa.
- **Multiregional hypothesis:** modern humans evolved in several regions from *H. erectus* with gene flow.
- Current view: mostly Out of Africa with **limited interbreeding**: non-African genomes carry ~1–2% **Neanderthal** DNA; Melanesians carry Denisovan DNA (ancient DNA studies by Svante Pääbo, Nobel Prize 2022).

## 10.4 Human Traits
Bipedalism, large brain, tool use, language (FOXP2 gene), culture, long childhood. Recent human evolution: **lactase persistence** (adult milk digestion), skin pigmentation, high-altitude adaptation (EPAS1 in Tibetans, from Denisovans), malaria resistance.

---

# 11. Computational Tools for Evolutionary Analysis

## 11.1 Databases
**GenBank/NCBI**, ENA, DDBJ (sequences), **UniProt** (proteins), **Ensembl** and UCSC (genomes), TreeBASE and Open Tree of Life (trees), TimeTree (divergence times), Pfam (protein families).

## 11.2 Analysis Tools
| Task | Tools |
|------|-------|
| Homology search | **BLAST**, HMMER |
| Multiple alignment | **Clustal Omega**, MUSCLE, **MAFFT**, T-Coffee |
| Model selection | ModelTest-NG, ModelFinder (IQ-TREE), jModelTest |
| Tree building | **MEGA** (GUI: NJ, ML, MP), **PHYLIP**, **RAxML**, **IQ-TREE**, PhyML, **MrBayes**, **BEAST** (dated trees, molecular clocks) |
| Selection analysis | **PAML (codeml)** for dN/dS, HyPhy, Datamonkey |
| Population genetics | Arlequin, DnaSP, PLINK, STRUCTURE/ADMIXTURE, Genepop |
| Tree visualisation | **FigTree**, iTOL, Dendroscope, ggtree (R) |
| Programming | **Biopython** (Bio.Phylo), R packages **ape**, **phangorn**, **phytools** |

## 11.3 Example (Python)
```python
from Bio import AlignIO, Phylo
from Bio.Phylo.TreeConstruction import DistanceCalculator, DistanceTreeConstructor
aln = AlignIO.read("aligned.fasta", "fasta")
dm = DistanceCalculator("identity").get_distance(aln)
tree = DistanceTreeConstructor().nj(dm)   # or .upgma(dm)
Phylo.draw_ascii(tree)
```

## 11.4 Example (R)
```r
library(ape); library(phangorn)
aln <- read.phyDat("aligned.fasta", format = "fasta")
d <- dist.ml(aln, model = "JC69")
tr <- NJ(d)
fit <- optim.pml(pml(tr, aln), model = "GTR", optGamma = TRUE)
bs <- bootstrap.pml(fit, bs = 100); plotBS(fit$tree, bs)
```

---

# 12. Master Formula and Fact Sheet

| Concept | Formula / Fact |
|---------|----------------|
| Age of Earth | ~4.6 billion years |
| Miller–Urey (1953) | amino acids from simple gases + sparks |
| RNA world | RNA stores information and catalyses (ribozymes) |
| Origin of Species | Darwin, 1859 |
| Lamarck | inheritance of acquired characteristics (rejected) |
| Relative fitness | w = fitness / max fitness; s = 1 − w |
| Hamilton's rule | rB > C |
| Hardy-Weinberg | p² + 2pq + q² = 1; p + q = 1 |
| HWE assumptions | large population, random mating, no mutation, migration or selection |
| Drift | strongest in small populations; bottleneck, founder effect |
| Gene flow | homogenises populations |
| dN/dS | < 1 purifying, ≈ 1 neutral, > 1 positive selection |
| Jukes–Cantor | d = −¾ ln(1 − 4p/3) |
| Divergence time | T = d / 2r |
| Orthologue / paralogue | speciation / duplication |
| UPGMA | rooted, ultrametric, assumes clock |
| Neighbour-joining | unrooted, no clock assumption |
| Parsimony | fewest changes; long-branch attraction |
| Bootstrap | ≥ 70% good support |
| Monophyletic | ancestor + all descendants |
| Allopatric speciation | geographic barrier |
| Sympatric speciation | same area; polyploidy in plants |
| Lucy | *Australopithecus afarensis*, bipedal |
| First out of Africa | *Homo erectus* |
| Neanderthal DNA in non-Africans | ~1–2% |
