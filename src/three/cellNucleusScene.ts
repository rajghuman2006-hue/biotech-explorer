import * as THREE from "three";
import type { LabVariables } from "../types/biotech";
import type { SceneAnnotation, TelemetryMetric, ThreeSceneController } from "./types";

interface MrnaParticle {
  mesh: THREE.Mesh;
  start: THREE.Vector3;
  end: THREE.Vector3;
  progress: number;
  speedOffset: number;
}

export function createCellNucleusScene(): ThreeSceneController {
  const group = new THREE.Group();

  // --- EUKARYOTE GROUP ---
  const eukaryoteGroup = new THREE.Group();
  group.add(eukaryoteGroup);

  const cellOuterMat = new THREE.MeshPhysicalMaterial({
    color: 0x14b8a6,
    emissive: 0x0f766e,
    emissiveIntensity: 0.08,
    transparent: true,
    opacity: 0.22,
    roughness: 0.25,
    metalness: 0.02,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const cellOuterMesh = new THREE.Mesh(
    new THREE.SphereGeometry(3.35, 42, 32),
    cellOuterMat,
  );
  eukaryoteGroup.add(cellOuterMesh);

  const cellWireMat = new THREE.MeshBasicMaterial({
    color: 0x0f766e,
    wireframe: true,
    transparent: true,
    opacity: 0.1,
  });
  const cellWireMesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(3.38, 2),
    cellWireMat,
  );
  eukaryoteGroup.add(cellWireMesh);

  // Nucleus envelope + pores + nucleolus
  const nucleusGroup = new THREE.Group();
  eukaryoteGroup.add(nucleusGroup);

  const nuclearEnvMat = new THREE.MeshPhysicalMaterial({
    color: 0xd97706,
    emissive: 0x92400e,
    emissiveIntensity: 0.12,
    transparent: true,
    opacity: 0.34,
    roughness: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const nuclearEnvMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 36, 28),
    nuclearEnvMat,
  );
  nucleusGroup.add(nuclearEnvMesh);

  const nucleolusMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 24, 20),
    new THREE.MeshStandardMaterial({
      color: 0xb45309,
      emissive: 0x78350f,
      emissiveIntensity: 0.25,
      roughness: 0.35,
    }),
  );
  nucleusGroup.add(nucleolusMesh);

  // Chromatin DNA threads inside nucleus
  const chromatinCurvePoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 60; i++) {
    const t = (i / 60) * Math.PI * 6;
    chromatinCurvePoints.push(
      new THREE.Vector3(
        Math.cos(t) * (0.76 + 0.15 * Math.sin(t * 2.3)),
        Math.sin(t * 1.4) * 0.6,
        Math.sin(t) * (0.76 + 0.15 * Math.cos(t * 1.7)),
      ),
    );
  }
  const chromatinTube = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(chromatinCurvePoints, true),
      96,
      0.045,
      8,
      true,
    ),
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.35,
    }),
  );
  nucleusGroup.add(chromatinTube);

  // Nuclear pores placed via Fibonacci sphere
  const porePositions: THREE.Vector3[] = [];
  const poreMeshes: THREE.Mesh[] = [];
  const poreCount = 14;
  const poreGeo = new THREE.TorusGeometry(0.115, 0.036, 10, 20);
  const poreMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x0369a1,
    emissiveIntensity: 0.25,
    roughness: 0.25,
  });
  for (let i = 0; i < poreCount; i++) {
    const y = 1 - (i / (poreCount - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * 2.39996;
    const pos = new THREE.Vector3(
      Math.cos(theta) * radiusAtY,
      y,
      Math.sin(theta) * radiusAtY,
    ).multiplyScalar(1.31);
    porePositions.push(pos);
    const pore = new THREE.Mesh(poreGeo, poreMat);
    pore.position.copy(pos);
    pore.lookAt(pos.clone().multiplyScalar(2));
    nucleusGroup.add(pore);
    poreMeshes.push(pore);
  }

  // Mitochondria (4 power capsules)
  const mitoPositions = [
    new THREE.Vector3(2.15, 0.95, 0.7),
    new THREE.Vector3(-2.1, -0.55, 1.0),
    new THREE.Vector3(1.5, -1.65, -1.3),
    new THREE.Vector3(-1.45, 1.55, -1.4),
  ];
  const mitoMeshes: THREE.Mesh[] = [];
  const mitoGeo = new THREE.CapsuleGeometry(0.24, 0.56, 8, 16);
  const mitoMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0x9f1239,
    emissiveIntensity: 0.15,
    roughness: 0.3,
  });
  mitoPositions.forEach((p, idx) => {
    const m = new THREE.Mesh(mitoGeo, mitoMat);
    m.position.copy(p);
    m.rotation.set(idx * 0.9, idx * 1.2, 0.5);
    eukaryoteGroup.add(m);
    mitoMeshes.push(m);
  });

  // Ribosome clusters (protein printers)
  const ribosomePositions: THREE.Vector3[] = [];
  const riboMeshes: THREE.Mesh[] = [];
  const riboGroup = new THREE.Group();
  eukaryoteGroup.add(riboGroup);
  const riboGeo = new THREE.SphereGeometry(0.125, 12, 12);
  const riboMat = new THREE.MeshStandardMaterial({
    color: 0x0f766e,
    emissive: 0x065f46,
    emissiveIntensity: 0.25,
    roughness: 0.25,
  });
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    const r = 2.0 + (i % 3) * 0.32;
    const pos = new THREE.Vector3(
      Math.cos(angle) * r,
      Math.sin(i * 1.9) * 1.15,
      Math.sin(angle) * r,
    );
    ribosomePositions.push(pos);
    const ribo = new THREE.Mesh(riboGeo, riboMat);
    ribo.position.copy(pos);
    riboGroup.add(ribo);
    riboMeshes.push(ribo);
  }

  // Animated mRNA particles flowing from pores to ribosomes
  const mrnaParticles: MrnaParticle[] = [];
  const mrnaGeo = new THREE.SphereGeometry(0.08, 10, 10);
  const mrnaMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x0284c7,
    emissiveIntensity: 0.4,
  });
  for (let i = 0; i < 18; i++) {
    const mesh = new THREE.Mesh(mrnaGeo, mrnaMat);
    const start = porePositions[i % porePositions.length];
    const end = ribosomePositions[i % ribosomePositions.length];
    eukaryoteGroup.add(mesh);
    mrnaParticles.push({
      mesh,
      start,
      end,
      progress: (i / 18) % 1,
      speedOffset: 0.75 + (i % 5) * 0.15,
    });
  }

  // --- PROKARYOTE GROUP (Bacteria) ---
  const prokaryoteGroup = new THREE.Group();
  prokaryoteGroup.visible = false;
  group.add(prokaryoteGroup);

  const bactWallMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f766e,
    emissive: 0x115e59,
    emissiveIntensity: 0.08,
    transparent: true,
    opacity: 0.26,
    roughness: 0.25,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const bactWall = new THREE.Mesh(
    new THREE.CapsuleGeometry(1.48, 2.75, 16, 32),
    bactWallMat,
  );
  bactWall.rotation.z = Math.PI / 2;
  prokaryoteGroup.add(bactWall);

  // Nucleoid tangled DNA loop (no nuclear membrane!)
  const nucleoidPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 72; i++) {
    const t = (i / 72) * Math.PI * 2;
    nucleoidPts.push(
      new THREE.Vector3(
        Math.sin(t * 2) * 1.12,
        Math.cos(t * 3) * 0.44,
        Math.sin(t * 5) * 0.44,
      ),
    );
  }
  const nucleoidMesh = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(nucleoidPts, true),
      100,
      0.065,
      8,
      true,
    ),
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.3,
    }),
  );
  prokaryoteGroup.add(nucleoidMesh);

  // Circular bonus plasmids inside bacteria
  const prokPlasmids: THREE.Mesh[] = [];
  const plasmidGeo = new THREE.TorusGeometry(0.28, 0.045, 10, 28);
  const plasmidMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.25,
  });
  [
    new THREE.Vector3(-1.45, 0.55, 0.35),
    new THREE.Vector3(1.5, -0.4, 0.45),
    new THREE.Vector3(0.4, 0.7, -0.55),
  ].forEach((pos, idx) => {
    const p = new THREE.Mesh(plasmidGeo, plasmidMat);
    p.position.copy(pos);
    p.rotation.set(idx, idx * 0.8, 0.4);
    prokaryoteGroup.add(p);
    prokPlasmids.push(p);
  });

  // Bacterial flagellum tail
  const flagPoints = Array.from({ length: 24 }, (_, i) => {
    const x = -2.85 - i * 0.13;
    return new THREE.Vector3(x, Math.sin(i * 0.6) * 0.34, Math.cos(i * 0.6) * 0.2);
  });
  const flagellum = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(flagPoints), 40, 0.05, 8, false),
    new THREE.MeshStandardMaterial({
      color: 0x0d9488,
      roughness: 0.3,
    }),
  );
  prokaryoteGroup.add(flagellum);

  // Dispersed bacterial ribosomes
  const prokRibos: THREE.Mesh[] = [];
  for (let i = 0; i < 16; i++) {
    const r = new THREE.Mesh(riboGeo, riboMat);
    r.position.set(
      ((i % 5) - 2) * 0.8,
      Math.sin(i * 2.1) * 0.82,
      Math.cos(i * 1.7) * 0.82,
    );
    prokaryoteGroup.add(r);
    prokRibos.push(r);
  }

  let lastFocus: LabVariables["cellFocus"] | null = null;
  let lastCellType: LabVariables["cellType"] | null = null;

  return {
    group,
    update(vars, dt, elapsed) {
      const isEuk = vars.cellType === "eukaryote";
      eukaryoteGroup.visible = isEuk;
      prokaryoteGroup.visible = !isEuk;

      const cutawayFactor = vars.cutawayPercent / 100;
      cellOuterMat.opacity = THREE.MathUtils.lerp(0.44, 0.06, cutawayFactor);
      cellWireMat.opacity = THREE.MathUtils.lerp(0.18, 0.05, cutawayFactor);
      nuclearEnvMat.opacity = THREE.MathUtils.lerp(0.58, 0.14, cutawayFactor);
      bactWallMat.opacity = THREE.MathUtils.lerp(0.48, 0.1, cutawayFactor);

      if (isEuk) {
        nucleusGroup.rotation.y = elapsed * 0.1;
        mitoMeshes.forEach((m, i) => {
          m.position.y = mitoPositions[i].y + Math.sin(elapsed * 1.1 + i) * 0.07;
        });

        const rate = vars.mrnaRate;
        for (const p of mrnaParticles) {
          p.progress = (p.progress + dt * 0.26 * rate * p.speedOffset) % 1;
          p.mesh.position.lerpVectors(p.start, p.end, p.progress);
          const pulse = 0.85 + 0.3 * Math.sin(elapsed * 5 + p.progress * 6);
          p.mesh.scale.setScalar(pulse);
        }

        nucleolusMesh.scale.setScalar(
          vars.cellFocus === "nucleus" ? 1.1 + 0.05 * Math.sin(elapsed * 3) : 1,
        );
        riboMat.emissiveIntensity = vars.cellFocus === "ribosome" ? 0.85 : 0.25;
      } else {
        prokaryoteGroup.rotation.y = Math.sin(elapsed * 0.32) * 0.16;
        flagellum.rotation.x = Math.sin(elapsed * 4.2) * 0.22;
        prokPlasmids.forEach((p, i) => {
          p.rotation.y += dt * (0.8 + i * 0.25);
          p.rotation.x += dt * 0.4;
        });
      }
    },
    getAnnotations(vars): SceneAnnotation[] {
      if (vars.cellType === "prokaryote") {
        return [
          {
            id: "prok-wall",
            label: "Cell Wall & Membrane",
            detail: "Protective outer envelope controlling nutrient entry in bacteria.",
            color: "teal",
            object: bactWall,
            hitTargets: [bactWall],
            isOuterShell: true,
            localOffset: new THREE.Vector3(0, 1.45, 0),
            visible: true,
          },
          {
            id: "prok-nucleoid",
            label: "Nucleoid (Free DNA)",
            detail: "Main circular DNA floating freely — prokaryotes have no nucleus!",
            color: "amber",
            object: nucleoidMesh,
            hitTargets: [nucleoidMesh],
            localOffset: new THREE.Vector3(0, 0.55, 0),
            visible: true,
          },
          {
            id: "prok-plasmid",
            label: "Plasmid Ring",
            detail: "Small independent circular DNA ring widely used as a gene vector.",
            color: "blue",
            object: prokPlasmids[0],
            hitTargets: prokPlasmids,
            visible: true,
          },
          {
            id: "prok-ribo",
            label: "Ribosome",
            detail: "Molecular printer turning genetic transcripts into working proteins.",
            color: "teal",
            object: prokRibos[4],
            hitTargets: prokRibos,
            visible: true,
          },
          {
            id: "prok-flagellum",
            label: "Flagellum",
            detail: "Spinning whip-like tail helping the bacterium swim.",
            color: "teal",
            object: flagellum,
            hitTargets: [flagellum],
            localOffset: new THREE.Vector3(-4.1, 0.2, 0),
            visible: true,
          },
        ];
      }

      return [
        {
          id: "euk-membrane",
          label: "Cell Membrane",
          detail: "Selective oily outer skin (phospholipid bilayer) wrapping the whole cell.",
          color: "teal",
          object: cellOuterMesh,
          hitTargets: [cellOuterMesh, cellWireMesh],
          isOuterShell: true,
          localOffset: new THREE.Vector3(-1.4, 2.75, 0.2),
          visible: true,
        },
        {
          id: "euk-nucleus",
          label: "Nuclear Envelope",
          detail: "Double-layered protective vault holding master DNA safe inside.",
          color: "amber",
          object: nuclearEnvMesh,
          hitTargets: [nuclearEnvMesh],
          isOuterShell: true,
          localOffset: new THREE.Vector3(0.4, 1.35, 0),
          visible: true,
        },
        {
          id: "euk-chromatin",
          label: "Chromatin (DNA)",
          detail: "Loosely spooled DNA stored safely inside the nuclear vault.",
          color: "amber",
          object: chromatinTube,
          hitTargets: [chromatinTube],
          localOffset: new THREE.Vector3(-0.7, 0.5, 0),
          visible: true,
        },
        {
          id: "euk-nucleolus",
          label: "Nucleolus",
          detail: "Dense core inside the nucleus where ribosome parts are built.",
          color: "amber",
          object: nucleolusMesh,
          hitTargets: [nucleolusMesh],
          visible: true,
        },
        {
          id: "euk-pore",
          label: "Nuclear Pore",
          detail: "Protein turnstile gateway letting mRNA copies exit the nucleus.",
          color: "blue",
          object: poreMeshes[3],
          hitTargets: poreMeshes,
          visible: true,
        },
        {
          id: "euk-mrna",
          label: "mRNA Messenger",
          detail: "Disposable single-gene copy traveling from nucleus to ribosome.",
          color: "blue",
          object: mrnaParticles[0].mesh,
          hitTargets: mrnaParticles.map((p) => p.mesh),
          visible: true,
        },
        {
          id: "euk-ribo",
          label: "Ribosome",
          detail: "Protein printer reading mRNA codons into amino acid chains.",
          color: "teal",
          object: riboMeshes[2],
          hitTargets: riboMeshes,
          visible: true,
        },
        {
          id: "euk-mito",
          label: "Mitochondrion",
          detail: "Cellular power plant producing usable ATP energy.",
          color: "rose",
          object: mitoMeshes[0],
          hitTargets: mitoMeshes,
          visible: true,
        },
      ];
    },
    applyPresetCamera(camera, controls, vars) {
      if (lastFocus === vars.cellFocus && lastCellType === vars.cellType) return;
      lastFocus = vars.cellFocus;
      lastCellType = vars.cellType;

      if (vars.cellType === "prokaryote") {
        camera.position.set(0.3, 2.1, 6.9);
        controls.target.set(0, 0, 0);
        controls.update();
        return;
      }

      if (vars.cellFocus === "nucleus") {
        camera.position.set(1.2, 1.0, 3.8);
        controls.target.set(0, 0, 0);
      } else if (vars.cellFocus === "ribosome") {
        camera.position.set(3.2, 1.5, 4.3);
        controls.target.set(1.1, 0.2, 0.4);
      } else {
        camera.position.set(0, 2.0, 7.8);
        controls.target.set(0, 0, 0);
      }
      controls.update();
    },
    getTelemetry(vars): TelemetryMetric[] {
      if (vars.cellType === "prokaryote") {
        return [
          { label: "Architecture", value: "Prokaryote (No Nucleus)", tone: "emerald" },
          { label: "DNA Layout", value: "Nucleoid + Plasmids", tone: "gold" },
          { label: "Typical Width", value: "1 – 5 µm", tone: "cyan" },
        ];
      }
      const mRnaPerMin = Math.round(vars.mrnaRate * 140);
      return [
        { label: "Architecture", value: "Eukaryote (Vaulted)", tone: "emerald" },
        { label: "Nucleus Size", value: "~6 µm (Double Wall)", tone: "gold" },
        { label: "mRNA Export", value: `${mRnaPerMin} copies/min`, tone: "cyan" },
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
