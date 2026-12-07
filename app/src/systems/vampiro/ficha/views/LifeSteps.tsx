// ══════════════════════════════════════════════════════════════════
//  7 · VANTAGENS   8 · CONVICÇÕES   9 · EXPERIÊNCIA
// ══════════════════════════════════════════════════════════════════

import {
  ADVANTAGES, ATTRS, CONVICTION_EXAMPLES, DISCIPLINES, SKILLS, THIN_FLAWS, THIN_MERITS, TOUCHSTONE_IDEAS, XP_COST, addAdvantage,
  advIndex, advantageBlock, advantageBudget, advantageIssues, ageDef, attrFinal, baseBloodPotency, bloodPotency, creationDots,
  discDots, disciplineXpMultiplier, dots, flawsRequired, flawsTaken, grantedAdvantages, humanity, isThin, maxBp, meritsSpent,
  paidSpecialtyCount, setXp, setXpBloodPotency, skillBase, skillFinal, thinIssues, toggleThin, xpAvailable, xpDisciplineOptions,
  xpLeft, xpLines, xpSpent, type AdvGroup, type ThinDef,
} from "../engine";
import { useFicha, useVampiro } from "../store";
import { En, Issues, Meter, Stepper, useUi } from "./ui";

function ThinPicker({ kind, list }: { kind: "merit" | "flaw"; list: ThinDef[] }) {
  const s = useVampiro();
  const update = useFicha((x) => x.update);
  const chosen = kind === "merit" ? s.thinMerits : s.thinFlaws;
  return (
    <div className="thin-grid">
      {list.map((t) => {
        const on = chosen.includes(t.key);
        return (
          <button key={t.key} type="button" className={`power ${on ? "is-on" : ""}`} aria-pressed={on} disabled={!on && chosen.length >= 3}
            onClick={() => update((d) => toggleThin(d, kind, t.key))}>
            <span className="power-head"><b>{t.label}</b> <En>{t.en}</En></span>
            <span className="power-desc">{t.desc}</span>
          </button>
        );
      })}
    </div>
  );
}

