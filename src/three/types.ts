import type * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { LabVariables } from "../types/biotech";

export interface TelemetryMetric {
  label: string;
  value: string;
  tone?: "emerald" | "gold" | "cyan" | "coral" | "violet" | "neutral";
}

export interface SceneAnnotation {
  id: string;
  label: string;
  detail: string;
  color: "teal" | "amber" | "blue" | "rose" | "violet";
  object: THREE.Object3D;
  hitTargets: THREE.Object3D[];
  isOuterShell?: boolean;
  localOffset?: THREE.Vector3;
  visible: boolean;
}

export interface ThreeSceneController {
  group: THREE.Group;
  update(vars: LabVariables, dt: number, elapsed: number): void;
  getAnnotations(vars: LabVariables): SceneAnnotation[];
  applyPresetCamera?(
    camera: THREE.PerspectiveCamera,
    controls: OrbitControls,
    vars: LabVariables,
  ): void;
  getTelemetry(vars: LabVariables): TelemetryMetric[];
  dispose(): void;
}
