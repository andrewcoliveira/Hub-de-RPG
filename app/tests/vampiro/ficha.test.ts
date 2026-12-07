import { describe, it, expect } from "vitest";
import {
  blankState, sanitizeState, setAttr, attrsComplete, canSetAttr, setSkillDist, setSkill, skillsComplete, canSetSkill, setClan,
  setAge, allowedGenerations, setClanDisc, discDots, togglePower, powerCheck, disciplineIssues, setPredator, predatorIssues,
  predatorPending, skillFinal, grantedAdvantages, humanity, bloodPotency, baneSeverity, health, willpower, addAdvantage,
  advantageBlock, meritsSpent, flawsTaken, advantageBudget, flawsRequired, raiseCost, xpLines, xpSpent, xpAvailable, setXp,
  autoSpecialtySkills, freeSpecialtyCount, paidSpecialtyCount, addSpecialty, ritualXp, formulaXp, toggleRitual, toggleThin,
  thinIssues, stepStatus, sheetReady, sheetText, POWERS, RITUALS, FORMULAS, CLANS, PREDATORS, ADVANTAGES, advIndex, powerIndex,
  type VampState, type Attr,
} from "@/systems/vampiro/ficha/engine";

function christopher(s = blankState()): VampState {
  // Exemplo do livro: Autocontrole 4, Vigor 1, Determinação/Carisma/Raciocínio 3, o resto 2
  const v: Record<Attr, number> = { autocontrole: 4, vigor: 1, determinacao: 3, carisma: 3, raciocinio: 3, forca: 2, destreza: 2, manipulacao: 2, inteligencia: 2 };
  (Object.keys(v) as Attr[]).forEach((a) => setAttr(s, a, v[a]));
  return s;
}

function balancedSkills(s: VampState): VampState {
  setSkillDist(s, "balanced");
  (["investigacao", "intuicao", "percepcao"] as const).forEach((k) => setSkill(s, k, 3));
  (["briga", "armasDeFogo", "lideranca", "furtividade", "manha"] as const).forEach((k) => setSkill(s, k, 2));
  (["atletismo", "conducao", "etiqueta", "persuasao", "labia", "medicina", "tecnologia"] as const).forEach((k) => setSkill(s, k, 1));
  return s;
}

describe("dados do livro", () => {
  it("9 opções de clã, 10 predadores, 88 poderes, 26 rituais e 7 fórmulas", () => {
    expect(CLANS).toHaveLength(9);
    expect(PREDATORS).toHaveLength(10);
    expect(POWERS).toHaveLength(88);
    expect(RITUALS).toHaveLength(26);
    expect(FORMULAS).toHaveLength(7);
  });
  it("clãs têm três Disciplinas (exceto Caitiff e sangue-ralo)", () => {
    CLANS.filter((c) => !["caitiff", "sangueRalo"].includes(c.key)).forEach((c) => expect(c.disciplines).toHaveLength(3));
  });
  it("chaves e referências de vantagens dos predadores existem", () => {
    PREDATORS.forEach((p) => [...p.grants, ...(p.choice?.options.flat() ?? []), ...(p.splits?.flatMap((x) => [x.a, x.b]) ?? [])]
      .forEach((g) => expect(advIndex.has(g.adv), g.adv).toBe(true)));
    expect(new Set(ADVANTAGES.map((a) => a.key)).size).toBe(ADVANTAGES.length);
    POWERS.filter((p) => p.prereq).forEach((p) => expect(powerIndex.has(p.prereq!)).toBe(true));
  });
});

describe("atributos (4 / 3 3 3 / 2 2 2 2 / 1)", () => {
  it("exemplo do Christopher fecha a distribuição", () => {
    const s = christopher();
    expect(attrsComplete(s)).toBe(true);
    expect(health(s)).toBe(4);           // Vigor 1 + 3
    expect(willpower(s)).toBe(7);        // Autocontrole 4 + Determinação 3
  });
  it("não deixa repetir o 4 nem passar dos três 3", () => {
    const s = blankState();
    setAttr(s, "forca", 4);
    expect(canSetAttr(s, "destreza", 4)).toBe(false);
    setAttr(s, "destreza", 3); setAttr(s, "vigor", 3); setAttr(s, "carisma", 3);
    expect(canSetAttr(s, "manipulacao", 3)).toBe(false);
  });
});

