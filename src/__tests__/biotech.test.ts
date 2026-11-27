import { describe, expect, it } from "vitest";
import graphJson from "../../.ua/knowledge-graph.json";
import { BIOTECH_CONCEPTS, DEFAULT_LAB_VARIABLES } from "../data/biotechCurriculum";
import { encodeTextToDna } from "../data/codonTable";
import { getLabTelemetry } from "../three/telemetry";
import type { UAKnowledgeGraph } from "../types/biotech";

describe("Biotech From Zero Curriculum", () => {
  it("covers all 8 core concepts with keywords and quick checks", () => {
    const ids = BIOTECH_CONCEPTS.map((c) => c.id);
    expect(ids).toEqual([
      "cells",
      "nucleus",
      "chromosomes",
      "genes",
      "genetic-modification",
      "how-we-modify-genes",
      "genetic-recombination",
      "biotech-applications",
    ]);

    for (const concept of BIOTECH_CONCEPTS) {
      expect(concept.keywords.length).toBeGreaterThanOrEqual(5);
      expect(concept.keyTakeaways.length).toBeGreaterThanOrEqual(3);
      expect(concept.quickCheck.explanation.length).toBeGreaterThan(20);
    }
  });

  it("encodes text into valid ATG-started DNA, complement, mRNA, and amino acids", () => {
    const res = encodeTextToDna("MAYA");
    expect(res.dnaCoding.startsWith("ATG")).toBe(true);
    expect(res.dnaCoding.endsWith("TAA")).toBe(true);
    expect(res.dnaComplement.length).toBe(res.dnaCoding.length);
    expect(res.mrna.includes("T")).toBe(false);
    expect(res.codons[0].amino).toBe("Met");
    expect(res.codons[res.codons.length - 1].amino).toBe("STOP");
    expect(res.gcPercent).toBeGreaterThan(0);
    expect(res.gcPercent).toBeLessThanOrEqual(100);
  });

  it("computes live scientific telemetry across 3D lab variable changes", () => {
    const prok = getLabTelemetry("cell-nucleus", {
      ...DEFAULT_LAB_VARIABLES,
      cellType: "prokaryote",
    });
    expect(prok[0].value).toContain("Prokaryote");

    const crisprBlocked = getLabTelemetry("crispr-edit", {
      ...DEFAULT_LAB_VARIABLES,
      editTool: "crispr",
      pamPresent: false,
      guideMatch: 100,
    });
    expect(crisprBlocked.some((m) => m.value.includes("Rejected"))).toBe(true);

    const stressedFactory = getLabTelemetry("recombinant-factory", {
      ...DEFAULT_LAB_VARIABLES,
      recombMode: "plasmid",
      plasmidCopies: 40,
      promoterStrength: 100,
    });
    expect(stressedFactory.some((m) => m.value.includes("Metabolic Burden"))).toBe(true);
  });
});

describe("Understand-Anything Knowledge Graph", () => {
  it("contains valid nodes, edges, 4 clean layers, and an 8-step tour", () => {
    const graph = graphJson as unknown as UAKnowledgeGraph;

    expect(graph.kind).toBe("knowledge");
    expect(graph.nodes.length).toBeGreaterThanOrEqual(20);
    expect(graph.layers.length).toBe(4);
    expect(graph.tour.length).toBe(8);

    const nodeIds = new Set(graph.nodes.map((n) => n.id));
    for (const edge of graph.edges) {
      expect(nodeIds.has(edge.source)).toBe(true);
      expect(nodeIds.has(edge.target)).toBe(true);
    }
  });
});
