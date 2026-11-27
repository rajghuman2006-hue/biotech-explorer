import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RotateCcw, Pause, Play, Move3d, X } from "lucide-react";
import { useBioStore } from "../../store/useBioStore";
import type { LabSceneId, LabVariables } from "../../types/biotech";
import type { SceneAnnotation, TelemetryMetric, ThreeSceneController } from "../../three/types";
import { getLabTelemetry } from "../../three/telemetry";
import { createCellNucleusScene } from "../../three/cellNucleusScene";
import { createDnaChromosomeScene } from "../../three/dnaChromosomeScene";
import { createCrisprEditScene } from "../../three/crisprEditScene";
import { createRecombinantFactoryScene } from "../../three/recombinantFactoryScene";

interface Props {
  sceneId: LabSceneId;
  variables: LabVariables;
  compact?: boolean;
  showTelemetry?: boolean;
}

const TONE_CLASSES: Record<NonNullable<TelemetryMetric["tone"]>, string> = {
  emerald: "border-[#0f766e]/20 bg-white text-[#0f766e]",
  gold: "border-[#b45309]/20 bg-white text-[#b45309]",
  cyan: "border-[#0369a1]/20 bg-white text-[#0369a1]",
  coral: "border-[#be123c]/20 bg-white text-[#be123c]",
  violet: "border-[#6d28d9]/20 bg-white text-[#6d28d9]",
  neutral: "border-[#d1d5db] bg-white text-[#4b5563]",
};

const DOT_CLASSES: Record<SceneAnnotation["color"], string> = {
  teal: "bg-[#0f766e]",
  amber: "bg-[#d97706]",
  blue: "bg-[#0284c7]",
  rose: "bg-[#be123c]",
  violet: "bg-[#7c3aed]",
};

function buildController(sceneId: LabSceneId): ThreeSceneController {
  switch (sceneId) {
    case "cell-nucleus":
      return createCellNucleusScene();
    case "dna-chromosome":
      return createDnaChromosomeScene();
    case "crispr-edit":
      return createCrisprEditScene();
    case "recombinant-factory":
      return createRecombinantFactoryScene();
  }
}