export function VantagensStep() {
  const s = useVampiro();
  const update = useFicha((x) => x.update);
  const kind = useUi((u) => u.advKind);
  const search = useUi((u) => u.advSearch);
  const q = search.trim().toLocaleLowerCase("pt");
  const granted = grantedAdvantages(s);
  const catalog = ADVANTAGES.filter((a) => a.kind === kind && (!q || `${a.label} ${a.en} ${a.group}`.toLocaleLowerCase("pt").includes(q)));
  const groups = [...new Set(catalog.map((a) => a.group))] as AdvGroup[];
  const age = ageDef(s);

  return (
    <>
      <div className="panel toolbar">
        <div className="toolbar-meter">
          <Meter label="Vantagens (Méritos e Antecedentes)" used={meritsSpent(s)} total={advantageBudget(s)}
            note={`7 pontos${age.extraAdvantages ? ` + ${age.extraAdvantages} de ancilla` : ""}${s.xp.advantageDots ? ` + ${s.xp.advantageDots} com XP` : ""}`} />
        </div>
        <div className="toolbar-meter">
          <Meter label="Defeitos obrigatórios" used={flawsTaken(s)} total={flawsRequired(s)}
            note={`Pelo menos ${flawsRequired(s)} pontos, além dos do predador${s.clan === "caitiff" ? " e do Suspeito dos Caitiff" : ""}.`} />
        </div>
      </div>

      {granted.length > 0 && (
        <div className="panel">
          <h3 className="panel-title">Já ganhos (fora do orçamento)</h3>
          <ul className="adv-list">
            {granted.map((g, i) => {
              const def = advIndex.get(g.grant.adv)!;
              return (
                <li key={i} className={`adv-item ${def.kind}`}>
                  <span className="adv-kind">{def.kind === "flaw" ? "Defeito" : "Vantagem"}</span>
                  <b>{def.label}</b> <span className="adv-dots">{dots(g.grant.dots)}</span>
                  {g.grant.note && <span className="muted small">({g.grant.note})</span>}
                  <span className="tag">{g.source}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {s.advantages.length > 0 && (
        <div className="panel">
          <h3 className="panel-title">Suas escolhas</h3>
          <ul className="adv-list">
            {s.advantages.map((a, i) => {
              const def = advIndex.get(a.key)!;
              return (
                <li key={a.id} className={`adv-item ${def.kind}`}>
                  <span className="adv-kind">{def.kind === "flaw" ? "Defeito" : "Vantagem"}</span>
                  <b>{def.label}</b>
                  {def.dots.length > 1 ? (
                    <select className="input input-sm" aria-label={`Pontos em ${def.label}`} value={a.dots}
                      onChange={(e) => { const v = Number(e.target.value); update((d) => { d.advantages[i].dots = v; }); }}>
                      {def.dots.map((n) => <option key={n} value={n}>{dots(n)}</option>)}
                    </select>
                  ) : <span className="adv-dots">{dots(a.dots)}</span>}
                  {def.notePrompt && (
                    <input type="text" className="input input-sm adv-note" maxLength={120} placeholder={def.notePrompt} aria-label={def.notePrompt}
                      value={a.note} onChange={(e) => { const v = e.target.value; update((d) => { d.advantages[i].note = v; }); }} />
                  )}
                  <button type="button" className="btn btn-icon btn-ghost" aria-label={`Remover ${def.label}`} onClick={() => update((d) => { d.advantages.splice(i, 1); })}>×</button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <Issues list={advantageIssues(s)} />

      <div className="adv-filters">
        <div className="segmented" role="group" aria-label="Tipo">
          <button type="button" aria-pressed={kind === "merit"} onClick={() => useUi.setState({ advKind: "merit" })}>Vantagens</button>
          <button type="button" aria-pressed={kind === "flaw"} onClick={() => useUi.setState({ advKind: "flaw" })}>Defeitos</button>
        </div>
        <div className="search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          <input type="search" placeholder="Buscar…" aria-label="Buscar Vantagens" value={search} onChange={(e) => useUi.setState({ advSearch: e.target.value })} />
        </div>
      </div>

      {groups.map((g) => (
        <section key={g} className="adv-group">
          <h4 className="group-title">{g}</h4>
          <div className="adv-grid">
            {catalog.filter((a) => a.group === g).map((a) => {
              const block = advantageBlock(s, a);
              return (
                <div key={a.key} className={`adv-card ${block ? "is-locked" : ""}`}>
                  <div className="adv-card-head">
                    <b>{a.label}</b> <En>{a.en}</En>
                    <span className="adv-dots">{a.dots.length > 1 ? `${dots(a.dots[0])}–${dots(a.dots.at(-1)!)}` : dots(a.dots[0])}</span>
                  </div>
                  <p className="adv-desc">{a.desc}</p>
                  <div className="adv-card-foot">
                    {block ? <span className="small muted">{block}</span> : (
                      <button type="button" className="btn btn-sm" onClick={() => update((d) => addAdvantage(d, a.key))}>Adicionar</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {isThin(s) && (
        <section className="panel">
          <h3 className="panel-title">Méritos e Defeitos de sangue-ralo</h3>
          <p className="panel-sub">Escolha de 1 a 3 Méritos e o mesmo número de Defeitos. Eles não têm pontos e não contam no orçamento acima. Sangue-ralos não compram Laço de Sangue, Mawla, Servos nem Status na criação.</p>
          <h4 className="group-title">Méritos ({s.thinMerits.length}/3)</h4>
          <ThinPicker kind="merit" list={THIN_MERITS} />
          {s.thinMerits.includes("discipline-affinity") && (
            <label className="field">
              <span className="field-label">Disciplina da Afinidade</span>
              <select className="input" value={s.affinityDisc ?? ""} onChange={(e) => { const v = (e.target.value || null) as never; update((d) => { d.affinityDisc = v; }); }}>
                <option value="">Escolha…</option>
                {DISCIPLINES.filter((d) => d.key !== "alquimia").map((d) => <option key={d.key} value={d.key}>{d.label}</option>)}
              </select>
            </label>
          )}
          <h4 className="group-title">Defeitos ({s.thinFlaws.length}/3)</h4>
          <ThinPicker kind="flaw" list={THIN_FLAWS} />
          <Issues list={thinIssues(s)} />
        </section>
      )}
    </>
  );
}

export function CrencasStep() {
  const s = useVampiro();
  const update = useFicha((x) => x.update);
  const h = humanity(s);

  return (
    <>
      <div className="panel">
        <p className="panel-sub" style={{ marginTop: 0 }}>
          <b>Convicções</b> são valores humanos que você tenta manter mesmo depois da morte — muitas começam com “nunca” ou “sempre”.
          Cada uma tem uma <b>Pedra de Toque</b>: um ser humano vivo que encarna aquela Convicção. Se a Pedra de Toque se perde, a Convicção também.
        </p>
      </div>
      {s.convictions.map((c, i) => (
        <section key={i} className="panel conviction">
          <header className="conv-head">
            <span className="eyebrow">Convicção {i + 1}</span>
            {s.convictions.length > 1 && <button type="button" className="btn btn-sm btn-ghost" onClick={() => update((d) => { d.convictions.splice(i, 1); })}>Remover</button>}
          </header>
          <input type="text" className="input input-lg" maxLength={300} placeholder="Ex.: Nunca exponha crianças à violência." aria-label={`Convicção ${i + 1}`}
            value={c.text} onChange={(e) => { const v = e.target.value; update((d) => { d.convictions[i].text = v; }); }} />
          <div className="conv-touch">
            <label className="field">
              <span className="field-label">Pedra de Toque</span>
              <input type="text" className="input" maxLength={80} placeholder="Nome de um humano vivo"
                value={c.touchstone} onChange={(e) => { const v = e.target.value; update((d) => { d.convictions[i].touchstone = v; }); }} />
            </label>
            <label className="field">
              <span className="field-label">Quem é e por que importa</span>
              <input type="text" className="input" maxLength={300} placeholder="Ex.: meu pai, que acredita que morri há anos"
                value={c.touchstoneDesc} onChange={(e) => { const v = e.target.value; update((d) => { d.convictions[i].touchstoneDesc = v; }); }} />
            </label>
          </div>
        </section>
      ))}
      {s.convictions.length < 3 && (
        <button type="button" className="btn" onClick={() => update((d) => { d.convictions.push({ text: "", touchstone: "", touchstoneDesc: "" }); })}>+ Convicção</button>
      )}
      <details className="panel sub-panel">
        <summary>Exemplos de Convicções e de Pedras de Toque</summary>
        <div className="examples-box">
          <div className="chip-row">
            {CONVICTION_EXAMPLES.map((ex) => (
              <button key={ex} type="button" className="chip chip-quote" onClick={() => update((d) => {
                const empty = d.convictions.findIndex((c) => !c.text.trim());
                if (empty >= 0) d.convictions[empty].text = ex;
                else if (d.convictions.length < 3) d.convictions.push({ text: ex, touchstone: "", touchstoneDesc: "" });
              })}>{ex}</button>
            ))}
          </div>
          <ul className="prof-list">{TOUCHSTONE_IDEAS.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      </details>

      <div className="panel concept-panel">
        <label className="field">
          <span className="field-label">Ambição — um objetivo de longo prazo, mensurável</span>
          <input type="text" className="input" maxLength={300} placeholder="Ex.: libertar Chicago da Camarilla"
            value={s.details.ambition} onChange={(e) => { const v = e.target.value; update((d) => { d.details.ambition = v; }); }} />
        </label>
        <label className="field">
          <span className="field-label">Desejo — o que quer nesta sessão (alguém ou algo do Mapa de Relacionamentos)</span>
          <input type="text" className="input" maxLength={300} placeholder="Ex.: dirigir o Maserati da Cytherea"
            value={s.details.desire} onChange={(e) => { const v = e.target.value; update((d) => { d.details.desire = v; }); }} />
        </label>
      </div>

      <div className="panel humanity">
        <h3 className="panel-title">Humanidade <En>Humanity</En>: {h}</h3>
        <div className="humanity-track" aria-label={`Humanidade ${h} de 10`}>
          {Array.from({ length: 10 }, (_, i) => <span key={i} className={i < h ? "on" : ""} />)}
        </div>
        <p className="small muted">Começa em 7{h !== 7 ? `, ajustada pelo predador${s.age === "ancilla" ? " e pela idade de ancilla" : ""}` : ""}. Com Humanidade 0, o personagem sucumbe à Besta.</p>
      </div>
    </>
  );
}

export function ExperienciaStep() {
  const s = useVampiro();
  const update = useFicha((x) => x.update);
  const avail = xpAvailable(s);
  const lines = xpLines(s);
  const discOpts = xpDisciplineOptions(s);

  return (
    <>
      <div className="panel toolbar">
        <div className="toolbar-meter">
          <Meter label="Experiência gasta" used={xpSpent(s)} total={avail}
            note={`${ageDef(s).label}: ${ageDef(s).xp} XP${s.xp.bonus ? ` + ${s.xp.bonus} do Narrador` : ""}. Restam ${xpLeft(s)}.`} />
        </div>
        <label className="field xp-bonus">
          <span className="field-label">XP extra do Narrador</span>
          <input type="number" className="input" min={0} max={999} value={s.xp.bonus}
            onChange={(e) => { const v = Math.max(0, Math.min(999, Math.floor(Number(e.target.value) || 0))); update((d) => { d.xp.bonus = v; }); }} />
        </label>
      </div>
      {!avail && !xpSpent(s) ? (
        <div className="hint-box">Crias começam sem experiência: a ficha está pronta. Neófitos recebem 15 XP e ancillae, 35 (etapa Conceito).</div>
      ) : null}
      <p className="small muted">
        Custos: Atributo = novo nível × {XP_COST.attribute} · Perícia × {XP_COST.skill} · Especialização {XP_COST.specialty} · Disciplina de clã × {XP_COST.clanDiscipline},
        de fora × {XP_COST.otherDiscipline}, Caitiff × {XP_COST.caitiffDiscipline} · Ritual/fórmula nível × 3 · Vantagem {XP_COST.advantage} por ponto · Potência de Sangue × {XP_COST.bloodPotency}.
        Compre um nível de cada vez. Disciplinas novas exigem provar o sangue de quem as tem.
      </p>

      <div className="xp-cols">
        <section className="panel">
          <h3 className="col-title">Atributos</h3>
          {ATTRS.map((a) => (
            <div key={a.key} className="xp-row">
              <span>{a.label}</span>
              <span className="muted small">{s.attrs[a.key]} → {attrFinal(s, a.key)}</span>
              <Stepper value={s.xp.attrs[a.key] ?? 0} min={0} max={5 - s.attrs[a.key]} label={a.label} onChange={(v) => update((d) => setXp(d, "attrs", a.key, v))} />
            </div>
          ))}
        </section>
        <section className="panel">
          <h3 className="col-title">Perícias</h3>
          {SKILLS.map((k) => (
            <div key={k.key} className="xp-row">
              <span>{k.label}</span>
              <span className="muted small">{skillBase(s, k.key)} → {skillFinal(s, k.key)}</span>
              <Stepper value={s.xp.skills[k.key] ?? 0} min={0} max={5 - skillBase(s, k.key)} label={k.label} onChange={(v) => update((d) => setXp(d, "skills", k.key, v))} />
            </div>
          ))}
        </section>
        <section className="panel">
          <h3 className="col-title">Disciplinas</h3>
          {DISCIPLINES.filter((d) => discOpts.includes(d.key)).map((d) => (
            <div key={d.key} className="xp-row">
              <span>{d.label} <small className="muted">×{disciplineXpMultiplier(s, d.key)}</small></span>
              <span className="muted small">{creationDots(s, d.key)} → {discDots(s, d.key)}</span>
              <Stepper value={s.xp.disciplines[d.key] ?? 0} min={0} max={5 - creationDots(s, d.key)} label={d.label} onChange={(v) => update((x) => setXp(x, "disciplines", d.key, v))} />
            </div>
          ))}
          <h3 className="col-title">Outros</h3>
          <div className="xp-row">
            <span>Potência de Sangue</span>
            <span className="muted small">{baseBloodPotency(s)} → {bloodPotency(s)} (máx. {maxBp(s)})</span>
            <Stepper value={s.xp.bloodPotency} min={0} max={Math.max(0, maxBp(s) - baseBloodPotency(s))} label="Potência de Sangue" onChange={(v) => update((d) => setXpBloodPotency(d, v))} />
          </div>
          <div className="xp-row">
            <span>Pontos de Vantagem</span>
            <span className="muted small">orçamento {advantageBudget(s)}</span>
            <Stepper value={s.xp.advantageDots} min={0} max={30} label="Pontos de Vantagem" onChange={(v) => update((d) => { d.xp.advantageDots = v; })} />
          </div>
          <p className="small muted">Especializações extras ({paidSpecialtyCount(s)}), rituais e fórmulas além dos grátis são cobrados automaticamente.</p>
        </section>
      </div>

      {lines.length > 0 && (
        <div className="panel">
          <h3 className="panel-title">Gastos</h3>
          <table className="sheet-table compact">
            <tbody>{lines.map((l) => <tr key={l.label}><td>{l.label}</td><td className="num strong">{l.cost} XP</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <Issues list={xpLeft(s) < 0 ? [`Você gastou ${-xpLeft(s)} XP a mais do que tem`] : []} />
    </>
  );
}
