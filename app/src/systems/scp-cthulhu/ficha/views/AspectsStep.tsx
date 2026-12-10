// ══════════════════════════════════════════════════════════════════
//  9 · Aspectos — História, Talento, Poder e Desvantagem
// ══════════════════════════════════════════════════════════════════

import {
  ASPECTS, ASPECT_TYPES, GOIS, NATURAL_RITUALS, OBJECT_CLASSES, RITUALS, allSkillKeys, aspectBlock, aspectIndex, aspectIssues,
  aspectPending, aspectSlots, aspectsTaken, disruption, hasAspect, hasDisadvantage, powerNeedsApproval, powersTaken,
  setAspectChoice, setAspectNote, skillIndex, skillLabel, toggleAspect, toggleRitual, type AspectDef,
} from "../engine";
import { useFicha, useScp } from "../store";
import { Check, Issues, Meter } from "./ui";

function effectTags(a: AspectDef): string[] {
  const t: string[] = [];
  for (const b of a.skills ?? []) t.push(`+${b.v} ${b.key === "armas" ? "Armas de Fogo" : skillIndex.get(b.key)?.label}`);
  if (a.hp) t.push(`PV ${a.hp > 0 ? "+" : ""}${a.hp}`);
  if (a.san) t.push(`SAN ${a.san > 0 ? "+" : ""}${a.san}`);
  if (a.rm) t.push(`RM ${a.rm > 0 ? "+" : ""}${a.rm}`);
  if (a.sus) t.push(`SUS ${a.sus > 0 ? "+" : ""}${a.sus}`);
  if (a.credit) t.push(`Crédito +${a.credit}`);
  if (a.favors) t.push(`+${a.favors} Favores`);
  if (a.favors === null) t.push("Sem Favores");
  if (a.maxSecurity) t.push(`Nível máx. ${a.maxSecurity}`);
  return t;
}