export function TelemetryStrip({
  sceneId,
  variables,
  compact = false,
}: {
  sceneId: LabSceneId;
  variables: LabVariables;
  compact?: boolean;
}) {
  const telemetry = useMemo(() => getLabTelemetry(sceneId, variables), [sceneId, variables]);

  if (compact) {
    return (
      <div className="grid grid-cols-2 gap-1.5 shrink-0">
        {telemetry.map((metric) => (
          <div
            key={metric.label}
            className={`px-2.5 py-1.5 rounded-xl border min-w-0 ${
              TONE_CLASSES[metric.tone ?? "neutral"]
            }`}
          >
            <div className="text-[9px] font-semibold uppercase tracking-wider opacity-70 truncate">
              {metric.label}
            </div>
            <div className="font-mono-code text-[11px] font-semibold truncate">
              {metric.value}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="shrink-0 flex flex-wrap gap-1.5">
      {telemetry.map((metric) => (
        <div
          key={metric.label}
          className={`px-2.5 py-1 rounded-lg border text-[11px] flex items-center gap-1.5 ${
            TONE_CLASSES[metric.tone ?? "neutral"]
          }`}
        >
          <span className="opacity-70 uppercase tracking-wider text-[9px] font-semibold">
            {metric.label}:
          </span>
          <span className="font-mono-code font-medium">{metric.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function ThreeLabCanvas({
  sceneId,
  variables,
  compact = false,
  showTelemetry = true,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelElsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const varsRef = useRef<LabVariables>(variables);
  const showAllLabelsRef = useRef(false);
  const hoveredTargetRef = useRef<{ id: string; object: THREE.Object3D } | null>(null);
  const pinnedTargetRef = useRef<{ id: string; object: THREE.Object3D } | null>(null);
  const hasCalloutRef = useRef(false);
  const pausedRef = useRef(false);
  const controllerRef = useRef<ThreeSceneController | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const [paused, setPaused] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const showAllLabels = useBioStore((s) => s.showAllLabels);
  const setShowAllLabels = useBioStore((s) => s.setShowAllLabels);
  const [annotations, setAnnotations] = useState<SceneAnnotation[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  useEffect(() => {
    varsRef.current = variables;
    if (controllerRef.current && cameraRef.current && controlsRef.current) {
      controllerRef.current.applyPresetCamera?.(
        cameraRef.current,
        controlsRef.current,
        variables,
      );
      setAnnotations(controllerRef.current.getAnnotations(variables));
    }
  }, [variables]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    showAllLabelsRef.current = showAllLabels;
  }, [showAllLabels]);

  useEffect(() => {
    hasCalloutRef.current = Boolean(pinnedId ?? hoveredId);
  }, [pinnedId, hoveredId]);

  useEffect(() => {
    hoveredTargetRef.current = null;
    pinnedTargetRef.current = null;
    setHoveredId(null);
    setPinnedId(null);
    setCanvasReady(false);
  }, [sceneId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 240);
    const height = Math.max(container.clientHeight, 180);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 1.8, 7.2);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.6;
    controls.maxDistance = 14;
    controlsRef.current = controls;

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xcbd5ce, 1.15);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(5, 8, 6);
    const rimLight = new THREE.DirectionalLight(0x99f6e4, 0.45);
    rimLight.position.set(-6, -2, -5);
    scene.add(hemiLight, keyLight, rimLight);

    const controller = buildController(sceneId);
    controllerRef.current = controller;
    scene.add(controller.group);
    controller.applyPresetCamera?.(camera, controls, varsRef.current);
    setAnnotations(controller.getAnnotations(varsRef.current));

    let currentW = width;
    let currentH = height;

    let resizeRaf = 0;
    const resizeObserver = new ResizeObserver(() => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        if (!container) return;
        currentW = Math.max(container.clientWidth, 120);
        currentH = Math.max(container.clientHeight, 120);
        camera.aspect = currentW / currentH;
        camera.updateProjectionMatrix();
        renderer.setSize(currentW, currentH);
      });
    });
    resizeObserver.observe(container);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const pickPartAtClientPoint = (
      clientX: number,
      clientY: number,
    ): { id: string; object: THREE.Object3D } | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);

      const list = controller.getAnnotations(varsRef.current).filter((a) => a.visible);
      const meshToAnnotation = new Map<THREE.Object3D, SceneAnnotation>();
      const targets: THREE.Object3D[] = [];

      for (const ann of list) {
        for (const obj of ann.hitTargets) {
          meshToAnnotation.set(obj, ann);
          targets.push(obj);
        }
      }

      if (targets.length === 0) return null;

      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length === 0) return null;

      let outerFallback: { id: string; object: THREE.Object3D } | null = null;
      for (const hit of hits) {
        const ann = meshToAnnotation.get(hit.object);
        if (!ann) continue;
        if (!ann.isOuterShell) {
          return { id: ann.id, object: hit.object };
        }
        if (!outerFallback) {
          outerFallback = { id: ann.id, object: hit.object };
        }
      }
      return outerFallback;
    };

    let downX = 0;
    let downY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const picked = pickPartAtClientPoint(e.clientX, e.clientY);
      hoveredTargetRef.current = picked;
      renderer.domElement.style.cursor = picked ? "pointer" : "grab";
      const nextId = picked?.id ?? null;
      setHoveredId((prev) => (prev === nextId ? prev : nextId));
    };

    const handlePointerLeave = () => {
      hoveredTargetRef.current = null;
      renderer.domElement.style.cursor = "grab";
      setHoveredId((prev) => (prev === null ? prev : null));
    };

    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 7) return;
      const picked = pickPartAtClientPoint(e.clientX, e.clientY);
      if (picked) {
        const isSame = pinnedTargetRef.current?.id === picked.id;
        pinnedTargetRef.current = isSame ? null : picked;
        setPinnedId(isSame ? null : picked.id);
      } else {
        pinnedTargetRef.current = null;
        setPinnedId(null);
      }
    };

    renderer.domElement.addEventListener("pointermove", handlePointerMove);
    renderer.domElement.addEventListener("pointerleave", handlePointerLeave);
    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);

    const worldVec = new THREE.Vector3();
    const localOffsetVec = new THREE.Vector3();

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let firstFrameDone = false;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!pausedRef.current) {
        elapsed += dt;
      }
      controller.update(varsRef.current, pausedRef.current ? 0 : dt, elapsed);
      controls.update();
      renderer.render(scene, camera);

      if (!firstFrameDone) {
        firstFrameDone = true;
        setCanvasReady(true);
      }

      const list = controller.getAnnotations(varsRef.current);
      const showAll = showAllLabelsRef.current;
      const activeHover = hoveredTargetRef.current;
      const activePin = pinnedTargetRef.current;
      const placed: Array<{ x: number; y: number; halfW: number }> = [];

      for (const item of list) {
        const el = labelElsRef.current.get(item.id);
        if (!el) continue;

        const isHovered = activeHover?.id === item.id;
        const isPinned = activePin?.id === item.id;
        const shouldShow = item.visible && (showAll || isHovered || isPinned);

        if (!shouldShow) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          continue;
        }

        if (isHovered && activeHover && !item.isOuterShell) {
          activeHover.object.getWorldPosition(worldVec);
        } else if (isPinned && activePin && !item.isOuterShell) {
          activePin.object.getWorldPosition(worldVec);
        } else if (item.localOffset) {
          localOffsetVec.copy(item.localOffset);
          item.object.localToWorld(localOffsetVec);
          worldVec.copy(localOffsetVec);
        } else {
          item.object.getWorldPosition(worldVec);
        }

        worldVec.project(camera);

        if (worldVec.z < -1 || worldVec.z > 1) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          continue;
        }

        const rawX = (worldVec.x * 0.5 + 0.5) * currentW;
        let rawY = (-worldVec.y * 0.5 + 0.5) * currentH;

        // Exact dynamic half-width measurement prevents labels ever clipping outside canvas
        const halfW = Math.min(currentW * 0.44, (el.offsetWidth || 100) / 2 + 8);
        const minY = compact ? 44 : 46;
        const bottomReserve = hasCalloutRef.current ? (compact ? 74 : 44) : 34;
        const maxY = Math.max(minY + 12, currentH - bottomReserve);
        const clampedX = Math.max(halfW, Math.min(currentW - halfW, rawX));
        rawY = Math.max(minY, Math.min(maxY, rawY));

        if (showAll) {
          for (const prev of placed) {
            if (Math.abs(clampedX - prev.x) < halfW + prev.halfW && Math.abs(rawY - prev.y) < 25) {
              rawY = rawY < prev.y ? prev.y - 26 : prev.y + 26;
            }
          }
          rawY = Math.max(minY, Math.min(maxY, rawY));
        }

        placed.push({ x: clampedX, y: rawY, halfW });

        el.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${rawY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.opacity = "1";
        el.style.pointerEvents = "auto";
      }
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      renderer.domElement.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("pointerleave", handlePointerLeave);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      resizeObserver.disconnect();
      controls.dispose();
      controller.dispose();
      renderer.dispose();
      controllerRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
    };
  }, [sceneId, compact]);

  const handleResetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0, 1.6, 7.2);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  const activeFocusId = pinnedId ?? hoveredId;
  const selectedAnnotation = useMemo(
    () => annotations.find((a) => a.id === activeFocusId && a.visible) ?? null,
    [annotations, activeFocusId],
  );

  return (
    <div className="w-full h-full flex flex-col gap-2">
      {/* Unobstructed 3D Interactive Stage */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden rounded-2xl border border-[#dfe3de] bg-gradient-to-b from-[#eff3f0] to-[#e6ece8]">
        {/* Interactive Three.js WebGL Mount */}
        <div
          ref={containerRef}
          className={`w-full h-full cursor-grab active:cursor-grabbing transition-opacity duration-200 ${
            canvasReady ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* 3D-Projected Anatomical Part Labels */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {annotations.map((item) => {
            const isHighlighted = pinnedId === item.id || hoveredId === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  if (el) labelElsRef.current.set(item.id, el);
                  else labelElsRef.current.delete(item.id);
                }}
                type="button"
                onClick={() => {
                  const next = pinnedId === item.id ? null : item.id;
                  pinnedTargetRef.current = next ? { id: item.id, object: item.object } : null;
                  setPinnedId(next);
                }}
                style={{ opacity: 0, left: 0, top: 0 }}
                className={`absolute flex items-center gap-1.5 rounded-full border shadow-sm transition-colors cursor-pointer whitespace-nowrap ${
                  compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]"
                } ${
                  isHighlighted
                    ? "bg-[#14171a] text-white border-[#14171a] z-20"
                    : "bg-white/94 text-[#14171a] border-[#d2d8d3] hover:border-[#0f766e] z-10"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOT_CLASSES[item.color]}`} />
                <span className="font-medium tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* All-Labels Toggle Switch + Camera & Playback Controls */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-20">
          <button
            type="button"
            role="switch"
            aria-checked={showAllLabels}
            onClick={() => setShowAllLabels(!showAllLabels)}
            title={
              showAllLabels
                ? "Turn off all labels (hover mode)"
                : "Show every part label in this diagram"
            }
            className="h-8 px-2.5 rounded-xl bg-white/92 border border-[#d1d5db] flex items-center gap-1.5 text-[11px] font-medium text-[#14171a] hover:border-[#0f766e] transition-colors cursor-pointer shadow-2xs"
          >
            <span>All Labels</span>
            <span
              className={`w-7 h-4 rounded-full p-0.5 transition-colors flex items-center ${
                showAllLabels ? "bg-[#0f766e] justify-end" : "bg-[#cbd5e1] justify-start"
              }`}
            >
              <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            title={paused ? "Resume 3D Animation" : "Pause 3D Animation"}
            className="h-8 w-8 rounded-xl bg-white/92 border border-[#d1d5db] flex items-center justify-center text-[#4b5563] hover:text-[#0f766e] transition-colors cursor-pointer shadow-2xs"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleResetCamera}
            title="Reset 3D Camera"
            className="h-8 w-8 rounded-xl bg-white/92 border border-[#d1d5db] flex items-center justify-center text-[#4b5563] hover:text-[#0f766e] transition-colors cursor-pointer shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Active Part Detail Callout Card */}
        {selectedAnnotation && (
          <div className="pointer-events-auto absolute bottom-2.5 left-2.5 right-2.5 sm:left-auto sm:right-2.5 sm:max-w-[295px] rounded-xl bg-white/96 border border-[#d1d5db] shadow-md p-2.5 z-30 flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#14171a]">
                <span className={`w-2 h-2 rounded-full ${DOT_CLASSES[selectedAnnotation.color]}`} />
                {selectedAnnotation.label}
              </div>
              <p className="text-[11px] text-[#4b5563] leading-snug mt-0.5">
                {selectedAnnotation.detail}
              </p>
            </div>
            {pinnedId && (
              <button
                type="button"
                onClick={() => {
                  pinnedTargetRef.current = null;
                  setPinnedId(null);
                }}
                aria-label="Close label details"
                className="text-[#78828d] hover:text-[#14171a] cursor-pointer p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Subtle Interaction Hint (hidden while detail card is open on mobile to prevent stacking) */}
        {(!compact || !selectedAnnotation) && (
          <div className="pointer-events-none absolute bottom-2 left-2.5 flex items-center gap-1.5 text-[10px] text-[#4b5563] bg-white/88 px-2.5 py-0.5 rounded-full border border-[#d5dad5]">
            <Move3d className="w-3 h-3 text-[#0f766e]" />
            <span>
              {compact
                ? "Tap any part to inspect • Drag to orbit"
                : "Hover a part to label • Drag to rotate • Scroll to zoom"}
            </span>
          </div>
        )}
      </div>

      {/* Clean Telemetry Bar Beneath 3D Canvas */}
      {showTelemetry && <TelemetryStrip sceneId={sceneId} variables={variables} compact={compact} />}
    </div>
  );
}
