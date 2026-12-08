# NSCT Intro to Bioinformatics & Computational Biology: Complete Preparation Guide (BS BI Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Bioinformatics). It follows the HEC NSCT 2027 course outline for Introduction to Bioinformatics & Computational Biology.

## Course Map

| # | Topic |
|---|-------|
| 1 | Introduction to bioinformatics and molecular biology basics |
| 2 | Biological databases: GenBank, UniProt, PDB |
| 3 | Sequence formats |
| 4 | Pairwise alignment and dynamic programming |
| 5 | BLAST and database searching |
| 6 | Multiple sequence alignment |
| 7 | Phylogenetic analysis |
| 8 | Gene finding and motif finding |
| 9 | Protein structure prediction |
| 10 | Microarray and sequencing data analysis |
| 11 | Scripting for biological data with Python and Biopython |
| 12 | Master formula and fact sheet |

---

# 1. Introduction to Bioinformatics and Molecular Biology Basics

## 1.1 Definitions
- **Bioinformatics:** developing and applying computational tools (databases, algorithms, software) to store, retrieve, analyse and interpret biological data.
- **Computational biology:** using mathematical and computational models to answer biological questions.
- The fields overlap; bioinformatics leans towards tools and data, computational biology towards modelling and theory.

## 1.2 Scope and Applications
Genome sequencing and assembly, gene annotation, comparative genomics, evolution, protein structure and function, drug discovery and docking, personalised medicine, transcriptomics, proteomics, metagenomics, agriculture (crop improvement), forensics.

## 1.3 Central Dogma
**DNA → (transcription) → RNA → (translation) → protein**, with replication (DNA → DNA) and reverse transcription (RNA → DNA in retroviruses).
- **DNA:** double helix of nucleotides A, T, G, C; **A pairs with T (2 hydrogen bonds)** and **G with C (3 bonds)**; strands antiparallel (5'→3').
- **RNA:** single-stranded; **U** replaces T; mRNA, tRNA, rRNA, miRNA.
- **Genetic code:** **codons** of 3 nucleotides → 64 codons for 20 amino acids (degenerate/redundant); **AUG** = start (methionine); **UAA, UAG, UGA** = stop.
- **Genes** in eukaryotes have **exons** (coding) and **introns** (removed by **splicing**); promoters, UTRs.
- **Proteins:** chains of amino acids joined by peptide bonds; structure levels: primary (sequence), secondary (α-helix, β-sheet), tertiary (3-D fold), quaternary (multiple chains).
- **Reverse complement** example: 5'-ATGCC-3' → complement TACGG → reverse complement 5'-GGCAT-3'.

## 1.4 Omics
Genomics (DNA), transcriptomics (RNA), proteomics (proteins), metabolomics (metabolites), epigenomics, metagenomics (communities of microbes).

## 1.5 Milestones
Sanger sequencing (1977), GenBank (1982), PCR (1983), BLAST (1990), first bacterial genome *H. influenzae* (1995), Human Genome Project completed (2003; telomere-to-telomere 2022), next-generation sequencing (~2005), AlphaFold2 (2020–21).

---

# 2. Biological Databases: GenBank, UniProt, PDB

## 2.1 Types of Databases
- **Primary (archival):** raw experimental data submitted by researchers (GenBank, ENA, DDBJ, PDB).
- **Secondary (curated/derived):** analysed and annotated data (UniProtKB/Swiss-Prot, Pfam, PROSITE, InterPro, RefSeq).
- **Specialised:** organism-specific (FlyBase, WormBase, TAIR), disease (OMIM, ClinVar), pathways (**KEGG**, Reactome), interactions (STRING), expression (**GEO**, ArrayExpress), literature (**PubMed**).

## 2.2 Nucleotide Databases
- **INSDC** (International Nucleotide Sequence Database Collaboration): **GenBank** (NCBI, USA), **ENA** (EMBL-EBI, Europe), **DDBJ** (Japan) exchange data daily.
- **Accession numbers** are stable identifiers (e.g. NM_000546 for a RefSeq mRNA; version NM_000546.6).
- **RefSeq:** NCBI's curated, non-redundant reference sequences (prefixes NM_ mRNA, NP_ protein, NC_ genomic).
- **GenBank flat file** sections: LOCUS, DEFINITION, ACCESSION, VERSION, KEYWORDS, SOURCE/ORGANISM, REFERENCE, **FEATURES** (gene, CDS, exons with coordinates), ORIGIN (the sequence), // end.
- Retrieval systems: **NCBI Entrez**, EBI search, Ensembl.

