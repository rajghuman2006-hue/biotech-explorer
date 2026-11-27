import * as THREE from "three";
import type { SceneAnnotation, TelemetryMetric, ThreeSceneController } from "./types";

export function createCrisprEditScene(): ThreeSceneController {
  const group = new THREE.Group();

  const leftDnaGroup = new THREE.Group();
  const rightDnaGroup = new THREE.Group();
  group.add(leftDnaGroup, rightDnaGroup);

  const strandGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.3,
  });
  const strandCyanMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.3,
  });

  const targetDnaMeshes: THREE.Object3D[] = [];
  const pamMeshes: THREE.Object3D[] = [];

  const buildHalfDna = (
    targetGroup: THREE.Group,
    xStart: number,
    xEnd: number,
    steps: number,
    highlightPamFrom?: number,
  ) => {
    const ptsTop: THREE.Vector3[] = [];
    const ptsBot: THREE.Vector3[] = [];
    const rungGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.92, 10);

    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = THREE.MathUtils.lerp(xStart, xEnd, f);
      const angle = x * 1.45;
      const y1 = Math.sin(angle) * 0.48;
      const z1 = Math.cos(angle) * 0.48;
      ptsTop.push(new THREE.Vector3(x, y1, z1));
      ptsBot.push(new THREE.Vector3(x, -y1, -z1));

      const isPam = highlightPamFrom !== undefined && i >= highlightPamFrom && i <= highlightPamFrom + 2;
      const rung = new THREE.Mesh(
        rungGeo,
        new THREE.MeshStandardMaterial({
          color: isPam ? 0xbe123c : i % 2 === 0 ? 0x0f766e : 0xd97706,
          roughness: 0.3,
        }),
      );
      rung.position.set(x, 0, 0);
      rung.lookAt(x, y1, z1);
      rung.rotateX(Math.PI / 2);
      targetGroup.add(rung);
      if (isPam) pamMeshes.push(rung);
      else targetDnaMeshes.push(rung);
    }

    const t1 = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsTop), 40, 0.075, 10, false),
      strandGoldMat,
    );
    const t2 = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsBot), 40, 0.075, 10, false),
      strandCyanMat,
    );
    targetGroup.add(t1, t2);
    targetDnaMeshes.push(t1, t2);
  };

  buildHalfDna(leftDnaGroup, -3.5, -0.15, 12);
  buildHalfDna(rightDnaGroup, 0.15, 3.5, 12, 3);

  const leftDnaAnchor = new THREE.Object3D();
  leftDnaAnchor.position.set(-2.35, -0.5, 0);
  leftDnaGroup.add(leftDnaAnchor);

  const pamRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.065, 12, 28),
    new THREE.MeshStandardMaterial({
      color: 0xbe123c,
      emissive: 0xbe123c,
      emissiveIntensity: 0.25,
    }),
  );
  pamRing.position.set(1.15, 0, 0);
  pamRing.rotation.y = Math.PI / 2;
  rightDnaGroup.add(pamRing);
  pamMeshes.push(pamRing);

  // Cas9 Complex
  const cas9Group = new THREE.Group();
  group.add(cas9Group);

  const cas9Mat = new THREE.MeshPhysicalMaterial({
    color: 0x7c3aed,
    emissive: 0x4c1d95,
    emissiveIntensity: 0.08,
    transparent: true,
    opacity: 0.34,
    roughness: 0.25,
    depthWrite: false,
  });
  const lobeTop = new THREE.Mesh(new THREE.SphereGeometry(1.12, 28, 22), cas9Mat);
  lobeTop.scale.set(1.35, 0.78, 0.95);
  lobeTop.position.set(-0.2, 0.48, 0);

  const lobeBottom = new THREE.Mesh(new THREE.SphereGeometry(0.98, 28, 22), cas9Mat);
  lobeBottom.scale.set(1.2, 0.7, 0.9);
  lobeBottom.position.set(0.05, -0.45, 0);
  cas9Group.add(lobeTop, lobeBottom);

  const grnaPts = Array.from({ length: 18 }, (_, i) => {
    const f = i / 17;
    return new THREE.Vector3(-1.35 + f * 2.2, 0.15 + Math.sin(f * Math.PI * 2) * 0.2, 0.35);
  });
  const grnaRibbon = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(grnaPts), 36, 0.068, 10, false),
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.22,
    }),
  );
  cas9Group.add(grnaRibbon);

  const grnaAnchor = new THREE.Object3D();
  grnaAnchor.position.set(-0.9, 0.22, 0.4);
  cas9Group.add(grnaAnchor);

  // Restriction Enzyme Scissors + Ligase Ring
  const restrictionGroup = new THREE.Group();
  group.add(restrictionGroup);
  const bladeGeo = new THREE.ConeGeometry(0.32, 1.15, 14);
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xbe123c,
    roughness: 0.28,
  });
  const bladeTop = new THREE.Mesh(bladeGeo, bladeMat);
  bladeTop.position.set(0, 1.0, 0);
  bladeTop.rotation.z = Math.PI;
  const bladeBot = new THREE.Mesh(bladeGeo, bladeMat);
  bladeBot.position.set(0, -1.0, 0);
  const ligaseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.11, 14, 32),
    new THREE.MeshStandardMaterial({
      color: 0x7c3aed,
      roughness: 0.28,
    }),
  );
  ligaseRing.rotation.y = Math.PI / 2;
  restrictionGroup.add(bladeTop, bladeBot, ligaseRing);

  // HDR Donor Gene Insert
  const donorGroup = new THREE.Group();
  group.add(donorGroup);
  const donorCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 1.2, 18),
    new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      roughness: 0.22,
    }),
  );
  donorCore.rotation.z = Math.PI / 2;
  donorGroup.add(donorCore);

  // NHEJ Scar Indel Marker
  const indelScar = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 1),
    new THREE.MeshStandardMaterial({
      color: 0xbe123c,
      roughness: 0.32,
    }),
  );
  group.add(indelScar);

  const cutGapAnchor = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 12, 12),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  cutGapAnchor.position.set(0, 0, 0);
  group.add(cutGapAnchor);

  let cameraInitialized = false;

  return {
    group,
    update(vars, _dt, elapsed) {
      const isCrispr = vars.editTool === "crispr";
      cas9Group.visible = isCrispr;
      restrictionGroup.visible = !isCrispr;
      pamRing.visible = isCrispr && vars.pamPresent;

      const canCleave = isCrispr ? vars.guideMatch === 100 && vars.pamPresent : true;

      if (isCrispr) {
        if (canCleave) {
          cas9Mat.color.setHex(0x7c3aed);
          cas9Mat.emissive.setHex(0x0f766e);
          cas9Group.position.set(0, Math.sin(elapsed * 2) * 0.04, 0);
          cas9Group.rotation.z = 0;
        } else {
          cas9Mat.color.setHex(0xe11d48);
          cas9Mat.emissive.setHex(0x9f1239);
          cas9Group.position.set(
            Math.sin(elapsed * 7) * 0.12,
            1.42 + Math.sin(elapsed * 3) * 0.15,
            0.3,
          );
          cas9Group.rotation.z = Math.sin(elapsed * 5) * 0.1;
        }
      } else {
        const snip = vars.repairPathway === "cut" ? 0.55 : 1.05;
        bladeTop.position.y = snip + Math.sin(elapsed * 3) * 0.05;
        bladeBot.position.y = -snip - Math.sin(elapsed * 3) * 0.05;
        ligaseRing.visible = vars.repairPathway === "hdr" || vars.repairPathway === "nhej";
        ligaseRing.rotation.x = elapsed * 1.6;
      }

      const effectivePathway = canCleave ? vars.repairPathway : "intact";
      if (effectivePathway === "cut") {
        leftDnaGroup.position.x = -0.75 - Math.sin(elapsed * 2) * 0.05;
        rightDnaGroup.position.x = 0.75 + Math.sin(elapsed * 2) * 0.05;
        donorGroup.visible = false;
        indelScar.visible = false;
      } else if (effectivePathway === "hdr") {
        leftDnaGroup.position.x = -0.62;
        rightDnaGroup.position.x = 0.62;
        donorGroup.visible = true;
        donorGroup.position.set(0, 0, 0);
        donorCore.scale.setScalar(1 + 0.05 * Math.sin(elapsed * 4));
        indelScar.visible = false;
      } else if (effectivePathway === "nhej") {
        leftDnaGroup.position.x = -0.15;
        rightDnaGroup.position.x = 0.15;
        donorGroup.visible = false;
        indelScar.visible = true;
        indelScar.rotation.y = elapsed * 1.4;
      } else {
        leftDnaGroup.position.x = 0;
        rightDnaGroup.position.x = 0;
        donorGroup.visible = vars.editTool === "crispr" && vars.repairPathway === "hdr";
        if (donorGroup.visible) {
          donorGroup.position.set(0, 1.9, 0);
        }
        indelScar.visible = false;
      }

      group.rotation.y = Math.sin(elapsed * 0.25) * 0.12;
    },
    getAnnotations(vars): SceneAnnotation[] {
      const isCrispr = vars.editTool === "crispr";
      const canCleave = isCrispr ? vars.guideMatch === 100 && vars.pamPresent : true;
      const effectivePathway = canCleave ? vars.repairPathway : "intact";

      const list: SceneAnnotation[] = [
        {
          id: "dna-target",
          label: "Target DNA Duplex",
          detail: "The double-stranded host DNA region chosen for editing.",
          color: "amber",
          object: leftDnaAnchor,
          hitTargets: targetDnaMeshes,
          visible: true,
        },
      ];

      if (isCrispr) {
        list.push(
          {
            id: "cas9-enzyme",
            label: "Cas9 Cutting Enzyme",
            detail: "Protein scissors that only slice DNA when Guide RNA matches beside PAM.",
            color: "violet",
            object: lobeTop,
            hitTargets: [lobeTop, lobeBottom],
            isOuterShell: true,
            localOffset: new THREE.Vector3(0, 0.85, 0),
            visible: true,
          },
          {
            id: "grna-gps",
            label: "Guide RNA (gRNA)",
            detail: "20-letter RNA GPS sequence loaded inside Cas9 to locate the target gene.",
            color: "blue",
            object: grnaAnchor,
            hitTargets: [grnaRibbon],
            visible: true,
          },
          {
            id: "pam-tag",
            label: "PAM (5'-NGG-3')",
            detail: "Required 3-letter parking signal next to the target before Cas9 can cut.",
            color: "rose",
            object: pamRing,
            hitTargets: pamMeshes,
            visible: vars.pamPresent,
          },
        );
      } else {
        list.push(
          {
            id: "rest-scissors",
            label: "Restriction Enzyme",
            detail: "Bacterial scissors cutting preset sequences (like GAATTC) into sticky ends.",
            color: "rose",
            object: bladeTop,
            hitTargets: [bladeTop, bladeBot],
            visible: true,
          },
          {
            id: "ligase-glue",
            label: "DNA Ligase (Glue)",
            detail: "Seals sugar-phosphate backbones back together after gene insertion.",
            color: "violet",
            object: ligaseRing,
            hitTargets: [ligaseRing],
            visible: vars.repairPathway === "hdr" || vars.repairPathway === "nhej",
          },
        );
      }

      if (effectivePathway === "cut") {
        list.push({
          id: "dsb-break",
          label: "Double-Strand Break",
          detail: "Both DNA rails are severed, triggering the cell's natural repair crew.",
          color: "rose",
          object: cutGapAnchor,
          hitTargets: [cutGapAnchor],
          visible: true,
        });
      } else if (effectivePathway === "nhej") {
        list.push({
          id: "nhej-scar",
          label: "NHEJ Indel Knockout",
          detail: "Quick emergency patch leaves small errors, turning the gene OFF.",
          color: "rose",
          object: indelScar,
          hitTargets: [indelScar],
          visible: true,
        });
      } else if (effectivePathway === "hdr") {
        list.push({
          id: "hdr-donor",
          label: "HDR Donor Template",
          detail: "Scientist-supplied DNA snippet pasted cleanly into the break.",
          color: "teal",
          object: donorCore,
          hitTargets: [donorCore],
          visible: true,
        });
      }

      return list;
    },
    applyPresetCamera(camera, controls) {
      if (cameraInitialized) return;
      cameraInitialized = true;
      camera.position.set(0, 1.1, 7.0);
      controls.target.set(0, 0, 0);
      controls.update();
    },
    getTelemetry(vars): TelemetryMetric[] {
      const isCrispr = vars.editTool === "crispr";
      if (!isCrispr) {
        return [
          { label: "Tool", value: "Restriction + Ligase", tone: "coral" },
          { label: "Target Site", value: "5'-GAATTC-3' (EcoRI)", tone: "gold" },
          {
            label: "DNA State",
            value:
              vars.repairPathway === "cut"
                ? "Sticky Ends"
                : vars.repairPathway === "hdr"
                  ? "Gene Sealed"
                  : vars.repairPathway === "nhej"
                    ? "Blunt Scar"
                    : "Intact Duplex",
            tone: "emerald",
          },
        ];
      }

      const specificity = vars.guideMatch === 100 && vars.pamPresent;
      return [
        { label: "gRNA Match", value: `${vars.guideMatch}%`, tone: vars.guideMatch === 100 ? "emerald" : "coral" },
        { label: "PAM (NGG)", value: vars.pamPresent ? "Detected" : "Missing", tone: vars.pamPresent ? "gold" : "coral" },
        {
          label: "Cas9 Status",
          value: !specificity
            ? "Rejected (No Cut)"
            : vars.repairPathway === "cut"
              ? "Double-Strand Break"
              : vars.repairPathway === "nhej"
                ? "NHEJ Knockout"
                : vars.repairPathway === "hdr"
                  ? "HDR Inserted"
                  : "Locked Ready",
          tone: specificity ? "cyan" : "coral",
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
