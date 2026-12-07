// ══════════════════════════════════════════════════════════════════
//  1 · CONCEITO E MAR DO TEMPO   2 · CLÃ   3 · ATRIBUTOS   4 · PERÍCIAS
// ══════════════════════════════════════════════════════════════════

import {
  AGES, ATTRS, ATTR_DISTRIBUTION, CATEGORY_LABEL, CLANS, PROFESSIONS, SECTS, SKILLS, SKILL_DISTRIBUTIONS, addSpecialty,
  allowedGenerations, attrCounts, autoSpecialtySkills, baneSeverity, bloodPotency, canSetAttr, canSetSkill, clanDef, disciplineLabel,
  freeSpecialtyCount, health, isThin, paidSpecialtyCount, predatorSkillBonus, predatorSpecialty, setAge, setAttr, setClan,
  setGeneration, setSkill, setSkillDist, skillCounts, skillDistribution, skillLabel, specialtyIssues, willpower, type Category,
  type Details, type Skill,
} from "../engine";
import { useFicha, useVampiro } from "../store";
import { Check, Dots, En, Issues } from "./ui";

const CATS: Category[] = ["fisico", "social", "mental"];

const DETAIL_FIELDS: { key: keyof Details; label: string; hint: string; long?: boolean }[] = [
  { key: "mask", label: "Nome da Máscara", hint: "O nome que usa para fingir ser humano" },
  { key: "kindredName", label: "Nome entre os Membros", hint: "Usado no Elísio ou entre os seus" },
  { key: "sire", label: "Senhor (Sire)", hint: "Nome, clã, ano do Abraço, posição na seita" },
  { key: "embrace", label: "Abraço", hint: "Quando e onde foi Abraçado" },
  { key: "appearance", label: "Aparência", hint: "Como seus Traços aparecem: olhar penetrante, terno sob medida…", long: true },
  { key: "history", label: "Vida humana e história", hint: "Profissão, eventos marcantes, o que você fazia à noite…", long: true },
  { key: "notes", label: "Anotações e manias", hint: "Peculiaridades, relações do Mapa de Relacionamentos…", long: true },
];

