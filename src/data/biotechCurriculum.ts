import type { BiotechConcept, ConceptId, LabVariables } from "../types/biotech";

export const DEFAULT_LAB_VARIABLES: LabVariables = {
  cellType: "eukaryote",
  cutawayPercent: 38,
  mrnaRate: 1.3,
  cellFocus: "whole",

  packingStage: 0,
  gcContent: 46,
  transcriptionActive: false,
  highlightGene: true,

  editTool: "crispr",
  guideMatch: 100,
  pamPresent: true,
  repairPathway: "intact",

  recombMode: "plasmid",
  cargoType: "insulin",
  plasmidCopies: 15,
  promoterStrength: 70,
  crossoverPoint: 52,
};

export const BIOTECH_CONCEPTS: BiotechConcept[] = [
  {
    id: "cells",
    order: 1,
    graphNodeId: "article:cells",
    layerName: "Cellular Foundations",
    accentColor: "emerald",
    title: "Cells",
    subtitle: "The living tiny rooms behind every organism",
    startFromZero:
      "Imagine every living thing — a bacterium, a mango tree, or your friend — as a LEGO city made of microscopic living bricks called cells. Each cell eats fuel, builds parts, senses its surroundings, and splits to make new cells.",
    analogyTitle: "Everyday Analogy: A Self-Contained Food Truck vs. a Multi-Room Restaurant",
    analogyText:
      "A bacterial cell (prokaryote) is like a compact food truck: everything happens in one open room. A human or plant cell (eukaryote) is a multi-room restaurant with a locked manager's office (the nucleus), power generators (mitochondria), and protein kitchens (ribosomes).",
    keyTakeaways: [
      "Cells are the smallest units that count as truly alive.",
      "Prokaryotes (like E. coli bacteria) have NO nucleus — their DNA floats in a central zone plus small bonus DNA rings called plasmids.",
      "Eukaryotes (humans, plants, fungi) have specialized compartments called organelles, including a protective nucleus.",
      "Every cell needs ribosomes to print proteins from genetic instructions.",
    ],
    keywords: [
      {
        term: "Cell",
        tag: "Unit of Life",
        plainMeaning: "The smallest living building block that can survive, use energy, and reproduce.",
        roleInConcept: "All biology and biotechnology works by reading or tuning what happens inside cells.",
      },
      {
        term: "Cell Membrane",
        tag: "Outer Security Door",
        plainMeaning: "A flexible double layer of oily molecules (phospholipids) wrapping the cell.",
        roleInConcept: "Keeps valuable inner molecules inside while selectively letting food in and waste out.",
      },
      {
        term: "Cytoplasm",
        tag: "Cell Jelly",
        plainMeaning: "The water-rich, gel-like interior filling the cell.",
        roleInConcept: "Holds molecules and enzymes so chemical reactions can collide and run.",
      },
      {
        term: "Prokaryote",
        tag: "No-Nucleus Cell",
        plainMeaning: "A simple single-celled organism (like bacteria) without internal membrane rooms.",
        roleInConcept: "Fast-growing biotech workhorses (especially E. coli) used to manufacture medicines.",
      },
      {
        term: "Eukaryote",
        tag: "Vaulted Cell",
        plainMeaning: "A complex cell with a nucleus and specialized mini-organs (organelles).",
        roleInConcept: "Includes all human, animal, plant, and yeast cells.",
      },
      {
        term: "Ribosome",
        tag: "Protein Printer",
        plainMeaning: "A tiny molecular machine that reads genetic notes and links amino acids into proteins.",
        roleInConcept: "Found in BOTH prokaryotes and eukaryotes — without ribosomes, DNA recipes stay unread.",
      },
    ],
    funFact:
      "An adult human body is built from roughly 30–37 trillion human cells — plus trillions of friendly bacterial cells living peacefully in your gut!",
    quickCheck: {
      statement: "True or Myth: All bacteria have a membrane-wrapped nucleus just like human cells.",
      isTrue: false,
      explanation:
        "Myth! Bacteria are prokaryotes, meaning they do NOT have a nucleus. Their DNA sits in an open region called the nucleoid alongside small circular plasmids.",
    },
    labScene: "cell-nucleus",
    labTitle: "3D Cell Architecture Explorer",
    labHint: "Switch Eukaryote vs Prokaryote and drag Cutaway to peek inside the cell membrane.",
    presetVariables: {
      cellType: "eukaryote",
      cutawayPercent: 35,
      mrnaRate: 1.2,
      cellFocus: "whole",
    },
  },
  {
    id: "nucleus",
    order: 2,
    graphNodeId: "article:nucleus",
    layerName: "Cellular Foundations",
    accentColor: "gold",
    title: "Nucleus",
    subtitle: "The locked master blueprint vault",
    startFromZero:
      "In human and plant cells, the master DNA instruction book is too precious to leave lying around on the factory floor. So the cell locks it inside a double-walled sphere called the nucleus — and only mails out temporary photocopies (mRNA).",
    analogyTitle: "Everyday Analogy: Rare-Book Vault + Sticky-Note Copies",
    analogyText:
      "You never let messy kitchen chefs take the museum's one priceless master cookbook over a hot stove. Instead, you photocopy one page (mRNA) and slide it through the mail slot (nuclear pore) to the kitchen (ribosomes).",
    keyTakeaways: [
      "The nucleus sits inside eukaryotic cells and averages 5–10 micrometers wide.",
      "Its double wall (nuclear envelope) protects DNA from stray enzymes in the cytoplasm.",
      "Thousands of nuclear pores act like smart turnstiles, letting mRNA copies out.",
      "Inside the nucleus sits a dense dark spot called the nucleolus, where ribosome parts are built.",
    ],
    keywords: [
      {
        term: "Nucleus",
        tag: "Control Vault",
        plainMeaning: "The membrane-wrapped compartment in eukaryotes that stores and protects DNA.",
        roleInConcept: "Separates DNA storage (inside) from protein printing (outside in the cytoplasm).",
      },
      {
        term: "Nuclear Envelope",
        tag: "Double Shield",
        plainMeaning: "A two-layer lipid wall wrapping around the nucleus.",
        roleInConcept: "Physical barrier keeping master DNA safe from cellular wear and tear.",
      },
      {
        term: "Nuclear Pore",
        tag: "Protein Turnstile",
        plainMeaning: "Ring-shaped protein tunnels embedded in the nuclear envelope.",
        roleInConcept: "Exports mRNA messages out and imports helper proteins in.",
      },
      {
        term: "Nucleolus",
        tag: "Printer Factory",
        plainMeaning: "A dense inner core inside the nucleus (not wrapped in its own membrane).",
        roleInConcept: "Assembles rRNA and proteins into ribosome subunits before shipping them out.",
      },
      {
        term: "mRNA (Messenger RNA)",
        tag: "Disposable Note",
        plainMeaning: "A temporary single-strand copy of one gene's recipe.",
        roleInConcept: "Carries instructions safely from the nucleus to ribosomes in the cytoplasm.",
      },
    ],
    funFact:
      "Red blood cells in humans actually eject their nucleus as they mature so they can pack in more oxygen-carrying hemoglobin!",
    quickCheck: {
      statement: "True or Myth: Master DNA leaves the nucleus through nuclear pores every time a protein is needed.",
      isTrue: false,
      explanation:
        "Myth! Master DNA stays safely inside the nucleus. The cell transcribes a temporary mRNA copy that exits through nuclear pores to reach ribosomes.",
    },
    labScene: "cell-nucleus",
    labTitle: "3D Nucleus Vault & mRNA Export",
    labHint: "Increase Gene Activity to watch glowing cyan mRNA messengers stream out of nuclear pores.",
    presetVariables: {
      cellType: "eukaryote",
      cutawayPercent: 72,
      mrnaRate: 2.2,
      cellFocus: "nucleus",
    },
  },
  {
    id: "chromosomes",
    order: 3,
    graphNodeId: "article:chromosomes",
    layerName: "Genetic Blueprint",
    accentColor: "gold",
    title: "Chromosomes",
    subtitle: "How 2 meters of DNA pack into a microscopic nucleus",
    startFromZero:
      "If you gently unspooled all the DNA inside just ONE of your cells, it would stretch about 2 meters (6.5 feet) long — yet it fits inside a nucleus 10 times thinner than a human hair! Cells pull off this origami trick by winding DNA around protein spools into chromosomes.",
    analogyTitle: "Everyday Analogy: Thread Bobbins Packed Into 46 Volumes",
    analogyText:
      "Imagine stuffing 2 meters of ultra-thin sewing thread into a grain of sand without knots. You wrap the thread around little bobbins (histones), twist the bobbins into thick yarn (chromatin), and neatly organize the library into 46 numbered volumes (chromosomes).",
    keyTakeaways: [
      "Human body cells normally have 46 chromosomes arranged in 23 matched pairs (one from each biological parent).",
      "DNA wraps ~1.65 turns around clusters of 8 histone proteins to form beads called nucleosomes.",
      "When a cell isn't dividing, chromosomes loosen into chromatin so genes are easy to read.",
      "Right before division, duplicated sister chromatids pinch at a centromere into the classic X-shape.",
    ],
    keywords: [
      {
        term: "DNA",
        tag: "Deoxyribonucleic Acid",
        plainMeaning: "A twisted double-ladder molecule storing biological instructions using A, T, G, C.",
        roleInConcept: "Each chromosome is essentially one continuous, super-long DNA molecule plus proteins.",
      },
      {
        term: "Histone",
        tag: "DNA Bobbin",
        plainMeaning: "Spool-shaped proteins that DNA coils around so it doesn't tangle.",
        roleInConcept: "Compacts DNA and helps control whether nearby genes are tucked away or open to read.",
      },
      {
        term: "Chromatin",
        tag: "Working Fiber",
        plainMeaning: "The loosely wound mix of DNA and histones during everyday cell life.",
        roleInConcept: "Looser chromatin lets enzymes slide in and read active genes.",
      },
      {
        term: "Chromosome",
        tag: "Organized Package",
        plainMeaning: "A complete condensed DNA structure holding hundreds or thousands of genes.",
        roleInConcept: "Ensures every new daughter cell receives an exact copy during cell division.",
      },
      {
        term: "Centromere",
        tag: "Pinched Waist",
        plainMeaning: "The narrow junction holding two identical copied sister chromatids together.",
        roleInConcept: "Cell machinery grabs the centromere to pull copies evenly into two new cells.",
      },
      {
        term: "Locus",
        tag: "Gene Address",
        plainMeaning: "The exact physical spot where a specific gene sits on a chromosome.",
        roleInConcept: "Lets geneticists pinpoint traits and guide CRISPR editors to the right coordinate.",
      },
    ],
    funFact:
      "Chromosome count isn't tied to intelligence: humans have 46, potatoes have 48, dogs have 78, and the fern Ophioglossum reticulatum has over 1,200!",
    quickCheck: {
      statement: "True or Myth: Chromosomes always look like tight X-shapes floating around inside every resting cell.",
      isTrue: false,
      explanation:
        "Myth! The iconic X-shape only appears briefly right before a cell divides (after DNA duplicates). During everyday life, DNA stays loosened as chromatin so genes can be read.",
    },
    labScene: "dna-chromosome",
    labTitle: "3D DNA-to-Chromosome Packing Scale",
    labHint: "Slide Packing Stage from 2 nm Double Helix all the way to the 1,400 nm X-Chromosome!",
    presetVariables: {
      packingStage: 3,
      gcContent: 46,
      transcriptionActive: false,
      highlightGene: true,
    },
  },
  {
    id: "genes",
    order: 4,
    graphNodeId: "article:genes",
    layerName: "Genetic Blueprint",
    accentColor: "cyan",
    title: "Genes",
    subtitle: "Individual DNA recipes read three letters at a time",
    startFromZero:
      "If a chromosome is a full cookbook, a gene is ONE single recipe inside it — like 'how to make lactase to digest milk' or 'how to build eye pigment.' Every gene is written with just four chemical letters: A, T, G, and C.",
    analogyTitle: "Everyday Analogy: 3-Letter Recipe Words + On/Off Dimmer Switch",
    analogyText:
      "A pairs only with T, and G pairs only with C (two matching puzzle rails). Every 3 letters form one 'codon' word naming an ingredient (an amino acid). Just ahead of the recipe sits a 'promoter' dimmer switch deciding how loudly the kitchen reads it.",
    keyTakeaways: [
      "Base-pair rule: A bonds with T (2 hydrogen bonds); G bonds with C (3 hydrogen bonds — stronger!).",
      "A promoter switch starts reading; a coding stretch lists 3-letter codons; a terminator says STOP.",
      "Step 1 (Transcription): RNA polymerase copies the DNA gene into mRNA (replacing T with U).",
      "Step 2 (Translation): Ribosomes read mRNA codons to link amino acids into a 3D protein.",
    ],
    keywords: [
      {
        term: "Gene",
        tag: "One DNA Recipe",
        plainMeaning: "A specific stretch of DNA holding the code to build a protein or functional RNA.",
        roleInConcept: "The basic functional unit of heredity passed from parents to offspring.",
      },
      {
        term: "Base Pair (A-T / G-C)",
        tag: "Complementary Rungs",
        plainMeaning: "Paired chemical bases connecting the two sides of the DNA ladder (A-T and G-C).",
        roleInConcept: "Knowing one side automatically reveals the partner strand — enabling copying and repair.",
      },
      {
        term: "Codon",
        tag: "3-Letter Word",
        plainMeaning: "A triplet of DNA/mRNA letters (like AUG) encoding one amino acid or a Stop signal.",
        roleInConcept: "Translates 4 chemical letters into the 20 amino acid building blocks of proteins.",
      },
      {
        term: "Promoter",
        tag: "Gene ON Switch",
        plainMeaning: "A DNA control strip right before a gene where reading enzymes dock.",
        roleInConcept: "Biotech engineers swap promoters to dial protein production up or down.",
      },
      {
        term: "Transcription",
        tag: "DNA -> mRNA",
        plainMeaning: "Copying a DNA gene into a portable single-stranded mRNA note.",
        roleInConcept: "First half of the Central Dogma; takes place in the nucleus of eukaryotes.",
      },
      {
        term: "Translation",
        tag: "mRNA -> Protein",
        plainMeaning: "Reading mRNA codons at a ribosome to string amino acids into a protein.",
        roleInConcept: "Turns written code into physical machines (enzymes, antibodies, pigments).",
      },
    ],
    funFact:
      "You share roughly 60% of your genes with a banana! That's because ancient housekeeping jobs — like copying DNA and burning sugar for energy — work almost identically across life.",
    quickCheck: {
      statement: "True or Myth: G-C base pairs hold together slightly more strongly than A-T base pairs.",
      isTrue: true,
      explanation:
        "True! G and C link with 3 hydrogen bonds, whereas A and T link with 2 hydrogen bonds. DNA high in G-C requires a higher temperature to unzip.",
    },
    labScene: "dna-chromosome",
    labTitle: "3D DNA Helix & Transcription Lab",
    labHint: "Adjust GC Content (%) to watch 3-bond G-C rungs change thermal stability, and toggle Transcribe Gene!",
    presetVariables: {
      packingStage: 0,
      gcContent: 58,
      transcriptionActive: true,
      highlightGene: true,
    },
  },
  {
    id: "genetic-modification",
    order: 5,
    graphNodeId: "article:genetic-modification",
    layerName: "Engineering DNA",
    accentColor: "emerald",
    title: "Genetic Modification",
    subtitle: "Why we can edit traits across living cells",
    startFromZero:
      "For 10,000 years, humans changed crops and pets slowly by breeding lucky individuals together. Genetic modification lets scientists directly edit a known gene — turning off a broken recipe, tweaking its dial, or borrowing a helpful recipe from another species.",
    analogyTitle: "Everyday Analogy: Editing One Line of Software vs. Shuffling Whole Hard Drives",
    analogyText:
      "Traditional breeding mixes two whole recipe books blindly and hopes the cake tastes better. Genetic modification opens the exact page, fixes a single misspelled ingredient, or drops in one proven plug-in function.",
    keyTakeaways: [
      "All living organisms use the exact same A-T-G-C codon language — the Universal Genetic Code.",
      "Modifications can silence a harmful gene (knockout), fix a typo (correction), or add a trait (transgenic).",
      "Only the targeted trait changes when done carefully, unlike crossing thousands of unknown genes.",
      "Controlled by promoters, scientists can choose WHEN and WHERE a modified gene turns on.",
    ],
    keywords: [
      {
        term: "Genetic Modification",
        tag: "Direct DNA Editing",
        plainMeaning: "Intentionally changing DNA inside cells using molecular biotechnology tools.",
        roleInConcept: "Allows precise improvements without waiting decades of cross-breeding.",
      },
      {
        term: "GMO",
        tag: "Genetically Modified Organism",
        plainMeaning: "Any microbe, plant, or animal whose genome has been purposefully altered in a lab.",
        roleInConcept: "Includes insulin-making bacteria, vitamin-enriched crops, and research mice.",
      },
      {
        term: "Gene Knockout",
        tag: "Switch OFF",
        plainMeaning: "Disabling a specific gene so the cell stops making its protein.",
        roleInConcept: "Helps researchers discover what a gene does or silence disease-causing signals.",
      },
      {
        term: "Transgenic",
        tag: "Borrowed Gene",
        plainMeaning: "An organism carrying a working gene transferred from another species.",
        roleInConcept: "Works because bacteria, plants, and humans read the same genetic code.",
      },
      {
        term: "Gene Expression",
        tag: "Recipe Output",
        plainMeaning: "How actively a gene is being transcribed into mRNA and translated into protein.",
        roleInConcept: "Modifying DNA often means tuning gene expression, not just adding new genes.",
      },
    ],
    funFact:
      "Every sweet orange, seedless watermelon, and broccoli you eat was already shaped by centuries of human breeding — modern gene editing simply lets us make pinpoint edits in one generation.",
    quickCheck: {
      statement: "True or Myth: Bacteria cannot read a human gene because human DNA uses completely different chemical letters.",
      isTrue: false,
      explanation:
        "Myth! Human and bacterial DNA use the exact same four letters (A, T, G, C) and virtually identical codons — that's why bacteria can manufacture real human insulin!",
    },
    labScene: "crispr-edit",
    labTitle: "3D Targeted Gene Edit Preview",
    labHint: "Compare Repair Pathways: NHEJ switches a gene OFF (knockout), while HDR pastes a new trait IN!",
    presetVariables: {
      editTool: "crispr",
      guideMatch: 100,
      pamPresent: true,
      repairPathway: "hdr",
    },
  },
  {
    id: "how-we-modify-genes",
    order: 6,
    graphNodeId: "article:how-we-modify-genes",
    layerName: "Engineering DNA",
    accentColor: "coral",
    title: "How We Modify Genes",
    subtitle: "Molecular scissors, CRISPR GPS, and delivery trucks",
    startFromZero:
      "DNA is only 2 nanometers wide — way too tiny for metal tweezers! Instead, scientists borrowed real microscopic tools that bacteria invented to fight viruses: restriction enzymes (fixed scissors), DNA ligase (glue), and CRISPR-Cas9 (programmable GPS + scissors).",
    analogyTitle: "Everyday Analogy: Find-and-Replace With Programmable GPS Scissors",
    analogyText:
      "Old restriction enzymes only cut at one preset word (like cutting every time they see 'GAATTC'). CRISPR-Cas9 is like typing ANY 20-letter search phrase into Guide RNA GPS: Cas9 scans along DNA, checks for a tiny 'NGG' parking tag (PAM), snips cleanly, and lets the cell heal.",
    keyTakeaways: [
      "Restriction enzymes (e.g., EcoRI) cut specific short sequences leaving sticky overhangs; DNA ligase glues them.",
      "CRISPR-Cas9 pairs a custom Guide RNA (gRNA) with the Cas9 cutting enzyme.",
      "SpCas9 won't cut unless it sees a short PAM sequence (NGG) right beside the matching target.",
      "After the Double-Strand Break (DSB), cells repair via messy NHEJ (knockout) or template-guided HDR (exact edit).",
      "Vectors (plasmids, viral vectors, or electroporation pulses) deliver these tools inside cells.",
    ],
    keywords: [
      {
        term: "Restriction Enzyme",
        tag: "Fixed DNA Scissors",
        plainMeaning: "A bacterial enzyme that cuts DNA whenever it finds a specific short sequence.",
        roleInConcept: "Often leaves staggered 'sticky ends' that snap cleanly onto matching DNA pieces.",
      },
      {
        term: "DNA Ligase",
        tag: "Molecular Glue",
        plainMeaning: "An enzyme that seals breaks in the DNA sugar-phosphate backbone.",
        roleInConcept: "Stitches newly inserted genes permanently into a plasmid or chromosome.",
      },
      {
        term: "CRISPR-Cas9",
        tag: "Programmable Editor",
        plainMeaning: "A bacterial immune system repurposed to find and cut any chosen DNA spot.",
        roleInConcept: "Revolutionized biotech by making gene editing fast, cheap, and programmable.",
      },
      {
        term: "Guide RNA (gRNA)",
        tag: "Molecular GPS",
        plainMeaning: "A ~20-letter RNA address tag loaded into Cas9 to match the target DNA.",
        roleInConcept: "Changing the gRNA letters points Cas9 to a completely different gene.",
      },
      {
        term: "PAM Sequence",
        tag: "Landing Permit",
        plainMeaning: "A tiny 3-letter DNA marker (5'-NGG-3' for SpCas9) sitting right next to the target.",
        roleInConcept: "Cas9 checks PAM first so it doesn't accidentally slice its own CRISPR memory bank.",
      },
      {
        term: "NHEJ vs. HDR",
        tag: "Cell Repair Paths",
        plainMeaning: "NHEJ quickly glues broken ends (often causing knockout indels); HDR copies a donor template.",
        roleInConcept: "Scientists choose NHEJ to turn genes off, or supply a donor template for HDR inserts.",
      },
      {
        term: "Vector",
        tag: "DNA Delivery Truck",
        plainMeaning: "A carrier (circular plasmid, harmless engineered virus, or Agrobacterium) carrying DNA into cells.",
        roleInConcept: "Solves the challenge of getting large editing instructions past the cell membrane.",
      },
    ],
    funFact:
      "CRISPR wasn't invented in a high-tech lab from scratch — scientists noticed strange repeating patterns in yogurt-making bacteria defending themselves against attacking viruses!",
    quickCheck: {
      statement: "True or Myth: SpCas9 will cut any DNA that matches its Guide RNA, even if the PAM sequence (NGG) is missing.",
      isTrue: false,
      explanation:
        "Myth! Without the tiny PAM landing tag (like NGG) right next to the target, SpCas9 slides right past without cutting — try toggling PAM OFF in the 3D lab!",
    },
    labScene: "crispr-edit",
    labTitle: "3D CRISPR-Cas9 & Restriction Lab",
    labHint: "Drop Guide RNA Match below 100% or toggle PAM OFF to test specificity — then test Cut, NHEJ, and HDR!",
    presetVariables: {
      editTool: "crispr",
      guideMatch: 100,
      pamPresent: true,
      repairPathway: "cut",
    },
  },
  {
    id: "genetic-recombination",
    order: 7,
    graphNodeId: "article:genetic-recombination",
    layerName: "Engineering DNA",
    accentColor: "violet",
    title: "Genetic Recombination",
    subtitle: "Shuffling nature's deck and building recombinant DNA",
    startFromZero:
      "Genetic recombination simply means mixing DNA segments to create new combinations. Nature does it inside your body when making eggs or sperm (crossing over), and scientists use the same principle to splice human or plant genes into circular bacterial plasmids.",
    analogyTitle: "Everyday Analogy: Shuffling Two Matching Decks vs. Plugging a USB Drive Into Bacteria",
    analogyText:
      "Natural crossing over is like two identical cookbooks swapping Chapter 3 so every child gets a unique edition. Lab Recombinant DNA (rDNA) is like saving a new recipe onto a tiny circular USB drive (plasmid) and slipping it into bacteria so they run it automatically.",
    keyTakeaways: [
      "Natural Homologous Recombination (Crossing Over) swaps matching DNA segments during meiosis.",
      "Lab Recombinant DNA (rDNA) joins DNA from two organisms using restriction enzymes + DNA ligase.",
      "Plasmids replicate independently inside bacteria — great reusable factories for new genes.",
      "Transformation (heat shock or electroporation) helps bacteria absorb engineered plasmids.",
      "Selectable markers confirm which cells actually picked up the recombinant plasmid.",
    ],
    keywords: [
      {
        term: "Genetic Recombination",
        tag: "DNA Remixing",
        plainMeaning: "Breaking and rejoining DNA strands to form new combinations of genes.",
        roleInConcept: "Drives genetic diversity in nature and gene-splicing in biotechnology.",
      },
      {
        term: "Crossing Over",
        tag: "Natural Swap",
        plainMeaning: "Paired maternal and paternal chromosomes exchanging matching regions during meiosis.",
        roleInConcept: "Explains why siblings look related yet carry unique combinations of family traits.",
      },
      {
        term: "Recombinant DNA (rDNA)",
        tag: "Hybrid DNA",
        plainMeaning: "A single DNA molecule engineered by stitching sequences from two different sources.",
        roleInConcept: "Core foundation of insulin production, vaccines, and glowing research markers.",
      },
      {
        term: "Plasmid",
        tag: "Circular DNA Ring",
        plainMeaning: "A small ring of bacterial DNA separate from the main chromosome.",
        roleInConcept: "Carries an origin of replication, promoter, target gene, and selectable marker.",
      },
      {
        term: "Transformation",
        tag: "Plasmid Uptake",
        plainMeaning: "Getting bacteria to pull external plasmid rings inside through temporary pores.",
        roleInConcept: "Usually triggered with calcium + quick heat shock or brief electric pulses (electroporation).",
      },
      {
        term: "Selectable Marker",
        tag: "Success Tag",
        plainMeaning: "An extra gene on the plasmid that reveals which cells accepted the recombinant DNA.",
        roleInConcept: "Lets scientists separate the successfully transformed colonies from unchanged cells.",
      },
    ],
    funFact:
      "Bacteria naturally trade plasmids with neighbors in the wild — it's how microbes rapidly share helpful survival skills!",
    quickCheck: {
      statement: "True or Myth: Genetic recombination only happens in biotechnology labs with test tubes.",
      isTrue: false,
      explanation:
        "Myth! Crossing over during meiosis in plants and animals is natural genetic recombination happening constantly to generate healthy biological diversity.",
    },
    labScene: "recombinant-factory",
    labTitle: "3D Crossing Over & Plasmid Recombination",
    labHint: "Toggle between Natural Crossing Over (slide swap point!) and Lab Plasmid rDNA Bio-Factory.",
    presetVariables: {
      recombMode: "crossing-over",
      crossoverPoint: 52,
      cargoType: "gfp",
      plasmidCopies: 12,
      promoterStrength: 65,
    },
  },
  {
    id: "biotech-applications",
    order: 8,
    graphNodeId: "article:biotech-applications",
    layerName: "Real-World Impact",
    accentColor: "emerald",
    title: "Biotech Applications",
    subtitle: "How edited genes transform medicine, food, and the planet",
    startFromZero:
      "Once we can read genes, edit typos, and place recipes inside cellular factories, biology becomes a gentle, ultra-precise manufacturing partner. Today, engineered cells save millions of lives every single day.",
    analogyTitle: "Everyday Analogy: Turning Microscopic Cells Into Green Bio-Printers",
    analogyText:
      "Instead of grinding thousands of animal organs for one bottle of insulin or spraying broad pesticides across a whole farm, we hand microbes or crops exact genetic instructions so they make pure molecules cleanly on site.",
    keyTakeaways: [
      "Medicine: Recombinant insulin (Humulin) in bacteria/yeast, CAR-T cancer-hunting immune cells, and CRISPR sickle-cell therapies.",
      "Agriculture: Golden Rice produces beta-carotene (Vitamin A); Bt crops use a targeted bacterial Cry protein to cut chemical sprays.",
      "Food & Industry: Fermentation yeast produces rennet (chymosin) for vegetarian cheese and biodegradable plastics.",
      "Science & Environment: Jellyfish GFP illuminates living tissues; bioremediation microbes digest oil spills.",
    ],
    keywords: [
      {
        term: "Recombinant Insulin",
        tag: "Medicine Milestone",
        plainMeaning: "Human insulin manufactured cleanly by engineered E. coli or yeast.",
        roleInConcept: "Replaced cow/pig pancreas extraction in 1982 — safer, purer, and scalable worldwide.",
      },
      {
        term: "CAR-T Cell Therapy",
        tag: "Living Cancer Drug",
        plainMeaning: "A patient's immune T-cells engineered with a synthetic target receptor gene.",
        roleInConcept: "Trains the immune system to recognize and destroy specific blood-cancer cells.",
      },
      {
        term: "Golden Rice",
        tag: "Biofortified Crop",
        plainMeaning: "Rice engineered with two pathway genes to produce beta-carotene in the grain.",
        roleInConcept: "Helps combat Vitamin A deficiency where rice is the daily staple.",
      },
      {
        term: "Bt Crops",
        tag: "Built-In Pest Shield",
        plainMeaning: "Crops producing a safe soil-bacterial Cry protein lethal only to specific insect larvae.",
        roleInConcept: "Dramatically reduces broad-spectrum chemical insecticide spraying.",
      },
      {
        term: "GFP (Green Fluorescent Protein)",
        tag: "Cellular Flashlight",
        plainMeaning: "A glowing green protein originally isolated from bioluminescent jellyfish.",
        roleInConcept: "Wired next to other genes so researchers watch biology light up live under microscopes.",
      },
      {
        term: "Bioremediation",
        tag: "Eco-Cleanup",
        plainMeaning: "Using microbes to convert toxic spills, dyes, or plastics into harmless byproducts.",
        roleInConcept: "Turns metabolism into scalable environmental restoration.",
      },
    ],
    funFact:
      "The cheese in most pizzas today isn't curdled with calf stomach lining anymore — engineered yeast and fungi ferment pure chymosin enzyme identically, making it vegetarian-friendly!",
    quickCheck: {
      statement: "True or Myth: Jellyfish GFP glows inside bacteria because the bacterial ribosomes understand the jellyfish gene's codons.",
      isTrue: true,
      explanation:
        "True! Thanks to the Universal Genetic Code, bacteria translate the jellyfish GFP gene into the exact same glowing barrel-shaped protein!",
    },
    labScene: "recombinant-factory",
    labTitle: "3D Bio-Factory Output & Yield Lab",
    labHint: "Switch Cargo (Insulin, GFP Glow, Golden Rice, Bt Shield) and balance Copies vs Promoter Strength!",
    presetVariables: {
      recombMode: "plasmid",
      cargoType: "insulin",
      plasmidCopies: 18,
      promoterStrength: 72,
    },
  },
];

export const CONCEPT_MAP = new Map<ConceptId, BiotechConcept>(
  BIOTECH_CONCEPTS.map((c) => [c.id, c]),
);