## 2.3 Protein Databases
- **UniProt** (UniProt Consortium: EBI, SIB, PIR):
  - **UniProtKB/Swiss-Prot:** manually **reviewed**, high-quality annotation.
  - **UniProtKB/TrEMBL:** automatically annotated, unreviewed.
  - UniRef (clustered sequences), UniParc (archive).
- Protein family/domain databases: **Pfam**, PROSITE (motifs/patterns), InterPro (integrates many).

## 2.4 Structure Database: PDB
- **Protein Data Bank** (wwPDB: RCSB PDB, PDBe, PDBj): 3-D structures of proteins and nucleic acids from **X-ray crystallography**, **NMR** and **cryo-EM**.
- Each entry has a **4-character PDB ID** (e.g. 1HHO haemoglobin). Formats: PDB (legacy) and **mmCIF** (current). Files contain atomic coordinates (ATOM/HETATM records), resolution, R-factor.
- Viewers: **PyMOL**, Chimera/ChimeraX, Jmol, RasMol.
- Structure classification: **SCOP** and **CATH** (Class, Architecture, Topology, Homologous superfamily).
- **AlphaFold DB** holds predicted structures for most known proteins.

---

# 3. Sequence Formats

## 3.1 FASTA
```
>sp|P69905|HBA_HUMAN Hemoglobin subunit alpha
MVLSPADKTNVKAAWGKVGAHAGEYGAEALERMFLSFPTTKTYFPHF
```
A header line starting with **>** followed by sequence lines. The simplest and most common format; can hold multiple sequences (multi-FASTA).

## 3.2 FASTQ (sequencing reads)
```
@read1
GATTTGGGGTTCAAAGCAGT
+
!''*((((***+))%%%++)
```
Four lines per read: **@identifier**, **sequence**, **+**, **quality scores** (ASCII-encoded **Phred** scores).
- **Phred quality Q = −10 log₁₀(P_error).** Q20 = 1% error (99% accuracy); **Q30 = 0.1% error (99.9%)**; Q40 = 0.01%.
- Phred+33 encoding: character '!' = Q0, 'I' = Q40.

## 3.3 Other Formats
| Format | Content |
|--------|---------|
| GenBank / EMBL | annotated flat files with features |
| **SAM/BAM/CRAM** | read alignments to a reference (BAM = binary compressed SAM; CRAM = reference-based compression) |
| **VCF** | genetic variants (SNPs, indels) with positions, alleles, quality, genotypes |
| **GFF3/GTF** | gene annotations (features with coordinates) |
| **BED** | genomic intervals (0-based start, chromosome, start, end) |
| PDB / mmCIF | 3-D structures |
| Clustal (.aln), PHYLIP, Stockholm, NEXUS | alignments and trees |
| **Newick** | trees in text: ((A:0.1,B:0.2):0.3,C:0.4); |

## 3.4 IUPAC Codes
Ambiguity codes: **N** (any base), R (A or G: purines), Y (C or T: pyrimidines), S (G/C), W (A/T). Proteins use the 20 single-letter amino acid codes (X = unknown, * = stop).

---

# 4. Pairwise Alignment and Dynamic Programming

## 4.1 Why Align
Similar sequences often share **homology** (common ancestry) and function. Alignment arranges sequences to identify **matches**, **mismatches** and **gaps** (indels).
- **Identity:** percentage of identical aligned positions. **Similarity:** includes conservative substitutions. **Homology** is all-or-nothing (they share an ancestor or not); don't say "70% homologous".

## 4.2 Methods
- **Dot plot:** a matrix with a dot where residues match; diagonals show similar regions, parallel diagonals show repeats, crossing diagonals show inversions.
- **Dynamic programming** (optimal), **heuristic k-mer methods** (BLAST, FASTA: fast).

## 4.3 Scoring
- Nucleotides: simple match/mismatch scores (e.g. +1/−1) or transition/transversion matrices.
- Proteins: **substitution matrices**:
  - **PAM** (Dayhoff, point accepted mutations; extrapolated from close sequences): **PAM250** for distant sequences; higher PAM number = more distant.
  - **BLOSUM** (Henikoff; from conserved blocks): **BLOSUM62** is the BLAST default; **lower** BLOSUM number = more distant (BLOSUM45 for distant, BLOSUM80 for close).
- **Gap penalties:** **linear** (g per gap position) or **affine**: gap opening + gap extension × (length − 1); opening costs more, so one long gap is preferred to many short ones.

