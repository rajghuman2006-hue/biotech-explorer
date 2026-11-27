import { useEffect, useRef, useState } from "react";
import { Box, BookOpen, Network, Gamepad2, Compass, CheckCircle2, ArrowUpRight } from "lucide-react";
import { BIOTECH_CONCEPTS, CONCEPT_MAP } from "../../data/biotechCurriculum";
import { useBioStore } from "../../store/useBioStore";
import type { ConceptId, LabVariables } from "../../types/biotech";
import ThreeLabCanvas, { TelemetryStrip } from "../three/ThreeLabCanvas";
import VariableControls from "../lab/VariableControls";
import ConceptNotesPanel from "../notes/ConceptNotesPanel";
import KnowledgeGraphPanel from "../graph/KnowledgeGraphPanel";
import BioArcade from "../fun/BioArcade";

type MobilePane = "lab" | "notes" | "map" | "play";

interface Props {
  insideFrame?: boolean;
}

export default function MobileWorkspace({ insideFrame = false }: Props) {
  const [pane, setPane] = useState<MobilePane>("notes");
  const activePillRef = useRef<HTMLButtonElement | null>(null);
  const notesScrollRef = useRef<HTMLDivElement | null>(null);

  const activeConceptId = useBioStore((s) => s.activeConceptId);
  const variables = useBioStore((s) => s.variables);
  const graph = useBioStore((s) => s.graph);
  const selectedGraphNodeId = useBioStore((s) => s.selectedGraphNodeId);
  const tourActive = useBioStore((s) => s.tourActive);
  const tourStepIndex = useBioStore((s) => s.tourStepIndex);
  const solvedChecks = useBioStore((s) => s.solvedChecks);
  const solvedMissions = useBioStore((s) => s.solvedMissions);

  const selectConcept = useBioStore((s) => s.selectConcept);
  const updateVariable = useBioStore((s) => s.updateVariable);
  const resetConceptVariables = useBioStore((s) => s.resetConceptVariables);
  const selectGraphNode = useBioStore((s) => s.selectGraphNode);
  const markCheckSolved = useBioStore((s) => s.markCheckSolved);
  const markMissionSolved = useBioStore((s) => s.markMissionSolved);
  const startTour = useBioStore((s) => s.startTour);
  const nextTourStep = useBioStore((s) => s.nextTourStep);
  const prevTourStep = useBioStore((s) => s.prevTourStep);
  const stopTour = useBioStore((s) => s.stopTour);

  const concept = CONCEPT_MAP.get(activeConceptId) ?? BIOTECH_CONCEPTS[0];
  const chapterProgressPct = Math.round((concept.order / BIOTECH_CONCEPTS.length) * 100);

  useEffect(() => {
    activePillRef.current?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
    notesScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeConceptId]);

  const handleJumpFromMission = (
    targetId: ConceptId,
    patch: Partial<LabVariables>,
  ) => {
    selectConcept(targetId, true);
    for (const [k, v] of Object.entries(patch)) {
      if (v !== undefined) {
        updateVariable(k as keyof LabVariables, v as never);
      }
    }
    setPane("lab");
  };

  return (
    <div
      className={`${
        insideFrame ? "h-full w-full" : "h-dvh w-screen"
      } flex flex-col bg-[var(--color-root)] text-[var(--color-text-primary)] overflow-hidden`}
    >
      {/* Mobile Header */}
      <header className="shrink-0 bg-white border-b border-[var(--color-border-subtle)]">
        <div className="px-3.5 pt-2.5 pb-2 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-[#0f766e] flex items-center justify-center text-white font-heading text-sm shrink-0 shadow-2xs">
                B
              </div>
              <div className="min-w-0">
                <div className="font-heading text-base leading-none text-[#14171a] truncate">
                  BioScope
                </div>
                <div className="text-[10px] text-[var(--color-text-muted)] mt-0.5">
                  Biotech From Zero &middot; {solvedChecks.length}/{BIOTECH_CONCEPTS.length} checks
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (tourActive) stopTour();
                else {
                  startTour();
                  setPane("notes");
                }
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border cursor-pointer shrink-0 transition-colors ${
                tourActive
                  ? "bg-[#fefbf5] border-[#b45309]/40 text-[#b45309]"
                  : "bg-[var(--color-elevated)] border-[var(--color-border-subtle)] text-[#0f766e]"
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              {tourActive ? `${tourStepIndex + 1}/8` : "Tour"}
            </button>
          </div>

          {/* Horizontal Chapter Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-0.5">
            {BIOTECH_CONCEPTS.map((c) => {
              const active = c.id === concept.id;
              const done = solvedChecks.includes(c.id);
              return (
                <button
                  key={c.id}
                  ref={active ? activePillRef : null}
                  type="button"
                  onClick={() => selectConcept(c.id, true)}
                  className={`snap-center inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap border transition-all cursor-pointer shrink-0 ${
                    active
                      ? "bg-[#0f766e] border-[#0f766e] text-white shadow-2xs"
                      : "bg-[var(--color-elevated)] border-[var(--color-border-subtle)] text-[var(--color-text-secondary)]"
                  }`}
                >
                  <span className="font-mono-code text-[10px] opacity-75">{c.order}.</span>
                  <span>{c.title}</span>
                  {done && (
                    <CheckCircle2
                      className={`w-3 h-3 ${active ? "text-white" : "text-[#0f766e]"}`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sleek Chapter Progress Hairline */}
        <div className="h-[2px] w-full bg-[#eef1ee]">
          <div
            className="h-full bg-[#0f766e] transition-all duration-300"
            style={{ width: `${chapterProgressPct}%` }}
          />
        </div>
      </header>

      {/* Main Mobile Pane Area */}
      <main className="flex-1 min-h-0 relative overflow-hidden">
        {pane === "lab" && (
          <div className="h-full flex flex-col p-2.5 gap-2">
            <div className="h-[46%] min-h-[215px] shrink-0">
              <ThreeLabCanvas
                sceneId={concept.labScene}
                variables={variables}
                compact
                showTelemetry={false}
              />
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pb-2">
              <TelemetryStrip sceneId={concept.labScene} variables={variables} compact />
              <div className="px-1">
                <div className="text-xs font-semibold text-[var(--color-text-primary)]">
                  {concept.labTitle}
                </div>
                <p className="text-[11px] text-[var(--color-text-muted)] leading-snug">
                  {concept.labHint}
                </p>
              </div>
              <VariableControls
                sceneId={concept.labScene}
                variables={variables}
                onChange={updateVariable}
                onReset={resetConceptVariables}
                compact
              />
            </div>
          </div>
        )}

        {pane === "notes" && (
          <div ref={notesScrollRef} className="h-full overflow-y-auto px-3.5 py-3 space-y-3">
            <ConceptNotesPanel
              concept={concept}
              solved={solvedChecks.includes(concept.id)}
              onSolveCheck={() => markCheckSolved(concept.id)}
              onSelectConcept={(id) => selectConcept(id, true)}
            />

            {/* Clean inline prompt to launch the 3D diagram for this chapter */}
            <button
              type="button"
              onClick={() => setPane("lab")}
              className="w-full rounded-2xl bg-[#0f766e]/8 border border-[#0f766e]/25 p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer active:scale-[0.99] transition-transform"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#0f766e]">
                  Try {concept.title} in 3D
                </div>
                <div className="text-[11px] text-[var(--color-text-secondary)] truncate">
                  {concept.labTitle} &middot; Tap parts &amp; adjust variables
                </div>
              </div>
              <span className="w-8 h-8 rounded-xl bg-[#0f766e] text-white flex items-center justify-center shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </button>
          </div>
        )}

        {pane === "map" && (
          <div className="h-full p-2.5">
            <KnowledgeGraphPanel
              graph={graph}
              selectedNodeId={selectedGraphNodeId}
              activeConceptId={activeConceptId}
              tourActive={tourActive}
              tourStepIndex={tourStepIndex}
              onSelectGraphNode={selectGraphNode}
              onJumpToConcept={(id) => {
                selectConcept(id, true);
                setPane("notes");
              }}
              onStartTour={startTour}
              onNextTour={nextTourStep}
              onPrevTour={prevTourStep}
              onStopTour={stopTour}
              compact
            />
          </div>
        )}

        {pane === "play" && (
          <div className="h-full overflow-y-auto px-3 py-3">
            <BioArcade
              variables={variables}
              solvedMissions={solvedMissions}
              onSolveMission={markMissionSolved}
              onApplyVariablesAndJump={handleJumpFromMission}
              compact
            />
          </div>
        )}
      </main>

      {/* Mobile Bottom Tab Navigation */}
      <nav className="shrink-0 grid grid-cols-4 bg-white border-t border-[var(--color-border-subtle)] pb-[env(safe-area-inset-bottom)]">
        {(
          [
            { id: "notes", label: "Notes", icon: BookOpen },
            { id: "lab", label: "3D Lab", icon: Box },
            { id: "map", label: "Graph", icon: Network },
            { id: "play", label: "Play", icon: Gamepad2 },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = pane === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setPane(item.id)}
              className={`relative py-2.5 flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                active ? "text-[var(--color-accent)]" : "text-[var(--color-text-muted)]"
              }`}
            >
              {active && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-9 h-0.5 rounded-full bg-[var(--color-accent)]" />
              )}
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
