import { useEffect, useMemo, useState } from "react";
import { Dna, CheckCircle2, Trophy, ArrowRight, Copy, Check } from "lucide-react";
import { encodeTextToDna } from "../../data/codonTable";
import type { ConceptId, LabVariables } from "../../types/biotech";

interface Props {
  variables: LabVariables;
  solvedMissions: string[];
  onSolveMission: (id: string) => void;
  onApplyVariablesAndJump: (conceptId: ConceptId, patch: Partial<LabVariables>) => void;
  compact?: boolean;
}

interface Mission {
  id: string;
  title: string;
  story: string;
  targetConcept: ConceptId;
  presetPatch: Partial<LabVariables>;
  hint: string;
  check: (vars: LabVariables) => boolean;
}

const MISSIONS: Mission[] = [
  {
    id: "mission-insulin",
    title: "Produce Human Insulin",
    story: "Run an E. coli plasmid factory making Insulin cleanly without stressing the cell.",
    targetConcept: "biotech-applications",
    presetPatch: {
      recombMode: "plasmid",
      cargoType: "insulin",
      plasmidCopies: 38,
      promoterStrength: 95,
    },
    hint: "Pick Insulin and keep Copies + Promoter balanced so Cell Health stays Healthy.",
    check: (v) =>
      v.recombMode === "plasmid" &&
      v.cargoType === "insulin" &&
      v.plasmidCopies * v.promoterStrength >= 1680 &&
      v.plasmidCopies * v.promoterStrength <= 2800,
  },
  {
    id: "mission-crispr-hdr",
    title: "Precision CRISPR Repair",
    story: "Guide Cas9 cleanly onto the target gene and splice in a donor snippet.",
    targetConcept: "how-we-modify-genes",
    presetPatch: {
      editTool: "crispr",
      guideMatch: 75,
      pamPresent: false,
      repairPathway: "intact",
    },
    hint: "Use CRISPR-Cas9 with 100% Match, PAM ON, and HDR Insert.",
    check: (v) =>
      v.editTool === "crispr" &&
      v.guideMatch === 100 &&
      v.pamPresent &&
      v.repairPathway === "hdr",
  },
  {
    id: "mission-prokaryote",
    title: "Reveal Bacterial DNA",
    story: "Switch to a Prokaryote cell and peel the outer wall open to inspect its nucleoid.",
    targetConcept: "cells",
    presetPatch: {
      cellType: "eukaryote",
      cutawayPercent: 20,
    },
    hint: "Choose Prokaryote (Bacteria) and set Cutaway Peel to 60% or higher.",
    check: (v) => v.cellType === "prokaryote" && v.cutawayPercent >= 60,
  },
  {
    id: "mission-transcribe",
    title: "Unzip & Read a Gene",
    story: "Zoom down to the 2 nm Double Helix, raise G-C stability, and transcribe mRNA.",
    targetConcept: "genes",
    presetPatch: {
      packingStage: 3,
      gcContent: 40,
      transcriptionActive: false,
    },
    hint: "Select 2 nm Helix, set G-C Ratio >= 60%, and turn Transcribe Gene ON.",
    check: (v) => v.packingStage === 0 && v.gcContent >= 60 && v.transcriptionActive,
  },
];

const QUICK_WORDS = ["MAYA", "STAR", "COFFEE", "DNA"] as const;

const BASE_COLORS: Record<string, string> = {
  A: "bg-[#fef3c7] text-[#92400e] border-[#fcd34d]",
  T: "bg-[#ffe4e6] text-[#9f1239] border-[#fda4af]",
  G: "bg-[#ccfbf1] text-[#115e59] border-[#5eead4]",
  C: "bg-[#e0f2fe] text-[#075985] border-[#7dd3fc]",
};

