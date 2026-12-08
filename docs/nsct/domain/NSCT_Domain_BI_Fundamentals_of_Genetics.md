# NSCT Fundamentals of Genetics: Complete Preparation Guide (BS BI Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Bioinformatics). It follows the HEC NSCT 2027 course outline for Fundamentals of Genetics.

## Course Map

| # | Topic |
|---|-------|
| 1 | Mendelian genetics |
| 2 | Extensions of Mendelian genetics |
| 3 | Chromosomes, cell division and linkage |
| 4 | Pedigree analysis |
| 5 | DNA structure and replication |
| 6 | Gene expression: transcription and translation |
| 7 | Gene regulation |
| 8 | Mutation and DNA repair |
| 9 | Population and quantitative genetics |
| 10 | Genetic technologies: PCR, cloning and sequencing |
| 11 | Genomes and genetic variation |
| 12 | Applications in medicine and agriculture |
| 13 | Master formula and fact sheet |

---

# 1. Mendelian Genetics

## 1.1 Mendel's Work
Gregor Mendel (1866) studied **pea plants** (*Pisum sativum*): easy to grow, short generation time, many offspring, controlled crosses, clear contrasting traits (tall/dwarf, round/wrinkled seeds, yellow/green seeds).

## 1.2 Terminology
- **Gene:** unit of heredity at a **locus** on a chromosome. **Allele:** alternative form of a gene.
- **Genotype:** allele combination (TT, Tt, tt). **Phenotype:** observable trait.
- **Homozygous** (TT or tt) vs **heterozygous** (Tt). **Dominant** allele (T) masks **recessive** (t).
- **P** (parental), **F₁** (first filial), **F₂** generations. **True-breeding** = homozygous.

## 1.3 Law of Segregation
The two alleles of a gene **separate** during gamete formation; each gamete gets one allele.
- **Monohybrid cross:** Tt × Tt → genotypes **1 TT : 2 Tt : 1 tt**; phenotypes **3 tall : 1 dwarf**.
- **Test cross:** cross an unknown dominant phenotype with a homozygous recessive. All dominant offspring → parent was TT; 1:1 → parent was Tt.

## 1.4 Law of Independent Assortment
Alleles of **different genes** assort independently into gametes (true for genes on different chromosomes or far apart).
- **Dihybrid cross:** RrYy × RrYy → **9 : 3 : 3 : 1** (round yellow : round green : wrinkled yellow : wrinkled green).
- A dihybrid produces 4 gamete types (RY, Ry, rY, ry) each with probability 1/4.

## 1.5 Probability Rules
- **Product rule (AND):** independent events multiply. P(aabb from AaBb × AaBb) = 1/4 × 1/4 = **1/16**.
- **Sum rule (OR):** mutually exclusive events add. P(heterozygote from Aa × Aa) = P(Aa) + P(aA) = 1/4 + 1/4 = **1/2**.
- Number of gamete types = 2ⁿ for n heterozygous genes; F₂ genotypes = 3ⁿ; phenotypes = 2ⁿ (complete dominance).
- **Binomial probability:** P(exactly 2 boys in 3 children) = C(3,2)(½)²(½) = **3/8**.
- **Example:** AaBbCc × AaBbCc → P(AABBCC) = (1/4)³ = **1/64**.

## 1.6 Chi-square Test
Compare observed to expected ratios: **χ² = Σ (O − E)² / E**, degrees of freedom = number of classes − 1. If χ² is below the critical value (3.84 for df = 1 at p = 0.05), the data fit the expected ratio.
- Example: F₂ of 100 plants, observed 70 tall : 30 dwarf, expected 75 : 25 → χ² = 25/75 + 25/25 = 0.33 + 1 = **1.33** < 3.84 → consistent with 3:1.

---

# 2. Extensions of Mendelian Genetics

