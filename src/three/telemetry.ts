import type { LabSceneId, LabVariables } from "../types/biotech";
import type { TelemetryMetric } from "./types";

const STAGE_LABELS = [
  "Double Helix (2 nm)",
  "Nucleosome Beads (11 nm)",
  "Chromatin Fiber (30 nm)",
  "Metaphase Chromosome (1,400 nm)",
];

const CARGO_TITLES: Record<
  LabVariables["cargoType"],
  { title: string; product: string }
> = {
  insulin: { title: "Human Insulin", product: "Insulin Dimers" },
  gfp: { title: "Jellyfish GFP", product: "Glowing GFP Barrels" },
  "golden-rice": { title: "Golden Rice Pathway", product: "Beta-Carotene" },
  "bt-crop": { title: "Bt Cry Shield", product: "Cry Insect Guard" },
};

export function getLabTelemetry(
  sceneId: LabSceneId,
  vars: LabVariables,
): TelemetryMetric[] {
  switch (sceneId) {
    case "cell-nucleus": {
      if (vars.cellType === "prokaryote") {
        return [
          { label: "Architecture", value: "Prokaryote (No Nucleus)", tone: "emerald" },
          { label: "DNA Layout", value: "Open Nucleoid + Plasmids", tone: "gold" },
          { label: "Typical Width", value: "1 – 5 µm", tone: "cyan" },
          { label: "Cutaway View", value: `${vars.cutawayPercent}%`, tone: "neutral" },
        ];
      }
      const mRnaPerMin = Math.round(vars.mrnaRate * 140);
      return [
        { label: "Architecture", value: "Eukaryote (Vaulted)", tone: "emerald" },
        { label: "Nucleus Size", value: "~6 µm (Double Wall)", tone: "gold" },
        { label: "mRNA Export", value: `${mRnaPerMin} copies/min`, tone: "cyan" },
        { label: "Membrane Peel", value: `${vars.cutawayPercent}%`, tone: "neutral" },
      ];
    }

    case "dna-chromosome": {
      const estimatedTm = (64.9 + 0.41 * vars.gcContent - 500 / 24).toFixed(1);
      return [
        { label: "Scale Stage", value: STAGE_LABELS[vars.packingStage] ?? STAGE_LABELS[0], tone: "gold" },
        { label: "GC Content", value: `${vars.gcContent}% (3 H-bonds)`, tone: "emerald" },
        { label: "Melting Temp (Tm)", value: `${estimatedTm} °C`, tone: "coral" },
        {
          label: "Gene Reading",
          value: vars.transcriptionActive ? "Transcribing mRNA" : "Standby",
          tone: vars.transcriptionActive ? "cyan" : "neutral",
        },
      ];
    }

    case "crispr-edit": {
      const isCrispr = vars.editTool === "crispr";
      if (!isCrispr) {
        return [
          { label: "Tool", value: "Restriction + DNA Ligase", tone: "coral" },
          { label: "Target Site", value: "5'-GAATTC-3' (EcoRI)", tone: "gold" },
          {
            label: "DNA State",
            value:
              vars.repairPathway === "cut"
                ? "Sticky Ends Exposed"
                : vars.repairPathway === "hdr"
                  ? "New Gene Sealed"
                  : vars.repairPathway === "nhej"
                    ? "Blunt Seal Scar"
                    : "Intact Duplex",
            tone: "emerald",
          },
        ];
      }
      const specificity = vars.guideMatch === 100 && vars.pamPresent;
      return [
        { label: "gRNA Match", value: `${vars.guideMatch}% (20 nt)`, tone: vars.guideMatch === 100 ? "emerald" : "coral" },
        { label: "PAM (5'-NGG-3')", value: vars.pamPresent ? "Detected" : "Missing", tone: vars.pamPresent ? "gold" : "coral" },
        {
          label: "Cas9 Status",
          value: !specificity
            ? "Rejected (No Cut)"
            : vars.repairPathway === "cut"
              ? "Double-Strand Break"
              : vars.repairPathway === "nhej"
                ? "NHEJ Gene Knockout"
                : vars.repairPathway === "hdr"
                  ? "HDR Donor Inserted"
                  : "Locked Ready",
          tone: specificity ? "cyan" : "coral",
        },
      ];
    }

    case "recombinant-factory": {
      if (vars.recombMode === "crossing-over") {
        return [
          { label: "Process", value: "Meiotic Crossing Over", tone: "gold" },
          { label: "Swap Locus", value: `${vars.crossoverPoint}% along arm`, tone: "coral" },
          { label: "Result", value: "2 Parental + 2 Recombinant", tone: "cyan" },
        ];
      }
      const cargo = CARGO_TITLES[vars.cargoType];
      const rawLoad = vars.plasmidCopies * vars.promoterStrength;
      const isStressed = rawLoad > 2800;
      const netYield = isStressed
        ? Math.round((2800 - (rawLoad - 2800) * 0.45) / 28)
        : Math.round(rawLoad / 28);
      return [
        { label: "Cargo Gene", value: cargo.title, tone: "cyan" },
        { label: "Output", value: `${Math.max(8, netYield)}% (${cargo.product})`, tone: "emerald" },
        {
          label: "Cell Health",
          value: isStressed ? "Metabolic Burden!" : "Healthy Bio-Factory",
          tone: isStressed ? "coral" : "emerald",
        },
      ];
    }
  }
}