## 4.4 Needleman–Wunsch (Global Alignment, 1970)
Aligns sequences **end to end**. Fill matrix F:
- F(0,0) = 0; F(i,0) = i × g; F(0,j) = j × g.
- **F(i,j) = max { F(i−1,j−1) + s(xᵢ,yⱼ), F(i−1,j) + g, F(i,j−1) + g }**
- The **bottom-right cell** is the optimal score; **traceback** from it to (0,0) gives the alignment.
- Time and space **O(mn)**.

## 4.5 Smith–Waterman (Local Alignment, 1981)
Finds the best matching **sub-regions**.
- **F(i,j) = max { 0, F(i−1,j−1) + s, F(i−1,j) + g, F(i,j−1) + g }** (the 0 lets a new alignment start anywhere).
- First row and column are 0; traceback starts from the **highest cell anywhere** and stops at a 0.
- Used for finding domains and motifs within longer sequences.

## 4.6 Worked Example (global)
Align **GA** with **GCA**, match +1, mismatch −1, gap −2.

| | − | G | C | A |
|--|--|--|--|--|
| − | 0 | −2 | −4 | −6 |
| G | −2 | **1** | −1 | −3 |
| A | −4 | −1 | 0 | **0** |

F(1,1) = max(0 + 1, −2 − 2, −2 − 2) = 1. F(1,2) = max(−2 − 1, −4 − 2, 1 − 2) = −1. F(2,3) = max(F(1,2) + match A/A = −1 + 1 = 0, F(1,3) − 2 = −5, F(2,2) − 2 = −2) = **0**.
Optimal alignment: **G−A / GCA** (score 1 − 2 + 1 = 0).

---

# 5. BLAST and Database Searching

## 5.1 Why Heuristics
Dynamic programming against millions of sequences is too slow. **BLAST (Basic Local Alignment Search Tool, Altschul et al. 1990)** finds local alignments quickly with a seed-and-extend heuristic.

## 5.2 BLAST Algorithm
1. Break the query into short **words** (default w = 3 for proteins, 11 for nucleotides; 28 for megablast).
2. Build a list of high-scoring neighbourhood words (score ≥ threshold T).
3. **Scan** the database for exact word hits (**seeds**).
4. **Extend** each hit in both directions without gaps, then with gaps, while the score stays high → **HSPs (high-scoring segment pairs)**.
5. Report significant hits with statistics.

## 5.3 BLAST Programs
| Program | Query | Database |
|---------|-------|----------|
| **blastn** | nucleotide | nucleotide |
| **blastp** | protein | protein |
| **blastx** | translated nucleotide (6 frames) | protein |
| **tblastn** | protein | translated nucleotide database |
| **tblastx** | translated nucleotide | translated nucleotide (slowest) |
| PSI-BLAST | protein; iterative position-specific profile for distant homologues | protein |
| megablast | highly similar nucleotide sequences | nucleotide |

## 5.4 Interpreting Results
- **Bit score:** normalised score independent of database size (higher is better).
- **E-value (expect value):** the number of hits with at least this score expected **by chance** in a database of this size. **E = K m n e^(−λS)**. Lower is better: E < 10⁻⁵ (or 0.001) usually indicates homology; E-value grows with database size.
- **Percent identity**, **query coverage**, alignment length, gaps.
- **Low-complexity filtering** (SEG, DUST) masks repetitive regions that give false hits.

## 5.5 Other Search Tools
**FASTA** (Pearson & Lipman; k-tuple approach), **HMMER** (profile hidden Markov models, for protein families), DIAMOND (fast protein alignment), BLAT.

---

# 6. Multiple Sequence Alignment

## 6.1 Purpose
Align three or more sequences to identify conserved regions, motifs and domains; build phylogenies; create profiles/HMMs; predict structure and function.

## 6.2 Methods
- Exact dynamic programming for k sequences is **O(nᵏ)**: impractical, so heuristics are used.
- **Progressive alignment (ClustalW/Clustal Omega):**
  1. Compute all **pairwise** distances.
  2. Build a **guide tree** (UPGMA or neighbour-joining).
  3. Align sequences progressively, most similar first, following the tree.
  - Weakness: "**once a gap, always a gap**": early errors propagate.
- **Iterative refinement:** **MUSCLE**, **MAFFT** (FFT-based, fast and accurate): realign subsets to improve the score.
- **Consistency-based:** **T-Coffee** (uses a library of pairwise alignments).
- Structure-based alignment (3D-Coffee, PROMALS3D).

