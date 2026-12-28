import { describe, expect, it } from "vitest";

import { parseStockSheetCsv, parseStockSheetRows } from "@/lib/suite/stock-import";

describe("parseStockSheetCsv", () => {
  it("lit les colonnes françaises, les nombres décimaux et les lots", () => {
    const result = parseStockSheetCsv("Référence;Désignation;Quantité;Unité;Lot;Date d’expiration\nCAF-001;Café arabica;12,5;sac;CAF-2601;31/12/2027\n");

    expect(result.errors).toEqual([]);
    expect(result.rows).toEqual([{
      reference: "CAF-001",
      designation: "Café arabica",
      quantity: 12.5,
      unit: "sac",
      lot: "CAF-2601",
      expiration: "2027-12-31",
    }]);
  });

  it("respecte les virgules dans les cellules CSV entre guillemets", () => {
    const result = parseStockSheetCsv('Référence,Désignation,Stock\nART-01,"Produit, format XL",3\n');

    expect(result.rows[0]?.designation).toBe("Produit, format XL");
    expect(result.rows[0]?.quantity).toBe(3);
  });

  it("signale les lignes incomplètes et les dates impossibles", () => {
    const result = parseStockSheetRows([
      ["Référence", "Désignation", "Quantité", "Date expiration"],
      ["ART-01", "Article", "3", "31/02/2027"],
      ["", "Article sans quantité", ""],
    ]);

    expect(result.rows).toEqual([]);
    expect(result.errors).toEqual([
      "Ligne 2 : date d’expiration invalide.",
      "Ligne 3 : référence ou désignation et quantité valide requises.",
    ]);
  });
});
