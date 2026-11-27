export type ConceptId =
  | "cells"
  | "nucleus"
  | "chromosomes"
  | "genes"
  | "genetic-modification"
  | "how-we-modify-genes"
  | "genetic-recombination"
  | "biotech-applications";

export type LabSceneId =
  | "cell-nucleus"
  | "dna-chromosome"
  | "crispr-edit"
  | "recombinant-factory";

export interface LabVariables {
  // Scene 1: Cell & Nucleus
  cellType: "eukaryote" | "prokaryote";
  cutawayPercent: number; // 0..100
  mrnaRate: number; // 0.2..3.0
  cellFocus: "whole" | "nucleus" | "ribosome";

  // Scene 2: DNA & Chromosomes
  packingStage: number; // 0=Double Helix (2nm), 1=Nucleosomes (11nm), 2=Chromatin (30nm), 3=Chromosome (1400nm)
  gcContent: number; // 20..80 (%)
  transcriptionActive: boolean;
  highlightGene: boolean;

  // Scene 3: CRISPR & Modification Tools
  editTool: "crispr" | "restriction";
  guideMatch: number; // 40..100 (%)
  pamPresent: boolean;
  repairPathway: "intact" | "cut" | "nhej" | "hdr";

  // Scene 4: Recombination & Biotech Factory
  recombMode: "plasmid" | "crossing-over";
  cargoType: "insulin" | "gfp" | "golden-rice" | "bt-crop";
  plasmidCopies: number; // 1..40
  promoterStrength: number; // 20..100
  crossoverPoint: number; // 20..80 (%)
}

export interface KeywordCard {
  term: string;
  tag: string;
  plainMeaning: string;
  roleInConcept: string;
}

export interface QuickCheck {
  statement: string;
  isTrue: boolean;
  explanation: string;
}

export interface BiotechConcept {
  id: ConceptId;
  order: number;
  graphNodeId: string;
  layerName: string;
  accentColor: "emerald" | "gold" | "cyan" | "coral" | "violet";
  title: string;
  subtitle: string;
  startFromZero: string;
  analogyTitle: string;
  analogyText: string;
  keyTakeaways: string[];
  keywords: KeywordCard[];
  funFact: string;
  quickCheck: QuickCheck;
  labScene: LabSceneId;
  labTitle: string;
  labHint: string;
  presetVariables: Partial<LabVariables>;
}

// Understand-Anything compatible Knowledge Graph Schema
export interface UAGraphNode {
  id: string;
  type: string;
  name: string;
  filePath?: string;
  summary: string;
  tags: string[];
  complexity: "simple" | "moderate" | "complex";
  knowledgeMeta?: {
    wikilinks?: string[];
    backlinks?: string[];
    category?: string;
    content?: string;
  };
}

export interface UAGraphEdge {
  source: string;
  target: string;
  type: string;
  direction: "forward" | "backward" | "bidirectional";
  description?: string;
  weight: number;
}

export interface UALayer {
  id: string;
  name: string;
  description: string;
  nodeIds: string[];
}

export interface UATourStep {
  order: number;
  title: string;
  description: string;
  nodeIds: string[];
  languageLesson?: string;
}

export interface UAKnowledgeGraph {
  version: string;
  kind?: "codebase" | "knowledge" | "design";
  project: {
    name: string;
    languages: string[];
    frameworks: string[];
    description: string;
    analyzedAt: string;
    gitCommitHash: string;
  };
  nodes: UAGraphNode[];
  edges: UAGraphEdge[];
  layers: UALayer[];
  tour: UATourStep[];
}