export default function BioArcade({
  variables,
  solvedMissions,
  onSolveMission,
  onApplyVariablesAndJump,
  compact = false,
}: Props) {
  const [mobileSection, setMobileSection] = useState<"dna" | "challenges">("dna");
  const [nameInput, setNameInput] = useState("MAYA");
  const [copied, setCopied] = useState(false);

  const encoded = useMemo(() => encodeTextToDna(nameInput), [nameInput]);

  useEffect(() => {
    for (const m of MISSIONS) {
      if (m.check(variables) && !solvedMissions.includes(m.id)) {
        onSolveMission(m.id);
      }
    }
  }, [variables, solvedMissions, onSolveMission]);

  const handleCopyDna = async () => {
    const label = nameInput.trim() || "BIO";
    const summary = `${label} as DNA: 5'-${encoded.dnaCoding}-3' (${encoded.gcPercent}% GC · ${encoded.codons.length} codons)`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in non-HTTPS context
    }
  };

  const compMap: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };

  const dnaCard = (
    <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-4 space-y-3.5 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Dna className="w-4 h-4 text-[#0f766e] shrink-0" />
          <h2 className="font-heading text-lg text-[#14171a] truncate">
            Spell Any Name in DNA
          </h2>
        </div>
        <span className="font-mono-code text-[11px] px-2 py-0.5 rounded-full bg-[#0f766e]/10 text-[#0f766e] shrink-0">
          {encoded.gcPercent}% GC
        </span>
      </div>

      {/* Input + Copy */}
      <div className="flex gap-2">
        <input
          type="text"
          maxLength={10}
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          placeholder="Type a name..."
          className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[var(--color-elevated)] border border-[var(--color-border-subtle)] text-sm font-mono-code text-[#14171a] focus:outline-none focus:border-[#0f766e]"
        />
        <button
          type="button"
          onClick={handleCopyDna}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#0f766e] text-white hover:bg-[#115e59] cursor-pointer shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_WORDS.map((word) => {
          const isSelected = nameInput.toUpperCase() === word;
          return (
            <button
              key={word}
              type="button"
              onClick={() => setNameInput(word)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-code font-medium border cursor-pointer ${
                isSelected
                  ? "bg-[#14171a] border-[#14171a] text-white"
                  : "bg-[#f1f2ee] border-[#e5e7eb] text-[#374151] hover:border-[#0f766e]"
              }`}
            >
              {word}
            </button>
          );
        })}
      </div>

      {/* Visual Base-Pair Codon Ladder */}
      <div className="rounded-xl bg-[#fafaf8] border border-[var(--color-border-subtle)] p-3 space-y-2">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
          <span>Paired DNA Codons</span>
          <span>A–T (2 bonds) &middot; G–C (3 bonds)</span>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {encoded.codons.map((c, cIdx) => {
            const bases = c.dna.split("");
            return (
              <div
                key={`${c.dna}-${cIdx}`}
                className="shrink-0 rounded-xl bg-white border border-[var(--color-border-subtle)] p-2 flex flex-col items-center gap-1.5"
              >
                <div className="flex gap-1">
                  {bases.map((b, bIdx) => {
                    const pair = compMap[b] ?? "A";
                    const bonds = b === "G" || b === "C" ? "•••" : "••";
                    return (
                      <div key={bIdx} className="flex flex-col items-center">
                        <span
                          className={`w-5 h-5 rounded-md border text-[10px] font-mono-code font-bold flex items-center justify-center ${
                            BASE_COLORS[b] ?? ""
                          }`}
                        >
                          {b}
                        </span>
                        <span className="text-[8px] leading-none text-[#94a3b8] my-0.5 tracking-tighter">
                          {bonds}
                        </span>
                        <span
                          className={`w-5 h-5 rounded-md border text-[10px] font-mono-code font-bold flex items-center justify-center ${
                            BASE_COLORS[pair] ?? ""
                          }`}
                        >
                          {pair}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    c.amino === "Met"
                      ? "bg-[#ecfdf5] text-[#065f46]"
                      : c.amino === "STOP"
                        ? "bg-[#fff1f2] text-[#9f1239]"
                        : "bg-[var(--color-elevated)] text-[#14171a]"
                  }`}
                >
                  {c.amino}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="text-[11px] text-[var(--color-text-secondary)] flex items-center justify-between px-0.5">
        <span>mRNA: <code className="font-mono-code text-[#0369a1]">{encoded.mrna}</code></span>
      </div>
    </div>
  );

  const challengesCard = (
    <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-4 space-y-3 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-[#b45309]" />
          <h2 className="font-heading text-lg text-[#14171a]">3D Lab Challenges</h2>
        </div>
        <span className="font-mono-code text-xs font-semibold text-[#b45309]">
          {solvedMissions.length}/{MISSIONS.length}
        </span>
      </div>

      <div className="space-y-2.5">
        {MISSIONS.map((m) => {
          const isCurrentlyValid = m.check(variables);
          const isSolved = solvedMissions.includes(m.id);

          return (
            <div
              key={m.id}
              className={`rounded-xl p-3 border space-y-2 transition-colors ${
                isSolved || isCurrentlyValid
                  ? "bg-[#ecfdf5]/65 border-[#10b981]/35"
                  : "bg-[#fafaf8] border-[var(--color-border-subtle)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="font-semibold text-sm text-[#14171a] flex items-center gap-1.5 min-w-0">
                  {(isSolved || isCurrentlyValid) && (
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                  )}
                  <span className="truncate">{m.title}</span>
                </div>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                    isSolved || isCurrentlyValid
                      ? "bg-[#0f766e] text-white"
                      : "bg-[var(--color-elevated)] text-[var(--color-text-muted)]"
                  }`}
                >
                  {isSolved || isCurrentlyValid ? "Done" : "Try"}
                </span>
              </div>

              <p className="text-xs text-[var(--color-text-secondary)] leading-snug">
                {m.story}
              </p>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-[11px] text-[#b45309] leading-snug">{m.hint}</span>
                <button
                  type="button"
                  onClick={() => onApplyVariablesAndJump(m.targetConcept, m.presetPatch)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#0f766e] text-white hover:bg-[#115e59] cursor-pointer shrink-0"
                >
                  Open 3D
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (compact) {
    return (
      <div className="space-y-3 pb-2">
        {/* Clean 2-tab pill switcher on mobile so zero vertical sprawl */}
        <div className="grid grid-cols-2 gap-1 bg-white p-1 rounded-xl border border-[var(--color-border-subtle)]">
          <button
            type="button"
            onClick={() => setMobileSection("dna")}
            className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mobileSection === "dna"
                ? "bg-[#0f766e] text-white shadow-2xs"
                : "text-[var(--color-text-secondary)]"
            }`}
          >
            DNA Name Card
          </button>
          <button
            type="button"
            onClick={() => setMobileSection("challenges")}
            className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mobileSection === "challenges"
                ? "bg-[#0f766e] text-white shadow-2xs"
                : "text-[var(--color-text-secondary)]"
            }`}
          >
            3D Challenges ({solvedMissions.length}/{MISSIONS.length})
          </button>
        </div>

        {mobileSection === "dna" ? dnaCard : challengesCard}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pb-4">
      {dnaCard}
      {challengesCard}
    </div>
  );
}
