import {
  Box,
  Network,
  Gamepad2,
  Monitor,
  Smartphone,
  Compass,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { BIOTECH_CONCEPTS, CONCEPT_MAP } from "../../data/biotechCurriculum";
import { useBioStore } from "../../store/useBioStore";
import type { ConceptId, LabVariables } from "../../types/biotech";
import ThreeLabCanvas from "../three/ThreeLabCanvas";
import VariableControls from "../lab/VariableControls";
import ConceptNotesPanel from "../notes/ConceptNotesPanel";
import KnowledgeGraphPanel from "../graph/KnowledgeGraphPanel";
import BioArcade from "../fun/BioArcade";
import MobileWorkspace from "./MobileWorkspace";

export default function DesktopWorkspace() {
  const activeConceptId = useBioStore((s) => s.activeConceptId);
  const activeTab = useBioStore((s) => s.activeTab);
  const devicePreview = useBioStore((s) => s.devicePreview);
  const variables = useBioStore((s) => s.variables);
  const graph = useBioStore((s) => s.graph);
  const selectedGraphNodeId = useBioStore((s) => s.selectedGraphNodeId);
  const tourActive = useBioStore((s) => s.tourActive);
  const tourStepIndex = useBioStore((s) => s.tourStepIndex);
  const solvedChecks = useBioStore((s) => s.solvedChecks);
  const solvedMissions = useBioStore((s) => s.solvedMissions);

  const selectConcept = useBioStore((s) => s.selectConcept);
  const setActiveTab = useBioStore((s) => s.setActiveTab);
  const setDevicePreview = useBioStore((s) => s.setDevicePreview);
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
    setActiveTab("learn");
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-[var(--color-root)] text-[var(--color-text-primary)] overflow-hidden">
      {/* Top Studio Header */}
      <header className="shrink-0 h-14 px-4 lg:px-6 bg-white border-b border-[var(--color-border-subtle)] flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#0f766e] flex items-center justify-center text-white font-heading text-lg">
            B
          </div>
          <div className="min-w-0 flex items-center gap-2">
            <h1 className="font-heading text-lg tracking-tight text-[#14171a] truncate">
              BioScope
            </h1>
            <span className="hidden xl:inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--color-elevated)] text-[var(--color-text-muted)] border border-[var(--color-border-subtle)]">
              Biotech From Zero
            </span>
          </div>
        </div>

        {/* Center Workspace Tabs */}
        {devicePreview === "desktop" && (
          <div className="flex items-center gap-1 bg-[var(--color-elevated)] p-1 rounded-xl border border-[var(--color-border-subtle)]">
            {(
              [
                { id: "learn", label: "3D Lab & Notes", icon: Box },
                { id: "graph", label: "Knowledge Map", icon: Network },
                { id: "arcade", label: "Bio-Arcade", icon: Gamepad2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-white text-[var(--color-accent)] shadow-xs border border-[var(--color-border-subtle)]"
                      : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border border-transparent"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Right Controls: Progress + Tour + PC/Mobile Version Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[var(--color-elevated)] border border-[var(--color-border-subtle)] text-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#b45309]" />
            <span className="font-mono-code text-[var(--color-text-secondary)]">
              {solvedChecks.length + solvedMissions.length}/{BIOTECH_CONCEPTS.length + 4}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              if (tourActive) stopTour();
              else startTour();
            }}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
              tourActive
                ? "bg-[#fefbf5] border-[#b45309]/40 text-[#b45309]"
                : "bg-[#0f766e] border-[#0f766e] text-white hover:bg-[#115e59]"
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            {tourActive ? `Tour ${tourStepIndex + 1}/8` : "Guided Tour"}
          </button>

          {/* PC vs Mobile Version Switcher */}
          <div
            className="flex items-center bg-[var(--color-elevated)] p-1 rounded-xl border border-[var(--color-border-subtle)]"
            title="Switch between PC Desktop view and interactive Mobile Phone version"
          >
            <button
              type="button"
              onClick={() => setDevicePreview("desktop")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                devicePreview === "desktop"
                  ? "bg-white text-[var(--color-text-primary)] shadow-xs border border-[var(--color-border-subtle)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] border border-transparent"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">PC</span>
            </button>
            <button
              type="button"
              onClick={() => setDevicePreview("mobile-preview")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                devicePreview === "mobile-preview"
                  ? "bg-white text-[var(--color-accent)] shadow-xs border border-[var(--color-border-subtle)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] border border-transparent"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Phone</span>
            </button>
          </div>
        </div>
      </header>

      {/* Interactive Phone Frame Mode on PC — Fixed true 9:19.5 portrait smartphone aspect ratio */}
      {devicePreview === "mobile-preview" ? (
        <div className="flex-1 min-h-0 flex flex-col items-center p-3 overflow-y-auto bg-[#eef0ec]">
          <div className="my-auto flex flex-col items-center">
            <div className="mb-1.5 text-[11px] font-medium text-[var(--color-text-secondary)] shrink-0">
              Interactive Mobile Phone Version (9:19.5 portrait)
            </div>
            <div
              data-testid="mobile-preview-frame"
              style={{
                width: "clamp(280px, calc((100vh - 110px) * 9 / 19.5), 365px)",
                aspectRatio: "9 / 19.5",
              }}
              className="shrink-0 overflow-hidden rounded-[40px] p-2.5 bg-[#1b1f23] border border-[#2d3339] shadow-[0_24px_60px_rgba(15,23,42,0.18)] flex flex-col"
            >
              <div className="w-20 h-3.5 rounded-full bg-[#0d1013] mx-auto mb-1.5 shrink-0" />
              <div className="flex-1 min-h-0 min-w-0 rounded-[30px] overflow-hidden border border-black/15 bg-[var(--color-root)]">
                <MobileWorkspace insideFrame />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Full PC Desktop Split Workspace */
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {/* Left Curriculum Rail */}
          <aside className="w-[232px] xl:w-[252px] shrink-0 bg-white border-r border-[var(--color-border-subtle)] p-3 flex flex-col gap-2 overflow-y-auto">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)] px-2 pt-1">
              Start From Zero
            </div>
            <div className="space-y-1">
              {BIOTECH_CONCEPTS.map((c) => {
                const active = c.id === concept.id;
                const done = solvedChecks.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      selectConcept(c.id, true);
                      if (activeTab === "arcade") setActiveTab("learn");
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                      active
                        ? "bg-[#0f766e]/8 border-[#0f766e]/25 text-[#14171a]"
                        : "bg-transparent border-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-elevated)] hover:text-[#14171a]"
                    }`}
                  >
                    <span
                      className={`font-mono-code text-xs mt-0.5 ${
                        active ? "text-[#0f766e] font-bold" : "text-[var(--color-text-muted)]"
                      }`}
                    >
                      0{c.order}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold truncate">{c.title}</div>
                      <div className="text-[10px] text-[var(--color-text-muted)] truncate">
                        {c.layerName}
                      </div>
                    </div>
                    {done && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0f766e] shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>

            {tourActive && (
              <div className="mt-auto rounded-xl bg-[#fefbf5] border border-[#ebd7b2] p-3 space-y-2">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#b45309]">
                  Tour Step {tourStepIndex + 1} / {BIOTECH_CONCEPTS.length}
                </div>
                <div className="text-xs text-[#14171a] font-medium">{concept.title}</div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled={tourStepIndex === 0}
                    onClick={prevTourStep}
                    className="flex-1 py-1.5 rounded-lg text-[11px] bg-white border border-[var(--color-border-subtle)] text-[#4b5563] disabled:opacity-35 cursor-pointer"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={
                      tourStepIndex >= BIOTECH_CONCEPTS.length - 1
                        ? stopTour
                        : nextTourStep
                    }
                    className="flex-1 py-1.5 rounded-lg text-[11px] font-semibold bg-[#b45309] text-white cursor-pointer"
                  >
                    {tourStepIndex >= BIOTECH_CONCEPTS.length - 1 ? "Done" : "Next"}
                  </button>
                </div>
              </div>
            )}
          </aside>

          {/* Main Workspace Area */}
          <main className="flex-1 min-w-0 min-h-0 p-4 overflow-hidden">
            {activeTab === "learn" && (
              <div className="h-full grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0">
                {/* 3D Interactive Lab + Variables (7 cols) */}
                <div className="lg:col-span-7 flex flex-col gap-3 min-h-0 overflow-y-auto pr-1">
                  <div>
                    <h2 className="font-heading text-lg text-[#14171a]">{concept.labTitle}</h2>
                    <p className="text-xs text-[var(--color-text-muted)]">{concept.labHint}</p>
                  </div>

                  <div className="h-[415px] xl:h-[465px] shrink-0">
                    <ThreeLabCanvas sceneId={concept.labScene} variables={variables} />
                  </div>

                  <VariableControls
                    sceneId={concept.labScene}
                    variables={variables}
                    onChange={updateVariable}
                    onReset={resetConceptVariables}
                  />
                </div>

                {/* Lean Notes & Keywords Panel (5 cols) */}
                <div className="lg:col-span-5 min-h-0 overflow-y-auto pr-1">
                  <ConceptNotesPanel
                    concept={concept}
                    solved={solvedChecks.includes(concept.id)}
                    onSolveCheck={() => markCheckSolved(concept.id)}
                    onSelectConcept={(id) => selectConcept(id, true)}
                  />
                </div>
              </div>
            )}

            {activeTab === "graph" && (
              <KnowledgeGraphPanel
                graph={graph}
                selectedNodeId={selectedGraphNodeId}
                activeConceptId={activeConceptId}
                tourActive={tourActive}
                tourStepIndex={tourStepIndex}
                onSelectGraphNode={selectGraphNode}
                onJumpToConcept={(id) => {
                  selectConcept(id, true);
                  setActiveTab("learn");
                }}
                onStartTour={startTour}
                onNextTour={nextTourStep}
                onPrevTour={prevTourStep}
                onStopTour={stopTour}
              />
            )}

            {activeTab === "arcade" && (
              <div className="h-full overflow-y-auto pr-1">
                <BioArcade
                  variables={variables}
                  solvedMissions={solvedMissions}
                  onSolveMission={markMissionSolved}
                  onApplyVariablesAndJump={handleJumpFromMission}
                />
              </div>
            )}
          </main>
        </div>
      )}
    </div>
  );
}