## 2.1 Dominance Variations
- **Incomplete dominance:** heterozygote is intermediate. Snapdragons: red × white → **pink** F₁; F₂ = **1 red : 2 pink : 1 white** (phenotype ratio = genotype ratio).
- **Codominance:** both alleles fully expressed: **ABO blood group** (IᴬIᴮ = type AB), MN blood groups, roan cattle.
- **Multiple alleles:** more than two alleles in a population. ABO: Iᴬ and Iᴮ codominant, both dominant to i. Type O = ii. A × B parents (Iᴬi × Iᴮi) can have children of all four types.
- **Lethal alleles:** e.g. yellow coat in mice (Aʸ): Aʸa × Aʸa → **2 : 1** ratio because AʸAʸ dies.

## 2.2 Gene Interactions
- **Epistasis:** one gene masks the effect of another.
  - **Recessive epistasis:** Labrador coat colour (ee is yellow regardless of B) → **9 : 3 : 4**.
  - **Dominant epistasis:** squash fruit colour → **12 : 3 : 1**.
  - **Duplicate recessive epistasis (complementary genes):** sweet pea flower colour → **9 : 7**.
  - **Duplicate dominant genes:** **15 : 1**.
- **Polygenic inheritance:** many genes add up to a continuous trait (height, skin colour) → normal distribution.
- **Pleiotropy:** one gene affects many traits (Marfan syndrome, sickle-cell anaemia, PKU).

## 2.3 Other Factors
- **Penetrance:** percentage of individuals with a genotype that show the phenotype (incomplete penetrance, e.g. BRCA1). **Expressivity:** degree of expression (variable in neurofibromatosis).
- **Sex-linked inheritance:** X-linked recessive traits (**haemophilia**, red-green **colour blindness**, Duchenne muscular dystrophy) are more common in males (hemizygous XᵃY). Carrier mother × normal father → **half the sons affected**, half the daughters carriers. Discovered by **T. H. Morgan** (white-eyed *Drosophila*).
- **Sex-limited** (expressed in one sex: milk yield) and **sex-influenced** traits (pattern baldness: dominant in males, recessive in females).
- **Genomic imprinting** (expression depends on the parent of origin: Prader-Willi/Angelman), **maternal (cytoplasmic/mitochondrial) inheritance** (passed only from the mother), **environmental effects** (temperature-dependent coat colour in Himalayan rabbits).

---

# 3. Chromosomes, Cell Division and Linkage

## 3.1 Chromosomes
- DNA wrapped around **histones** to form **nucleosomes** → chromatin → condensed chromosomes. **Euchromatin** (open, active) vs **heterochromatin** (condensed, inactive).
- Parts: **centromere**, **telomeres** (protective repeated ends: TTAGGG in humans), arms p (short) and q (long).
- Humans: **46 chromosomes** (23 pairs): 22 pairs of **autosomes** + **XX** or **XY**. **Diploid (2n)** somatic cells; **haploid (n)** gametes.
- **Karyotype:** an ordered display of an individual's chromosomes.
- **Chromosome theory of inheritance** (Sutton and Boveri): genes are located on chromosomes, which explains Mendel's laws.

## 3.2 Mitosis and Meiosis
| Mitosis | Meiosis |
|---------|---------|
| one division | two divisions (meiosis I and II) |
| 2 identical diploid cells | 4 genetically different haploid cells |
| growth, repair, asexual reproduction | gametes |
| no pairing of homologues | homologues pair (**synapsis**) and **cross over** in prophase I |
| phases: prophase, metaphase, anaphase, telophase | meiosis I separates homologues (reductional); meiosis II separates sister chromatids |

Sources of variation in meiosis: **crossing over** and **independent assortment** (2²³ ≈ 8.4 million combinations in humans), plus random fertilisation.
- **Nondisjunction** (failure to separate) → **aneuploidy**: **trisomy 21 (Down syndrome)**, trisomy 18 (Edwards), trisomy 13 (Patau), **XO (Turner)**, **XXY (Klinefelter)**.

