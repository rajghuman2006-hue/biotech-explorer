---
title: How We Modify Genes
category: Engineering DNA
complexity: complex
---

# How We Modify Genes

Since DNA is only **2 nanometers** wide, biologists rely on microscopic biological tools discovered in bacteria and viruses:

1. **Restriction Enzymes + DNA Ligase**: Natural bacterial scissors recognize exact sequences (like `GAATTC` for *EcoRI*) and cut DNA, leaving sticky overhangs. **DNA Ligase** glues matching ends back together.
2. **CRISPR-Cas9**: A programmable GPS-and-scissors system. A 20-letter **Guide RNA (gRNA)** guides the **Cas9** protein to an exact target sitting beside a short **PAM** tag (`NGG`). Once Cas9 cuts both strands, the cell repairs the break using either **NHEJ** (quick patch -> knockout) or **HDR** (donor template -> precision paste).
3. **Delivery Vectors**: Engineered circular **Plasmids**, harmless viral vectors, *Agrobacterium*, or electric pulses (**electroporation**) carry edits into [[Cells]].

## Keywords
- **Restriction Enzyme**: Bacterial enzyme cutting DNA at specific palindromic sequences.
- **DNA Ligase**: Enzyme sealing sugar-phosphate DNA backbones together.
- **CRISPR-Cas9**: Programmable genome-editing complex using RNA guidance plus Cas9 DNA cutting.
- **Guide RNA (gRNA)**: Short RNA sequence acting as GPS coordinates for Cas9.
- **PAM Sequence**: Required short DNA tag (e.g., `5'-NGG-3'` for *Sp*Cas9) next to the target site.
- **NHEJ (Non-Homologous End Joining)**: Fast repair pathway that often creates small indels to knock out a gene.
- **HDR (Homology-Directed Repair)**: Template-guided repair allowing accurate gene insertion or typo correction.
- **Vector**: Carrier vehicle (plasmid or modified virus) transporting genetic instructions into a cell.
