import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const PROJECT_ROOT = process.cwd();
const WIKI_DIR = path.join(PROJECT_ROOT, "wiki");
const UA_DIR = path.join(PROJECT_ROOT, ".ua");
const INTERMEDIATE_DIR = path.join(UA_DIR, "intermediate");
const PUBLIC_DIR = path.join(PROJECT_ROOT, "public");

const UA_PARSER = path.resolve(
  PROJECT_ROOT,
  "../Understand-Anything/understand-anything-plugin/skills/understand-knowledge/parse-knowledge-base.py",
);
const UA_MERGER = path.resolve(
  PROJECT_ROOT,
  "../Understand-Anything/understand-anything-plugin/skills/understand-knowledge/merge-knowledge-graph.py",
);

fs.mkdirSync(INTERMEDIATE_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_DIR, { recursive: true });

// Step 1: Run Understand-Anything's Karpathy wiki parser on wiki/
if (fs.existsSync(UA_PARSER)) {
  execFileSync("python", [UA_PARSER, PROJECT_ROOT], { stdio: "inherit" });
} else {
  throw new Error(`Understand-Anything parser not found at ${UA_PARSER}`);
}

// Step 2: Generate enriched concept entities, relationships, and tour batch
// compatible with Understand-Anything's merge-knowledge-graph.py
const analysisBatch = {
  nodes: [
    {
      id: "entity:dna",
      type: "entity",
      name: "DNA (Double Helix)",
      summary: "Two-stranded chemical molecule storing instructions with A-T and G-C base pairs.",
      tags: ["blueprint", "double-helix", "A-T", "G-C"],
      complexity: "simple",
    },
    {
      id: "entity:mrna",
      type: "entity",
      name: "mRNA Messenger",
      summary: "Disposable single-strand copy of one gene sent from the nucleus to ribosomes.",
      tags: ["transcription", "codon", "messenger"],
      complexity: "simple",
    },
    {
      id: "entity:ribosome",
      type: "entity",
      name: "Ribosome",
      summary: "Protein-printing nanomachine that translates mRNA codons into amino acid chains.",
      tags: ["translation", "protein", "organelle"],
      complexity: "simple",
    },
    {
      id: "entity:histone",
      type: "entity",
      name: "Histone Spools",
      summary: "Protein bobbins that wrap 2 meters of DNA into compact nucleosomes.",
      tags: ["packaging", "nucleosome", "chromatin"],
      complexity: "moderate",
    },
    {
      id: "entity:crispr-cas9",
      type: "entity",
      name: "CRISPR-Cas9",
      summary: "Programmable Guide RNA + Cas9 molecular scissors targeting DNA beside a PAM tag.",
      tags: ["gene-editing", "gRNA", "PAM", "DSB"],
      complexity: "complex",
    },
    {
      id: "entity:restriction-ligase",
      type: "entity",
      name: "Restriction Enzyme & Ligase",
      summary: "Classic molecular scissors (EcoRI) and glue (DNA ligase) for cut-and-paste DNA.",
      tags: ["sticky-ends", "cloning", "cut-paste"],
      complexity: "moderate",
    },
    {
      id: "entity:plasmid",
      type: "entity",
      name: "Bacterial Plasmid",
      summary: "Circular DNA ring replicating independently inside bacteria — core biotech vector.",
      tags: ["vector", "rDNA", "transformation"],
      complexity: "moderate",
    },
    {
      id: "entity:crossing-over",
      type: "entity",
      name: "Meiotic Crossing Over",
      summary: "Natural homologous recombination shuffling parent chromosomes in egg/sperm cells.",
      tags: ["meiosis", "variation", "natural"],
      complexity: "moderate",
    },
    {
      id: "entity:insulin",
      type: "entity",
      name: "Recombinant Insulin",
      summary: "Human insulin manufactured inside engineered bacteria/yeast for diabetes care.",
      tags: ["medicine", "humulin", "bio-factory"],
      complexity: "simple",
    },
    {
      id: "entity:golden-rice",
      type: "entity",
      name: "Golden Rice & Bt Crops",
      summary: "Engineered crops fighting Vitamin A deficiency and reducing chemical pesticide sprays.",
      tags: ["agriculture", "nutrition", "pest-shield"],
      complexity: "simple",
    },
    {
      id: "entity:gfp",
      type: "entity",
      name: "GFP Glow Marker",
      summary: "Jellyfish fluorescent protein turning live cellular gene activity visibly green.",
      tags: ["research", "fluorescence", "biosensor"],
      complexity: "simple",
    },
    {
      id: "claim:universal-code",
      type: "claim",
      name: "Universal Genetic Code",
      summary: "Bacteria, plants, jellyfish, and humans share the same A-T-G-C codon language.",
      tags: ["core-principle", "biotech"],
      complexity: "simple",
    },
  ],
  edges: [
    { source: "article:cells", target: "article:nucleus", type: "contains", direction: "forward", description: "Eukaryotic cells house a protective nucleus vault", weight: 0.95 },
    { source: "article:nucleus", target: "article:chromosomes", type: "contains", direction: "forward", description: "Nucleus safely organizes chromatin and chromosomes", weight: 0.95 },
    { source: "article:chromosomes", target: "article:genes", type: "contains", direction: "forward", description: "Chromosomes hold hundreds to thousands of gene recipes", weight: 0.95 },
    { source: "article:genes", target: "article:genetic-modification", type: "builds_on", direction: "forward", description: "Understanding gene parts makes targeted editing possible", weight: 0.9 },
    { source: "article:genetic-modification", target: "article:how-we-modify-genes", type: "builds_on", direction: "forward", description: "Implemented using CRISPR-Cas9, restriction enzymes, and vectors", weight: 0.95 },
    { source: "article:how-we-modify-genes", target: "article:genetic-recombination", type: "related", direction: "bidirectional", description: "Both rely on cutting, pairing, and sealing DNA strands", weight: 0.85 },
    { source: "article:genetic-recombination", target: "article:biotech-applications", type: "builds_on", direction: "forward", description: "Recombinant plasmids power bio-factories in medicine and crops", weight: 0.95 },
    { source: "article:how-we-modify-genes", target: "article:biotech-applications", type: "builds_on", direction: "forward", description: "CRISPR edits power therapies like sickle-cell treatment", weight: 0.9 },
    { source: "entity:dna", target: "article:genes", type: "exemplifies", direction: "forward", description: "Genes are functional segments along DNA", weight: 0.9 },
    { source: "entity:histone", target: "article:chromosomes", type: "builds_on", direction: "forward", description: "Histones coil DNA tightly into chromosomes", weight: 0.9 },
    { source: "entity:mrna", target: "article:nucleus", type: "transforms", direction: "forward", description: "Leaves nuclear pores carrying single-gene transcripts", weight: 0.85 },
    { source: "entity:mrna", target: "entity:ribosome", type: "calls", direction: "forward", description: "Ribosomes translate mRNA codons into proteins", weight: 0.9 },
    { source: "entity:crispr-cas9", target: "article:how-we-modify-genes", type: "exemplifies", direction: "forward", description: "Programmable Guide RNA + Cas9 editing complex", weight: 0.95 },
    { source: "entity:restriction-ligase", target: "article:how-we-modify-genes", type: "exemplifies", direction: "forward", description: "Sticky-end DNA cutting and backbone ligation", weight: 0.85 },
    { source: "entity:plasmid", target: "article:genetic-recombination", type: "exemplifies", direction: "forward", description: "Circular DNA carrier for recombinant genes", weight: 0.9 },
    { source: "entity:crossing-over", target: "article:genetic-recombination", type: "exemplifies", direction: "forward", description: "Natural chromosomal swap during meiosis", weight: 0.85 },
    { source: "entity:insulin", target: "article:biotech-applications", type: "exemplifies", direction: "forward", description: "First landmark recombinant medicine", weight: 0.9 },
    { source: "entity:golden-rice", target: "article:biotech-applications", type: "exemplifies", direction: "forward", description: "Agricultural biofortification and pest resistance", weight: 0.85 },
    { source: "entity:gfp", target: "article:biotech-applications", type: "exemplifies", direction: "forward", description: "Visual fluorescent reporter in live biology", weight: 0.85 },
    { source: "claim:universal-code", target: "article:genetic-modification", type: "cites", direction: "forward", description: "Explains why cross-species genes can be read by microbes", weight: 0.9 },
  ],
};