## 6.3 Scoring MSAs
**Sum-of-pairs (SP) score**: sum of pairwise scores for every column; entropy-based scores. Visualise with **Jalview**, ClustalX, sequence logos (**WebLogo**).

## 6.4 Clustal Conservation Symbols
**\*** fully conserved; **:** strongly similar properties; **.** weakly similar.

## 6.5 Profiles and HMMs
A **position-specific scoring matrix (PSSM)** or **profile HMM** summarises an MSA and searches for distant family members (PSI-BLAST, HMMER, Pfam).

---

# 7. Phylogenetic Analysis

## 7.1 Basics
A phylogenetic tree shows evolutionary relationships: leaves = sequences/taxa, internal nodes = common ancestors, branch lengths = amount of change. Rooted (with an outgroup) or unrooted. Trees are written in **Newick** format.

## 7.2 Steps
1. Select homologous sequences.
2. **Multiple sequence alignment** and trimming (Gblocks, trimAl).
3. Choose an evolutionary model (Jukes–Cantor, K2P, GTR; +Γ for rate variation) with ModelTest by AIC/BIC.
4. Build the tree.
5. Assess reliability (**bootstrap**).
6. Visualise and interpret (FigTree, iTOL).

## 7.3 Methods
| Method | Type | Notes |
|--------|------|-------|
| **UPGMA** | distance | rooted, assumes a molecular clock |
| **Neighbour-joining** | distance | unrooted, fast, no clock assumption |
| **Maximum parsimony** | character | fewest changes; long-branch attraction |
| **Maximum likelihood** | character, model-based | accurate; RAxML, IQ-TREE, PhyML |
| **Bayesian** | character, model-based | posterior probabilities; MrBayes, BEAST |

## 7.4 Distance Correction
p-distance underestimates changes; **Jukes–Cantor** d = −¾ ln(1 − 4p/3).

## 7.5 Applications
Tracing virus outbreaks (SARS-CoV-2 lineages on Nextstrain), species classification, gene family evolution, identifying orthologues, molecular epidemiology, forensics.

---

# 8. Gene Finding and Motif Finding

## 8.1 Gene Prediction
Identifying protein-coding genes and their structure in genomic DNA.
- **Prokaryotes:** dense genes without introns; find **open reading frames (ORFs)** from a start codon (ATG) to a stop codon in any of **six reading frames** (3 per strand); long ORFs, ribosome-binding sites (Shine–Dalgarno), codon usage. Tools: **Glimmer**, **GeneMark**, Prodigal.
- **Eukaryotes:** harder: introns, splice sites (**GT…AG** rule at intron boundaries), promoters (TATA box), alternative splicing, low gene density.
- **Approaches:**
  - **Ab initio (intrinsic):** statistical signals and content using **hidden Markov models (HMMs)** (GENSCAN, AUGUSTUS, GeneMark-ES).
  - **Homology-based (extrinsic):** align known proteins, ESTs or RNA-seq to the genome (BLAST, Exonerate, GeneWise).
  - **Combined pipelines:** MAKER, BRAKER, Ensembl/NCBI annotation pipelines.
- **ORF example:** in ATGAAATTTTAG, reading frame 1 gives ATG AAA TTT TAG → Met-Lys-Phe-stop: a 4-codon ORF.

## 8.2 Motif Finding
- A **motif** is a short, recurring sequence pattern with biological function: **transcription factor binding sites**, splice signals, protein active sites, phosphorylation sites.
- Representations: **consensus sequence** (e.g. TATAAT for the bacterial −10 box), **regular expressions/patterns** (PROSITE: C-x(2)-C-x(3)-[LIVMFYWC]), **position weight matrices (PWM)** and **sequence logos** (information content in bits; max 2 bits per DNA position).
- Discovery algorithms: **MEME** (expectation maximisation), Gibbs sampling, Weeder, HOMER; DREME. Scanning databases: **JASPAR**, TRANSFAC (TF motifs), PROSITE, Pfam (protein domains).
- **PWM example:** count each base at each position over aligned sites, convert to probabilities, then log-odds vs background (log₂(p/0.25)) to score new sequences.

---

# 9. Protein Structure Prediction

## 9.1 Why Predict
Experimental structure determination is slow and expensive; there are far more sequences than solved structures. Structure explains function, mechanisms and drug binding.

