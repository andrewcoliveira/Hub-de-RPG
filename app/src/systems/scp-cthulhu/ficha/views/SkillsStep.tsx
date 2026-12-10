// ══════════════════════════════════════════════════════════════════
//  8 · Perícias — pontos ocupacionais e de interesse pessoal
// ══════════════════════════════════════════════════════════════════

import {
  FREE_GROUPS, SKILL_CAP, addExtraSkill, addSpec, allocMax, aspectSkillBonus, creditBought, creditRange, disruption,
  extraSkillOptions, funcOf, groupIndex, isOccupational, occAlloc, occPoints, occSpent, persAlloc, persPoints, persSpent,
  pointsBlock, removeExtraSkill, removeSpec, renameSpec, setAlloc, shownSkills, skillBase, skillIndex, skillIssues, skillLabel,
  skillPending, skillValue, specOf, charFinal,
} from "../engine";
import { useFicha, useScp } from "../store";
import { Issues, Meter, NumInput, Tri, goTo, useUi } from "./ui";

/** Sugestões de nome para as especializações (uma lista por grupo). */
export function GroupLists({ prefix }: { prefix: string }) {
  return <>{FREE_GROUPS.map((g) => <datalist key={g.key} id={`${prefix}-${g.key}`}>{g.suggestions.map((o) => <option key={o} value={o} />)}</datalist>)}</>;
}

