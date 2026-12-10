import { describe, it, expect } from "vitest";
import {
  ASPECTS, FUNCTIONS, RITUALS, SKILLS, UNIFORMS, WEAPONS, addSpec, addWeapon, aspectBlock, aspectIssues, aspectPending, aspectSlots,
  aspectSkillBonus, allocMax, blankState, build, changeExtra, charFinal, charIssues, charsComplete, creditRange, damageBonus,
  damageWithDb, disruptionIssues, eduCheckResults, foundationIssues, funcOf, functionIssues, hpMax, isOccupational, luckFinal,
  maxSecurity, mov, mpMax, occPoints, occSpent, persPoints, pickOptions, pointsBlock, removeSpec, rm, rollChar, sanMax,
  sanStart, sanitizeState, setAge, setAgeLoss, setAlloc, setAspectChoice, setChar, setDisruption, setEduCheck, setEra,
  setFunction, setMethod, setPick, sheetReady, sheetText, shownSkills, skillBase, skillIssues, skillPending, skillValue,
  skillsComplete, specKey, startingFavors, stepStatus, toggleAspect, toggleRitual, uniformSus, ageIssues, ageComplete,
  type Char, type ScpState,
} from "@/systems/scp-cthulhu/ficha/engine";

/** Pesquisadora da Era Moderna com 460 pontos: FOR 40, CON 50, TAM 60, DES 55, APA 50, INT 70, POD 65, EDU 70. */
function agent(s = blankState()): ScpState {
  setEra(s, "moderna");
  s.name = "Dra. Helena Vasquez";
  setMethod(s, "points");
  const v: Record<Char, number> = { for: 40, con: 50, tam: 60, des: 55, apa: 50, int: 70, pod: 65, edu: 70 };
  (Object.keys(v) as Char[]).forEach((c) => setChar(s, c, v[c]));
  s.luck = 50;
  setAge(s, 30);
  setEduCheck(s, 0, 85, 6); // 85 > 70: EDU 76
  return s;
}

describe("dados do livro", () => {
  it("15 Funções, 28 Aspectos, 5 rituais, 11 uniformes e 11 armas de referência", () => {
    expect(FUNCTIONS).toHaveLength(15);
    expect(ASPECTS).toHaveLength(28);
    expect(ASPECTS.filter((a) => a.type === "desvantagem")).toHaveLength(5);
    expect(ASPECTS.filter((a) => a.type === "poder")).toHaveLength(7);
    expect(RITUALS).toHaveLength(5);
    expect(UNIFORMS).toHaveLength(11);
    expect(WEAPONS).toHaveLength(11);
  });

  it("toda Função tem 8 vagas de perícia ocupacional", () => {
    for (const f of FUNCTIONS) expect(f.slots, f.label).toHaveLength(8);
  });

  it("as perícias citadas nas Funções existem", () => {
    const keys = new Set(SKILLS.map((k) => k.key));
    for (const f of FUNCTIONS) for (const slot of f.slots) {
      if (slot.t === "skill") expect(keys.has(slot.key), `${f.label}: ${slot.key}`).toBe(true);
      if (slot.t === "pick" && Array.isArray(slot.from)) slot.from.forEach((k) => expect(keys.has(k), `${f.label}: ${k}`).toBe(true));
    }
  });
});

describe("valores base por era (fichas Moderna e 1920)", () => {
  it("Rifles, História, Psicologia e Natação mudam com a era", () => {
    const s = blankState();
    setEra(s, "moderna");
    expect([skillBase(s, "armas:rifles"), skillBase(s, "historia"), skillBase(s, "psicologia"), skillBase(s, "natacao")]).toEqual([20, 20, 1, 10]);
    setEra(s, "1920");
    expect([skillBase(s, "armas:rifles"), skillBase(s, "historia"), skillBase(s, "psicologia"), skillBase(s, "natacao")]).toEqual([25, 5, 10, 20]);
  });

  it("Eletrônica e Usar Computadores só existem na Era Moderna; Cavalgar só aparece de saída em 1920", () => {
    const s = blankState();
    setEra(s, "1920");
    expect(shownSkills(s)).not.toContain("eletronica");
    expect(shownSkills(s)).not.toContain("computadores");
    expect(shownSkills(s)).toContain("cavalgar");
    setEra(s, "moderna");
    expect(shownSkills(s)).toContain("computadores");
    expect(shownSkills(s)).not.toContain("cavalgar");
  });

  it("perícias novas do SCP-Cthulhu: Anomalística 01, Memética 01, Conhecimento Anômalo 00, Taumaturgia 00, Ocultismo 05", () => {
    const s = agent();
    expect(["anomalistica", "memetica", "conhecimento", "taumaturgia", "ocultismo"].map((k) => skillBase(s, k))).toEqual([1, 1, 0, 0, 5]);
  });

  it("Esquivar = DES ÷ 2 e Língua (Nativa) = EDU", () => {
    const s = agent();
    expect(skillBase(s, "esquivar")).toBe(27);
    expect(skillBase(s, "lingua-nativa")).toBe(76);
  });
});

