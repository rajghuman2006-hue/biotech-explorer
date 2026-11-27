import { RotateCcw, Sliders } from "lucide-react";
import type { LabSceneId, LabVariables } from "../../types/biotech";

interface Props {
  sceneId: LabSceneId;
  variables: LabVariables;
  onChange: <K extends keyof LabVariables>(key: K, value: LabVariables[K]) => void;
  onReset: () => void;
  compact?: boolean;
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onSelect,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onSelect: (v: T) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
        {label}
      </div>
      <div className="grid grid-cols-2 gap-1 bg-[var(--color-elevated)] p-1 rounded-xl border border-[var(--color-border-subtle)]">
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onSelect(opt.value)}
              className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                active
                  ? "bg-white text-[var(--color-accent)] shadow-xs border border-[var(--color-border-subtle)]"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border border-transparent"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SliderRow({
  label,
  valueDisplay,
  min,
  max,
  step = 1,
  value,
  hint,
  onChange,
}: {
  label: string;
  valueDisplay: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  hint?: string;
  onChange: (val: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--color-text-primary)]">{label}</span>
        <span className="font-mono-code text-xs font-semibold text-[var(--color-accent)]">
          {valueDisplay}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="bio-slider"
      />
      {hint && <p className="text-[11px] text-[var(--color-text-muted)] leading-snug">{hint}</p>}
    </div>
  );
}

