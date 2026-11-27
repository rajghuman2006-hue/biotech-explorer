import * as THREE from "three";
import type { SceneAnnotation, TelemetryMetric, ThreeSceneController } from "./types";

const STAGE_LABELS = [
  "Double Helix (2 nm)",
  "Nucleosome Beads (11 nm)",
  "Chromatin Fiber (30 nm)",
  "Metaphase Chromosome (1,400 nm)",
];

export function createDnaChromosomeScene(): ThreeSceneController {
  const group = new THREE.Group();

  // --- STAGE 0: DNA DOUBLE HELIX + TRANSCRIPTION BUBBLE ---
  const helixGroup = new THREE.Group();
  group.add(helixGroup);

  const rungPairs: Array<{
    left: THREE.Mesh;
    right: THREE.Mesh;
    midBond: THREE.Mesh;
    y: number;
    angle: number;
    idx: number;
    isGc: boolean;
  }> = [];

  const totalRungs = 24;
  const heightSpan = 5.4;
  const radius = 0.92;
  const backbonePts1: THREE.Vector3[] = [];
  const backbonePts2: THREE.Vector3[] = [];

  for (let i = 0; i < totalRungs; i++) {
    const t = i / (totalRungs - 1);
    const y = (t - 0.5) * heightSpan;
    const angle = t * Math.PI * 3.4;
    backbonePts1.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    backbonePts2.push(
      new THREE.Vector3(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius),
    );
  }

  const strandMat1 = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.28,
  });
  const strandMat2 = new THREE.MeshStandardMaterial({
    color: 0x0f766e,
    roughness: 0.28,
  });

  const backbone1 = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(backbonePts1), 96, 0.095, 12, false),
    strandMat1,
  );
  const backbone2 = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(backbonePts2), 96, 0.095, 12, false),
    strandMat2,
  );
  helixGroup.add(backbone1, backbone2);

  const backboneAnchor = new THREE.Object3D();
  backboneAnchor.position.copy(backbonePts1[totalRungs - 2]);
  helixGroup.add(backboneAnchor);

  const halfRungGeo = new THREE.CylinderGeometry(0.06, 0.06, radius * 0.85, 10);
  halfRungGeo.rotateZ(Math.PI / 2);
  const bondGeo = new THREE.SphereGeometry(0.075, 10, 10);

  for (let i = 0; i < totalRungs; i++) {
    const t = i / (totalRungs - 1);
    const y = (t - 0.5) * heightSpan;
    const angle = t * Math.PI * 3.4;

    const left = new THREE.Mesh(
      halfRungGeo,
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 }),
    );
    const right = new THREE.Mesh(
      halfRungGeo,
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3 }),
    );
    const midBond = new THREE.Mesh(
      bondGeo,
      new THREE.MeshBasicMaterial({ color: 0x14171a }),
    );

    const dir = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
    left.position.copy(dir.clone().multiplyScalar(radius * 0.48)).setY(y);
    right.position.copy(dir.clone().multiplyScalar(-radius * 0.48)).setY(y);
    midBond.position.set(0, y, 0);

    left.rotation.y = -angle;
    right.rotation.y = -angle;

    helixGroup.add(left, right, midBond);
    rungPairs.push({ left, right, midBond, y, angle, idx: i, isGc: false });
  }

  // Gene Locus Highlight Band
  const geneGlowRing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.18, 2.2, 28, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x0f766e,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  helixGroup.add(geneGlowRing);

  // Peeling mRNA transcript during Transcription
  const mrnaCurvePts = Array.from({ length: 24 }, (_, i) => {
    const f = i / 23;
    return new THREE.Vector3(
      0.7 + f * 2.1,
      -0.35 + Math.sin(f * 5) * 0.38 + f * 1.05,
      Math.cos(f * 4) * 0.5,
    );
  });
  const mrnaStrand = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mrnaCurvePts), 48, 0.08, 10, false),
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.25,
    }),
  );
  helixGroup.add(mrnaStrand);

  const mrnaTipAnchor = new THREE.Object3D();
  mrnaTipAnchor.position.copy(mrnaCurvePts[mrnaCurvePts.length - 1]);
  mrnaStrand.add(mrnaTipAnchor);

  // --- STAGE 1: NUCLEOSOMES (Histone Spools - 11 nm) ---
  const nucleosomeGroup = new THREE.Group();
  group.add(nucleosomeGroup);
  const histoneMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.3,
  });
  const wrapDnaMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.25,
  });

  const histones: THREE.Mesh[] = [];
  const wraps: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const x = Math.cos(angle) * 1.85;
    const z = Math.sin(angle) * 1.85;
    const y = (i % 2 === 0 ? 1 : -1) * 0.45;

    const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.42, 22), histoneMat);
    spool.position.set(x, y, z);
    spool.rotation.set(0.3, angle, 0.25);
    nucleosomeGroup.add(spool);
    histones.push(spool);

    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.065, 10, 32), wrapDnaMat);
    wrap.position.copy(spool.position);
    wrap.rotation.set(Math.PI / 2 + 0.3, angle, 0.25);
    nucleosomeGroup.add(wrap);
    wraps.push(wrap);
  }

  // --- STAGE 2: CHROMATIN SOLENOID FIBER (30 nm) ---
  const chromatinGroup = new THREE.Group();
  group.add(chromatinGroup);
  const solPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 110; i++) {
    const t = i / 110;
    const theta = t * Math.PI * 14;
    const R = 1.05;
    solPts.push(new THREE.Vector3(Math.cos(theta) * R, (t - 0.5) * 4.8, Math.sin(theta) * R));
  }
  const solenoidMesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(solPts), 160, 0.165, 12, false),
    new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      roughness: 0.32,
    }),
  );
  chromatinGroup.add(solenoidMesh);

  // --- STAGE 3: CONDENSED METAPHASE CHROMOSOME (1,400 nm) ---
  const chromosomeGroup = new THREE.Group();
  group.add(chromosomeGroup);

  const armMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.35,
  });

  const makeChromatid = (xSign: number) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(xSign * 0.95, 2.25, 0),
      new THREE.Vector3(xSign * 0.58, 1.15, 0.08),
      new THREE.Vector3(xSign * 0.22, 0.0, 0),
      new THREE.Vector3(xSign * 0.58, -1.15, -0.08),
      new THREE.Vector3(xSign * 0.95, -2.25, 0),
    ]);
    return new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.34, 18, false), armMat);
  };
  const leftChromatid = makeChromatid(-1);
  const rightChromatid = makeChromatid(1);
  chromosomeGroup.add(leftChromatid, rightChromatid);

  // Centromere pinch waist
  const centromere = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.12, 16, 32),
    new THREE.MeshStandardMaterial({
      color: 0xbe123c,
      roughness: 0.28,
    }),
  );
  centromere.rotation.x = Math.PI / 2;
  chromosomeGroup.add(centromere);

  // Highlighted Gene Locus band on chromosome arm
  const locusBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.37, 0.09, 12, 28),
    new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      emissive: 0x0f766e,
      emissiveIntensity: 0.35,
    }),
  );
  locusBand.position.set(0.66, 1.32, 0.06);
  locusBand.rotation.set(Math.PI / 2 - 0.3, 0, -0.35);
  chromosomeGroup.add(locusBand);

  let lastStage = -1;
  let sampleGcRung = rungPairs[5].midBond;
  let sampleAtRung = rungPairs[18].midBond;
  let gcHitMeshes: THREE.Object3D[] = [];
  let atHitMeshes: THREE.Object3D[] = [];

  return {
    group,
    update(vars, _dt, elapsed) {
      helixGroup.visible = vars.packingStage === 0;
      nucleosomeGroup.visible = vars.packingStage === 1;
      chromatinGroup.visible = vars.packingStage === 2;
      chromosomeGroup.visible = vars.packingStage === 3;

      if (vars.packingStage === 0) {
        helixGroup.rotation.y = elapsed * 0.24;
        geneGlowRing.visible = vars.highlightGene;
        geneGlowRing.rotation.y = -elapsed * 0.35;
        mrnaStrand.visible = vars.transcriptionActive;
        if (vars.transcriptionActive) {
          mrnaStrand.position.y = Math.sin(elapsed * 2.5) * 0.12;
        }

        const gcRatio = vars.gcContent / 100;
        const gcThreshold = Math.round(totalRungs * gcRatio);

        let pickedGc: THREE.Mesh | null = null;
        let pickedAt: THREE.Mesh | null = null;
        const nextGcHits: THREE.Object3D[] = [];
        const nextAtHits: THREE.Object3D[] = [];

        rungPairs.forEach((pair) => {
          const { left, right, midBond, y, angle, idx } = pair;
          const isGc = ((idx * 17 + 7) % totalRungs) < gcThreshold;
          pair.isGc = isGc;
          const leftMat = left.material as THREE.MeshStandardMaterial;
          const rightMat = right.material as THREE.MeshStandardMaterial;
          const bondMat = midBond.material as THREE.MeshBasicMaterial;

          if (isGc) {
            leftMat.color.setHex(0x0f766e);
            rightMat.color.setHex(0x0284c7);
            bondMat.color.setHex(0x0f766e);
            midBond.scale.setScalar(1.25);
            nextGcHits.push(left, right, midBond);
            if (!pickedGc && idx >= 4 && idx <= 8) pickedGc = left;
          } else {
            leftMat.color.setHex(0xd97706);
            rightMat.color.setHex(0xbe123c);
            bondMat.color.setHex(0xb45309);
            midBond.scale.setScalar(0.85);
            nextAtHits.push(left, right, midBond);
            if (!pickedAt && idx >= 15 && idx <= 20) pickedAt = left;
          }

          const inBubble = vars.transcriptionActive && idx >= 9 && idx <= 14;
          const sep = inBubble ? 0.28 : 0;
          const dir = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
          left.position.copy(dir.clone().multiplyScalar(radius * 0.48 + sep)).setY(y);
          right.position.copy(dir.clone().multiplyScalar(-radius * 0.48 - sep)).setY(y);
          midBond.visible = !inBubble;
        });

        gcHitMeshes = nextGcHits;
        atHitMeshes = nextAtHits;
        if (pickedGc) sampleGcRung = pickedGc;
        if (pickedAt) sampleAtRung = pickedAt;
      } else if (vars.packingStage === 1) {
        nucleosomeGroup.rotation.y = elapsed * 0.3;
      } else if (vars.packingStage === 2) {
        chromatinGroup.rotation.y = elapsed * 0.26;
      } else {
        chromosomeGroup.rotation.y = elapsed * 0.22;
        locusBand.visible = vars.highlightGene;
        locusBand.scale.setScalar(1 + 0.06 * Math.sin(elapsed * 4));
      }
    },
    getAnnotations(vars): SceneAnnotation[] {
      if (vars.packingStage === 0) {
        return [
          {
            id: "dna-backbone",
            label: "Sugar-Phosphate Backbone",
            detail: "Sturdy outer rails supporting the genetic letters along both strands.",
            color: "amber",
            object: backboneAnchor,
            hitTargets: [backbone1, backbone2],
            visible: true,
          },
          {
            id: "dna-gc",
            label: "G–C Base Pair (3 H-Bonds)",
            detail: "Guanine pairs with Cytosine via 3 hydrogen bonds (extra stable).",
            color: "teal",
            object: sampleGcRung,
            hitTargets: gcHitMeshes,
            visible: true,
          },
          {
            id: "dna-at",
            label: "A–T Base Pair (2 H-Bonds)",
            detail: "Adenine pairs with Thymine via 2 hydrogen bonds (easier to unzip).",
            color: "rose",
            object: sampleAtRung,
            hitTargets: atHitMeshes,
            visible: true,
          },
          {
            id: "dna-gene",
            label: "Gene Region",
            detail: "Specific recipe stretch containing Promoter + Coding codons + Terminator.",
            color: "teal",
            object: geneGlowRing,
            hitTargets: [geneGlowRing],
            isOuterShell: true,
            localOffset: new THREE.Vector3(-1.2, 0.2, 0),
            visible: vars.highlightGene,
          },
          {
            id: "dna-mrna",
            label: "mRNA Transcript",
            detail: "Fresh single-stranded RNA copy built during Transcription (uses U for T).",
            color: "blue",
            object: mrnaTipAnchor,
            hitTargets: [mrnaStrand],
            visible: vars.transcriptionActive,
          },
        ];
      }
      if (vars.packingStage === 1) {
        return [
          {
            id: "nuc-histone",
            label: "Histone Octamer Spool",
            detail: "8-protein bobbin holding DNA neatly coiled without tangling.",
            color: "amber",
            object: histones[0],
            hitTargets: histones,
            visible: true,
          },
          {
            id: "nuc-dna",
            label: "Wrapped DNA (~1.65 turns)",
            detail: "DNA loops tightly around each histone spool to form nucleosome beads.",
            color: "blue",
            object: wraps[3],
            hitTargets: wraps,
            visible: true,
          },
        ];
      }
      if (vars.packingStage === 2) {
        return [
          {
            id: "chromatin-fiber",
            label: "30 nm Chromatin Fiber",
            detail: "Coiled chain of nucleosomes — compact yet flexible enough for gene reading.",
            color: "teal",
            object: solenoidMesh,
            hitTargets: [solenoidMesh],
            localOffset: new THREE.Vector3(1.15, 0.8, 0),
            visible: true,
          },
        ];
      }
      return [
        {
          id: "chr-chromatid",
          label: "Sister Chromatid",
          detail: "One identical duplicated DNA arm packed tightly for cell division.",
          color: "amber",
          object: leftChromatid,
          hitTargets: [leftChromatid, rightChromatid],
          localOffset: new THREE.Vector3(-0.9, 1.75, 0),
          visible: true,
        },
        {
          id: "chr-centromere",
          label: "Centromere",
          detail: "Pinched waist joining sister chromatids so cells pull copies apart evenly.",
          color: "rose",
          object: centromere,
          hitTargets: [centromere],
          visible: true,
        },
        {
          id: "chr-locus",
          label: "Gene Locus",
          detail: "Exact street address of a particular gene along the chromosome arm.",
          color: "teal",
          object: locusBand,
          hitTargets: [locusBand],
          visible: vars.highlightGene,
        },
      ];
    },
    applyPresetCamera(camera, controls, vars) {
      if (lastStage === vars.packingStage) return;
      lastStage = vars.packingStage;
      camera.position.set(0, 0.9, 6.6);
      controls.target.set(0, 0, 0);
      controls.update();
    },
    getTelemetry(vars): TelemetryMetric[] {
      const estimatedTm = (64.9 + 0.41 * vars.gcContent - 500 / 24).toFixed(1);
      return [
        { label: "Scale Stage", value: STAGE_LABELS[vars.packingStage] ?? STAGE_LABELS[0], tone: "gold" },
        { label: "GC Content", value: `${vars.gcContent}% (3 H-bonds)`, tone: "emerald" },
        { label: "Melting Temp (Tm)", value: `${estimatedTm} °C`, tone: "coral" },
      ];
    },
    dispose() {
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    },
  };
}