describe("características", () => {
  it("3D6 × 5 vai de 15 a 90 e (2D6+6) × 5 de 40 a 90", () => {
    expect(rollChar("3d6", () => 0).value).toBe(15);
    expect(rollChar("3d6", () => 0.999).value).toBe(90);
    expect(rollChar("2d6+6", () => 0).value).toBe(40);
    expect(rollChar("2d6+6", () => 0.999).value).toBe(90);
  });

  it("460 pontos completam; mais que isso ou fora de 15–90 é erro", () => {
    const s = agent();
    expect(charsComplete(s)).toBe(true);
    setChar(s, "for", 45);
    expect(charIssues(s).join()).toMatch(/465/);
    setChar(s, "for", 10);
    expect(charIssues(s).join()).toMatch(/FOR deve ficar entre 15 e 90/);
  });

  it("na rolagem, só valores possíveis de cada dado", () => {
    const s = agent();
    setMethod(s, "roll");
    expect(charIssues(s)).toEqual([]);
    setChar(s, "tam", 35);
    expect(charIssues(s).join()).toMatch(/TAM 35/);
    setChar(s, "tam", 62);
    expect(charIssues(s).join()).toMatch(/TAM 62/);
  });
});

describe("idade", () => {
  it("20–39: 1 teste de EDU; rolagem acima da EDU soma 1D10", () => {
    const s = agent();
    expect(eduCheckResults(s)[0]).toMatchObject({ before: 70, success: true, gain: 6 });
    expect(charFinal(s, "edu")).toBe(76);
    setEduCheck(s, 0, 40, 6);
    expect(charFinal(s, "edu")).toBe(70);
    expect(ageComplete(s)).toBe(true);
  });

  it("96 ou mais sempre evolui, até 99", () => {
    const s = agent();
    setChar(s, "edu", 95);
    setEduCheck(s, 0, 97, 9);
    expect(charFinal(s, "edu")).toBe(99);
  });

  it("15–19: −5 entre FOR e TAM, −5 de EDU, Sorte duas vezes (a maior)", () => {
    const s = agent();
    setAge(s, 17);
    expect(s.eduChecks).toHaveLength(0);
    expect(ageIssues(s)).toHaveLength(2);
    setAgeLoss(s, "for", 3);
    setAgeLoss(s, "tam", 9); // só cabem 2
    expect([charFinal(s, "for"), charFinal(s, "tam"), charFinal(s, "edu")]).toEqual([37, 58, 65]);
    setAgeLoss(s, "con", 5); // CON não entra nessa faixa
    expect(charFinal(s, "con")).toBe(50);
    s.luck2 = 70;
    expect(luckFinal(s)).toBe(70);
    expect(ageComplete(s)).toBe(true);
  });

  it("40–49: 2 testes de EDU, −5 entre FOR, CON e DES, APA −5 e MOV −1", () => {
    const s = agent();
    setAge(s, 45);
    expect(s.eduChecks).toHaveLength(2);
    setAgeLoss(s, "des", 5);
    expect(charFinal(s, "apa")).toBe(45);
    expect(charFinal(s, "des")).toBe(50);
    expect(mov(s)).toBe(6);
    expect(ageComplete(s)).toBe(false);
    setEduCheck(s, 1, 20, 3);
    expect(ageComplete(s)).toBe(true);
  });
});