describe("perícias e especializações", () => {
  it("distribuição equilibrada: 3×3, 5×2, 7×1", () => {
    const s = balancedSkills(blankState());
    expect(skillsComplete(s)).toBe(true);
    expect(canSetSkill(s, "ocultismo", 1)).toBe(false);
  });
  it("especialista permite um 4", () => {
    const s = blankState();
    setSkillDist(s, "specialist");
    expect(setSkill(s, "ocultismo", 4)).toBe(true);
    expect(canSetSkill(s, "ciencias", 4)).toBe(false);
  });
  it("Acadêmicos, Ofícios, Performance e Ciências ganham especialização grátis, mais uma livre", () => {
    const s = blankState();
    setSkillDist(s, "jack");
    setSkill(s, "academicos", 2); setSkill(s, "ciencias", 1);
    expect(autoSpecialtySkills(s)).toEqual(["academicos", "ciencias"]);
    expect(freeSpecialtyCount(s)).toBe(3);
    addSpecialty(s, "academicos"); addSpecialty(s, "ciencias"); addSpecialty(s, "academicos"); addSpecialty(s, "ciencias");
    expect(paidSpecialtyCount(s)).toBe(1);
  });
});

describe("clã, idade e geração", () => {
  it("neófito: 12ª ou 13ª; ancilla: 10ª ou 11ª; sangue-ralo vira cria de 14ª+", () => {
    const s = blankState();
    expect(allowedGenerations(s)).toEqual([12, 13]);
    setClan(s, "sangueRalo");
    expect(s.age).toBe("childe");
    expect(s.generation).toBe(14);
    expect(bloodPotency(s)).toBe(0);
    setAge(s, "ancilla");
    expect(s.clan).toBeNull();
    expect(s.generation).toBe(11);
  });
  it("ancilla: Potência 2, Humanidade 6, +2 Vantagens, +2 Defeitos e 35 XP", () => {
    const s = blankState();
    setAge(s, "ancilla");
    setClan(s, "ventrue");
    expect(bloodPotency(s)).toBe(2);
    expect(humanity(s)).toBe(6);
    expect(advantageBudget(s)).toBe(9);
    expect(flawsRequired(s)).toBe(4);
    expect(xpAvailable(s)).toBe(35);
    expect(baneSeverity(s)).toBe(1);
  });
});

describe("disciplinas", () => {
  it("exemplo da Carmen: Nosferatu com Ofuscação 2 e Animalismo 1", () => {
    const s = blankState();
    setClan(s, "nosferatu");
    setClanDisc(s, 0, "ofuscacao");
    setClanDisc(s, 1, "animalismo");
    expect(discDots(s, "ofuscacao")).toBe(2);
    expect(togglePower(s, "cloak-of-shadows")).toBe("added");
    expect(togglePower(s, "unseen-passage")).toBe("added");
    expect(togglePower(s, "silence-of-death")).toBe("full");
    expect(togglePower(s, "bond-famulus")).toBe("added");
    expect(disciplineIssues(s)).toEqual([]);
  });
  it("exemplo da Martha: Fortitude 2 não pega Feras Resistentes sem Animalismo", () => {
    const s = blankState();
    setClan(s, "ventrue");
    setClanDisc(s, 0, "fortitude");
    expect(powerCheck(s, POWERS.find((p) => p.key === "toughness")!)).toBeNull();
    expect(powerCheck(s, POWERS.find((p) => p.key === "enduring-beasts")!)).toMatch(/Animalismo 1/);
    expect(powerCheck(s, POWERS.find((p) => p.key === "defy-bane")!)).toMatch(/Fortitude 3/);
  });
  it("Caitiff escolhem quaisquer Disciplinas e pagam × 6", () => {
    const s = blankState();
    setClan(s, "caitiff");
    setClanDisc(s, 0, "metamorfose");
    setClanDisc(s, 1, "feiticaria");
    expect(discDots(s, "feiticaria")).toBe(1);
    expect(grantedAdvantages(s).map((g) => g.grant.adv)).toContain("suspect");
    expect(advantageBlock(s, advIndex.get("status")!)).toMatch(/Caitiff/);
  });
  it("Feitiçaria de Sangue dá um ritual de nível 1 grátis", () => {
    const s = blankState();
    setClan(s, "tremere");
    setClanDisc(s, 0, "feiticaria");
    toggleRitual(s, "blood-walk");
    expect(ritualXp(s)).toBe(0);
    toggleRitual(s, "ward-against-ghouls");
    toggleRitual(s, "eyes-of-babel");
    expect(ritualXp(s)).toBe(3 + 6);
  });
});