## 3.3 Linkage and Recombination
- Genes close together on the same chromosome tend to be inherited together (**linked**) and do not assort independently.
- **Crossing over** between homologous chromatids produces **recombinant** gametes.
- **Recombination frequency (RF)** = recombinant offspring / total offspring × 100. **1% RF = 1 map unit = 1 centiMorgan (cM).** Maximum observed RF = 50% (looks like independent assortment).
- **Example:** test cross gives 420 + 430 parental and 75 + 75 recombinant offspring (total 1000) → RF = 150/1000 = **15% → 15 cM** apart.
- **Three-point cross:** the **double crossover** class is the rarest; it identifies the **middle gene**. **Coefficient of coincidence** = observed DCO / expected DCO; **interference** = 1 − C.
- Linkage maps (genetic) vs physical maps (base pairs). Linkage analysis uses **LOD scores** (LOD ≥ 3 suggests linkage).

## 3.4 Structural Chromosome Changes
Deletions (cri-du-chat), duplications, **inversions** (paracentric, pericentric), **translocations** (reciprocal; **Philadelphia chromosome** t(9;22) in chronic myeloid leukaemia; Robertsonian). **Polyploidy** (3n, 4n) is common in plants (wheat is hexaploid).

---

# 4. Pedigree Analysis

## 4.1 Symbols
Square = male, circle = female, filled = affected, half-filled or dot = carrier, horizontal line = mating, double line = consanguineous mating, vertical line to offspring, roman numerals = generations, arrow = proband.

## 4.2 Patterns of Inheritance
| Pattern | Clues | Examples |
|---------|-------|----------|
| **Autosomal dominant** | affected in every generation; affected child has an affected parent; males and females equally; ~50% of offspring of affected × unaffected | Huntington's disease, achondroplasia, Marfan syndrome |
| **Autosomal recessive** | can **skip generations**; unaffected parents can have affected children (both carriers, 1/4 risk); common with **consanguinity** | cystic fibrosis, sickle-cell anaemia, thalassaemia, PKU, albinism |
| **X-linked recessive** | mostly **males**; passed from carrier mothers to sons; **no father-to-son transmission**; affected father → all daughters carriers | haemophilia A, colour blindness, Duchenne MD |
| **X-linked dominant** | affected father → **all daughters** affected, no sons; affected females more common | hypophosphatemic rickets |
| **Y-linked** | only males; father to all sons | some infertility genes |
| **Mitochondrial** | transmitted only through mothers to all children | Leber hereditary optic neuropathy |

## 4.3 Risk Calculation
- Two carrier parents (Aa × Aa): child affected **1/4**; unaffected child is a carrier with probability **2/3**.
- **Example:** a woman whose brother has cystic fibrosis (her parents are carriers) and who is unaffected has a 2/3 chance of being a carrier. If she marries a known carrier, the risk for their child = 2/3 × 1/4 = **1/6**.
- Consanguineous marriages (common in Pakistan) increase recessive disorders such as **β-thalassaemia**; carrier screening and genetic counselling help.

---

# 5. DNA Structure and Replication

## 5.1 DNA as Genetic Material
- **Griffith (1928):** transformation in *Streptococcus pneumoniae*.
- **Avery, MacLeod and McCarty (1944):** the transforming principle is DNA.
- **Hershey–Chase (1952):** bacteriophage DNA (³²P), not protein (³⁵S), enters bacteria.

## 5.2 Structure
- **Watson and Crick (1953)**, using **Rosalind Franklin's** X-ray diffraction data (Photo 51) and **Chargaff's rules** (A = T, G = C; purines = pyrimidines).
- **Nucleotide** = phosphate + deoxyribose sugar + nitrogenous base. **Purines:** adenine, guanine (two rings). **Pyrimidines:** cytosine, thymine (one ring).
- **Double helix**, right-handed (B-form), **antiparallel** strands (5'→3' and 3'→5'), sugar-phosphate backbone with **phosphodiester bonds**, bases paired by hydrogen bonds; ~10.5 bp per turn, 3.4 Å between bases, diameter 2 nm; major and minor grooves.
- **Chargaff example:** if a DNA has 30% A, then T = 30%, G = C = 20%.