export function PericiasStep() {
  const s = useScp();
  const update = useFicha((x) => x.update);
  const filter = useUi((u) => u.skillFilter);
  const f = funcOf(s);

  if (!f) {
    return (
      <div className="hint-box">
        <span>Os pontos de perícia vêm da Função.</span>
        <button type="button" className="btn btn-sm" onClick={() => goTo("funcao")}>Escolher a Função →</button>
      </div>
    );
  }

  const [cmin, cmax] = creditRange(s);
  const extraOpts = extraSkillOptions(s);
  const keys = shownSkills(s).filter((k) =>
    filter === "occ" ? isOccupational(s, k) : filter === "used" ? occAlloc(s, k) + persAlloc(s, k) + aspectSkillBonus(s, k) > 0 : true);

  return (
    <>
      <div className="panel toolbar sk-toolbar">
        <div className="toolbar-meter">
          <Meter label="Pontos ocupacionais" used={occSpent(s)} total={occPoints(s)} note={<>{f.label}: só nas perícias da Função e no Nível de Crédito.</>} />
        </div>
        <div className="toolbar-meter">
          <Meter label="Interesse pessoal" used={persSpent(s)} total={persPoints(s)}
            note={<>INT {charFinal(s, "int")} × 2{disruption(s).skills ? ` + ${disruption(s).skills} da Classe ${disruption(s).label}` : ""}, em qualquer perícia.</>} />
        </div>
        <div className={`credit-box ${creditBought(s) < cmin || creditBought(s) > cmax ? "is-off" : "is-ok"}`}>
          <span>Nível de Crédito</span>
          <b className="num">{skillValue(s, "credito")}</b>
          <small>faixa {cmin}–{cmax}</small>
        </div>
      </div>
      <p className="small muted">Nenhuma perícia começa acima de {SKILL_CAP}%. Conhecimento Anômalo não recebe pontos na criação. Os valores de Aspectos (Ex-Policial, Veterano…) já entram no total.</p>

      <div className="sk-controls">
        <div className="segmented" role="group" aria-label="Filtrar perícias">
          <button type="button" aria-pressed={filter === "all"} onClick={() => useUi.setState({ skillFilter: "all" })}>Todas</button>
          <button type="button" aria-pressed={filter === "occ"} onClick={() => useUi.setState({ skillFilter: "occ" })}>Ocupacionais</button>
          <button type="button" aria-pressed={filter === "used"} onClick={() => useUi.setState({ skillFilter: "used" })}>Com pontos</button>
        </div>
        <div className="add-row">
          {FREE_GROUPS.map((g) => (
            <button key={g.key} type="button" className="chip" onClick={() => update((d) => { addSpec(d, g.key); useUi.setState({ skillFilter: "all" }); })}>+ {g.label}</button>
          ))}
          {extraOpts.length > 0 && (
            <select className="input input-sm" value="" aria-label="Acrescentar outra perícia" onChange={(e) => { const v = e.target.value; if (v) update((d) => addExtraSkill(d, v)); }}>
              <option value="">+ Outra perícia…</option>
              {extraOpts.map((k) => <option key={k} value={k}>{skillLabel(s, k)}</option>)}
            </select>
          )}
        </div>
      </div>

      <div className="sk-table" role="table" aria-label="Perícias">
        <div className="sk-row sk-head" role="row">
          <span role="columnheader">Perícia</span>
          <span role="columnheader" className="c">Base</span>
          <span role="columnheader" className="c">Ocup.</span>
          <span role="columnheader" className="c">Pessoal</span>
          <span role="columnheader" className="c">Total · ½ · ⅕</span>
        </div>
        {keys.map((k) => {
          const def = skillIndex.get(k);
          const sp = def ? undefined : specOf(s, k);
          const occ = isOccupational(s, k);
          const block = pointsBlock(s, k);
          const bonus = aspectSkillBonus(s, k);
          const v = skillValue(s, k);
          const removable = sp ? !sp.locked : def?.uncommon && s.extraSkills.includes(k) && !occ;
          return (
            <div key={k} role="row" className={`sk-row ${occ ? "is-occ" : ""} ${v > skillBase(s, k) ? "is-up" : ""} ${block ? "is-blocked" : ""}`}>
              <span role="cell" className="sk-name">
                <i className="sk-mark" title={occ ? "Perícia ocupacional" : undefined} aria-label={occ ? "ocupacional" : undefined} />
                {sp ? (
                  <span className="sk-spec">
                    <span>{groupIndex.get(sp.group)!.label}</span>
                    {sp.fixed || sp.options ? <b>({sp.name})</b> : (
                      <input className="input input-sm" value={sp.name} maxLength={40} placeholder={groupIndex.get(sp.group)!.placeholder} aria-label={`${groupIndex.get(sp.group)!.label}: especialização`}
                        list={`sk-dl-${sp.group}`} onChange={(e) => { const val = e.target.value; update((d) => renameSpec(d, k, val)); }} />
                    )}
                  </span>
                ) : <span title={def?.desc}>{def?.label}{def?.scp && <span className="tag tag-scp">SCP</span>}</span>}
                {bonus > 0 && <span className="tag tag-pos" title="Aspecto">+{bonus}</span>}
                {removable && (
                  <button type="button" className="btn btn-icon btn-ghost sk-remove" aria-label={`Remover ${skillLabel(s, k)}`}
                    onClick={() => update((d) => (sp ? removeSpec(d, k) : removeExtraSkill(d, k)))}>×</button>
                )}
              </span>
              <span role="cell" className="c num sk-base">{String(skillBase(s, k)).padStart(2, "0")}</span>
              <span role="cell" className="c">
                {occ && !block ? (
                  <NumInput value={occAlloc(s, k)} max={Math.max(occAlloc(s, k), allocMax(s, k, "occ"))} label={`${skillLabel(s, k)}: pontos ocupacionais`}
                    onCommit={(n) => update((d) => setAlloc(d, k, "occ", n))} className="sk-in" />
                ) : <span className="sk-na" aria-hidden="true">·</span>}
              </span>
              <span role="cell" className="c">
                {!block ? (
                  <NumInput value={persAlloc(s, k)} max={Math.max(persAlloc(s, k), allocMax(s, k, "pers"))} label={`${skillLabel(s, k)}: interesse pessoal`}
                    onCommit={(n) => update((d) => setAlloc(d, k, "pers", n))} className="sk-in" />
                ) : <span className="sk-na" title={block}>bloqueada</span>}
              </span>
              <span role="cell" className="c"><Tri v={v} /></span>
            </div>
          );
        })}
        {!keys.length && <p className="muted sk-empty">Nenhuma perícia neste filtro.</p>}
      </div>

      <Issues list={skillIssues(s)} />
      <Issues list={skillPending(s)} tone="pending" />
      <GroupLists prefix="sk-dl" />
    </>
  );
}
