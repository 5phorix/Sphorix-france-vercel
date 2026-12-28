import { describe, expect, it } from "vitest";

import { RESOURCES, addDays, getResource, parseRecord, slugify, todayInParis } from "@/lib/admin/resources";

describe("rubriques de l'administration", () => {
  it("refuse les rubriques inconnues", () => {
    expect(getResource("constructor")).toBeNull();
    expect(getResource("clients")?.table).toBe("platform_subscribers");
  });

  it("ne garde que les champs prévus", () => {
    const result = parseRecord(RESOURCES.clients, { company_name: " Atelier ", email: "A@B.FR", status: "prospect", role: "owner" });
    expect(result.values).toMatchObject({ company_name: "Atelier", email: "a@b.fr" });
    expect(result.values).not.toHaveProperty("role");
  });

  it("contrôle les valeurs", () => {
    expect(parseRecord(RESOURCES.agenda, { title: "x", event_date: "2026-02-30", kind: "Relance" }).error).toContain("date invalide");
    expect(parseRecord(RESOURCES.contrats, { title: "x", status: "autre" }).error).toContain("choix invalide");
    expect(parseRecord(RESOURCES.contrats, { title: "x", status: "signé", amount: "12,5" }).values).toMatchObject({ amount: 12.5, end_date: null, client_id: null });
  });

  it("calcule les dates et les adresses d'articles", () => {
    expect(addDays("2026-12-28", 7)).toBe("2027-01-04");
    expect(todayInParis(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
    expect(slugify("Déclarer à l’URSSAF !")).toBe("declarer-a-l-urssaf");
  });
});