## 5.3 Replication
- **Semi-conservative** (each new helix has one old and one new strand): proven by **Meselson–Stahl (1958)** with ¹⁵N/¹⁴N density gradients.
- Enzymes:
  - **Helicase** unwinds the helix; **single-strand binding proteins** stabilise strands; **topoisomerase (gyrase)** relieves supercoiling.
  - **Primase** makes RNA **primers**.
  - **DNA polymerase III** (bacteria; δ and ε in eukaryotes) adds nucleotides **only in the 5'→3' direction** to a 3'-OH, with **3'→5' exonuclease proofreading**.
  - **DNA polymerase I** removes primers and fills gaps; **ligase** seals nicks.
- **Leading strand:** continuous synthesis. **Lagging strand:** discontinuous **Okazaki fragments** (~1000–2000 nt in bacteria, ~100–200 in eukaryotes).
- Bacteria: one origin (oriC), bidirectional replication forks. Eukaryotes: **many origins**.
- **Telomerase** (a reverse transcriptase with an RNA template) extends chromosome ends to prevent shortening; active in stem and cancer cells.
- Fidelity: about 1 error per 10⁹–10¹⁰ bases after proofreading and mismatch repair.

---

# 6. Gene Expression: Transcription and Translation

## 6.1 Transcription (DNA → RNA)
- **RNA polymerase** binds the **promoter** (bacterial −10 **TATAAT** Pribnow box and −35 TTGACA; eukaryotic **TATA box** ~−25 with general transcription factors).
- Uses the **template (antisense) strand**; the RNA matches the **coding (sense) strand** (with U for T). Synthesis is 5'→3'.
- Stages: **initiation**, **elongation**, **termination** (bacteria: rho-dependent or rho-independent hairpin).
- Bacteria: one RNA polymerase (σ factor recognises promoters). Eukaryotes: **RNA Pol I** (rRNA), **Pol II** (mRNA, miRNA), **Pol III** (tRNA, 5S rRNA).

## 6.2 Eukaryotic RNA Processing
**5' cap** (7-methylguanosine), **3' poly-A tail**, **splicing** of introns by the **spliceosome** (GU…AG rule), **alternative splicing** (one gene → several proteins). Bacterial mRNA is not processed and is translated while being transcribed.

## 6.3 Translation (RNA → Protein)
- **Ribosomes** (bacteria 70S = 50S + 30S; eukaryotes 80S = 60S + 40S) read mRNA 5'→3' in **codons**.
- **tRNA** carries an amino acid and an **anticodon**; **aminoacyl-tRNA synthetases** attach the correct amino acid.
- Sites: **A** (aminoacyl), **P** (peptidyl), **E** (exit).
- **Initiation** at AUG (Met; fMet in bacteria; Shine–Dalgarno sequence in bacteria, Kozak sequence in eukaryotes) → **elongation** (peptide bond formed by the rRNA **peptidyl transferase**, a ribozyme) → **termination** at UAA, UAG or UGA with release factors.
- **Genetic code properties:** triplet, **non-overlapping**, **degenerate** (most amino acids have several codons; third-position **wobble**), **nearly universal**, unambiguous, comma-less.
- **Example:** DNA template 3'-TAC GGA TTT ACT-5' → mRNA 5'-AUG CCU AAA UGA-3' → Met-Pro-Lys-stop.

## 6.4 Post-translational Modification
Folding (chaperones), cleavage, phosphorylation, glycosylation, ubiquitination (targets for degradation), signal peptides for secretion.