describe("tipo de predador", () => {
  it("Gato de Beco: especialização, Disciplina, –1 Humanidade e Contatos 3", () => {
    const s = christopher(blankState());
    setClan(s, "brujah");
    setPredator(s, "alleycat");
    expect(predatorPending(s)).toHaveLength(2);
    s.predatorSpecialty = 1; // Briga (Agarrar)
    s.predatorDisc = "potencia";
    expect(predatorPending(s)).toEqual([]);
    expect(humanity(s)).toBe(6);
    expect(discDots(s, "potencia")).toBe(1);
    expect(skillFinal(s, "briga")).toBe(1); // sem pontos em Briga: ganha um
    expect(grantedAdvantages(s)[0].grant).toMatchObject({ adv: "contacts", dots: 3 });
  });
  it("Sanguessuga aumenta a Potência; Ventrue não podem ser Fazendeiros", () => {
    const s = blankState();
    setClan(s, "toreador");
    setPredator(s, "blood-leech");
    expect(bloodPotency(s)).toBe(2);
    const v = blankState();
    setClan(v, "ventrue");
    setPredator(v, "farmer");
    expect(predatorIssues(v)[0]).toMatch(/Ventrue/);
  });
  it("Feitiçaria pelo predador só para Tremere", () => {
    const s = blankState();
    setClan(s, "toreador");
    setPredator(s, "osiris");
    expect(s.predatorDisc).toBe("presenca");
  });
});

describe("vantagens", () => {
  it("exemplo do Klaus: 7 pontos e 2 de Defeito", () => {
    const s = blankState();
    setClan(s, "brujah");
    addAdvantage(s, "mask", 2);
    addAdvantage(s, "resources", 2);
    addAdvantage(s, "allies", 2);
    addAdvantage(s, "contacts", 1);
    addAdvantage(s, "shunned", 2);
    expect(meritsSpent(s)).toBe(7);
    expect(flawsTaken(s)).toBe(2);
    expect(stepStatus(s, "vantagens").state).toBe("done");
  });
  it("Nosferatu não mexem na Aparência; Arcaico só para ancillae", () => {
    const s = blankState();
    setClan(s, "nosferatu");
    expect(advantageBlock(s, advIndex.get("beautiful")!)).toMatch(/Nosferatu/);
    expect(advantageBlock(s, advIndex.get("archaic")!)).toMatch(/ancillae/);
  });
  it("sangue-ralo: Méritos e Defeitos em igual número", () => {
    const s = blankState();
    setClan(s, "sangueRalo");
    toggleThin(s, "merit", "thin-blood-alchemist");
    expect(discDots(s, "alquimia")).toBe(1);
    expect(thinIssues(s).join()).toMatch(/igualar/);
    toggleThin(s, "flaw", "baby-teeth");
    expect(thinIssues(s)).toEqual([]);
    expect(formulaXp(s)).toBe(0);
  });
});

describe("experiência", () => {
  it("custo: novo nível × 5 para Atributos (Autocontrole 2→4 = 15 + 20)", () => {
    expect(raiseCost(2, 4, 5)).toBe(35);
    const s = christopher();
    setAge(s, "ancilla");
    setXp(s, "attrs", "forca", 2);
    expect(xpLines(s)[0]).toMatchObject({ label: "Força 2 → 4", cost: 35 });
  });
  it("Disciplina de clã × 5, de fora × 7", () => {
    const s = blankState();
    setClan(s, "brujah");
    setClanDisc(s, 0, "potencia");
    setXp(s, "disciplines", "potencia", 1); // 2 → 3 = 15
    setXp(s, "disciplines", "auspicios", 1); // 0 → 1 = 7
    expect(xpSpent(s)).toBe(22);
  });
});

describe("estado", () => {
  it("ficha completa, texto e restauração", () => {
    const s = balancedSkills(christopher());
    s.name = "Thomas";
    setClan(s, "ventrue");
    expect(sheetReady(s)).toBe(true);
    expect(sheetText(s)).toMatch(/Thomas — Ventrue, 13ª Geração/);
    expect(sanitizeState(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it("sanitize descarta lixo", () => {
    const s = sanitizeState({ clan: "lasombra", attrs: { forca: 9 }, powers: ["nada", "awe"], generation: 3, age: "elder" });
    expect(s.clan).toBeNull();
    expect(s.attrs.forca).toBe(0);
    expect(s.powers).toEqual(["awe"]);
    expect(s.age).toBe("neonate");
    expect(s.generation).toBe(13);
  });
});
