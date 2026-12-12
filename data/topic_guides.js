window.UGC_NET_GUIDES = {
  "Unit 1: Discrete Structures and Optimization": {
    summary: "Covers Propositional & Predicate Logic, Sets, Relations, POSETs/Lattices, Counting & Bayes' Theorem, Group Theory, Graph Theory, Boolean Algebra (K-Maps), and Optimization (LPP, Simplex, Duality, Transportation, PERT-CPM).",
    formulas: [
      "Implication: p → q ≡ ¬p ∨ q  |  Contrapositive: ¬q → ¬p",
      "Reflexive relations on n elements: 2^(n² - n)  |  Symmetric: 2^(n(n+1)/2)",
      "Pigeonhole Principle: At least ⌈N/k⌉ items in one box; guarantee m same-type: k(m-1) + 1",
      "Euler's Planar Formula: V - E + R = 2;  Cayley's Spanning Trees of K_n: n^(n-2)",
      "Boolean functions of n variables: 2^(2^n)  |  Non-degenerate Transportation BFS: m + n - 1",
      "PERT Expected Time: t_e = (t_o + 4t_m + t_p) / 6"
    ],
    table: {
      headers: ["Concept", "Key Property / Formula", "Exam Tip"],
      rows: [
        ["Equivalence vs. POSET", "Equivalence = Ref + Sym + Trans; POSET = Ref + Antisym + Trans", "Hasse diagrams omit self-loops and transitive edges"],
        ["Eulerian vs. Hamiltonian", "Eulerian: all edges once (all even deg); Hamiltonian: all vertices once", "Dirac's Theorem: deg(v) ≥ n/2 (n ≥ 3) ⇒ Hamiltonian"],
        ["PERT vs. CPM", "PERT: Event-oriented, Probabilistic (3 times); CPM: Activity-oriented, Deterministic", "PERT focuses on time; CPM focuses on time-cost crashing"]
      ]
    },
    diagrams: [
      { src: "assets/figures/rules_of_inference.png", caption: "Rules of Inference in Propositional Logic", sourceName: "GeeksforGeeks", sourceUrl: "https://www.geeksforgeeks.org/maths/last-minute-notes-discrete-mathematics/" },
      { src: "assets/figures/hasse_example.png", caption: "Hasse Diagram Example for Divisibility POSET", sourceName: "GeeksforGeeks", sourceUrl: "https://www.geeksforgeeks.org/maths/hasse-diagrams-practice-questions/" },
      { src: "assets/figures/hamiltonian_path.png", caption: "Hamiltonian Path & Cycle Illustration", sourceName: "GeeksforGeeks", sourceUrl: "https://www.geeksforgeeks.org/dsa/difference-between-hamiltonian-path-and-eulerian-path/" },
      { src: "assets/figures/boolean_ops.png", caption: "Boolean Algebra Operations & Theorems", sourceName: "GeeksforGeeks", sourceUrl: "https://www.geeksforgeeks.org/engineering-mathematics/boolean-algebraic-theorems/" },
      { src: "assets/figures/cpm_aon.png", caption: "Activity-on-Node (AON) Critical Path Method", sourceName: "GeeksforGeeks", sourceUrl: "https://www.geeksforgeeks.org/project-mgmt/software-engineering-critical-path-method/" }
    ],
    svgFlow: `<svg viewBox="0 0 640 90" class="guide-svg"><rect x="10" y="15" width="180" height="58" rx="8" fill="var(--surface-2)" stroke="var(--accent)" stroke-width="1.5"/><text x="100" y="38" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">1. Eliminate → &amp; ↔</text><text x="100" y="56" text-anchor="middle" font-size="11" fill="var(--muted)">p → q ≡ ¬p ∨ q</text><line x1="190" y1="44" x2="230" y2="44" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr)"/><rect x="230" y="15" width="180" height="58" rx="8" fill="var(--surface-2)" stroke="var(--accent)" stroke-width="1.5"/><text x="320" y="38" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">2. Push ¬ Inward</text><text x="320" y="56" text-anchor="middle" font-size="11" fill="var(--muted)">De Morgan's Laws</text><line x1="410" y1="44" x2="450" y2="44" stroke="var(--accent)" stroke-width="2"/><rect x="450" y="15" width="180" height="58" rx="8" fill="var(--surface-2)" stroke="var(--accent)" stroke-width="1.5"/><text x="540" y="38" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">3. Distribute ∧ / ∨</text><text x="540" y="56" text-anchor="middle" font-size="11" fill="var(--muted)">Obtain DNF or CNF</text></svg>`,
    refs: [
      { title: "GeeksforGeeks — Discrete Mathematics Notes", url: "https://www.geeksforgeeks.org/maths/last-minute-notes-discrete-mathematics/" },
      { title: "GeeksforGeeks — Linear Programming & PERT-CPM", url: "https://www.geeksforgeeks.org/maths/linear-programming/" }
    ]
  },
  "Unit 2: Computer System Architecture": {
    summary: "Covers Digital Logic Circuits (MUX, Decoders, Flip-Flops), Number Systems & IEEE 754 Floating Point, Instruction Pipelining & Hazards, Addressing Modes, and Cache/Virtual Memory Hierarchy.",
    formulas: [
      "Effective Access Time (EAT) = Hit_Ratio × T_cache + (1 - Hit_Ratio) × (T_cache + T_mem)",
      "Pipeline Speedup S = (k + n - 1) ideal vs. k-stage: S_max → k as n → ∞",
      "IEEE 754 Single Precision (32-bit): 1 Sign + 8 Exponent (Bias 127) + 23 Mantissa",
      "Direct Mapped Cache: Tag = Addr_bits - (Index_bits + Block_offset_bits)"
    ],
    table: {
      headers: ["Cache Mapping", "Search Overhead", "Conflict Misses", "Tag Size"],
      rows: [
        ["Direct Mapped", "1 comparator (Lowest)", "High", "Smallest"],
        ["k-Way Set Associative", "k comparators", "Moderate", "Medium"],
        ["Fully Associative", "All lines in parallel (Highest)", "Zero conflict misses", "Largest"]
      ]
    },
    svgFlow: `<svg viewBox="0 0 640 90" class="guide-svg"><rect x="10" y="18" width="110" height="52" rx="8" fill="var(--surface-2)" stroke="var(--accent)" stroke-width="1.5"/><text x="65" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">IF (Fetch)</text><text x="65" y="58" text-anchor="middle" font-size="10" fill="var(--muted)">PC → IR</text><line x1="120" y1="44" x2="140" y2="44" stroke="var(--accent)" stroke-width="2"/><rect x="140" y="18" width="110" height="52" rx="8" fill="var(--surface-2)" stroke="var(--accent)" stroke-width="1.5"/><text x="195" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">ID (Decode)</text><text x="195" y="58" text-anchor="middle" font-size="10" fill="var(--muted)">Read Regs</text><line x1="250" y1="44" x2="270" y2="44" stroke="var(--accent)" stroke-width="2"/><rect x="270" y="18" width="110" height="52" rx="8" fill="var(--surface-2)" stroke="var(--accent)" stroke-width="1.5"/><text x="325" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">EX (Execute)</text><text x="325" y="58" text-anchor="middle" font-size="10" fill="var(--muted)">ALU / Branch</text><line x1="380" y1="44" x2="400" y2="44" stroke="var(--accent)" stroke-width="2"/><rect x="400" y="18" width="110" height="52" rx="8" fill="var(--surface-2)" stroke="var(--accent)" stroke-width="1.5"/><text x="455" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">MEM</text><text x="455" y="58" text-anchor="middle" font-size="10" fill="var(--muted)">Data Cache</text><line x1="510" y1="44" x2="530" y2="44" stroke="var(--accent)" stroke-width="2"/><rect x="530" y="18" width="100" height="52" rx="8" fill="var(--surface-2)" stroke="var(--accent)" stroke-width="1.5"/><text x="580" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">WB</text><text x="580" y="58" text-anchor="middle" font-size="10" fill="var(--muted)">Write Reg</text></svg>`,
    refs: [{ title: "GeeksforGeeks — Computer Organization & Architecture", url: "https://www.geeksforgeeks.org/computer-organization-and-architecture-tutorials/" }]
  },
  "Unit 3: Programming Languages and Computer Graphics": {
    summary: "Covers C/C++ Pointers, Macros, OOP (Virtual Functions, Constructors, Polymorphism), Java/XML/Web Tech, and Computer Graphics (2D/3D Homogeneous Transformations, Cohen-Sutherland & Sutherland-Hodgman Clipping, Projections, Bezier Curves).",
    formulas: [
      "2D Rotation by θ: x' = x cosθ - y sinθ,  y' = x sinθ + y cosθ",
      "Aspect Ratio Scaling: New_Height = New_Width × (Orig_Height / Orig_Width)",
      "Cohen-Sutherland Outcodes (TBRL): Accept if (C1 | C2) == 0; Reject if (C1 & C2) != 0",
      "Constructors cannot be virtual; Destructors in polymorphic base classes SHOULD be virtual"
    ],
    table: {
      headers: ["Clipping Algorithm", "Target Primitive", "Key Mechanism"],
      rows: [
        ["Cohen-Sutherland", "Line Segments", "4-bit region outcodes (TBRL)"],
        ["Liang-Barsky", "Line Segments", "Parametric line equation (faster than Cohen-Sutherland)"],
        ["Sutherland-Hodgman", "Polygons", "Clips against each window edge sequentially"]
      ]
    },
    refs: [{ title: "GeeksforGeeks — Computer Graphics Tutorials", url: "https://www.geeksforgeeks.org/computer-graphics-2/" }]
  },
  "Unit 4: Database Management Systems": {
    summary: "Covers ER Modeling, Relational Algebra & Calculus, Functional Dependencies, Normalization (1NF–BCNF, 4NF/5NF), SQL Queries, ACID Transactions, Conflict/View Serializability, 2PL, and B/B+ Tree Indexing.",
    formulas: [
      "Lossless Join Decomposition R = R1 ∪ R2 iff (R1 ∩ R2) → R1 OR (R1 ∩ R2) → R2",
      "BCNF: For every non-trivial FD X → Y, X must be a Super Key",
      "3NF: For every non-trivial FD X → Y, X is a Super Key OR Y is a Prime Attribute",
      "Precedence Graph Acyclic ⇔ Schedule is Conflict Serializable"
    ],
    table: {
      headers: ["Normal Form", "Eliminates", "Guaranteed Dependency Preservation?"],
      rows: [
        ["2NF", "Partial Functional Dependencies", "Yes"],
        ["3NF", "Transitive Dependencies (non-prime → non-prime)", "Yes (always achievable)"],
        ["BCNF", "All non-superkey determinants", "Not always"]
      ]
    },
    refs: [{ title: "GeeksforGeeks — DBMS & Normalization", url: "https://www.geeksforgeeks.org/dbms/" }]
  },
  "Unit 5: System Software and Operating System": {
    summary: "Covers CPU Scheduling (FCFS, SJF, SRTF, Round Robin), Process Synchronization (Semaphores, Critical Section), Deadlocks & Banker's Algorithm, Virtual Memory Paging, Page Replacement (FIFO, LRU, Optimal), and Disk Scheduling.",
    formulas: [
      "Turnaround Time (TAT) = Completion Time - Arrival Time",
      "Waiting Time (WT) = TAT - Burst Time",
      "EAT (with TLB) = h(c + m) + (1 - h)(c + 2m) [single-level page table]",
      "Max resources to guarantee no deadlock with N processes needing k each: N(k - 1) + 1"
    ],
    table: {
      headers: ["Page Replacement", "Belady's Anomaly?", "Optimality"],
      rows: [
        ["FIFO", "Yes (can occur)", "Simple queue, non-optimal"],
        ["LRU", "No (stack algorithm)", "Approximates Optimal using past"],
        ["Optimal (OPT)", "No (stack algorithm)", "Theoretical minimum page faults"]
      ]
    },
    refs: [{ title: "GeeksforGeeks — Operating Systems", url: "https://www.geeksforgeeks.org/operating-systems/" }]
  },
  "Unit 6: Software Engineering": {
    summary: "Covers SDLC Models (Waterfall, Spiral, Agile/Scrum), Requirements (SRS), Design (Coupling & Cohesion), Metrics (McCabe Cyclomatic Complexity, COCOMO, Function Points), and Testing (Black-Box, White-Box, CMM).",
    formulas: [
      "Cyclomatic Complexity V(G) = E - N + 2P = Predicate_Nodes + 1 = Regions",
      "Basic COCOMO Effort: E = a × (KLOC)^b  |  Duration D = c × E^d",
      "Availability = MTBF / (MTBF + MTTR)"
    ],
    table: {
      headers: ["Coupling (Low = Good)", "Cohesion (High = Good)", "Testing Type"],
      rows: [
        ["Data Coupling (Best)", "Functional Cohesion (Best)", "Black-Box: Equivalence, BVA"],
        ["Control / Stamp Coupling", "Sequential / Communicational", "White-Box: Path, Branch, MC/DC"],
        ["Content Coupling (Worst)", "Coincidental Cohesion (Worst)", "Regression: Re-test after changes"]
      ]
    },
    refs: [{ title: "GeeksforGeeks — Software Engineering", url: "https://www.geeksforgeeks.org/software-engineering/" }]
  },
  "Unit 7: Data Structures and Algorithms": {
    summary: "Covers Stacks, Queues, Linked Lists, Trees (BST, AVL, Heaps), Hashing, Sorting & Searching, Asymptotic Analysis (Master Theorem), Greedy, Dynamic Programming, Graph Traversals (BFS/DFS, Dijkstra, Floyd-Warshall), and NP-Completeness.",
    formulas: [
      "Master Theorem: T(n) = aT(n/b) + f(n) — compare f(n) with n^(log_b a)",
      "Binary Heapify: O(log n)  |  Build-Max-Heap: O(n)  |  Heapsort: O(n log n)",
      "Catalan Number (BSTs / Unlabeled Binary Trees with n nodes): C(2n, n) / (n + 1)",
      "Floyd-Warshall All-Pairs Shortest Path: O(V³)  |  Dijkstra (min-heap): O((V+E) log V)"
    ],
    table: {
      headers: ["Algorithm", "Best", "Average", "Worst", "Space"],
      rows: [
        ["Quick Sort", "O(n log n)", "O(n log n)", "O(n²)", "O(log n)"],
        ["Merge Sort", "O(n log n)", "O(n log n)", "O(n log n)", "O(n)"],
        ["Heap Sort", "O(n log n)", "O(n log n)", "O(n log n)", "O(1)"]
      ]
    },
    refs: [{ title: "GeeksforGeeks — Data Structures & Algorithms", url: "https://www.geeksforgeeks.org/data-structures/" }]
  },
  "Unit 8: Theory of Computation and Compilers": {
    summary: "Covers Finite Automata (DFA/NFA), Regular Expressions & Pumping Lemma, Context-Free Grammars (CNF/GNF), Pushdown Automata, Turing Machines, Decidability, and Compiler Phases (Lexical, LL(1)/LR/SLR/LALR Parsing, SDT, Optimization).",
    formulas: [
      "Chomsky Hierarchy: Regular (Type 3) ⊂ CFL (Type 2) ⊂ CSL (Type 1) ⊂ RE (Type 0)",
      "CNF Productions: A → BC (two non-terminals) or A → a (one terminal)",
      "Parser Power: LL(1) < LR(0) < SLR(1) < LALR(1) < CLR(1) [Canonical LR]"
    ],
    table: {
      headers: ["Language Class", "Automaton", "Decidable Membership?", "Closed Under Complement?"],
      rows: [
        ["Regular", "DFA / NFA", "Yes", "Yes"],
        ["Context-Free (CFL)", "PDA", "Yes (CYK O(n³))", "No"],
        ["Recursive", "Halting TM", "Yes", "Yes"],
        ["Recursively Enumerable", "Turing Machine", "No (Semi-decidable)", "No"]
      ]
    },
    refs: [{ title: "GeeksforGeeks — Theory of Computation", url: "https://www.geeksforgeeks.org/theory-of-computation-automata-tutorials/" }]
  },
  "Unit 9: Data Communication and Computer Networks": {
    summary: "Covers OSI & TCP/IP Models, Nyquist/Shannon Capacity, Framing & Error Control (CRC, Hamming), MAC (ALOHA, CSMA/CD), IPv4/IPv6 Subnetting, Routing (RIP/OSPF/BGP), TCP/UDP, and Cryptography (RSA, Diffie-Hellman).",
    formulas: [
      "Nyquist Max Bit Rate = 2B log₂(L)  |  Shannon Capacity C = B log₂(1 + SNR)",
      "Efficiency of Stop-and-Wait: 1 / (1 + 2a), where a = T_prop / T_trans",
      "RSA: n = p·q, φ(n) = (p-1)(q-1), e·d ≡ 1 (mod φ(n))",
      "Minimum Frame Size for CSMA/CD: ≥ 2 × T_prop × Bandwidth"
    ],
    table: {
      headers: ["Layer", "PDU", "Key Protocols / Devices"],
      rows: [
        ["Data Link (L2)", "Frame", "Ethernet, HDLC, PPP, Switch, Bridge"],
        ["Network (L3)", "Packet", "IPv4/IPv6, ICMP, ARP, OSPF, BGP, Router"],
        ["Transport (L4)", "Segment / Datagram", "TCP (reliable, 20B hdr), UDP (8B hdr)"]
      ]
    },
    refs: [{ title: "GeeksforGeeks — Computer Networks", url: "https://www.geeksforgeeks.org/computer-network-tutorials/" }]
  },
  "Unit 10: Artificial Intelligence": {
    summary: "Covers Heuristic Search (A*, Hill Climbing), Game Playing (Minimax, Alpha-Beta Pruning), Knowledge Representation (FOPL, Resolution, Forward/Backward Chaining), Fuzzy Logic, Neural Networks (Perceptron, Sigmoid), and Genetic Algorithms.",
    formulas: [
      "A* Evaluation: f(n) = g(n) + h(n); admissible if h(n) ≤ h*(n)",
      "Sigmoid Activation: σ(z) = 1 / (1 + e^(-z))",
      "Information Gain: IG(S, A) = Entropy(S) - Σ (|S_v|/|S|) Entropy(S_v)"
    ],
    refs: [{ title: "GeeksforGeeks — Artificial Intelligence", url: "https://www.geeksforgeeks.org/artificial-intelligence/" }]
  },
  "Unit I: Teaching Aptitude": {
    summary: "Covers Levels of Teaching (Memory, Understanding, Reflective), Bloom's Taxonomy, Learner Characteristics, Teaching Support Systems, SWAYAM / MOOCs / SWAYAMPRABHA, CBCS, and Formative vs. Summative Evaluation.",
    formulas: [
      "3 Levels: Memory (Herbart — rote recall) → Understanding (Morrison — grasp relationships) → Reflective (Hunt — problem-solving)",
      "SWAYAM 4 Quadrants: (1) e-Tutorial (Video), (2) e-Content (Text/PDF), (3) Discussion Forum, (4) Self-Assessment",
      "Bloom's Revised Taxonomy: Remember → Understand → Apply → Analyze → Evaluate → Create",
      "Cone of Experience (Edgar Dale): Direct Purposeful Experience (most concrete) → Verbal Symbols (most abstract)"
    ],
    table: {
      headers: ["Evaluation Type", "When Conducted", "Purpose"],
      rows: [
        ["Diagnostic", "Before instruction", "Identify learning gaps / prerequisites"],
        ["Formative", "During instruction", "Ongoing feedback & improvement (quizzes, assignments)"],
        ["Summative", "End of course/term", "Grading, certification & final judgment"],
        ["Norm vs. Criterion", "Post-test comparison", "Norm: rank vs. peers; Criterion: vs. fixed standard"]
      ]
    },
    refs: [{ title: "UGC NET Paper 1 Official Syllabus", url: "https://www.ugcnetonline.in/syllabus-new.php" }]
  },
  "Unit II: Research Aptitude": {
    summary: "Covers Positivism vs. Post-Positivism, Types of Research (Experimental, Ex-post facto, Ethnography, Action), Sampling Methods, Hypothesis Testing (Type I/II errors), Citation Styles (APA/MLA), Plagiarism & Research Ethics.",
    formulas: [
      "Type I Error (α): Rejecting a TRUE null hypothesis (H₀)  |  Type II Error (β): Accepting a FALSE H₀",
      "Probability Sampling: Simple Random, Stratified, Systematic, Cluster (unbiased, generalizable)",
      "Non-Probability Sampling: Convenience, Purposive, Snowball (hidden populations), Quota",
      "UGC Plagiarism Levels: Level 0 (≤10% no penalty) | L1 (10–40%) | L2 (40–60%) | L3 (>60%)"
    ],
    table: {
      headers: ["Research Type", "Key Feature", "Exam Clue"],
      rows: [
        ["Experimental", "Manipulation of IV + Control group + Randomization", "Establishes cause-and-effect"],
        ["Ex-post facto", "Effect already occurred; researcher traces cause backward", "No manipulation of independent variable"],
        ["Action Research", "Plan → Act → Observe → Reflect (cyclical)", "Immediate local classroom/workplace problem"],
        ["Ethnography", "Participant observation in natural cultural setting", "Qualitative, thick description"]
      ]
    },
    refs: [{ title: "UGC NET Paper 1 Official Syllabus", url: "https://www.ugcnetonline.in/syllabus-new.php" }]
  },
  "Unit III: Comprehension": {
    summary: "5 direct-passage questions (10 marks). Read the questions first to anchor keywords, then scan the passage line-by-line without importing outside assumptions.",
    formulas: [
      "Golden Rule: Answer strictly from what is stated or directly implied in the passage — never external knowledge",
      "Eliminate extreme qualifiers ('always', 'never', 'only', 'all') unless explicitly stated in the passage",
      "Tone/Title Questions: Check opening and closing sentences of each paragraph for the central thesis"
    ],
    refs: [{ title: "UGC NET Paper 1 Official Syllabus", url: "https://www.ugcnetonline.in/syllabus-new.php" }]
  },
  "Unit IV: Communication": {
    summary: "Covers Communication Models (Linear, Interactive, Transactional), Verbal vs. Non-Verbal (Kinesics, Proxemics, Chronemics, Paralanguage), Classroom Communication, Grapevine, Mass Media & Barriers.",
    formulas: [
      "7 Cs: Clear, Concise, Concrete, Correct, Coherent, Complete, Courteous",
      "Non-Verbal Cues: Kinesics (body language) | Proxemics (space) | Chronemics (time) | Haptics (touch) | Paralanguage (tone/pitch)",
      "Communication Types: Intrapersonal (self) → Interpersonal (2 people) → Group → Mass (one-to-many)"
    ],
    table: {
      headers: ["Barrier Type", "Examples"],
      rows: [
        ["Semantic / Linguistic", "Jargon, ambiguous words, faulty translation, unclarified assumptions"],
        ["Psychological", "Prejudice, premature evaluation, anger, inattention, halo effect"],
        ["Organizational / Physical", "Noise, distance, rigid hierarchy, information overload"]
      ]
    },
    refs: [{ title: "UGC NET Paper 1 Official Syllabus", url: "https://www.ugcnetonline.in/syllabus-new.php" }]
  },
  "Unit V: Mathematical Reasoning and Aptitude": {
    summary: "Covers Number/Letter Series, Coding-Decoding, Percentages, Profit & Loss, Ratio & Proportion, Averages, Simple & Compound Interest, Time-Speed-Distance, and Ages/Fractions.",
    formulas: [
      "% Change = ((New - Old) / Old) × 100  |  Successive % change: a + b + (ab/100)",
      "SI = (P × R × T) / 100  |  CI Amount = P(1 + R/100)^T  |  2-yr CI - SI = P(R/100)²",
      "Average Speed (equal distances) = 2xy / (x + y)  |  km/h → m/s: × 5/18",
      "Profit % = ((SP - CP) / CP) × 100  |  Loss % = ((CP - SP) / CP) × 100"
    ],
    refs: [{ title: "UGC NET Paper 1 Official Syllabus", url: "https://www.ugcnetonline.in/syllabus-new.php" }]
  },
  "Unit VI: Logical Reasoning": {
    summary: "Covers Classical Square of Opposition (A, E, I, O), Syllogisms, Deductive vs. Inductive Reasoning, Informal Fallacies, and Indian Logic (6 Pramanas, Anumana structure, 5 Hetvabhasas).",
    formulas: [
      "Square of Opposition: A (All S are P) | E (No S is P) | I (Some S are P) | O (Some S are not P)",
      "Contradictory (A↔O, E↔I): opposite truth values  |  Contrary (A↔E): cannot both be true",
      "Subcontrary (I↔O): cannot both be false  |  Subalternation (A→I, E→O): truth flows down, falsity flows up",
      "6 Pramanas: Pratyaksha (Perception), Anumana (Inference), Upamana (Comparison), Shabda (Testimony), Arthapatti (Postulation), Anupalabdhi (Non-apprehension)"
    ],
    table: {
      headers: ["Hetvabhasa (Fallacy of Reason)", "Meaning"],
      rows: [
        ["Savyabhichara (Irregular Middle)", "Hetu is too wide, too narrow, or non-exclusive"],
        ["Viruddha (Contradictory)", "Hetu proves the opposite of the Sadhya"],
        ["Satpratipaksha (Counterbalanced)", "Another valid Hetu proves the opposite"],
        ["Asiddha (Unproved)", "Ashrayasiddha / Svarupasiddha / Vyapyatvasiddha"],
        ["Badhita (Sublated)", "Contradicted by a stronger Pramana like perception"]
      ]
    },
    refs: [{ title: "UGC NET Paper 1 Official Syllabus", url: "https://www.ugcnetonline.in/syllabus-new.php" }]
  },
  "Unit VII: Data Interpretation": {
    summary: "5 high-scoring table/chart questions (10 marks). Use approximation, ratio simplification, and percentage shortcuts before doing exact long division.",
    formulas: [
      "Fraction-to-% Memorize: 1/3=33.3%, 1/4=25%, 1/5=20%, 1/6=16.67%, 1/7=14.28%, 1/8=12.5%, 1/9=11.1%, 1/11=9.09%",
      "X is what % MORE than Y = ((X - Y) / Y) × 100  |  X is what % OF Y = (X / Y) × 100",
      "Exam Tip: Check units (lakhs, thousands, %) in table headers first; approximate to 2–3 significant digits when options are far apart"
    ],
    refs: [{ title: "UGC NET Paper 1 Official Syllabus", url: "https://www.ugcnetonline.in/syllabus-new.php" }]
  },
  "Unit VIII: Information and Communication Technology (ICT)": {
    summary: "Covers Memory Hierarchy & Units (KB/KiB–TB), Input/Output Devices, Number Conversions, Internet/Email (CC/BCC, HTTP/HTTPS, DNS, FTP, SMTP), Cyber Security (Malware, Phishing, Ransomware), and Digital Initiatives.",
    formulas: [
      "Memory Speed (Fastest → Slowest): Registers → Cache (SRAM) → RAM (DRAM) → SSD/HDD → Optical/Tape",
      "Storage Units: 1 Byte = 8 bits | 1 Nibble = 4 bits | 1 KB = 1024 B | 1 MB = 1024 KB | 1 GB = 1024 MB",
      "Email: CC (visible copy) vs. BCC (hidden recipients) | SMTP (send, port 25/587) vs. POP3/IMAP (receive)",
      "Volatile: RAM (SRAM/DRAM), Cache, Registers  |  Non-Volatile: ROM, PROM, EPROM, EEPROM, Flash, SSD"
    ],
    refs: [{ title: "UGC NET Paper 1 Official Syllabus", url: "https://www.ugcnetonline.in/syllabus-new.php" }]
  },
  "Unit IX: People, Development and Environment": {
    summary: "Covers MDGs (8) vs. SDGs (17), Air/Water Pollutants (AQI, BOD/COD, Eutrophication), Greenhouse Gases, Renewable Energy, and International Treaties (Montreal, Kyoto, Paris, Rio, ISA).",
    formulas: [
      "MDGs (2000–2015): 8 Goals  |  SDGs (2015–2030): 17 Goals, 169 Targets (Goal 4 = Quality Education, Goal 13 = Climate Action)",
      "Montreal Protocol (1987): Ozone-depleting substances (CFCs)  |  Kyoto Protocol (1997): Greenhouse gas reduction",
      "Paris Agreement (2015, COP21): Limit warming < 2°C (aim 1.5°C) via NDCs  |  ISA: International Solar Alliance (HQ Gurugram)",
      "High BOD = High organic pollution = Low Dissolved Oxygen (DO)"
    ],
    table: {
      headers: ["Pollutant / Phenomenon", "Primary Cause / Impact"],
      rows: [
        ["Photochemical Smog", "NOx + VOCs + Sunlight → Ozone (O₃) & PAN"],
        ["Acid Rain", "SO₂ and NOx + water → H₂SO₄ & HNO₃ (pH < 5.6)"],
        ["Eutrophication", "Excess Nitrates/Phosphates → Algal bloom → Oxygen depletion"],
        ["Minamata / Itai-Itai", "Mercury (Minamata) | Cadmium (Itai-Itai) | Arsenic (Blackfoot)"]
      ]
    },
    refs: [{ title: "UGC NET Paper 1 Official Syllabus", url: "https://www.ugcnetonline.in/syllabus-new.php" }]
  },
  "Unit X: Higher Education System": {
    summary: "Covers Ancient Indian Universities (Takshashila, Nalanda, Vikramshila, Vallabhi), Pre/Post-Independence Commissions (Macaulay, Wood's Despatch, Radhakrishnan, Kothari), NEP 2020, UGC/AICTE/NAAC/NIRF, and Constitutional Polity.",
    formulas: [
      "NEP 2020: 5+3+3+4 school structure | 50% GER in Higher Education by 2035 | HECI (4 verticals: NHERC, NAC, HEGC, GEC)",
      "Commissions: Wood's Despatch (1854, Magna Carta) → Radhakrishnan (1948, UGC) → Mudaliar (1952) → Kothari (1964–66, 6% GDP)",
      "Regulatory Bodies: UGC (1956, Univs) | AICTE (Tech) | NCTE (Teacher Ed) | NAAC (Accreditation, CGPA) | NIRF (Rankings)",
      "Ancient Seats: Takshashila (Gandhara, Chanakya/Panini) | Nalanda (Bihar, Kumaragupta I) | Vikramshila (Dharmapala)"
    ],
    refs: [{ title: "UGC NET Paper 1 Official Syllabus", url: "https://www.ugcnetonline.in/syllabus-new.php" }]
  }
};