---

# 7. Gene Regulation

## 7.1 Prokaryotic Regulation: Operons
An **operon** = promoter + **operator** + structural genes transcribed as one mRNA (Jacob and Monod).
- **lac operon (inducible, negative control):** the repressor (lacI) binds the operator and blocks transcription. **Lactose (allolactose)** binds the repressor and releases it → genes lacZ (β-galactosidase), lacY (permease), lacA are transcribed. **Positive control:** when glucose is low, **cAMP–CAP** binds and boosts transcription. Maximum expression = lactose present **and** glucose absent.
- **trp operon (repressible):** **tryptophan** acts as a **corepressor**, activating the repressor to switch genes off when tryptophan is plentiful; also **attenuation**.

## 7.2 Eukaryotic Regulation (multiple levels)
1. **Chromatin structure:** histone **acetylation** opens chromatin (activates); **DNA methylation** of CpG islands silences genes; histone methylation can do either.
2. **Transcriptional:** promoters, **enhancers** and **silencers** (can be far away), **transcription factors** (activators, repressors) with DNA-binding motifs (zinc finger, helix-turn-helix, leucine zipper), mediator complex.
3. **Post-transcriptional:** alternative splicing, mRNA stability, transport, **RNA interference** (**miRNA** and **siRNA** guide RISC to block or degrade mRNA).
4. **Translational** control and **post-translational** modification and degradation (proteasome).
- **Epigenetics:** heritable changes in gene expression without DNA sequence change (methylation, histone marks, X-inactivation forming a Barr body, imprinting).
- Cell differentiation results from different genes being expressed in different cells, although all have the same genome.

---

# 8. Mutation and DNA Repair

## 8.1 Types of Gene Mutation
- **Point mutations (substitutions):** **transitions** (purine↔purine, pyrimidine↔pyrimidine) and **transversions** (purine↔pyrimidine).
  - **Silent:** same amino acid. **Missense:** different amino acid (sickle-cell: GAG→GTG, Glu→Val in β-globin). **Nonsense:** creates a stop codon (truncated protein).
- **Frameshift:** insertion or deletion not a multiple of 3 shifts the reading frame (cystic fibrosis ΔF508 is a 3-bp in-frame deletion, not a frameshift).
- **Expansion of trinucleotide repeats:** Huntington's (CAG), fragile X (CGG); **anticipation** (worse in later generations).
- **Germline** (inherited) vs **somatic** (not inherited; can cause cancer) mutations. **Loss-of-function** vs **gain-of-function**.

## 8.2 Causes
- **Spontaneous:** replication errors, tautomeric shifts, **depurination**, **deamination** (C → U; 5-methylC → T), transposons.
- **Induced (mutagens):** **UV light** (thymine dimers), **ionising radiation** (X-rays, γ-rays: double-strand breaks), **chemicals**: base analogues (5-bromouracil), alkylating agents (EMS), intercalating agents (ethidium bromide, acridine: frameshifts), deaminating agents (nitrous acid).
- **Ames test:** uses histidine-requiring *Salmonella* to screen chemicals for mutagenicity (mutagens cause reversion).

## 8.3 DNA Repair Mechanisms
| Mechanism | Repairs |
|-----------|---------|
| **Direct reversal** | photolyase reverses thymine dimers (not in placental mammals); methyltransferase removes alkyl groups |
| **Base excision repair (BER)** | single damaged bases (glycosylase removes base, AP endonuclease, polymerase, ligase) |
| **Nucleotide excision repair (NER)** | bulky lesions like **thymine dimers**; defective in **xeroderma pigmentosum** |
| **Mismatch repair (MMR)** | replication mismatches (MutS, MutL, MutH in *E. coli*; uses methylation to identify the new strand); defective in **Lynch syndrome (HNPCC)** |
| **Double-strand break repair** | **homologous recombination** (accurate; uses sister chromatid; BRCA1/2) and **non-homologous end joining** (error-prone) |
| **SOS response** | error-prone translesion synthesis in bacteria |