## 9.2 Secondary Structure Prediction
- Predict **α-helix (H)**, **β-strand (E)** or **coil (C)** for each residue.
- Generations: **Chou–Fasman** (amino acid propensities), **GOR** (information theory), **PSIPRED** (neural networks on PSI-BLAST profiles; ~80%+ accuracy).
- Also predict transmembrane helices (TMHMM), signal peptides (SignalP), disordered regions.

## 9.3 Tertiary Structure Prediction
| Method | When | Idea | Tools |
|--------|------|------|-------|
| **Homology (comparative) modelling** | template with > ~30% identity | build the model on a known homologous structure | **SWISS-MODEL**, MODELLER |
| **Threading (fold recognition)** | low identity but known fold | fit the sequence onto known folds | Phyre2, I-TASSER |
| **Ab initio / de novo** | no template | physics/energy-based or fragment assembly | Rosetta |
| **Deep learning** | any | predict distances/coordinates from MSAs and attention networks | **AlphaFold2** (DeepMind; near-experimental accuracy in CASP14), RoseTTAFold, ESMFold, AlphaFold3 (complexes) |

- Homology modelling steps: template search (BLAST against PDB) → alignment → model building → loop modelling → side-chain placement → refinement → **validation**.
- **Validation:** **Ramachandran plot** (φ/ψ backbone angles in allowed regions), RMSD to known structures, MolProbity, QMEAN; AlphaFold's **pLDDT** confidence score (0–100).
- **CASP** (Critical Assessment of protein Structure Prediction): the biennial blind competition.
- **Anfinsen's dogma:** the sequence determines the native structure. **Levinthal's paradox:** proteins fold far faster than a random search would allow.

## 9.4 Applications
Drug design (molecular docking with AutoDock), understanding mutations, protein engineering.

---

# 10. Microarray and Sequencing Data Analysis

## 10.1 Microarrays
- Thousands of DNA **probes** on a chip; labelled cDNA from samples **hybridises** to probes; fluorescence intensity measures expression.
- Two-colour (Cy3 green and Cy5 red; log ratio) or one-colour (Affymetrix) arrays.
- Workflow: image analysis → background correction → **normalisation** (quantile, RMA) → log₂ transformation → **differential expression** (t-test, limma) → **multiple testing correction** (Bonferroni, **Benjamini–Hochberg FDR**) → clustering (hierarchical, k-means) and heat maps → functional enrichment (**Gene Ontology**, KEGG pathways).
- **Fold change:** log₂FC = 1 means doubled expression; −1 means halved.
- Also used for SNP genotyping and copy-number detection. Repositories: **GEO**, ArrayExpress.

## 10.2 Sequencing Technologies
| Generation | Technology | Read length | Notes |
|-----------|-----------|-------------|-------|
| First | **Sanger** (chain termination with ddNTPs) | ~800–1000 bp | very accurate, low throughput |
| Second (NGS) | **Illumina** (sequencing by synthesis) | 50–300 bp | huge throughput, low error (~0.1%) |
| Second | Ion Torrent (pH detection), 454 (pyrosequencing, retired) | | homopolymer errors |
| Third | **PacBio** SMRT (HiFi), **Oxford Nanopore** | 10 kb to > 1 Mb | long reads; real time (nanopore) |

## 10.3 NGS Analysis Pipeline
1. **Quality control:** **FastQC**, MultiQC; trim adapters and low-quality bases (Trimmomatic, cutadapt, fastp).
2. **Alignment** to a reference genome: **BWA**, **Bowtie2** (DNA), **HISAT2**, **STAR** (RNA, splice-aware) → SAM/BAM; sort and index with **SAMtools**; mark duplicates (Picard).
3. Or **de novo assembly** without a reference: de Bruijn graphs (SPAdes, Velvet) for short reads; overlap-layout-consensus for long reads (Canu, Flye). Quality: **N50** (contig length at which 50% of the assembly is in contigs of that size or longer).
4. **Variant calling:** GATK HaplotypeCaller, bcftools, FreeBayes → **VCF**; annotation with ANNOVAR, VEP, SnpEff.
5. **RNA-seq:** count reads per gene (featureCounts, HTSeq) or pseudo-align (Salmon, kallisto) → normalisation (TPM, FPKM, DESeq2 size factors) → differential expression (**DESeq2**, edgeR) → volcano plots, heat maps, enrichment.
6. Visualise in **IGV** (Integrative Genomics Viewer) or genome browsers.
- **Coverage (depth)** = (number of reads × read length) / genome size. Example: 10 million reads of 150 bp on a 5 Mb genome → 1.5 × 10⁹ / 5 × 10⁶ = **300×**.
- Other applications: ChIP-seq (protein–DNA binding), ATAC-seq (open chromatin), single-cell RNA-seq, metagenomics (16S rRNA, shotgun), whole-exome sequencing.