function ToggleChip({
  label,
  active,
  onToggle,
}: {
  label: string;
  active: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all flex items-center justify-between gap-2 cursor-pointer ${
        active
          ? "bg-[#0f766e]/8 border-[#0f766e]/35 text-[#0f766e]"
          : "bg-[var(--color-elevated)] border-[var(--color-border-subtle)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-medium)]"
      }`}
    >
      <span>{label}</span>
      <span
        className={`w-2.5 h-2.5 rounded-full shrink-0 ${
          active ? "bg-[#0f766e]" : "bg-[#cbd5e1]"
        }`}
      />
    </button>
  );
}

export default function VariableControls({
  sceneId,
  variables,
  onChange,
  onReset,
  compact = false,
}: Props) {
  return (
    <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-3.5 sm:p-4 space-y-3.5 shadow-2xs">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-2.5">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-[var(--color-accent)]" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-primary)]">
            Interactive 3D Variables
          </h3>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {sceneId === "cell-nucleus" && (
        <div className={`grid gap-3.5 ${compact ? "grid-cols-1" : "sm:grid-cols-2"}`}>
          <Segmented
            label="Cell Architecture"
            value={variables.cellType}
            options={[
              { value: "eukaryote", label: "Eukaryote (Nucleus)" },
              { value: "prokaryote", label: "Prokaryote (Bacteria)" },
            ]}
            onSelect={(v) => onChange("cellType", v)}
          />
          {variables.cellType === "eukaryote" && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Camera Focus
              </div>
              <div className="grid grid-cols-3 gap-1 bg-[var(--color-elevated)] p-1 rounded-xl border border-[var(--color-border-subtle)]">
                {(["whole", "nucleus", "ribosome"] as const).map((focus) => (
                  <button
                    key={focus}
                    type="button"
                    onClick={() => onChange("cellFocus", focus)}
                    className={`py-1.5 px-1.5 rounded-lg text-[11px] font-medium capitalize cursor-pointer ${
                      variables.cellFocus === focus
                        ? "bg-white text-[var(--color-gold)] shadow-xs border border-[var(--color-border-subtle)]"
                        : "text-[var(--color-text-secondary)] border border-transparent"
                    }`}
                  >
                    {focus}
                  </button>
                ))}
              </div>
            </div>
          )}
          <SliderRow
            label="Membrane Cutaway Peel"
            valueDisplay={`${variables.cutawayPercent}%`}
            min={0}
            max={95}
            value={variables.cutawayPercent}
            hint="Peel open the outer cell membrane to view inner structures."
            onChange={(v) => onChange("cutawayPercent", v)}
          />
          {variables.cellType === "eukaryote" && (
            <SliderRow
              label="Gene Activity (mRNA Export)"
              valueDisplay={`${variables.mrnaRate.toFixed(1)}x`}
              min={0.2}
              max={3.0}
              step={0.1}
              value={variables.mrnaRate}
              hint="Adjust how rapidly mRNA copies exit nuclear pores."
              onChange={(v) => onChange("mrnaRate", v)}
            />
          )}
        </div>
      )}

      {sceneId === "dna-chromosome" && (
        <div className={`grid gap-3.5 ${compact ? "grid-cols-1" : "sm:grid-cols-2"}`}>
          <SliderRow
            label="Packing Scale Level"
            valueDisplay={
              ["2 nm Helix", "11 nm Nucleosomes", "30 nm Chromatin", "1400 nm X-Shape"][
                variables.packingStage
              ] ?? "2 nm Helix"
            }
            min={0}
            max={3}
            step={1}
            value={variables.packingStage}
            hint="Zoom from DNA base pairs to histones to an X-chromosome."
            onChange={(v) => onChange("packingStage", v)}
          />
          <SliderRow
            label="G-C Base Pair Ratio (%)"
            valueDisplay={`${variables.gcContent}% GC`}
            min={20}
            max={80}
            step={2}
            value={variables.gcContent}
            hint="G-C pairs use 3 hydrogen bonds (vs. 2 for A-T), raising stability."
            onChange={(v) => onChange("gcContent", v)}
          />
          <ToggleChip
            label="Highlight Gene / Locus"
            active={variables.highlightGene}
            onToggle={() => onChange("highlightGene", !variables.highlightGene)}
          />
          <ToggleChip
            label="Transcribe Gene (DNA -> mRNA)"
            active={variables.transcriptionActive}
            onToggle={() => {
              if (!variables.transcriptionActive && variables.packingStage !== 0) {
                onChange("packingStage", 0);
              }
              onChange("transcriptionActive", !variables.transcriptionActive);
            }}
          />
        </div>
      )}

      {sceneId === "crispr-edit" && (
        <div className={`grid gap-3.5 ${compact ? "grid-cols-1" : "sm:grid-cols-2"}`}>
          <Segmented
            label="Molecular Tool"
            value={variables.editTool}
            options={[
              { value: "crispr", label: "CRISPR-Cas9 (GPS)" },
              { value: "restriction", label: "Restriction + Ligase" },
            ]}
            onSelect={(v) => onChange("editTool", v)}
          />
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Cut &amp; Repair Action
            </div>
            <div className="grid grid-cols-2 gap-1 bg-[var(--color-elevated)] p-1 rounded-xl border border-[var(--color-border-subtle)]">
              {(
                [
                  { id: "intact", label: "Scan / Dock" },
                  { id: "cut", label: "Cut (DSB)" },
                  { id: "nhej", label: "NHEJ Knockout" },
                  { id: "hdr", label: "HDR Insert" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChange("repairPathway", item.id)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-medium cursor-pointer ${
                    variables.repairPathway === item.id
                      ? "bg-white text-[var(--color-cyan)] shadow-xs border border-[var(--color-border-subtle)]"
                      : "text-[var(--color-text-secondary)] border border-transparent"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          {variables.editTool === "crispr" && (
            <>
              <SliderRow
                label="Guide RNA Sequence Match"
                valueDisplay={`${variables.guideMatch}%`}
                min={50}
                max={100}
                step={5}
                value={variables.guideMatch}
                hint="Requires 100% match for accurate Cas9 DNA cleavage."
                onChange={(v) => onChange("guideMatch", v)}
              />
              <ToggleChip
                label="PAM Sequence (5'-NGG-3') Present"
                active={variables.pamPresent}
                onToggle={() => onChange("pamPresent", !variables.pamPresent)}
              />
            </>
          )}
        </div>
      )}

      {sceneId === "recombinant-factory" && (
        <div className={`grid gap-3.5 ${compact ? "grid-cols-1" : "sm:grid-cols-2"}`}>
          <Segmented
            label="Recombination Mode"
            value={variables.recombMode}
            options={[
              { value: "plasmid", label: "Lab Plasmid rDNA" },
              { value: "crossing-over", label: "Natural Meiosis Swap" },
            ]}
            onSelect={(v) => onChange("recombMode", v)}
          />
          {variables.recombMode === "plasmid" ? (
            <>
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Inserted Cargo Gene
                </div>
                <div className="grid grid-cols-2 gap-1 bg-[var(--color-elevated)] p-1 rounded-xl border border-[var(--color-border-subtle)]">
                  {(
                    [
                      { id: "insulin", label: "Insulin" },
                      { id: "gfp", label: "GFP Glow" },
                      { id: "golden-rice", label: "Golden Rice" },
                      { id: "bt-crop", label: "Bt Shield" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onChange("cargoType", item.id)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-medium cursor-pointer ${
                        variables.cargoType === item.id
                          ? "bg-white text-[var(--color-accent)] shadow-xs border border-[var(--color-border-subtle)]"
                          : "text-[var(--color-text-secondary)] border border-transparent"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
              <SliderRow
                label="Plasmid Copy Number"
                valueDisplay={`${variables.plasmidCopies} / cell`}
                min={1}
                max={40}
                step={1}
                value={variables.plasmidCopies}
                hint="More plasmids raise output until cellular load becomes excessive."
                onChange={(v) => onChange("plasmidCopies", v)}
              />
              <SliderRow
                label="Promoter Strength"
                valueDisplay={`${variables.promoterStrength}%`}
                min={20}
                max={100}
                step={5}
                value={variables.promoterStrength}
                hint="Controls how strongly bacteria transcribe the inserted gene."
                onChange={(v) => onChange("promoterStrength", v)}
              />
            </>
          ) : (
            <SliderRow
              label="Chiasma Crossover Location"
              valueDisplay={`${variables.crossoverPoint}% down arm`}
              min={20}
              max={80}
              step={2}
              value={variables.crossoverPoint}
              hint="Move where maternal & paternal chromosomes exchange arms."
              onChange={(v) => onChange("crossoverPoint", v)}
            />
          )}
        </div>
      )}
    </div>
  );
}
