import { describe, expect, it } from "vitest";

import { invoiceMimeType, isIsoDate, keepUntil, missingSaleNumbers, toCsv } from "@/lib/factures/archive";
import { crc32, createZip } from "@/lib/factures/zip";

describe("archive des factures", () => {
  it("contrôle le type de fichier et la date", () => {
    expect(invoiceMimeType("facture.PDF")).toBe("application/pdf");
    expect(invoiceMimeType("virus.exe")).toBeNull();
    expect(isIsoDate("2026-02-28")).toBe(true);
    expect(isIsoDate("2026-02-30")).toBe(false);
  });

  it("calcule la fin de conservation", () => {
    expect(keepUntil("2026-03-15")).toBe("31/12/2036");
  });

  it("signale les trous de numérotation des ventes uniquement", () => {
    expect(missingSaleNumbers([
      { direction: "sale", invoice_number: "F2026-001" },
      { direction: "sale", invoice_number: "F2026-003" },
      { direction: "purchase", invoice_number: "A-10" },
    ])).toEqual(["F2026-002"]);
  });

  it("neutralise les formules dans l'index CSV", () => {
    const csv = toCsv([{ id: "1", direction: "sale", party_name: "=1+1", invoice_number: "F1", invoice_date: "2026-01-02", amount_ttc: 12.5, original_name: "a.pdf" }]);
    expect(csv).toContain(`"'=1+1";12,50`);
  });

  it("produit une archive ZIP", () => {
    expect(crc32(Buffer.from("123456789"))).toBe(0xcbf43926);
    const zip = createZip([{ name: "a.txt", data: Buffer.from("bonjour") }]);
    expect(zip.readUInt32LE(0)).toBe(0x04034b50);
    expect(zip.readUInt32LE(zip.length - 22)).toBe(0x06054b50);
  });
});