function AspectChoiceField({ a }: { a: AspectDef }) {
  const s = useScp();
  const update = useFicha((x) => x.update);
  const pick = s.aspects.find((x) => x.key === a.key)!;
  if (a.choice === "armas") {
    const opts = allSkillKeys(s).filter((k) => skillIndex.get(k)?.kind === "armas");
    return (
      <label className="asp-field"><span>Armas de Fogo</span>
        <select className="input input-sm" value={pick.choice} onChange={(e) => { const v = e.target.value; update((d) => setAspectChoice(d, a.key, v)); }}>
          {opts.map((k) => <option key={k} value={k}>{skillLabel(s, k).replace("Armas de Fogo ", "")}</option>)}
        </select>
      </label>
    );
  }
  if (a.choice === "goi") {
    const opts = GOIS.filter((g) => g.era === "ambas" || !s.era || g.era === s.era);
    return (
      <label className="asp-field"><span>Grupo de Interesse</span>
        <select className="input input-sm" value={pick.choice} onChange={(e) => { const v = e.target.value; update((d) => setAspectChoice(d, a.key, v)); }}>
          <option value="">Escolha…</option>
          {opts.map((g) => <option key={g.name} value={g.name}>{g.name}</option>)}
          {pick.choice && !opts.some((g) => g.name === pick.choice) && <option value={pick.choice}>{pick.choice}</option>}
        </select>
      </label>
    );
  }
  if (a.choice === "classe") {
    return (
      <label className="asp-field"><span>Classe da anomalia</span>
        <select className="input input-sm" value={pick.choice} onChange={(e) => { const v = e.target.value; update((d) => setAspectChoice(d, a.key, v)); }}>
          <option value="">Escolha…</option>
          {OBJECT_CLASSES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
    );
  }
  return null;
}

export function AspectosStep() {
  const s = useScp();
  const update = useFicha((x) => x.update);
  const dc = disruption(s);

  return (
    <>
      <div className="panel toolbar">
        <div className="toolbar-meter">
          <Meter label="Aspectos" used={aspectsTaken(s)} total={aspectSlots(s)}
            note={<>Classe {dc.label}: {dc.aspectNote}{hasDisadvantage(s) ? " + 1 pela Desvantagem" : ""}.</>} />
        </div>
        <div className="asp-counts">
          <span className={`tag ${powersTaken(s) > dc.powers ? "tag-neg" : ""}`}>Poder {powersTaken(s)}/{dc.powers}</span>
          <span className="tag">Desvantagem {hasDisadvantage(s) ? 1 : 0}/1</span>
        </div>
      </div>

      {ASPECT_TYPES.map((t) => (
        <section key={t.key} className={`asp-group asp-${t.key}`}>
          <h3 className="group-title">{t.label} <small className="muted">{t.lead}</small></h3>
          <div className="asp-grid">
            {ASPECTS.filter((a) => a.type === t.key).map((a) => {
              const on = hasAspect(s, a.key);
              const block = aspectBlock(s, a.key);
              const pick = s.aspects.find((x) => x.key === a.key);
              return (
                <div key={a.key} className={`asp-card ${on ? "is-on" : ""} ${block ? "is-locked" : ""}`}>
                  <div className="asp-head">
                    <b>{a.label}</b>
                    <button type="button" className={`btn btn-sm ${on ? "is-remove" : ""}`} disabled={!on && !!block} aria-pressed={on}
                      onClick={() => update((d) => toggleAspect(d, a.key))}>
                      {on ? "Remover" : "Escolher"}
                    </button>
                  </div>
                  <p className="asp-desc">{a.desc}</p>
                  {effectTags(a).length > 0 && <div className="tag-row">{effectTags(a).map((x) => <span key={x} className={`tag ${x.includes("−") || x.startsWith("Sem") ? "tag-neg" : "tag-pos"}`}>{x}</span>)}</div>}
                  {block && !on && <small className="asp-block">{block}</small>}
                  {on && a.choice && <AspectChoiceField a={a} />}
                  {on && a.note && (
                    <label className="asp-field"><span>{a.note}</span>
                      <input className="input input-sm" value={pick?.note ?? ""} maxLength={80} onChange={(e) => { const v = e.target.value; update((d) => setAspectNote(d, a.key, v)); }} />
                    </label>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {hasAspect(s, "taumaturgo") && (
        <section className="panel rituals">
          <h3 className="panel-title">Rituais iniciais <span className="tag">{s.rituals.length}/{NATURAL_RITUALS}</span></h3>
          <p className="panel-sub">O Taumaturgo Nato começa com 2 rituais. Lançar exige conhecer o ritual, gastar o custo e passar num teste de Taumaturgia.</p>
          <div className="ritual-grid">
            {RITUALS.map((r) => {
              const on = s.rituals.includes(r.key);
              return (
                <button key={r.key} type="button" className={`power ${on ? "is-on" : ""}`} aria-pressed={on}
                  disabled={!on && s.rituals.length >= NATURAL_RITUALS} onClick={() => update((d) => toggleRitual(d, r.key))}>
                  <span className="power-head"><b>{r.label}</b>{on && <Check />}</span>
                  <span className="power-cost">{r.cost}</span>
                  <span className="power-desc">{r.desc}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {powerNeedsApproval(s) && (
        <p className="fn-note">Aspectos de Poder exigem aprovação do Diretor e normalmente Classe de Pessoal E ou Departamento AST. Combine com a mesa.</p>
      )}
      {s.aspects.map((a) => aspectIndex.get(a.key)!).some((a) => a.key === "recrutado") && (
        <p className="fn-note">Recrutado do GdI: o agente ganha 1 Favor com esse Grupo de Interesse, e a Fundação desconfia dele.</p>
      )}

      <Issues list={aspectIssues(s)} />
      <Issues list={aspectPending(s)} tone="pending" />
    </>
  );
}
