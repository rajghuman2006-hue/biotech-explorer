// Standard Genetic Code (RNA Codon -> Amino Acid 3-letter & full name)
export const RNA_CODON_TABLE: Record<string, { abbr: string; name: string }> = {
  UUU: { abbr: "Phe", name: "Phenylalanine" },
  UUC: { abbr: "Phe", name: "Phenylalanine" },
  UUA: { abbr: "Leu", name: "Leucine" },
  UUG: { abbr: "Leu", name: "Leucine" },
  CUU: { abbr: "Leu", name: "Leucine" },
  CUC: { abbr: "Leu", name: "Leucine" },
  CUA: { abbr: "Leu", name: "Leucine" },
  CUG: { abbr: "Leu", name: "Leucine" },
  AUU: { abbr: "Ile", name: "Isoleucine" },
  AUC: { abbr: "Ile", name: "Isoleucine" },
  AUA: { abbr: "Ile", name: "Isoleucine" },
  AUG: { abbr: "Met", name: "Methionine (START)" },
  GUU: { abbr: "Val", name: "Valine" },
  GUC: { abbr: "Val", name: "Valine" },
  GUA: { abbr: "Val", name: "Valine" },
  GUG: { abbr: "Val", name: "Valine" },
  UCU: { abbr: "Ser", name: "Serine" },
  UCC: { abbr: "Ser", name: "Serine" },
  UCA: { abbr: "Ser", name: "Serine" },
  UCG: { abbr: "Ser", name: "Serine" },
  CCU: { abbr: "Pro", name: "Proline" },
  CCC: { abbr: "Pro", name: "Proline" },
  CCA: { abbr: "Pro", name: "Proline" },
  CCG: { abbr: "Pro", name: "Proline" },
  ACU: { abbr: "Thr", name: "Threonine" },
  ACC: { abbr: "Thr", name: "Threonine" },
  ACA: { abbr: "Thr", name: "Threonine" },
  ACG: { abbr: "Thr", name: "Threonine" },
  GCU: { abbr: "Ala", name: "Alanine" },
  GCC: { abbr: "Ala", name: "Alanine" },
  GCA: { abbr: "Ala", name: "Alanine" },
  GCG: { abbr: "Ala", name: "Alanine" },
  UAU: { abbr: "Tyr", name: "Tyrosine" },
  UAC: { abbr: "Tyr", name: "Tyrosine" },
  UAA: { abbr: "STOP", name: "Stop Signal (Ochre)" },
  UAG: { abbr: "STOP", name: "Stop Signal (Amber)" },
  CAU: { abbr: "His", name: "Histidine" },
  CAC: { abbr: "His", name: "Histidine" },
  CAA: { abbr: "Gln", name: "Glutamine" },
  CAG: { abbr: "Gln", name: "Glutamine" },
  AAU: { abbr: "Asn", name: "Asparagine" },
  AAC: { abbr: "Asn", name: "Asparagine" },
  AAA: { abbr: "Lys", name: "Lysine" },
  AAG: { abbr: "Lys", name: "Lysine" },
  GAU: { abbr: "Asp", name: "Aspartic Acid" },
  GAC: { abbr: "Asp", name: "Aspartic Acid" },
  GAA: { abbr: "Glu", name: "Glutamic Acid" },
  GAG: { abbr: "Glu", name: "Glutamic Acid" },
  UGU: { abbr: "Cys", name: "Cysteine" },
  UGC: { abbr: "Cys", name: "Cysteine" },
  UGA: { abbr: "STOP", name: "Stop Signal (Opal)" },
  UGG: { abbr: "Trp", name: "Tryptophan" },
  CGU: { abbr: "Arg", name: "Arginine" },
  CGC: { abbr: "Arg", name: "Arginine" },
  CGA: { abbr: "Arg", name: "Arginine" },
  CGG: { abbr: "Arg", name: "Arginine" },
  AGU: { abbr: "Ser", name: "Serine" },
  AGC: { abbr: "Ser", name: "Serine" },
  AGA: { abbr: "Arg", name: "Arginine" },
  AGG: { abbr: "Arg", name: "Arginine" },
  GGU: { abbr: "Gly", name: "Glycine" },
  GGC: { abbr: "Gly", name: "Glycine" },
  GGA: { abbr: "Gly", name: "Glycine" },
  GGG: { abbr: "Gly", name: "Glycine" },
};

const BASES = ["A", "C", "G", "T"] as const;

/** Encode any short text string deterministically into 3-base DNA triplets + RNA + amino acids. */
export function encodeTextToDna(input: string): {
  dnaCoding: string;
  dnaComplement: string;
  mrna: string;
  codons: Array<{ dna: string; mrna: string; amino: string; aminoFull: string }>;
  gcPercent: number;
} {
  const cleaned = input.trim().slice(0, 16) || "BIO";
  const triplets: string[] = ["ATG"]; // always start with real biological Start codon!

  for (let i = 0; i < cleaned.length; i++) {
    const code = cleaned.charCodeAt(i);
    // Map byte deterministically into 3 bases while avoiding accidental premature STOP codons
    const b1 = BASES[(code >> 4) & 3];
    const b2 = BASES[(code >> 2) & 3];
    const b3 = BASES[code & 3];
    let triplet = `${b1}${b2}${b3}`;
    if (triplet === "TAA" || triplet === "TAG" || triplet === "TGA") {
      triplet = "TGG";
    }
    triplets.push(triplet);
  }
  triplets.push("TAA"); // real Stop codon!

  const dnaCoding = triplets.join("");
  const compMap: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
  const dnaComplement = dnaCoding
    .split("")
    .map((b) => compMap[b] ?? b)
    .join("");
  const mrna = dnaCoding.replace(/T/g, "U");

  const codons = triplets.map((dna) => {
    const rna = dna.replace(/T/g, "U");
    const entry = RNA_CODON_TABLE[rna] ?? { abbr: "Gly", name: "Glycine" };
    return {
      dna,
      mrna: rna,
      amino: entry.abbr,
      aminoFull: entry.name,
    };
  });

  const gcCount = dnaCoding.split("").filter((b) => b === "G" || b === "C").length;
  const gcPercent = Math.round((gcCount / dnaCoding.length) * 100);

  return { dnaCoding, dnaComplement, mrna, codons, gcPercent };
}