describe("atributos derivados", () => {
  it("PV, SAN, PM, RM, MOV, BD e Corpo", () => {
    const s = agent();
    expect(hpMax(s)).toBe(11); // (50 + 60) ÷ 10
    expect(sanStart(s)).toBe(65);
    expect(sanMax(s)).toBe(99);
    expect(mpMax(s)).toBe(13);
    expect(rm(s)).toBe(67); // (65 + 70) ÷ 2
    expect(mov(s)).toBe(7); // DES e FOR menores que TAM
    expect([damageBonus(s), build(s)]).toEqual(["0", 0]); // FOR + TAM = 100
  });

  it("MOV 9 quando FOR e DES superam TAM; BD +1D4 de 125 a 164", () => {
    const s = agent();
    setChar(s, "for", 70);
    setChar(s, "des", 70);
    setChar(s, "tam", 55);
    expect(mov(s)).toBe(9);
    expect([damageBonus(s), build(s)]).toEqual(["+1D4", 1]);
  });

  it("dano com Bônus de Dano", () => {
    expect(damageWithDb("1D3+BD", "0")).toBe("1D3");
    expect(damageWithDb("1D4+2+BD", "−1")).toBe("1D4+2−1");
    expect(damageWithDb("1D6+BD", "+1D4")).toBe("1D6+1D4");
    expect(damageWithDb("1D10", "+1D4")).toBe("1D10");
  });
});

describe("Classe de Disrupção", () => {
  it("Keneq: +5 de característica, +80 de perícia, 2 Aspectos com até 1 de Poder", () => {
    const s = agent();
    setFunction(s, "pesquisador");
    expect(persPoints(s)).toBe(140);
    setDisruption(s, "keneq");
    expect(persPoints(s)).toBe(220);
    expect(disruptionIssues(s)).toHaveLength(1);
    changeExtra(s, "pod", 1);
    changeExtra(s, "int", 1); // passa do total
    expect([charFinal(s, "pod"), charFinal(s, "int")]).toEqual([70, 70]);
    expect(disruptionIssues(s)).toEqual([]);
    expect(sanStart(s)).toBe(70);
    expect(aspectSlots(s)).toBe(2);
    toggleAspect(s, "sensitivo");
    expect(aspectBlock(s, "imune")).toMatch(/até 1 de Poder/);
  });

  it("Dark só permite Talento ou História", () => {
    const s = agent();
    expect(aspectBlock(s, "sensitivo")).toMatch(/não permite/);
    expect(aspectBlock(s, "atirador")).toBeNull();
  });

  it("voltar a uma classe menor zera as características extras", () => {
    const s = agent();
    setDisruption(s, "amida");
    changeExtra(s, "for", 1);
    changeExtra(s, "for", 1);
    setDisruption(s, "keneq");
    expect(s.charExtra).toEqual({});
  });
});