Failure of repair increases cancer risk; **p53** ("guardian of the genome") halts the cell cycle for repair or triggers apoptosis.

---

# 9. Population and Quantitative Genetics

## 9.1 Hardy-Weinberg Equilibrium
- Allele frequencies p + q = 1; genotype frequencies **p² + 2pq + q² = 1** in a large, randomly mating population with no mutation, migration, selection or drift.
- **Example:** cystic fibrosis affects 1 in 2,500 → q² = 0.0004 → q = 0.02, p = 0.98, carriers 2pq ≈ **0.039 (about 1 in 25)**.
- **Forces of change:** mutation, natural selection, genetic drift (bottleneck, founder effect), gene flow, non-random mating (inbreeding increases homozygosity).
- **X-linked frequencies:** male frequency of a recessive X-linked trait = q; females = q². Colour blindness in 8% of males → q = 0.08 → affected females 0.0064 (0.64%).

## 9.2 Quantitative Genetics
- **Quantitative (continuous) traits** are controlled by many genes (**polygenic**) plus environment: height, yield, milk production, blood pressure.
- **Phenotypic variance V_P = V_G + V_E** (genetic + environmental); V_G = V_A (additive) + V_D (dominance) + V_I (epistatic).
- **Broad-sense heritability H² = V_G / V_P. Narrow-sense heritability h² = V_A / V_P** (used for selection).
- **Breeder's equation: R = h² S** (response to selection = heritability × selection differential).
  - Example: population mean height 100 cm; selected parents mean 110 cm (S = 10); h² = 0.4 → R = 4 → offspring mean **104 cm**.
- Heritability is population-specific and does not mean a trait is unchangeable.
- **Twin studies** (monozygotic vs dizygotic concordance) estimate heritability; **QTL mapping** and **GWAS** locate genes for quantitative traits.
- Number of genes estimation: if extremes appear at 1/4ⁿ in F₂, n genes are involved (e.g. 1/64 → 3 genes).

---

# 10. Genetic Technologies: PCR, Cloning and Sequencing

## 10.1 Restriction Enzymes and Gel Electrophoresis
- **Restriction endonucleases** cut DNA at specific (often **palindromic**) sites: **EcoRI** cuts G^AATTC leaving **sticky ends**; SmaI makes **blunt ends**.
- **Gel electrophoresis:** DNA (negatively charged) moves towards the **positive electrode (anode)**; smaller fragments move faster. Stained with ethidium bromide or SYBR; size estimated against a ladder. Southern blot (DNA), Northern (RNA), Western (protein).

## 10.2 Polymerase Chain Reaction (PCR)
Invented by **Kary Mullis (1983)**. Amplifies a target DNA region exponentially.
- Ingredients: template DNA, two **primers** (forward and reverse), **Taq polymerase** (heat-stable, from *Thermus aquaticus*), dNTPs, buffer with Mg²⁺.
- Cycle: **denaturation** (~94–98 °C) → **annealing** (~50–65 °C; primers bind) → **extension** (~72 °C).
- Copies after n cycles = **2ⁿ** (ideal): 30 cycles → about 10⁹ copies.
- Variants: **RT-PCR** (reverse transcription of RNA first), **qPCR / real-time PCR** (fluorescent quantification; Ct value: lower Ct = more starting template), multiplex PCR, nested PCR.
- Uses: diagnostics (COVID-19 testing), forensics (STR DNA profiling), cloning, mutation detection, paternity testing.

