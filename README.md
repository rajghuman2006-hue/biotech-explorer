# BioScope — Interactive Biotech From Zero (3D + Understand-Anything)

Beginner-friendly, zero-prerequisite interactive biotechnology notes and 3D laboratories for **PC** and **Mobile**, built with **Node.js**, **React**, **Three.js**, **React Flow**, and the **Understand-Anything** Karpathy-pattern knowledge graph pipeline.

## Topics Covered (Starting From Zero)
1. **Cells** — Prokaryotes vs. Eukaryotes, cell membrane, cytoplasm, ribosomes
2. **Nucleus** — Nuclear envelope, nuclear pores, nucleolus, mRNA export
3. **Chromosomes** — 2 m of DNA packed onto histones, chromatin, centromeres, loci
4. **Genes** — A-T / G-C base pairs, 3-letter codons, promoters, transcription & translation
5. **Genetic Modification** — Universal genetic code, GMOs, gene knockouts, transgenic traits
6. **How We Modify Genes** — Restriction enzymes + DNA ligase, CRISPR-Cas9 (gRNA + PAM), NHEJ vs. HDR, vectors
7. **Genetic Recombination** — Natural meiotic crossing over & lab Recombinant DNA (rDNA) plasmids
8. **Biotech Applications** — Recombinant insulin, CAR-T, Golden Rice, Bt crops, GFP glow, bioremediation

## Commands
```bash
npm install
npm run graph:build   # Parses wiki/ via Understand-Anything into .ua/knowledge-graph.json
npm test              # Runs unit & graph schema verification tests
npm run build         # Type-checks and builds production dist/
npm start             # Serves PC + Mobile LAN URLs via Node.js (server.mjs)
```