describe("Função e perícias", () => {
  it("Pesquisador: EDU × 4, duas Ciências, uma Língua e uma à escolha", () => {
    const s = agent();
    setFunction(s, "pesquisador");
    expect(occPoints(s)).toBe(304);
    expect(s.specs.filter((x) => x.locked).map((x) => x.group)).toEqual(["ciencia", "ciencia", "lingua"]);
    expect(functionIssues(s)).toHaveLength(2); // escolha + nomes
    s.specs[0].name = "Biologia";
    s.specs[1].name = "Química";
    s.specs[2].name = "Latim";
    expect(pickOptions(s, 7)).not.toContain("conhecimento");
    expect(pickOptions(s, 7)).not.toContain("taumaturgia");
    expect(pickOptions(s, 7)).not.toContain("anomalistica"); // já é ocupacional
    setPick(s, 7, "memetica");
    expect(functionIssues(s)).toEqual([]);
    expect(isOccupational(s, "credito")).toBe(true);
    expect(creditRange(s)).toEqual([20, 50]);
  });

  it("Agente de Campo usa a maior entre DES e APA", () => {
    const s = agent();
    setFunction(s, "agente-campo");
    expect(occPoints(s)).toBe(76 * 2 + 55 * 2);
    expect(pickOptions(s, 5).every((k) => k.startsWith("armas:"))).toBe(true);
    expect(pickOptions(s, 1).sort()).toEqual(["charme", "intimidacao", "labia", "persuasao"]);
  });

  it("nenhuma perícia acima de 90% e pontos ocupacionais só nas perícias da Função", () => {
    const s = agent();
    setFunction(s, "pesquisador");
    setAlloc(s, "anomalistica", "occ", 200);
    expect(skillValue(s, "anomalistica")).toBe(90);
    setAlloc(s, "anomalistica", "pers", 10);
    expect(skillValue(s, "anomalistica")).toBe(90);
    setAlloc(s, "furtividade", "occ", 30);
    expect(occSpent(s)).toBe(89);
    setAlloc(s, "furtividade", "pers", 30);
    expect(skillValue(s, "furtividade")).toBe(50);
  });

  it("pontos não passam do total disponível", () => {
    const s = agent();
    setFunction(s, "pesquisador");
    setAlloc(s, "credito", "pers", 40);
    for (const k of ["encontrar", "escutar", "furtividade"]) setAlloc(s, k, "pers", 60);
    expect(allocMax(s, "dirigir", "pers")).toBe(0);
    expect(persPoints(s) - 40 - 60 - 40).toBe(0);
  });

  it("Conhecimento Anômalo não recebe pontos; Taumaturgia só com Poder ou professor", () => {
    const s = agent();
    setFunction(s, "pesquisador");
    expect(pointsBlock(s, "conhecimento")).toMatch(/não pode/);
    setAlloc(s, "conhecimento", "pers", 10);
    expect(skillValue(s, "conhecimento")).toBe(0);
    expect(pointsBlock(s, "taumaturgia")).toMatch(/Poder/);
    setFunction(s, "taumaturgico");
    expect(pointsBlock(s, "taumaturgia")).toBeNull();
    setAlloc(s, "taumaturgia", "occ", 30);
    expect(skillValue(s, "taumaturgia")).toBe(30);
  });

  it("Nível de Crédito precisa ficar na faixa da Função", () => {
    const s = agent();
    setFunction(s, "pesquisador");
    expect(skillPending(s).join()).toMatch(/pelo menos 20/);
    setAlloc(s, "credito", "occ", 60);
    expect(skillIssues(s).join()).toMatch(/no máximo 50/);
  });

  it("trocar a Função zera os pontos ocupacionais e tira as especializações dela", () => {
    const s = agent();
    setFunction(s, "pesquisador");
    const sci = specKey(s.specs[0]);
    setAlloc(s, sci, "occ", 30);
    setAlloc(s, sci, "pers", 10);
    setAlloc(s, "furtividade", "pers", 20);
    setFunction(s, "oficial");
    expect(s.specs).toHaveLength(0);
    expect(s.alloc[sci]).toBeUndefined();
    expect(s.alloc.furtividade).toEqual({ occ: 0, pers: 20 });
    expect(occSpent(s)).toBe(0);
  });

  it("especialização já criada é reaproveitada pela vaga com o mesmo nome", () => {
    const s = agent();
    const k = addSpec(s, "ciencia", "Matemática");
    setFunction(s, "pesquisador");
    setAlloc(s, k, "pers", 15);
    setFunction(s, "memeticista");
    expect(s.occPicks).toContain(k);
    expect(s.alloc[k]).toEqual({ occ: 0, pers: 15 });
  });

  it("especialização criada pela Função não pode ser removida; a do jogador pode", () => {
    const s = agent();
    setFunction(s, "pesquisador");
    removeSpec(s, specKey(s.specs[0]));
    expect(s.specs).toHaveLength(3);
    const k = addSpec(s, "pilotar", "Aeronave");
    removeSpec(s, k);
    expect(s.specs).toHaveLength(3);
  });

  it("Pessoal Classe-D: Classe D e Nível 0", () => {
    const s = agent();
    setFunction(s, "classe-d");
    expect([s.personnel, s.security]).toEqual(["D", 0]);
    s.personnel = "C";
    expect(foundationIssues(s).join()).toMatch(/Classe-D/);
    s.personnel = "D";
    setFunction(s, "arquivista");
    expect([s.personnel, s.security]).toEqual(["C", 2]);
  });

  it("ocupação do Livro do Guardião: fórmula e faixa de crédito livres, 8 perícias à escolha", () => {
    const s = agent();
    setFunction(s, "outra");
    s.custom = { name: "Detetive particular", formula: "edu2-des-apa", creditMin: 9, creditMax: 30 };
    expect(funcOf(s)!.label).toBe("Detetive particular");
    expect(occPoints(s)).toBe(76 * 2 + 55 * 2);
    expect(creditRange(s)).toEqual([9, 30]);
    expect(s.occPicks).toHaveLength(8);
  });

  it("perícias completas quando os dois totais são gastos", () => {
    const s = agent();
    setFunction(s, "arquivista");
    // 304 ocupacionais
    setAlloc(s, "credito", "occ", 30);
    for (const k of ["bibliotecas", "historia", "ocultismo", "avaliacao"]) setAlloc(s, k, "occ", 50);
    setAlloc(s, "contabilidade", "occ", 54);
    setAlloc(s, "anomalistica", "occ", 20);
    // 140 de interesse pessoal
    setAlloc(s, "furtividade", "pers", 40);
    setAlloc(s, "escutar", "pers", 50);
    setAlloc(s, "psicologia", "pers", 50);
    s.specs[0].name = "Latim";
    expect(skillPending(s)).toEqual([]);
    expect(skillsComplete(s)).toBe(true);
  });
});