---

# 11. Scripting for Biological Data with Python and Biopython

## 11.1 Plain Python
```python
seq = "ATGCGCATTA"
gc = (seq.count("G") + seq.count("C")) / len(seq) * 100      # GC content = 40.0
comp = {"A": "T", "T": "A", "G": "C", "C": "G"}
revcomp = "".join(comp[b] for b in reversed(seq))              # TAATGCGCAT
rna = seq.replace("T", "U")
codons = [seq[i:i+3] for i in range(0, len(seq) - 2, 3)]
```

## 11.2 Biopython
```python
from Bio.Seq import Seq
from Bio import SeqIO, Entrez
from Bio.SeqUtils import gc_fraction

s = Seq("ATGGCCATTGTAATGGGCCGCTGA")
s.complement(); s.reverse_complement(); s.transcribe(); s.translate()   # 'MAIVMGR*'
gc_fraction(s)

for rec in SeqIO.parse("genes.fasta", "fasta"):
    print(rec.id, len(rec.seq))
SeqIO.convert("in.gbk", "genbank", "out.fasta", "fasta")

Entrez.email = "you@example.com"   # NCBI requires a contact email
handle = Entrez.efetch(db="nucleotide", id="NM_000546", rettype="fasta", retmode="text")
record = SeqIO.read(handle, "fasta")

from Bio.Blast import NCBIWWW, NCBIXML
result = NCBIWWW.qblast("blastn", "nt", record.seq)
for aln in NCBIXML.read(result).alignments[:3]:
    print(aln.title, aln.hsps[0].expect)

from Bio import Align
aligner = Align.PairwiseAligner(); aligner.mode = "global"
print(aligner.align("GA", "GCA")[0])
```
Other modules: `Bio.PDB` (structures), `Bio.Phylo` (trees), `Bio.AlignIO` (MSAs), `Bio.motifs`.

## 11.3 Other Tools
**pandas** (tables of expression data), **pysam** (BAM files), scikit-bio, **R/Bioconductor** (limma, DESeq2, edgeR, Biostrings), command-line tools (BLAST+, SAMtools, bedtools), workflow managers (**Snakemake**, **Nextflow**), Galaxy (web-based pipelines), Jupyter notebooks, Linux shell (grep, awk, sed for FASTA/FASTQ).

---

# 12. Master Formula and Fact Sheet

| Concept | Formula / Fact |
|---------|----------------|
| Base pairing | A–T (2 H-bonds), G–C (3 H-bonds) |
| Codons | 64; start AUG; stops UAA, UAG, UGA |
| INSDC | GenBank (NCBI), ENA (EBI), DDBJ |
| Swiss-Prot vs TrEMBL | reviewed vs unreviewed |
| PDB ID | 4 characters; X-ray, NMR, cryo-EM |
| FASTA | > header + sequence |
| FASTQ | 4 lines: @id, seq, +, quality |
| Phred | Q = −10 log₁₀ P; Q30 = 99.9% |
| BED | 0-based start coordinates |
| Needleman–Wunsch | global; max of diagonal, up, left |
| Smith–Waterman | local; includes 0; start at max cell |
| DP complexity | O(mn) |
| Affine gap | open + extend × (len − 1) |
| BLOSUM62 | BLAST default; lower number = distant |
| PAM250 | distant sequences |
| BLAST steps | words → seeds → extend → HSPs |
| E-value | lower = more significant; < 10⁻⁵ typical |
| blastx | translated nucleotide vs protein |
| Clustal | progressive with guide tree |
| ORFs | 6 reading frames |
| Intron rule | GT…AG |
| Gene finders | GENSCAN, AUGUSTUS (eukaryotes); Glimmer, GeneMark (prokaryotes) |
| Motif tools | MEME, JASPAR, PROSITE |
| Structure prediction | homology (SWISS-MODEL), threading (Phyre2), ab initio (Rosetta), AlphaFold2 |
| Ramachandran plot | validates backbone angles |
| log₂FC = 1 | doubling of expression |
| FDR | Benjamini–Hochberg |
| Coverage | reads × length / genome size |
| N50 | assembly contiguity metric |
| Aligners | BWA, Bowtie2 (DNA); STAR, HISAT2 (RNA) |
