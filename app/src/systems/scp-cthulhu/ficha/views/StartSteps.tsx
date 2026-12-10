// ══════════════════════════════════════════════════════════════════
//  1 a 4 · Era, Características, Idade e Atributos derivados
// ══════════════════════════════════════════════════════════════════

import { useState } from "react";
import {
  AGE_BRACKETS, AGE_MAX, AGE_MIN, CHARS, ERAS, POINT_BUY, ROLL_LABEL, ageIssues, ageLossSpent, bracketOf, build, charAfterAge,
  charDef, charFinal, charIssues, charsComplete, damageBonus, eduCheckResults, hpBase, hpMax, luckFinal, mov, movBase, mpMax,
  pointsSpent, rm, rmBase, rollChar, rollEduCheck, rollLuck, sanMax, sanStart, setAge, setAgeLoss, setChar, setEduCheck, setEra,
  setMethod, skillBase, type Char, type CharRoll,
} from "../engine";
import { useFicha, useScp } from "../store";
import { Check, DiceIcon, Issues, Meter, NumInput, Stepper, Tri, goTo } from "./ui";

// ─── 1 · Era ──────────────────────────────────────────────────────

export function EraStep() {
  const s = useScp();
  const update = useFicha((x) => x.update);
  const field = (k: "name" | "player" | "sex" | "residence" | "birthplace", label: string, ph: string, max = 60) => (
    <label className="field">
      <span className="field-label">{label}</span>
      <input className="input" value={s[k]} maxLength={max} placeholder={ph} autoComplete="off"
        onChange={(e) => { const v = e.target.value; update((d) => { d[k] = v; }); }} />
    </label>
  );

  return (
    <>
      <div className="era-grid" role="radiogroup" aria-label="Era da campanha">
        {ERAS.map((e) => (
          <button key={e.key} type="button" role="radio" aria-checked={s.era === e.key}
            className={`era-card ${s.era === e.key ? "is-selected" : ""}`} onClick={() => update((d) => setEra(d, e.key))}>
            <span className="pick-check"><Check /></span>
            <span className="era-year">{e.key === "1920" ? "1920" : "Hoje"}</span>
            <span className="era-name">{e.label}</span>
            <span className="era-tag">{e.tagline}</span>
            <span className="era-tone">{e.tone}</span>
            <dl className="era-facts">
              {e.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </button>
        ))}
      </div>

      <div className="panel concept-panel">
        <h3 className="panel-title">Identificação do agente</h3>
        <label className="field">
          <span className="field-label">Nome do agente</span>
          <input className="input input-lg" value={s.name} maxLength={60} placeholder="Dra. Helena Vasquez" autoComplete="off"
            onChange={(e) => { const v = e.target.value; update((d) => { d.name = v; }); }} />
        </label>
        <div className="form-grid">
          {field("player", "Jogador", "Seu nome")}
          {field("sex", "Sexo", "", 30)}
          {field("residence", "Residência", s.era === "1920" ? "Arkham, Massachusetts" : "Site-19")}
          {field("birthplace", "Local de nascimento", "")}
          <label className="field">
            <span className="field-label">Capítulos sobrevividos</span>
            <NumInput value={s.chapters} max={99} label="Capítulos sobrevividos" placeholder="0" onCommit={(v) => update((d) => { d.chapters = v; })} />
            <small className="muted">Agente substituto: metade dos Capítulos do anterior.</small>
          </label>
        </div>
      </div>
    </>
  );
}

// ─── 2 · Características ──────────────────────────────────────────

const DiceFaces = ({ roll }: { roll?: CharRoll }) =>
  roll ? <span className="rc-dice" aria-hidden="true">{roll.dice.map((d, i) => <i key={i}>{d}</i>)}</span> : null;

export function CaracteristicasStep() {
  const s = useScp();
  const update = useFicha((x) => x.update);
  const [rolls, setRolls] = useState<Partial<Record<Char | "luck", CharRoll>>>({});
  const points = s.method === "points";

  function rollOne(c: Char) {
    const r = rollChar(charDef(c).roll);
    setRolls((x) => ({ ...x, [c]: r }));
    update((d) => setChar(d, c, r.value));
  }
  function rollLuckNow() {
    const r = rollLuck();
    setRolls((x) => ({ ...x, luck: r }));
    update((d) => { d.luck = r.value; });
  }
  function rollAll() {
    const any = CHARS.some((c) => s.chars[c.key]) || s.luck;
    if (any && !confirm("Rolar de novo todas as características e a Sorte?")) return;
    const next: Partial<Record<Char | "luck", CharRoll>> = {};
    for (const c of CHARS) next[c.key] = rollChar(c.roll);
    next.luck = rollLuck();
    setRolls(next);
    update((d) => { for (const c of CHARS) setChar(d, c.key, next[c.key]!.value); d.luck = next.luck!.value; });
  }

  return (
    <>
      <div className="segmented" role="group" aria-label="Como gerar as características">
        <button type="button" aria-pressed={!points} onClick={() => update((d) => setMethod(d, "roll"))}><DiceIcon />Rolar os dados</button>
        <button type="button" aria-pressed={points} onClick={() => update((d) => setMethod(d, "points"))}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19h16M7 16V9M12 16V5M17 16v-4" /></svg>Distribuir {POINT_BUY.total} pontos
        </button>
      </div>

      <div className="panel points-area">
        {points ? (
          <>
            <p>Distribua <strong>{POINT_BUY.total} pontos</strong> entre as oito características, com mínimo {POINT_BUY.min} e máximo {POINT_BUY.max} em cada. A Sorte é rolada normalmente.</p>
            <Meter label="Pontos distribuídos" used={pointsSpent(s)} total={POINT_BUY.total} />
          </>
        ) : (
          <div className="roll-intro">
            <p>Role cada característica (<strong>3D6 × 5</strong> ou <strong>(2D6 + 6) × 5</strong>) ou digite o que saiu nos seus dados à mesa.</p>
            <button type="button" className="btn btn-primary" onClick={rollAll}><DiceIcon />Rolar todas</button>
          </div>
        )}
      </div>

      <div className="char-grid">
        {CHARS.map((c) => {
          const v = s.chars[c.key];
          return (
            <div key={c.key} className={`char-tile ${v ? "is-set" : ""}`}>
              <div className="char-head">
                <span className="char-abbr">{c.abbr}</span>
                <span className="char-label">{c.label}</span>
              </div>
              <div className="char-ctrl">
                {points ? (
                  <>
                    <button type="button" className="btn btn-icon" aria-label={`Diminuir ${c.label}`} disabled={!v || v <= POINT_BUY.min}
                      onClick={() => update((d) => setChar(d, c.key, Math.max(POINT_BUY.min, (v || POINT_BUY.min + 5) - 5)))}>−</button>
                    <NumInput value={v} min={0} max={99} label={c.label} onCommit={(n) => update((d) => setChar(d, c.key, n))} />
                    <button type="button" className="btn btn-icon" aria-label={`Aumentar ${c.label}`} disabled={v >= POINT_BUY.max}
                      onClick={() => update((d) => setChar(d, c.key, v ? Math.min(POINT_BUY.max, v + 5) : POINT_BUY.min))}>+</button>
                  </>
                ) : (
                  <>
                    <NumInput value={v} min={0} max={99} label={c.label} onCommit={(n) => update((d) => setChar(d, c.key, n))} />
                    <button type="button" className="btn btn-icon" aria-label={`Rolar ${c.label}`} title={`Rolar ${ROLL_LABEL[c.roll]}`} onClick={() => rollOne(c.key)}><DiceIcon /></button>
                    <DiceFaces roll={rolls[c.key]} />
                  </>
                )}
              </div>
              <div className="char-foot">
                <small>{points ? "15 a 90" : ROLL_LABEL[c.roll]}</small>
                {v ? <Tri v={v} /> : <span className="muted small">—</span>}
              </div>
              <p className="char-use">{c.use}</p>
            </div>
          );
        })}
        <div className={`char-tile char-luck ${s.luck ? "is-set" : ""}`}>
          <div className="char-head"><span className="char-abbr">SOR</span><span className="char-label">Sorte</span></div>
          <div className="char-ctrl">
            <NumInput value={s.luck} min={0} max={99} label="Sorte" onCommit={(n) => update((d) => { d.luck = n; })} />
            <button type="button" className="btn btn-icon" aria-label="Rolar Sorte" title="Rolar 3D6 × 5" onClick={rollLuckNow}><DiceIcon /></button>
            <DiceFaces roll={rolls.luck} />
          </div>
          <div className="char-foot"><small>3D6 × 5</small>{s.luck ? <b className="num">{s.luck}</b> : <span className="muted small">—</span>}</div>
          <p className="char-use">Acaso a favor do agente. Pontos gastos só voltam na fase de evolução.</p>
        </div>
      </div>

      <Issues list={charIssues(s)} />

      <details className="panel sub-panel">
        <summary>Equivalência com o SCP RPG</summary>
        <p className="sub-body">Força → FOR, Destreza → DES, Saúde → CON, Percepção → perícias Encontrar e Escutar, Intelecto → INT e EDU, Vontade → POD, Carisma → APA, Destino → Sorte.</p>
      </details>
    </>
  );
}

// ─── 3 · Idade ────────────────────────────────────────────────────

export function IdadeStep() {
  const s = useScp();
  const update = useFicha((x) => x.update);
  const b = bracketOf(s);
  const results = eduCheckResults(s);
  const noChars = !CHARS.every((c) => s.chars[c.key]);

  return (
    <>
      <div className="panel age-panel">
        <label className="field age-field">
          <span className="field-label">Idade do agente</span>
          <span className="age-input">
            <NumInput value={s.age ?? 0} min={AGE_MIN} max={AGE_MAX} label="Idade" placeholder="anos" onCommit={(v) => update((d) => setAge(d, v || null))} />
            <span className="muted">anos ({AGE_MIN} a {AGE_MAX})</span>
          </span>
        </label>
        <p className="muted small">Agentes de campo da Fundação raramente têm menos de 20 anos.</p>
        <div className="table-wrap">
          <table className="prog-table age-table">
            <thead><tr><th>Idade</th><th>Efeitos (tabela do Livro do Guardião)</th></tr></thead>
            <tbody>
              {AGE_BRACKETS.map((x) => (
                <tr key={x.min} className={b === x ? "is-current" : "is-past"}>
                  <td>{x.label}</td>
                  <td>{[
                    x.loss ? `−${x.loss} entre ${x.lossFrom.map((c) => charDef(c).abbr).join(", ")}` : "",
                    x.eduLoss ? `EDU −${x.eduLoss}` : "",
                    x.appLoss ? `APA −${x.appLoss}` : "",
                    x.eduChecks ? `${x.eduChecks} teste${x.eduChecks > 1 ? "s" : ""} de EDU` : "",
                    x.luckTwice ? "Sorte duas vezes, fica a maior" : "",
                    x.mov ? `MOV −${x.mov}` : "",
                  ].filter(Boolean).join(" · ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {b && noChars && (
        <div className="hint-box">
          <span>Defina as características antes de aplicar a idade.</span>
          <button type="button" className="btn btn-sm" onClick={() => goTo("caracteristicas")}>Ir para Características →</button>
        </div>
      )}

      {b && !noChars && (
        <>
          {b.loss > 0 && (
            <div className="panel loss-panel">
              <h3 className="panel-title">Perda física</h3>
              <Meter label={`Perca ${b.loss} pontos entre ${b.lossFrom.map((c) => charDef(c).abbr).join(", ")}`} used={ageLossSpent(s)} total={b.loss} />
              <div className="loss-grid">
                {b.lossFrom.map((c) => {
                  const loss = s.ageLoss[c] ?? 0;
                  const max = Math.min(b.loss - ageLossSpent(s) + loss, s.chars[c] - 1);
                  return (
                    <div key={c} className="loss-row">
                      <span className="char-abbr">{charDef(c).abbr}</span>
                      <Stepper value={loss} min={0} max={Math.max(loss, max)} label={`perda de ${charDef(c).label}`} onChange={(v) => update((d) => setAgeLoss(d, c, v))} />
                      <span className="muted small num">{s.chars[c]} → {charAfterAge(s, c)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {(b.appLoss > 0 || b.eduLoss > 0 || b.mov > 0) && (
            <ul className="feature-list">
              {b.eduLoss > 0 && <li><b>EDU −{b.eduLoss}</b>: {s.chars.edu} → {charAfterAge(s, "edu")}</li>}
              {b.appLoss > 0 && <li><b>APA −{b.appLoss}</b>: {s.chars.apa} → {charAfterAge(s, "apa")}</li>}
              {b.mov > 0 && <li><b>MOV −{b.mov}</b>: {movBase(s)} → {mov(s)}</li>}
            </ul>
          )}

          {s.eduChecks.length > 0 && (
            <div className="panel edu-panel">
              <h3 className="panel-title">Testes de evolução de EDU</h3>
              <p className="panel-sub">Role d100: se passar da EDU atual (ou der 96 ou mais), some 1D10 à EDU, até 99. Os testes são feitos em sequência.</p>
              <div className="edu-list">
                {results.map((r, i) => (
                  <div key={i} className={`edu-row ${r.success ? "is-ok" : r.success === false ? "is-fail" : ""}`}>
                    <span className="edu-n">Teste {i + 1}</span>
                    <label className="edu-in"><small>d100</small>
                      <NumInput value={r.roll} min={0} max={100} label={`d100 do teste ${i + 1}`} onCommit={(v) => update((d) => setEduCheck(d, i, v, d.eduChecks[i].d10))} />
                    </label>
                    <label className="edu-in"><small>1D10</small>
                      <NumInput value={r.d10} min={0} max={10} label={`1D10 do teste ${i + 1}`} onCommit={(v) => update((d) => setEduCheck(d, i, d.eduChecks[i].roll, v))} />
                    </label>
                    <button type="button" className="btn btn-sm" onClick={() => { const x = rollEduCheck(); update((d) => setEduCheck(d, i, x.roll, x.d10)); }}><DiceIcon />Rolar</button>
                    <span className="edu-res">
                      {r.success === null ? <span className="muted">EDU {r.before}: role acima disso</span>
                        : r.success ? <b>Sucesso: EDU {r.before} → {r.before + r.gain}</b> : <span>Falhou ({r.roll} ≤ {r.before})</span>}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {b.luckTwice && (
            <div className="panel luck-panel">
              <h3 className="panel-title">Segunda rolagem de Sorte</h3>
              <div className="split-row">
                <span>Primeira: <b className="num">{s.luck || "—"}</b></span>
                <NumInput value={s.luck2} min={0} max={99} label="Segunda Sorte" onCommit={(v) => update((d) => { d.luck2 = v; })} />
                <button type="button" className="btn btn-sm" onClick={() => { const r = rollLuck(); update((d) => { d.luck2 = r.value; }); }}><DiceIcon />Rolar 3D6 × 5</button>
                <span>Fica com: <b className="num">{luckFinal(s) || "—"}</b></span>
              </div>
            </div>
          )}

          <Issues list={ageIssues(s)} tone="pending" />
        </>
      )}
    </>
  );
}

// ─── 4 · Atributos derivados ──────────────────────────────────────

export function DerivadosStep() {
  const s = useScp();
  if (!charsComplete(s)) {
    return (
      <div className="hint-box">
        <span>Os atributos derivados saem das características.</span>
        <button type="button" className="btn btn-sm" onClick={() => goTo("caracteristicas")}>Ir para Características →</button>
      </div>
    );
  }
  const pod = charFinal(s, "pod"), int = charFinal(s, "int");
  const cards: { k: string; label: string; v: string | number; formula: string; note?: string }[] = [
    { k: "pv", label: "Pontos de Vida", v: hpMax(s), formula: `(CON ${charFinal(s, "con")} + TAM ${charFinal(s, "tam")}) ÷ 10 = ${hpBase(s)}`, note: hpMax(s) !== hpBase(s) ? "com Aspectos" : undefined },
    { k: "san", label: "Sanidade inicial", v: sanStart(s), formula: `Igual ao POD (${pod}). Máximo: 99 − Conhecimento Anômalo = ${sanMax(s)}`, note: sanStart(s) !== pod ? "com Aspectos" : undefined },
    { k: "pm", label: "Pontos de Magia", v: mpMax(s), formula: `POD ${pod} ÷ 5` },
    { k: "rm", label: "Resistência Memética", v: rm(s), formula: `(POD ${pod} + INT ${int}) ÷ 2 = ${rmBase(s)}`, note: rm(s) !== rmBase(s) ? "com Aspectos" : undefined },
    { k: "sor", label: "Sorte", v: luckFinal(s), formula: "3D6 × 5" },
    { k: "mov", label: "Movimento", v: mov(s), formula: `${movBase(s)} (FOR e DES contra TAM)${bracketOf(s)?.mov ? `, −${bracketOf(s)!.mov} pela idade` : ""}` },
    { k: "bd", label: "Bônus de Dano / Corpo", v: `${damageBonus(s)} / ${build(s)}`, formula: `FOR + TAM = ${charFinal(s, "for") + charFinal(s, "tam")}` },
    { k: "esq", label: "Esquivar", v: `${skillBase(s, "esquivar")}%`, formula: "DES ÷ 2" },
    { k: "lin", label: "Língua (Nativa)", v: `${skillBase(s, "lingua-nativa")}%`, formula: "Igual à EDU" },
  ];

  return (
    <>
      <div className="panel">
        <h3 className="panel-title">Características finais</h3>
        <p className="panel-sub">Depois da idade{Object.keys(s.charExtra).length ? " e das características extras da Classe de Disrupção" : ""}. Cada uma com o valor cheio, a metade (Difícil) e o quinto (Extremo).</p>
        <div className="final-chars">
          {CHARS.map((c) => (
            <div key={c.key} className="final-char">
              <span className="char-abbr">{c.abbr}</span>
              <Tri v={charFinal(s, c.key)} />
              {c.key === "int" && <small>Ideia / Retenção</small>}
              {c.key === "edu" && <small>Saber</small>}
            </div>
          ))}
        </div>
      </div>
      <div className="derived-grid">
        {cards.map((c) => (
          <div key={c.k} className={`derived-card d-${c.k}`}>
            <span>{c.label}</span>
            <b className="num">{c.v}</b>
            <small>{c.formula}{c.note ? ` · ${c.note}` : ""}</small>
          </div>
        ))}
      </div>
      <p className="small muted">Os Aspectos (Corpo Duro, Mente Fechada, Sobrevivente de Brecha…) e a Classe de Disrupção ainda podem mudar esses valores. A ficha ao vivo acompanha tudo.</p>
    </>
  );
}