describe("Aspectos", () => {
  it("Veterano de Guerra soma +20 na Armas de Fogo escolhida e em Primeiros Socorros", () => {
    const s = agent();
    toggleAspect(s, "veterano");
    expect(skillValue(s, "armas:pistolas")).toBe(40);
    setAspectChoice(s, "veterano", "armas:rifles");
    expect(skillValue(s, "armas:pistolas")).toBe(20);
    expect(skillValue(s, "armas:rifles")).toBe(40);
    expect(skillValue(s, "primeiros-socorros")).toBe(50);
  });

  it("Desvantagem dá 1 Aspecto extra; só 1 por agente", () => {
    const s = agent();
    toggleAspect(s, "atirador");
    expect(aspectBlock(s, "calma")).toMatch(/já foram usadas/);
    toggleAspect(s, "corpo-fragil");
    expect(aspectSlots(s)).toBe(2);
    expect(aspectBlock(s, "suscetivel")).toMatch(/Só 1 Desvantagem/);
    toggleAspect(s, "calma");
    expect(aspectIssues(s)).toEqual([]);
    expect(aspectPending(s)).toEqual([]);
    expect(hpMax(s)).toBe(9);
  });

  it("efeitos em PV, SAN, RM, SUS e Nível de Crédito", () => {
    const s = agent();
    setDisruption(s, "amida");
    for (const k of ["corpo-duro", "mente-fechada", "sobrevivente", "academico"]) toggleAspect(s, k);
    expect(hpMax(s)).toBe(13);
    expect(rm(s)).toBe(77);
    expect(sanStart(s)).toBe(70);
    expect(aspectSkillBonus(s, "credito")).toBe(10);
    toggleAspect(s, "academico");
    toggleAspect(s, "rosto-comum");
    expect(uniformSus(s, "jaleco")).toBe(1);
    toggleAspect(s, "aparencia");
    expect(uniformSus(s, "jaleco")).toBe(2);
  });

  it("Suscetível tira 15 de RM; Chantageado tira 5 de SAN e todos os Favores", () => {
    const s = agent();
    s.dept = "SCI";
    expect(startingFavors(s)).toEqual({ SCI: 1 });
    toggleAspect(s, "chantageado");
    expect(sanStart(s)).toBe(60);
    expect(startingFavors(s)).toEqual({});
    toggleAspect(s, "chantageado");
    toggleAspect(s, "suscetivel");
    expect(rm(s)).toBe(52);
  });

  it("Família na Fundação: 3 Favores do Departamento", () => {
    const s = agent();
    s.dept = "MED";
    toggleAspect(s, "familia");
    expect(startingFavors(s)).toEqual({ MED: 3 });
  });

  it("Recrutado do GdI: +20 Anomalística e Nível de Segurança até 3", () => {
    const s = agent();
    toggleAspect(s, "recrutado");
    expect(skillValue(s, "anomalistica")).toBe(21);
    expect(aspectPending(s).join()).toMatch(/Grupo de Interesse/);
    expect(maxSecurity(s)).toBe(3);
    s.security = 4;
    expect(foundationIssues(s).join()).toMatch(/máximo é 3/);
  });

  it("Taumaturgo Nato: +20 em Taumaturgia, libera pontos e 2 rituais", () => {
    const s = agent();
    setDisruption(s, "keneq");
    toggleAspect(s, "taumaturgo");
    expect(skillValue(s, "taumaturgia")).toBe(20);
    expect(pointsBlock(s, "taumaturgia")).toBeNull();
    ["circulo", "visao", "contato"].forEach((k) => toggleRitual(s, k));
    expect(s.rituals).toEqual(["circulo", "visao"]);
    toggleAspect(s, "taumaturgo");
    expect(s.rituals).toEqual([]);
  });
});

