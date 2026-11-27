import { create } from "zustand";
import {
  BIOTECH_CONCEPTS,
  CONCEPT_MAP,
  DEFAULT_LAB_VARIABLES,
} from "../data/biotechCurriculum";
import type {
  ConceptId,
  LabVariables,
  UAKnowledgeGraph,
} from "../types/biotech";

export type WorkspaceTab = "learn" | "graph" | "arcade";
export type DevicePreviewMode = "desktop" | "mobile-preview";

const STORAGE_KEY = "bioscope-progress-v1";

function loadSavedProgress(): {
  solvedChecks: ConceptId[];
  solvedMissions: string[];
  visitedConcepts: ConceptId[];
} {
  if (typeof window === "undefined") {
    return { solvedChecks: [], solvedMissions: [], visitedConcepts: ["cells"] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { solvedChecks: [], solvedMissions: [], visitedConcepts: ["cells"] };
    }
    const parsed = JSON.parse(raw) as Partial<{
      solvedChecks: ConceptId[];
      solvedMissions: string[];
      visitedConcepts: ConceptId[];
    }>;
    return {
      solvedChecks: Array.isArray(parsed.solvedChecks) ? parsed.solvedChecks : [],
      solvedMissions: Array.isArray(parsed.solvedMissions) ? parsed.solvedMissions : [],
      visitedConcepts: Array.isArray(parsed.visitedConcepts) && parsed.visitedConcepts.length > 0
        ? parsed.visitedConcepts
        : ["cells"],
    };
  } catch {
    return { solvedChecks: [], solvedMissions: [], visitedConcepts: ["cells"] };
  }
}

function persistProgress(
  solvedChecks: ConceptId[],
  solvedMissions: string[],
  visitedConcepts: ConceptId[],
) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ solvedChecks, solvedMissions, visitedConcepts }),
    );
  } catch {
    // ignore storage limits
  }
}

interface BioStore {
  activeConceptId: ConceptId;
  activeTab: WorkspaceTab;
  devicePreview: DevicePreviewMode;
  showAllLabels: boolean;
  variables: LabVariables;
  graph: UAKnowledgeGraph | null;
  selectedGraphNodeId: string | null;
  searchQuery: string;

  tourActive: boolean;
  tourStepIndex: number;

  solvedChecks: ConceptId[];
  solvedMissions: string[];
  visitedConcepts: ConceptId[];

  selectConcept: (id: ConceptId, applyPreset?: boolean) => void;
  setActiveTab: (tab: WorkspaceTab) => void;
  setDevicePreview: (mode: DevicePreviewMode) => void;
  setShowAllLabels: (show: boolean) => void;
  updateVariable: <K extends keyof LabVariables>(key: K, value: LabVariables[K]) => void;
  resetConceptVariables: () => void;
  setGraph: (graph: UAKnowledgeGraph) => void;
  selectGraphNode: (nodeId: string | null) => void;
  setSearchQuery: (q: string) => void;

  markCheckSolved: (id: ConceptId) => void;
  markMissionSolved: (missionId: string) => void;

  startTour: () => void;
  stopTour: () => void;
  nextTourStep: () => void;
  prevTourStep: () => void;
  setTourStep: (index: number) => void;
}

const initialProgress = loadSavedProgress();

export const useBioStore = create<BioStore>((set, get) => ({
  activeConceptId: "cells",
  activeTab: "learn",
  devicePreview: "desktop",
  showAllLabels: false,
  variables: {
    ...DEFAULT_LAB_VARIABLES,
    ...CONCEPT_MAP.get("cells")?.presetVariables,
  },
  graph: null,
  selectedGraphNodeId: "article:cells",
  searchQuery: "",

  tourActive: false,
  tourStepIndex: 0,

  solvedChecks: initialProgress.solvedChecks,
  solvedMissions: initialProgress.solvedMissions,
  visitedConcepts: initialProgress.visitedConcepts,

  selectConcept: (id, applyPreset = true) => {
    const concept = CONCEPT_MAP.get(id);
    if (!concept) return;
    const { visitedConcepts, solvedChecks, solvedMissions, variables } = get();
    const nextVisited = visitedConcepts.includes(id)
      ? visitedConcepts
      : [...visitedConcepts, id];
    persistProgress(solvedChecks, solvedMissions, nextVisited);

    set({
      activeConceptId: id,
      selectedGraphNodeId: concept.graphNodeId,
      visitedConcepts: nextVisited,
      variables: applyPreset
        ? { ...variables, ...concept.presetVariables }
        : variables,
    });
  },

  setActiveTab: (tab) => set({ activeTab: tab }),
  setDevicePreview: (mode) => set({ devicePreview: mode }),
  setShowAllLabels: (show) => set({ showAllLabels: show }),

  updateVariable: (key, value) =>
    set((state) => ({
      variables: { ...state.variables, [key]: value },
    })),

  resetConceptVariables: () => {
    const concept = CONCEPT_MAP.get(get().activeConceptId);
    if (!concept) return;
    set((state) => ({
      variables: { ...state.variables, ...concept.presetVariables },
    }));
  },

  setGraph: (graph) => set({ graph }),

  selectGraphNode: (nodeId) => {
    set({ selectedGraphNodeId: nodeId });
    if (!nodeId) return;
    const matched = BIOTECH_CONCEPTS.find((c) => c.graphNodeId === nodeId);
    if (matched) {
      get().selectConcept(matched.id, true);
    }
  },

  setSearchQuery: (q) => set({ searchQuery: q }),

  markCheckSolved: (id) => {
    const { solvedChecks, solvedMissions, visitedConcepts } = get();
    if (solvedChecks.includes(id)) return;
    const next = [...solvedChecks, id];
    persistProgress(next, solvedMissions, visitedConcepts);
    set({ solvedChecks: next });
  },

  markMissionSolved: (missionId) => {
    const { solvedChecks, solvedMissions, visitedConcepts } = get();
    if (solvedMissions.includes(missionId)) return;
    const next = [...solvedMissions, missionId];
    persistProgress(solvedChecks, next, visitedConcepts);
    set({ solvedMissions: next });
  },

  startTour: () => {
    const first = BIOTECH_CONCEPTS[0];
    set({ tourActive: true, tourStepIndex: 0 });
    get().selectConcept(first.id, true);
  },

  stopTour: () => set({ tourActive: false }),

  nextTourStep: () => {
    const { tourStepIndex } = get();
    const nextIdx = Math.min(BIOTECH_CONCEPTS.length - 1, tourStepIndex + 1);
    const concept = BIOTECH_CONCEPTS[nextIdx];
    set({ tourStepIndex: nextIdx });
    if (concept) get().selectConcept(concept.id, true);
  },

  prevTourStep: () => {
    const { tourStepIndex } = get();
    const prevIdx = Math.max(0, tourStepIndex - 1);
    const concept = BIOTECH_CONCEPTS[prevIdx];
    set({ tourStepIndex: prevIdx });
    if (concept) get().selectConcept(concept.id, true);
  },

  setTourStep: (index) => {
    const clamped = Math.max(0, Math.min(BIOTECH_CONCEPTS.length - 1, index));
    const concept = BIOTECH_CONCEPTS[clamped];
    set({ tourStepIndex: clamped });
    if (concept) get().selectConcept(concept.id, true);
  },
}));