## 10.3 Recombinant DNA and Cloning
1. Cut the gene and a **vector** (plasmid) with the same restriction enzyme.
2. Join with **DNA ligase** → recombinant plasmid.
3. **Transform** host cells (*E. coli*) by heat shock or electroporation.
4. **Select** transformed cells with **antibiotic resistance** markers; screen for inserts with **blue-white screening** (insert disrupts lacZ → white colonies).
5. Grow and express the protein (e.g. human **insulin** in *E. coli*).
- Vectors: plasmids (small inserts), bacteriophage λ, cosmids, **BACs** and **YACs** (large inserts), viral vectors (gene therapy), expression vectors.
- Libraries: **genomic** (all DNA) and **cDNA** (from mRNA via **reverse transcriptase**; no introns, suitable for bacterial expression).
- **Organism cloning:** somatic cell nuclear transfer (**Dolly the sheep, 1996**).

## 10.4 Genome Editing
**CRISPR-Cas9** (Doudna and Charpentier, Nobel Prize 2020): a **guide RNA** directs Cas9 to cut a matching DNA sequence next to a **PAM** (NGG); repair by NHEJ (knockouts) or HDR (precise edits). Earlier tools: ZFNs and TALENs.

## 10.5 DNA Sequencing
- **Sanger (dideoxy chain termination, 1977):** **ddNTPs** lack a 3'-OH and stop extension; fragments separated by capillary electrophoresis with fluorescent labels; reads ~800–1000 bp; gold standard for accuracy.
- **Next-generation sequencing:** Illumina sequencing by synthesis (massively parallel, short reads), Ion Torrent.
- **Third-generation:** PacBio (long accurate HiFi reads), Oxford Nanopore (very long reads, real time).
- Human Genome Project (1990–2003); cost of a human genome fell from ~$3 billion to a few hundred dollars.

---

# 11. Genomes and Genetic Variation

## 11.1 Genome Organisation
- Human genome: ~**3.1 billion bp** (haploid), ~**20,000 protein-coding genes**, only ~**1–2% coding** sequence; ~45–50% repetitive elements (transposons: LINEs, SINEs such as Alu), introns, regulatory regions, non-coding RNA genes, pseudogenes.
- **Mitochondrial genome:** circular, ~16.6 kb, 37 genes, maternally inherited.
- Prokaryotic genomes: compact, circular chromosome, operons, plasmids.
- Genome size does not correlate with complexity (**C-value paradox**).

## 11.2 Types of Genetic Variation
| Variant | Description | Use |
|---------|-------------|-----|
| **SNP** (single nucleotide polymorphism) | single-base difference present in ≥ 1% of a population; ~4–5 million per person vs reference | GWAS, ancestry, pharmacogenomics |
| **Indels** | small insertions/deletions | |
| **STRs / microsatellites** | short tandem repeats (2–6 bp units) with variable copy number | **DNA fingerprinting**, forensics (CODIS uses ~20 STR loci), paternity |
| **VNTRs / minisatellites** | longer repeats | early DNA fingerprinting (Alec Jeffreys) |
| **CNVs** (copy number variations) | duplications/deletions of kb–Mb segments | disease and drug response |
| **Structural variants** | inversions, translocations | |

- **Haplotype:** a set of alleles inherited together; **linkage disequilibrium** blocks (HapMap).
- Projects: **1000 Genomes**, gnomAD, UK Biobank.
- **GWAS (genome-wide association study):** compare SNP frequencies between cases and controls; significance threshold p < 5 × 10⁻⁸; displayed as a **Manhattan plot**.
- Any two humans are ~99.9% identical in DNA sequence.

---

# 12. Applications in Medicine and Agriculture