fs.writeFileSync(
  path.join(INTERMEDIATE_DIR, "analysis-batch-1.json"),
  JSON.stringify(analysisBatch, null, 2),
);

// Step 3: Run Understand-Anything's merger
if (fs.existsSync(UA_MERGER)) {
  execFileSync("python", [UA_MERGER, PROJECT_ROOT], { stdio: "inherit" });
} else {
  throw new Error(`Understand-Anything merger not found at ${UA_MERGER}`);
}

// Step 4: Polish assembled graph with clear project metadata and ordered 8-step tour
const assembledPath = path.join(INTERMEDIATE_DIR, "assembled-graph.json");
const graph = JSON.parse(fs.readFileSync(assembledPath, "utf-8"));

graph.project = {
  name: "BioScope — Biotech From Zero",
  languages: ["Biology", "Biotechnology", "Genetics"],
  frameworks: ["Understand-Anything", "Three.js", "React Flow"],
  description: "Interactive beginner-friendly biotechnology notes, 3D variable labs, and connected concept graph.",
  analyzedAt: new Date().toISOString(),
  gitCommitHash: "",
};

// Map concise zero-to-one tour sequence
const tourDefinitions = [
  {
    order: 1,
    title: "1. Cells — The Living Rooms",
    description: "Start at zero: every organism is built from microscopic cells. Compare open-plan bacteria (prokaryotes) with compartmentalized human/plant cells (eukaryotes).",
    nodeIds: ["article:cells", "entity:ribosome"],
    languageLesson: "Keywords: Cell, Cell Membrane, Cytoplasm, Prokaryote, Eukaryote, Ribosome.",
  },
  {
    order: 2,
    title: "2. Nucleus — The Blueprint Vault",
    description: "Inside eukaryotic cells, fragile master DNA stays safely inside the nuclear envelope while disposable mRNA copies exit through nuclear pores.",
    nodeIds: ["article:nucleus", "entity:mrna"],
    languageLesson: "Keywords: Nucleus, Nuclear Envelope, Nuclear Pore, Nucleolus, mRNA.",
  },
  {
    order: 3,
    title: "3. Chromosomes — Spooled DNA Books",
    description: "Roughly 2 meters of DNA fit inside a 6-micrometer nucleus by wrapping tightly around histone spools into 46 organized chromosomes.",
    nodeIds: ["article:chromosomes", "entity:histone", "entity:dna"],
    languageLesson: "Keywords: DNA, Histone, Chromatin, Chromosome, Centromere, Locus.",
  },
  {
    order: 4,
    title: "4. Genes — Recipes Written in A-T-G-C",
    description: "Each gene is a DNA recipe read in 3-letter codons. Transcription copies DNA to mRNA, and translation turns mRNA into functional proteins.",
    nodeIds: ["article:genes", "entity:dna", "entity:mrna", "entity:ribosome"],
    languageLesson: "Keywords: Gene, Base Pair, Codon, Promoter, Transcription, Translation.",
  },
  {
    order: 5,
    title: "5. Genetic Modification — Purposeful Editing",
    description: "Because all life shares the same genetic alphabet, scientists can directly switch off faulty genes or add helpful new recipes.",
    nodeIds: ["article:genetic-modification", "claim:universal-code"],
    languageLesson: "Keywords: Genetic Modification, GMO, Gene Knockout, Transgenic, Gene Expression.",
  },
  {
    order: 6,
    title: "6. How We Modify Genes — CRISPR & Scissors",
    description: "Meet the toolkit: Restriction Enzymes + Ligase cut and glue DNA; CRISPR-Cas9 uses Guide RNA GPS and a PAM tag to edit exact DNA letters.",
    nodeIds: ["article:how-we-modify-genes", "entity:crispr-cas9", "entity:restriction-ligase"],
    languageLesson: "Keywords: Restriction Enzyme, DNA Ligase, CRISPR-Cas9, Guide RNA, PAM, NHEJ, HDR, Vector.",
  },
  {
    order: 7,
    title: "7. Genetic Recombination — Mixing DNA",
    description: "Nature shuffles chromosomes during meiosis (crossing over), while scientists splice genes into bacterial plasmids to build recombinant DNA.",
    nodeIds: ["article:genetic-recombination", "entity:plasmid", "entity:crossing-over"],
    languageLesson: "Keywords: Genetic Recombination, Crossing Over, Recombinant DNA, Plasmid, Transformation.",
  },
  {
    order: 8,
    title: "8. Real-World Biotech Superpowers",
    description: "See how edited cells produce human insulin, treat sickle cell disease, boost vitamin A in Golden Rice, glow green with GFP, and clean pollutants.",
    nodeIds: ["article:biotech-applications", "entity:insulin", "entity:golden-rice", "entity:gfp"],
    languageLesson: "Keywords: Recombinant Insulin, CAR-T, Golden Rice, Bt Crops, GFP, Bioremediation.",
  },
];