export function ConceitoStep() {
  const s = useVampiro();
  const update = useFicha((x) => x.update);
  const gens = allowedGenerations(s);

  return (
    <>
      <div className="panel concept-panel">
        <label className="field">
          <span className="field-label">Nome</span>
          <input type="text" className="input input-lg" maxLength={60} placeholder="Ex.: Thomas" autoComplete="off"
            value={s.name} onChange={(e) => { const v = e.target.value; update((d) => { d.name = v; }); }} />
        </label>
        <label className="field">
          <span className="field-label">Conceito — uma ideia de impacto, como um “pitch”</span>
          <input type="text" className="input" maxLength={300} placeholder="Ex.: assassino de aluguel vampiro; cirurgião plástico Nosferatu; vovó doce, mas Brujah furiosa"
            value={s.concept} onChange={(e) => { const v = e.target.value; update((d) => { d.concept = v; }); }} />
        </label>
        <label className="field">
          <span className="field-label">Seita</span>
          <select className="input" value={s.sect} onChange={(e) => { const v = e.target.value; update((d) => { d.sect = v; }); }}>
            <option value="">Escolha…</option>
            {SECTS.map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
      </div>

      <section className="panel">
        <h3 className="panel-title">Mar do Tempo <En>Sea of Time</En></h3>
        <p className="panel-sub">Com o Narrador e o grupo, decida a idade da coterie. Todos os personagens devem ser da mesma geração.</p>
        <div className="age-grid">
          {AGES.map((a) => (
            <button key={a.key} type="button" className={`age-card ${s.age === a.key ? "is-selected" : ""}`} aria-pressed={s.age === a.key}
              onClick={() => update((d) => setAge(d, a.key))}>
              <span className="age-name">{a.label} <En>{a.en}</En></span>
              <span className="age-when">{a.when}</span>
              <span className="age-desc">{a.desc}</span>
              <span className="age-tags">
                <span className="tag">{a.generations[0]}ª–{a.generations.at(-1)}ª Geração</span>
                {a.xp ? <span className="tag tag-gold">{a.xp} XP</span> : null}
              </span>
              <span className="pick-check" aria-hidden="true"><Check /></span>
            </button>
          ))}
        </div>
        <div className="gen-row">
          <span className="field-label">Geração</span>
          <div className="chip-row" role="group" aria-label="Geração">
            {gens.map((g) => (
              <button key={g} type="button" className="chip" aria-pressed={s.generation === g} onClick={() => update((d) => setGeneration(d, g))}>{g}ª</button>
            ))}
          </div>
          <span className="small muted">{s.generation >= 14 ? "Sangue-ralo: Potência de Sangue 0, sem clã." : `Potência de Sangue inicial ${s.generation >= 12 ? 1 : 2}.`}</span>
        </div>
      </section>

      <details className="panel desc-panel" open={DETAIL_FIELDS.some((f) => s.details[f.key])}>
        <summary>
          <span className="inc-title">Quem é você agora?</span>
          <span className="inc-sub">Máscara, nome entre os Membros, senhor, aparência e história. Não afeta as regras.</span>
        </summary>
        <div className="desc-grid">
          {DETAIL_FIELDS.map((f) => (
            <label key={f.key} className={`field ${f.long ? "field-wide" : ""}`}>
              <span className="field-label">{f.label}</span>
              {f.long ? (
                <textarea className="input" rows={3} maxLength={3000} placeholder={f.hint}
                  value={s.details[f.key]} onChange={(e) => { const v = e.target.value; update((d) => { d.details[f.key] = v; }); }} />
              ) : (
                <input type="text" className="input" maxLength={120} placeholder={f.hint}
                  value={s.details[f.key]} onChange={(e) => { const v = e.target.value; update((d) => { d.details[f.key] = v; }); }} />
              )}
            </label>
          ))}
        </div>
      </details>
    </>
  );
}

export function ClaStep() {
  const s = useVampiro();
  const update = useFicha((x) => x.update);
  const c = clanDef(s);

  function pick(key: (typeof CLANS)[number]["key"]) {
    if (key === s.clan) return;
    if (s.clan && (s.powers.length || s.clanDiscs.some(Boolean)) && !confirm("Trocar de clã apaga as Disciplinas escolhidas. Continuar?")) return;
    update((d) => setClan(d, key));
  }

  return (
    <>
      <div className="clan-grid">
        {CLANS.map((clan) => {
          const on = clan.key === s.clan;
          return (
            <button key={clan.key} type="button" className={`clan-card ${on ? "is-selected" : ""}`} aria-pressed={on} onClick={() => pick(clan.key)}>
              <span className="clan-name">{clan.label}</span>
              <span className="clan-nick">{clan.nicknames}</span>
              <span className="clan-desc">{clan.desc}</span>
              <span className="clan-discs">
                {clan.disciplines.length ? clan.disciplines.map((d) => <span key={d} className="tag">{disciplineLabel(d)}</span>)
                  : <span className="tag">{clan.key === "caitiff" ? "Quaisquer duas" : "Alquimia de Sangue-Ralo"}</span>}
              </span>
              <span className="pick-check" aria-hidden="true"><Check /></span>
            </button>
          );
        })}
      </div>

      {!c ? <div className="hint-box">Escolha o clã: o Sangue do seu senhor determina o seu.</div> : (
        <article className="panel detail">
          <div className="detail-text">
            <span className="eyebrow">Clã escolhido · {c.nicknames}</span>
            <h3>{c.label} <En>{c.en}</En></h3>
            <p>{c.desc}</p>
          </div>
          <dl className="facts">
            <div><dt>Disciplinas</dt><dd>{c.disciplines.length ? c.disciplines.map(disciplineLabel).join(", ") : c.key === "caitiff" ? "Nenhuma de clã: escolha quaisquer duas." : "Nenhuma intrínseca; Alquimia por Mérito ou experiência."}</dd></div>
            <div><dt>Perdição <small>(Bane)</small></dt><dd>{c.bane} <b>Severidade atual: {baneSeverity(s)}</b> (Potência de Sangue {bloodPotency(s)}).</dd></div>
            {c.compulsion && <div><dt>Compulsão</dt><dd><b>{c.compulsion.name}.</b> {c.compulsion.desc}</dd></div>}
          </dl>
          {(c.key === "malkavian" || c.key === "ventrue") && (
            <label className="field">
              <span className="field-label">{c.key === "malkavian" ? "Sua perturbação e a categoria de testes afetada" : "Sua presa preferida (de quem consegue beber)"}</span>
              <input type="text" className="input" maxLength={200} placeholder={c.key === "malkavian" ? "Ex.: ouve sensações físicas como vozes — penalidade em testes Físicos" : "Ex.: só bebe de pessoas que sofrem de insônia"}
                value={s.details.baneNote} onChange={(e) => { const v = e.target.value; update((d) => { d.details.baneNote = v; }); }} />
            </label>
          )}
          {isThin(s) && <p className="small muted">Sangue-ralos escolhem de 1 a 3 Méritos e o mesmo número de Defeitos de sangue-ralo na etapa Vantagens, e o tipo de predador é opcional.</p>}
        </article>
      )}
    </>
  );
}

export function AtributosStep() {
  const s = useVampiro();
  const update = useFicha((x) => x.update);
  const counts = attrCounts(s);

  return (
    <>
      <div className="panel points-area">
        <p>Seu melhor Atributo fica com <b>4</b>, três com <b>3</b>, quatro com <b>2</b> e o pior com <b>1</b>. Clique nas bolinhas para distribuir (clique de novo para limpar).</p>
        <div className="dist-row">
          {[4, 3, 2, 1].map((v) => (
            <span key={v} className={`dist-chip ${counts[v] === ATTR_DISTRIBUTION[v] ? "is-full" : counts[v] > ATTR_DISTRIBUTION[v] ? "is-over" : ""}`}>
              <b>{"●".repeat(v)}</b> {counts[v]}/{ATTR_DISTRIBUTION[v]}
            </span>
          ))}
        </div>
      </div>
      <div className="trait-cols">
        {CATS.map((cat) => (
          <section key={cat} className="panel trait-col">
            <h3 className="col-title">{CATEGORY_LABEL[cat]}</h3>
            {ATTRS.filter((a) => a.cat === cat).map((a) => (
              <div key={a.key} className="trait-row" title={a.desc}>
                <span className="trait-name">{a.label} <En>{a.en}</En></span>
                <Dots value={s.attrs[a.key]} max={4} label={a.label} can={(v) => canSetAttr(s, a.key, v)}
                  onPick={(v) => update((d) => setAttr(d, a.key, v))} />
              </div>
            ))}
          </section>
        ))}
      </div>
      <div className="derived">
        <div><span>Vitalidade <En>Health</En></span><b className="num">{health(s)}</b><small>Vigor + 3</small></div>
        <div><span>Força de Vontade <En>Willpower</En></span><b className="num">{willpower(s)}</b><small>Autocontrole + Determinação</small></div>
      </div>
    </>
  );
}

export function PericiasStep() {
  const s = useVampiro();
  const update = useFicha((x) => x.update);
  const dist = skillDistribution(s);
  const counts = skillCounts(s);
  const maxDot = dist ? Math.max(...Object.keys(dist.counts).map(Number)) : 3;
  const auto = autoSpecialtySkills(s);
  const ps = predatorSpecialty(s);

  return (
    <>
      <div className="dist-grid">
        {SKILL_DISTRIBUTIONS.map((d) => (
          <button key={d.key} type="button" className={`age-card ${s.skillDist === d.key ? "is-selected" : ""}`} aria-pressed={s.skillDist === d.key}
            onClick={() => update((x) => setSkillDist(x, d.key))}>
            <span className="age-name">{d.label} <En>{d.en}</En></span>
            <span className="age-desc">{[4, 3, 2, 1].filter((v) => d.counts[v]).map((v) => `${d.counts[v]} em ${v}`).join(" · ")}</span>
            <span className="pick-check" aria-hidden="true"><Check /></span>
          </button>
        ))}
      </div>

      {dist && (
        <div className="panel points-area">
          <div className="dist-row">
            {[4, 3, 2, 1].filter((v) => dist.counts[v]).map((v) => (
              <span key={v} className={`dist-chip ${counts[v] === dist.counts[v] ? "is-full" : counts[v] > dist.counts[v] ? "is-over" : ""}`}>
                <b>{"●".repeat(v)}</b> {counts[v]}/{dist.counts[v]}
              </span>
            ))}
          </div>
          <details className="sub-box">
            <summary>Pacotes de profissão do livro (inspiração)</summary>
            <ul className="prof-list">{PROFESSIONS.map((p) => <li key={p.label}><b>{p.label}:</b> {p.text}</li>)}</ul>
          </details>
        </div>
      )}

      {dist ? (
        <div className="trait-cols">
          {CATS.map((cat) => (
            <section key={cat} className="panel trait-col">
              <h3 className="col-title">{CATEGORY_LABEL[cat]}</h3>
              {SKILLS.filter((k) => k.cat === cat).map((k) => (
                <div key={k.key} className="trait-row" title={k.desc}>
                  <span className="trait-name">{k.label} <En>{k.en}</En></span>
                  <Dots value={s.skills[k.key]} max={maxDot} label={k.label} bonus={predatorSkillBonus(s, k.key)}
                    can={(v) => canSetSkill(s, k.key, v)} onPick={(v) => update((d) => setSkill(d, k.key, v))} />
                </div>
              ))}
            </section>
          ))}
        </div>
      ) : <div className="hint-box">Escolha uma das três distribuições rápidas de Perícias do livro.</div>}

      <section className="panel specialties">
        <h3 className="panel-title">Especializações</h3>
        <p className="panel-sub">
          Acadêmicos, Ofícios, Performance e Ciências ganham uma especialização grátis assim que têm um ponto; você ainda escolhe <b>mais uma livre</b>.
          Total grátis agora: <b>{freeSpecialtyCount(s)}</b>. {paidSpecialtyCount(s) ? <>Extras ({paidSpecialtyCount(s)}) custam 3 XP cada.</> : null}
          {ps ? <> Do predador: <b>{skillLabel(ps.skill)} ({ps.name})</b>.</> : null}
        </p>
        <ul className="spec-list">
          {s.specialties.map((sp, i) => (
            <li key={sp.id}>
              <select className="input input-sm" aria-label="Perícia da especialização" value={sp.skill}
                onChange={(e) => { const v = e.target.value as Skill; update((d) => { d.specialties[i].skill = v; }); }}>
                {SKILLS.map((k) => <option key={k.key} value={k.key}>{k.label}</option>)}
              </select>
              <input type="text" className="input" maxLength={60} placeholder="Ex.: Arquitetura, Pintura, Agarrar…" aria-label="Especialização"
                value={sp.name} onChange={(e) => { const v = e.target.value; update((d) => { d.specialties[i].name = v; }); }} />
              <button type="button" className="btn btn-icon btn-ghost" aria-label="Remover especialização" onClick={() => update((d) => { d.specialties.splice(i, 1); })}>×</button>
            </li>
          ))}
        </ul>
        <div className="chip-row">
          {auto.filter((k) => !s.specialties.some((x) => x.skill === k)).map((k) => (
            <button key={k} type="button" className="chip chip-need" onClick={() => update((d) => addSpecialty(d, k))}>+ {skillLabel(k)} (grátis)</button>
          ))}
          <button type="button" className="chip" onClick={() => update((d) => addSpecialty(d, SKILLS.find((k) => d.skills[k.key] > 0)?.key ?? "academicos"))}>+ Especialização</button>
        </div>
        <Issues list={specialtyIssues(s)} />
      </section>
    </>
  );
}