## 12.1 Medicine
- **Genetic testing and diagnosis:** carrier screening (thalassaemia, cystic fibrosis), **prenatal diagnosis** (amniocentesis, chorionic villus sampling, non-invasive prenatal testing from cell-free fetal DNA), newborn screening (PKU), predictive testing (BRCA1/2, Huntington's).
- **Genetic counselling:** explain risks, options and implications to families.
- **Pharmacogenomics:** genotype guides drug choice and dose (CYP2C9/VKORC1 for warfarin, TPMT, HLA-B*57:01 and abacavir).
- **Gene therapy:** delivering functional genes (viral vectors: AAV, lentivirus) for SCID, spinal muscular atrophy, inherited blindness; **CAR-T cell therapy** for cancer; CRISPR therapy for **sickle-cell disease and β-thalassaemia** (Casgevy, approved 2023).
- **Recombinant drugs:** insulin, growth hormone, clotting factors, vaccines (hepatitis B, mRNA vaccines).
- **Cancer genetics:** oncogenes (gain of function, e.g. RAS), tumour suppressors (p53, RB: two-hit hypothesis), targeted therapy (imatinib for BCR-ABL).
- **Forensics and paternity:** STR profiling.
- Ethical issues: privacy of genetic data, discrimination, designer babies, germline editing, informed consent.

## 12.2 Agriculture
- **Plant and animal breeding** using Mendelian and quantitative genetics; hybrid vigour (**heterosis**); the **Green Revolution** (semi-dwarf wheat and rice).
- **Marker-assisted selection (MAS)** and **genomic selection** speed up breeding.
- **Genetically modified (GM) crops:** **Bt cotton** and Bt maize (insect resistance via *Bacillus thuringiensis* Cry toxin genes; Bt cotton widely grown in Pakistan), herbicide-tolerant crops (Roundup Ready soybean), **Golden Rice** (β-carotene for vitamin A deficiency), virus-resistant papaya, drought-tolerant varieties. Transformation via *Agrobacterium tumefaciens* (Ti plasmid) or gene gun.
- Genome-edited crops (CRISPR: non-browning mushrooms, disease-resistant wheat).
- **Animal genetics:** artificial insemination, transgenic animals (fast-growing salmon), cloning, disease resistance.
- Concerns: biosafety, gene flow to wild relatives, pest resistance, biodiversity, labelling and regulation (Cartagena Protocol on Biosafety).

---

# 13. Master Formula and Fact Sheet

| Concept | Formula / Fact |
|---------|----------------|
| Monohybrid F₂ | 3 : 1 phenotypes; 1 : 2 : 1 genotypes |
| Dihybrid F₂ | 9 : 3 : 3 : 1 |
| Test cross | × homozygous recessive |
| Gamete types | 2ⁿ |
| χ² | Σ(O − E)²/E; 3.84 at df 1, p 0.05 |
| Incomplete dominance F₂ | 1 : 2 : 1 |
| Recessive epistasis | 9 : 3 : 4 |
| Dominant epistasis | 12 : 3 : 1 |
| Complementary genes | 9 : 7 |
| Lethal allele | 2 : 1 |
| RF | recombinants / total; 1% = 1 cM |
| X-linked recessive | males affected; no father→son |
| Carrier sib of affected | 2/3 |
| Chargaff | A = T, G = C |
| Replication | semi-conservative (Meselson–Stahl) |
| DNA polymerase | 5'→3' only, needs primer |
| Okazaki fragments | lagging strand |
| Stop codons | UAA, UAG, UGA |
| lac operon | on with lactose and no glucose |
| trp operon | repressible; tryptophan is corepressor |
| Missense / nonsense | amino acid change / stop codon |
| Thymine dimers | UV; NER (xeroderma pigmentosum) |
| HWE | p² + 2pq + q² = 1 |
| Heritability | h² = V_A/V_P |
| Breeder's equation | R = h²S |
| PCR copies | 2ⁿ |
| PCR steps | ~95 °C denature, ~55 °C anneal, 72 °C extend |
| Sanger | ddNTP chain termination |
| CRISPR-Cas9 | guide RNA + PAM (NGG) |
| Human genome | ~3.1 Gb, ~20,000 genes, ~1–2% coding |
| GWAS threshold | p < 5 × 10⁻⁸ |
| Bt cotton | Cry toxin gene from *Bacillus thuringiensis* |