const existingIds = new Set(graph.nodes.map((n) => n.id));
graph.tour = tourDefinitions.map((step) => ({
  ...step,
  nodeIds: step.nodeIds.filter((id) => existingIds.has(id)),
}));

// Filter dangling edges cleanly
graph.edges = graph.edges.filter((e) => existingIds.has(e.source) && existingIds.has(e.target));

// Ensure clean, accurate layer membership matching our 4 Biotech Curriculum pillars
const cleanLayers = [
  {
    id: "layer:cellular-foundations",
    name: "Cellular Foundations",
    description: "Cells, nucleus vault, nuclear pores, mRNA export, and ribosomes.",
    nodeIds: ["article:cells", "article:nucleus", "topic:cellular-foundations", "entity:mrna", "entity:ribosome"],
  },
  {
    id: "layer:genetic-blueprint",
    name: "Genetic Blueprint",
    description: "DNA double helix, histone spools, chromosomes, and genes.",
    nodeIds: ["article:chromosomes", "article:genes", "topic:genetic-blueprint", "entity:dna", "entity:histone"],
  },
  {
    id: "layer:engineering-dna",
    name: "Engineering DNA",
    description: "Genetic modification, CRISPR-Cas9, restriction enzymes, plasmids, and recombination.",
    nodeIds: [
      "article:genetic-modification",
      "article:how-we-modify-genes",
      "article:genetic-recombination",
      "topic:engineering-dna",
      "entity:crispr-cas9",
      "entity:restriction-ligase",
      "entity:plasmid",
      "entity:crossing-over",
      "claim:universal-code",
    ],
  },
  {
    id: "layer:real-world-impact",
    name: "Real-World Impact",
    description: "Recombinant insulin, Golden Rice, Bt crops, GFP glow, and bioremediation.",
    nodeIds: ["article:biotech-applications", "topic:real-world-impact", "entity:insulin", "entity:golden-rice", "entity:gfp"],
  },
];