describe("era e equipamento", () => {
  it("voltar para 1920 tira o Analista de Sistemas e o que só existe na Moderna", () => {
    const s = agent();
    setFunction(s, "analista");
    setAlloc(s, "computadores", "occ", 40);
    addWeapon(s, "pistola9");
    addWeapon(s, "revolver");
    s.uniforms[0].key = "nbq";
    setEra(s, "1920");
    expect(s.func).toBeNull();
    expect(s.alloc.computadores).toBeUndefined();
    expect(s.weapons.map((w) => w.ref)).toEqual(["revolver"]);
    expect(s.uniforms[0].key).toBeNull();
  });

  it("memeticista em 1920 só pode escolher Usar Bibliotecas", () => {
    const s = agent();
    setEra(s, "1920");
    setFunction(s, "memeticista");
    expect(pickOptions(s, 5)).toEqual(["bibliotecas"]);
  });
});

describe("estado, etapas e ficha", () => {
  it("sanitizeState recupera um estado salvo e descarta lixo", () => {
    const s = agent();
    setFunction(s, "pesquisador");
    setAlloc(s, "anomalistica", "occ", 40);
    toggleAspect(s, "atirador");
    expect(sanitizeState(JSON.parse(JSON.stringify(s)))).toEqual(s);
    const junk = sanitizeState({ era: "1850", chars: { for: 500, xyz: 3 }, alloc: { nada: { occ: 5 } }, aspects: [{ key: "voar" }], func: "astronauta" });
    expect(junk.era).toBeNull();
    expect(junk.chars.for).toBe(99);
    expect(junk.alloc).toEqual({});
    expect(junk.aspects).toEqual([]);
    expect(junk.func).toBeNull();
  });

  it("status das etapas e ficha pronta", () => {
    const s = blankState();
    expect(stepStatus(s, "era").state).toBe("todo");
    expect(sheetReady(s)).toBe(false);
    agent(s);
    expect(stepStatus(s, "caracteristicas")).toEqual({ state: "done", text: "460 pontos" });
    expect(stepStatus(s, "idade")).toEqual({ state: "done", text: "30 anos" });
    expect(stepStatus(s, "derivados").state).toBe("done");
    expect(stepStatus(s, "pericias").text).toBe("Requer Função");
    setFunction(s, "pesquisador");
    expect(sheetReady(s)).toBe(true);
    s.dept = "SCI";
    s.title = "Cientista Cética";
    expect(stepStatus(s, "fundacao")).toEqual({ state: "done", text: "SCI · Classe C · N2" });
  });

  it("ficha em texto", () => {
    const s = agent();
    s.dept = "SCI";
    s.title = "Cientista Cética";
    setFunction(s, "pesquisador");
    toggleAspect(s, "calma");
    const t = sheetText(s);
    expect(t).toMatch(/Dra\. Helena Vasquez — “Cientista Cética”/);
    expect(t).toMatch(/Pesquisador · SCI/);
    expect(t).toMatch(/PV 11 · SAN 65\/99 · Sorte 50 · PM 13 · RM 67 · MOV 7 · BD 0 · Corpo 0/);
    expect(t).toMatch(/Calma Clínica/);
    expect(t).toMatch(/Desarmado: Lutar \(Briga\) 25%, dano 1D3/);
  });
});
