import { useEffect, useState } from "react";
import {
  Sparkles,
  BookOpen,
  Lightbulb,
  CheckCircle2,
  XCircle,
  ChevronRight,
  ChevronLeft,
  Tag,
} from "lucide-react";
import type { BiotechConcept } from "../../types/biotech";
import { BIOTECH_CONCEPTS } from "../../data/biotechCurriculum";

interface Props {
  concept: BiotechConcept;
  solved: boolean;
  onSolveCheck: () => void;
  onSelectConcept: (id: BiotechConcept["id"]) => void;
}

export default function ConceptNotesPanel({
  concept,
  solved,
  onSolveCheck,
  onSelectConcept,
}: Props) {
  const [selectedAnswer, setSelectedAnswer] = useState<boolean | null>(null);
  const [expandedKeyword, setExpandedKeyword] = useState<string | null>(
    concept.keywords[0]?.term ?? null,
  );

  useEffect(() => {
    setSelectedAnswer(null);
    setExpandedKeyword(concept.keywords[0]?.term ?? null);
  }, [concept.id, concept.keywords]);

  const idx = BIOTECH_CONCEPTS.findIndex((c) => c.id === concept.id);
  const prevConcept = idx > 0 ? BIOTECH_CONCEPTS[idx - 1] : null;
  const nextConcept = idx < BIOTECH_CONCEPTS.length - 1 ? BIOTECH_CONCEPTS[idx + 1] : null;

  const handleAnswer = (choice: boolean) => {
    setSelectedAnswer(choice);
    if (choice === concept.quickCheck.isTrue) {
      onSolveCheck();
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#0f766e]/10 text-[#0f766e] border border-[#0f766e]/20">
            Part {concept.order} of {BIOTECH_CONCEPTS.length} &middot; {concept.layerName}
          </span>
          {solved && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#b45309]/10 text-[#b45309] border border-[#b45309]/20">
              <CheckCircle2 className="w-3 h-3" />
              Checked
            </span>
          )}
        </div>
        <h2 className="font-heading text-2xl sm:text-3xl text-[var(--color-text-primary)] tracking-tight">
          {concept.title}
        </h2>
        <p className="text-sm text-[var(--color-text-secondary)]">{concept.subtitle}</p>
      </div>

      {/* Start from zero intro */}
      <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-4 shadow-2xs">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent)] mb-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          Start From Zero
        </div>
        <p className="text-sm leading-relaxed text-[var(--color-text-primary)]">
          {concept.startFromZero}
        </p>
      </div>

      {/* Everyday Analogy */}
      <div className="rounded-2xl bg-[#fefbf5] border border-[#ebd7b2] p-4">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#b45309] mb-1">
          <Lightbulb className="w-3.5 h-3.5" />
          {concept.analogyTitle}
        </div>
        <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
          {concept.analogyText}
        </p>
      </div>

      {/* Lean Key Insights */}
      <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-4 space-y-2.5 shadow-2xs">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
          Core Insights
        </h3>
        <ul className="space-y-2">
          {concept.keyTakeaways.map((point, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-[var(--color-text-secondary)] leading-relaxed">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] shrink-0" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Actual Terms & Keywords Explained */}
      <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-4 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#0369a1]">
            <Tag className="w-3.5 h-3.5" />
            Actual Terms &amp; Keywords
          </div>
          <span className="text-[11px] text-[var(--color-text-muted)]">Tap a term</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {concept.keywords.map((kw) => {
            const active = expandedKeyword === kw.term;
            return (
              <button
                key={kw.term}
                type="button"
                onClick={() => setExpandedKeyword(active ? null : kw.term)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
                  active
                    ? "bg-[#0369a1] border-[#0369a1] text-white"
                    : "bg-[var(--color-elevated)] border-[var(--color-border-subtle)] text-[var(--color-text-secondary)] hover:border-[#0369a1]/40 hover:text-[var(--color-text-primary)]"
                }`}
              >
                {kw.term}
              </button>
            );
          })}
        </div>

        <div className="space-y-2 pt-0.5">
          {concept.keywords.map((kw) => {
            const isOpen = expandedKeyword === kw.term;
            if (!isOpen) return null;
            return (
              <div
                key={kw.term}
                className="rounded-xl bg-[#f5f9fc] border border-[#cfe2f0] p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-[var(--color-text-primary)]">
                    {kw.term}
                  </span>
                  <span className="font-mono-code text-[10px] px-2 py-0.5 rounded-md bg-white border border-[#cfe2f0] text-[#0369a1]">
                    {kw.tag}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] leading-relaxed">
                  {kw.plainMeaning}
                </p>
                <p className="text-xs text-[#0f766e] leading-relaxed">
                  <strong className="font-semibold">In this concept:</strong> {kw.roleInConcept}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Fun Fact */}
      <div className="rounded-2xl bg-[var(--color-elevated)] border border-[var(--color-border-subtle)] p-3.5 flex items-start gap-2.5">
        <Sparkles className="w-4 h-4 text-[var(--color-accent)] shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] leading-relaxed">
          <span className="font-semibold text-[var(--color-text-primary)]">Fun Fact: </span>
          {concept.funFact}
        </p>
      </div>

      {/* Interactive Myth vs Fact Quick Check */}
      <div className="rounded-2xl bg-white border border-[var(--color-border-subtle)] p-4 space-y-3 shadow-2xs">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
          Quick Concept Check
        </div>
        <p className="text-sm font-medium text-[var(--color-text-primary)] leading-relaxed">
          {concept.quickCheck.statement}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: "True", value: true },
            { label: "Myth", value: false },
          ].map((btn) => {
            const isPicked = selectedAnswer === btn.value;
            const isRight = btn.value === concept.quickCheck.isTrue;
            let cls =
              "bg-[var(--color-elevated)] border-[var(--color-border-subtle)] text-[var(--color-text-primary)] hover:border-[var(--color-border-medium)]";
            if (selectedAnswer !== null) {
              if (isRight) {
                cls = "bg-[#ecfdf5] border-[#10b981] text-[#065f46]";
              } else if (isPicked) {
                cls = "bg-[#fff1f2] border-[#f43f5e] text-[#9f1239]";
              }
            }
            return (
              <button
                key={btn.label}
                type="button"
                onClick={() => handleAnswer(btn.value)}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${cls}`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        {selectedAnswer !== null && (
          <div
            className={`rounded-xl p-3 text-xs leading-relaxed flex items-start gap-2 border ${
              selectedAnswer === concept.quickCheck.isTrue
                ? "bg-[#ecfdf5] border-[#a7f3d0] text-[#065f46]"
                : "bg-[#fff1f2] border-[#fecdd3] text-[#9f1239]"
            }`}
          >
            {selectedAnswer === concept.quickCheck.isTrue ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#059669]" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#e11d48]" />
            )}
            <span>{concept.quickCheck.explanation}</span>
          </div>
        )}
      </div>

      {/* Previous / Next Concept Navigation */}
      <div className="flex items-center justify-between gap-2 pt-1 pb-2">
        <button
          type="button"
          disabled={!prevConcept}
          onClick={() => prevConcept && onSelectConcept(prevConcept.id)}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium bg-white border border-[var(--color-border-subtle)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          {prevConcept ? prevConcept.title : "Start"}
        </button>

        <button
          type="button"
          disabled={!nextConcept}
          onClick={() => nextConcept && onSelectConcept(nextConcept.id)}
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-dim)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        >
          {nextConcept ? `Next: ${nextConcept.title}` : "All 8 Complete"}
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
