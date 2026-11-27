import * as THREE from "three";
import type { LabVariables } from "../types/biotech";
import type { SceneAnnotation, TelemetryMetric, ThreeSceneController } from "./types";

const CARGO_INFO: Record<
  LabVariables["cargoType"],
  { title: string; color: number; product: string }
> = {
  insulin: { title: "Human Insulin", color: 0x0284c7, product: "Insulin Dimers" },
  gfp: { title: "Jellyfish GFP", color: 0x0f766e, product: "GFP Glow Protein" },
  "golden-rice": { title: "Golden Rice Pathway", color: 0xd97706, product: "Beta-Carotene" },
  "bt-crop": { title: "Bt Cry Shield", color: 0x7c3aed, product: "Bt Cry Protein" },
};

export function createRecombinantFactoryScene(): ThreeSceneController {
  const group = new THREE.Group();

  // --- MODE 1: RECOMBINANT PLASMID BIO-FACTORY ---
  const factoryGroup = new THREE.Group();
  group.add(factoryGroup);

  const hostCellMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f766e,
    emissive: 0x115e59,
    emissiveIntensity: 0.06,
    transparent: true,
    opacity: 0.2,
    roughness: 0.25,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const hostCell = new THREE.Mesh(new THREE.CapsuleGeometry(1.75, 2.8, 16, 32), hostCellMat);
  hostCell.rotation.z = Math.PI / 2;
  factoryGroup.add(hostCell);

  const plasmidPool: THREE.Group[] = [];
  const plasmidBaseRings: THREE.Mesh[] = [];
  const cargoArcs: THREE.Mesh[] = [];
  const ringBaseGeo = new THREE.TorusGeometry(0.42, 0.05, 10, 32);
  const cargoArcGeo = new THREE.TorusGeometry(0.42, 0.08, 12, 16, Math.PI * 0.72);
  const ringBaseMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.35,
  });
  const cargoArcMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.22,
  });

  for (let i = 0; i < 16; i++) {
    const pg = new THREE.Group();
    const base = new THREE.Mesh(ringBaseGeo, ringBaseMat);
    const arc = new THREE.Mesh(cargoArcGeo, cargoArcMat);
    pg.add(base, arc);
    const angle = (i / 16) * Math.PI * 2;
    pg.position.set(
      ((i % 4) - 1.5) * 0.9,
      Math.sin(angle) * 0.72,
      Math.cos(angle) * 0.72,
    );
    factoryGroup.add(pg);
    plasmidPool.push(pg);
    plasmidBaseRings.push(base);
    cargoArcs.push(arc);
  }

  const proteinParticles: Array<{
    mesh: THREE.Mesh;
    dir: THREE.Vector3;
    progress: number;
    speed: number;
  }> = [];
  const proteinGeo = new THREE.OctahedronGeometry(0.125, 0);
  const proteinMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.22,
  });
  for (let i = 0; i < 36; i++) {
    const mesh = new THREE.Mesh(proteinGeo, proteinMat);
    const theta = (i / 36) * Math.PI * 2;
    const phi = ((i * 7) % 13) / 13 * Math.PI - Math.PI / 2;
    const dir = new THREE.Vector3(
      Math.cos(theta) * Math.cos(phi),
      Math.sin(phi),
      Math.sin(theta) * Math.cos(phi),
    ).normalize();
    factoryGroup.add(mesh);
    proteinParticles.push({
      mesh,
      dir,
      progress: i / 36,
      speed: 0.65 + (i % 4) * 0.18,
    });
  }

  // --- MODE 2: NATURAL CROSSING OVER (MEIOSIS) ---
  const crossoverGroup = new THREE.Group();
  crossoverGroup.visible = false;
  group.add(crossoverGroup);

  const makeSegment = (x: number, yStart: number, yEnd: number, colorHex: number) => {
    const h = Math.abs(yEnd - yStart);
    const mesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.19, Math.max(0.1, h), 8, 16),
      new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.3,
      }),
    );
    mesh.position.set(x, (yStart + yEnd) / 2, 0);
    return mesh;
  };

  const maternalUpper = makeSegment(-0.7, 0.2, 2.0, 0xd97706);
  const maternalLower = makeSegment(-0.7, -2.0, -0.2, 0x0284c7);
  const paternalUpper = makeSegment(0.7, 0.2, 2.0, 0x0284c7);
  const paternalLower = makeSegment(0.7, -2.0, -0.2, 0xd97706);

  const chiasmaRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.065, 12, 32),
    new THREE.MeshStandardMaterial({
      color: 0xbe123c,
      roughness: 0.28,
    }),
  );
  chiasmaRing.rotation.x = Math.PI / 2;
  crossoverGroup.add(
    maternalUpper,
    maternalLower,
    paternalUpper,
    paternalLower,
    chiasmaRing,
  );

  let cameraInitialized = false;

  return {
    group,
    update(vars, dt, elapsed) {
      const isPlasmid = vars.recombMode === "plasmid";
      factoryGroup.visible = isPlasmid;
      crossoverGroup.visible = !isPlasmid;

      if (isPlasmid) {
        const cargo = CARGO_INFO[vars.cargoType];
        cargoArcMat.color.setHex(cargo.color);
        proteinMat.color.setHex(cargo.color);

        const load = vars.plasmidCopies * vars.promoterStrength;
        const isStressed = load > 2800;
        hostCellMat.color.setHex(isStressed ? 0xbe123c : 0x0f766e);

        const visibleRings = Math.max(1, Math.min(16, Math.round((vars.plasmidCopies / 40) * 16)));
        plasmidPool.forEach((pg, i) => {
          pg.visible = i < visibleRings;
          pg.rotation.x = elapsed * 0.75 + i;
          pg.rotation.y = elapsed * 0.95 + i * 0.5;
        });

        const yieldFactor = (vars.plasmidCopies / 20) * (vars.promoterStrength / 60);
        const activeParticles = Math.max(4, Math.min(36, Math.round(yieldFactor * 20)));
        proteinParticles.forEach((p, idx) => {
          p.mesh.visible = idx < activeParticles;
          if (!p.mesh.visible) return;
          p.progress = (p.progress + dt * 0.36 * p.speed * Math.max(0.4, yieldFactor)) % 1;
          const dist = 0.5 + p.progress * 3.1;
          p.mesh.position.copy(p.dir).multiplyScalar(dist);
          p.mesh.rotation.y += dt * 2.0;
          const fadeScale = p.progress < 0.8 ? 1 : (1 - p.progress) * 5;
          p.mesh.scale.setScalar(Math.max(0.05, fadeScale));
        });

        factoryGroup.rotation.y = Math.sin(elapsed * 0.25) * 0.18;
      } else {
        const splitY = THREE.MathUtils.lerp(1.4, -1.4, (vars.crossoverPoint - 20) / 60);
        chiasmaRing.position.y = splitY;
        chiasmaRing.scale.setScalar(1 + 0.05 * Math.sin(elapsed * 4));

        const topLen = Math.max(0.25, 2.1 - splitY);
        const botLen = Math.max(0.25, splitY + 2.1);

        maternalUpper.scale.y = topLen / 1.8;
        maternalUpper.position.y = (2.1 + splitY) / 2;
        paternalUpper.scale.y = topLen / 1.8;
        paternalUpper.position.y = (2.1 + splitY) / 2;

        maternalLower.scale.y = botLen / 1.8;
        maternalLower.position.y = (splitY - 2.1) / 2;
        paternalLower.scale.y = botLen / 1.8;
        paternalLower.position.y = (splitY - 2.1) / 2;

        maternalUpper.position.x = -0.58;
        paternalUpper.position.x = 0.58;
        maternalLower.position.x = -0.58;
        paternalLower.position.x = 0.58;

        crossoverGroup.rotation.y = elapsed * 0.28;
      }
    },
    getAnnotations(vars): SceneAnnotation[] {
      if (vars.recombMode === "crossing-over") {
        return [
          {
            id: "co-maternal",
            label: "Maternal Chromosome",
            detail: "Original parent chromosome segment before crossing over.",
            color: "amber",
            object: maternalUpper,
            hitTargets: [maternalUpper],
            localOffset: new THREE.Vector3(-0.2, 0.7, 0),
            visible: true,
          },
          {
            id: "co-paternal",
            label: "Paternal Chromosome",
            detail: "Matching partner chromosome aligned during meiosis.",
            color: "blue",
            object: paternalUpper,
            hitTargets: [paternalUpper],
            localOffset: new THREE.Vector3(0.2, 0.7, 0),
            visible: true,
          },
          {
            id: "co-chiasma",
            label: "Chiasma (Swap Site)",
            detail: "Exact junction where matching chromosome arms exchange DNA.",
            color: "rose",
            object: chiasmaRing,
            hitTargets: [chiasmaRing],
            visible: true,
          },
          {
            id: "co-recomb",
            label: "Recombinant Arm",
            detail: "Newly mixed gene combination inherited by sperm or egg cells.",
            color: "blue",
            object: maternalLower,
            hitTargets: [maternalLower, paternalLower],
            localOffset: new THREE.Vector3(-0.2, -0.5, 0),
            visible: true,
          },
        ];
      }

      const cargo = CARGO_INFO[vars.cargoType];
      return [
        {
          id: "fac-host",
          label: "Host Bio-Factory (E. coli)",
          detail: "Fast-growing bacterial cell reading the inserted recombinant plasmid.",
          color: "teal",
          object: hostCell,
          hitTargets: [hostCell],
          isOuterShell: true,
          localOffset: new THREE.Vector3(0, 1.7, 0),
          visible: true,
        },
        {
          id: "fac-plasmid",
          label: "Recombinant Plasmid",
          detail: "Circular DNA ring carrying origin, promoter, and your spliced gene.",
          color: "amber",
          object: plasmidBaseRings[0],
          hitTargets: plasmidBaseRings,
          visible: true,
        },
        {
          id: "fac-cargo",
          label: `Inserted Gene: ${cargo.title}`,
          detail: "Foreign DNA spliced into the plasmid using scissors + DNA ligase.",
          color: "blue",
          object: cargoArcs[1],
          hitTargets: cargoArcs,
          visible: true,
        },
        {
          id: "fac-protein",
          label: cargo.product,
          detail: "Translated protein payload manufactured inside the cell.",
          color: "violet",
          object: proteinParticles[0].mesh,
          hitTargets: proteinParticles.map((p) => p.mesh),
          visible: true,
        },
      ];
    },
    applyPresetCamera(camera, controls) {
      if (cameraInitialized) return;
      cameraInitialized = true;
      camera.position.set(0, 1.4, 7.2);
      controls.target.set(0, 0, 0);
      controls.update();
    },
    getTelemetry(vars): TelemetryMetric[] {
      if (vars.recombMode === "crossing-over") {
        return [
          { label: "Process", value: "Meiotic Crossing Over", tone: "gold" },
          { label: "Swap Locus", value: `${vars.crossoverPoint}% along arm`, tone: "coral" },
          { label: "Result", value: "2 Parental + 2 Recombinant", tone: "cyan" },
        ];
      }

      const cargo = CARGO_INFO[vars.cargoType];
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
          value: isStressed ? "Metabolic Burden!" : "Healthy Factory",
          tone: isStressed ? "coral" : "emerald",
        },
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