// Clean raw wikilink & markdown formatting from node summaries for crisp UI cards
graph.nodes = graph.nodes.map((node) => ({
  ...node,
  summary: String(node.summary || "")
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .trim(),
}));

// Ensure all multi-word topic nodes stay connected via categorized_under edges
const extraCategoryEdges = [
  { source: "article:genetic-modification", target: "topic:engineering-dna" },
  { source: "article:how-we-modify-genes", target: "topic:engineering-dna" },
  { source: "article:genetic-recombination", target: "topic:engineering-dna" },
  { source: "article:biotech-applications", target: "topic:real-world-impact" },
];
for (const link of extraCategoryEdges) {
  if (
    existingIds.has(link.source) &&
    existingIds.has(link.target) &&
    !graph.edges.some(
      (e) => e.source === link.source && e.target === link.target && e.type === "categorized_under",
    )
  ) {
    graph.edges.push({
      source: link.source,
      target: link.target,
      type: "categorized_under",
      direction: "forward",
      weight: 0.6,
    });
  }
}

graph.layers = cleanLayers.map((layer) => ({
  ...layer,
  nodeIds: layer.nodeIds.filter((id) => existingIds.has(id)),
}));

const finalJson = JSON.stringify(graph, null, 2);
fs.writeFileSync(path.join(UA_DIR, "knowledge-graph.json"), finalJson);
fs.writeFileSync(path.join(PUBLIC_DIR, "knowledge-graph.json"), finalJson);
fs.writeFileSync(
  path.join(UA_DIR, "meta.json"),
  JSON.stringify(
    {
      lastAnalyzedAt: new Date().toISOString(),
      gitCommitHash: "",
      version: "1.0.0",
      analyzedFiles: fs.readdirSync(WIKI_DIR).filter((f) => f.endsWith(".md")).length,
    },
    null,
    2,
  ),
);

fs.rmSync(INTERMEDIATE_DIR, { recursive: true, force: true });
console.log(
  `Built .ua/knowledge-graph.json (${graph.nodes.length} nodes, ${graph.edges.length} edges, ${graph.layers.length} layers, ${graph.tour.length} tour steps)`,
);
