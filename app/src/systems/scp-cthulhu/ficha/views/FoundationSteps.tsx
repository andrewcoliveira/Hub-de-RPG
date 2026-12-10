// ══════════════════════════════════════════════════════════════════
//  5 a 7 · Classe de Disrupção, Posição na Fundação e Função
// ══════════════════════════════════════════════════════════════════

import {
  CHARS, CHAR_EXTRA_STEP, CUSTOM_FUNCTION, DEPTS, DISRUPTIONS, FORMULA_OPTIONS, FUNCTIONS, PERSONNEL, SECURITY_LEVELS,
  TITLE_EXAMPLES, canAddExtra, changeExtra, charAfterAge, charExtraSpent, charFinal, deptLabel, disruption, disruptionIssues,
  formulaLabel, foundationIssues, funcOf, functionIssues, groupIndex, maxSecurity, occPoints, persPoints, pickOptions,
  renameSpec, setDisruption, setFunction, setPick, skillLabel, specOf, startingFavors, updateCustom, type FunctionDef,
} from "../engine";
import { useFicha, useScp } from "../store";
import { Check, Issues, Meter, NumInput } from "./ui";
import { GroupLists } from "./SkillsStep";

// ─── 5 · Classe de Disrupção ──────────────────────────────────────

export function DisrupcaoStep() {
  const s = useScp();
  const update = useFicha((x) => x.update);
  const cur = disruption(s);

  return (
    <>
      <p className="lead-note">No SCP RPG a Classe de Disrupção define o nível de poder inicial: quanto mais forte o agente começa, menos ele evolui. <strong>O Diretor define quais classes estão disponíveis.</strong> Dark é o padrão para um jogo fiel a Call of Cthulhu.</p>
      <div className="dc-grid" role="radiogroup" aria-label="Classe de Disrupção">
        {DISRUPTIONS.map((d, i) => (
          <button key={d.key} type="button" role="radio" aria-checked={s.disruption === d.key}
            className={`dc-card ${s.disruption === d.key ? "is-selected" : ""}`} onClick={() => update((x) => setDisruption(x, d.key))}>
            <span className="pick-check"><Check /></span>
            <span className="dc-level" aria-hidden="true">{Array.from({ length: 5 }, (_, j) => <i key={j} className={j <= i ? "on" : ""} />)}</span>
            <span className="dc-name">{d.label}{d.key === "dark" && <span className="tag">Padrão</span>}</span>
            <ul className="dc-facts">
              <li>{d.aspectNote}</li>
              <li>{d.skills ? `+${d.skills} pontos de perícia` : "Sem perícias extras"}</li>
              <li>{d.chars ? `+${d.chars} em características` : "Sem características extras"}</li>
            </ul>
            <span className="dc-bonus"><b>Fim de cada Capítulo:</b> {d.bonus}</span>
          </button>
        ))}
      </div>
      <p className="small muted">Marca de evolução livre: o jogador marca qualquer perícia, mesmo sem tê-la usado com sucesso no Capítulo.</p>

      {cur.chars > 0 && (
        <div className="panel extra-panel">
          <h3 className="panel-title">Características extras</h3>
          <Meter label={`Distribua +${cur.chars} de ${CHAR_EXTRA_STEP} em ${CHAR_EXTRA_STEP}`} used={charExtraSpent(s)} total={cur.chars} />
          {CHARS.every((c) => charAfterAge(s, c.key)) ? (
            <div className="extra-grid">
              {CHARS.map((c) => {
                const extra = s.charExtra[c.key] ?? 0;
                return (
                  <div key={c.key} className={`extra-row ${extra ? "is-on" : ""}`}>
                    <span className="char-abbr">{c.abbr}</span>
                    <span className="num extra-val">{charAfterAge(s, c.key)}{extra ? <small> +{extra}</small> : null}</span>
                    <span className="extra-ctrl">
                      <button type="button" className="btn btn-icon" aria-label={`Tirar ${CHAR_EXTRA_STEP} de ${c.label}`} disabled={!extra} onClick={() => update((d) => changeExtra(d, c.key, -1))}>−</button>
                      <button type="button" className="btn btn-icon" aria-label={`Somar ${CHAR_EXTRA_STEP} a ${c.label}`} disabled={!canAddExtra(s, c.key)} onClick={() => update((d) => changeExtra(d, c.key, 1))}>+</button>
                    </span>
                    <b className="num extra-final">{charFinal(s, c.key)}</b>
                  </div>
                );
              })}
            </div>
          ) : <p className="muted small">Defina as características primeiro.</p>}
          <Issues list={disruptionIssues(s)} tone="pending" />
        </div>
      )}
    </>
  );
}

// ─── 6 · Posição na Fundação ──────────────────────────────────────

export function FundacaoStep() {
  const s = useScp();
  const update = useFicha((x) => x.update);
  const favors = Object.entries(startingFavors(s));
  const maxSec = maxSecurity(s);

  return (
    <>
      <section className="panel">
        <h3 className="panel-title">Departamento</h3>
        <p className="panel-sub">De onde o agente veio. Ele começa com 1 Favor do seu Departamento.</p>
        <div className="dept-grid" role="radiogroup" aria-label="Departamento">
          {DEPTS.map((d) => (
            <button key={d.key} type="button" role="radio" aria-checked={s.dept === d.key}
              className={`dept-card ${s.dept === d.key ? "is-selected" : ""}`} onClick={() => update((x) => { x.dept = d.key; })}>
              <span className="dept-code">{d.key}</span>
              <span className="dept-label">{deptLabel(d.key, s.era)}</span>
              {d.approval && <span className="tag tag-warn">Aprovação do Diretor</span>}
            </button>
          ))}
        </div>
        {s.dept && (
          <p className="favor-line">
            Favores iniciais: {favors.length ? favors.map(([k, v]) => <span key={k} className="tag tag-pos">{v} {k}</span>) : <span className="tag tag-neg">nenhum (Chantageado)</span>}
          </p>
        )}
      </section>

      <section className="panel">
        <h3 className="panel-title">Classe de Pessoal</h3>
        <p className="panel-sub">O valor do agente para a Fundação e o quanto ele pode ser exposto.</p>
        <div className="pc-grid" role="radiogroup" aria-label="Classe de Pessoal">
          {PERSONNEL.map((p) => (
            <button key={p.key} type="button" role="radio" aria-checked={s.personnel === p.key}
              className={`pc-card ${s.personnel === p.key ? "is-selected" : ""} ${p.key === "A" ? "is-npc" : ""}`} onClick={() => update((x) => { x.personnel = p.key; })}>
              <span className="pc-key">{p.key}</span>
              <span className="pc-desc">{p.desc}</span>
              <span className="pc-use">{p.use}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h3 className="panel-title">Nível de Segurança</h3>
        <p className="panel-sub">O que o agente pode ler, acessar e requisitar. Agentes começam no nível 2, salvo decisão do Diretor.{maxSec < 5 && <> Recrutado do GdI: no máximo {maxSec}.</>}</p>
        <div className="sec-list" role="radiogroup" aria-label="Nível de Segurança">
          {SECURITY_LEVELS.map((l) => (
            <button key={l.level} type="button" role="radio" aria-checked={s.security === l.level}
              className={`sec-row ${s.security === l.level ? "is-selected" : ""} ${l.level > maxSec ? "is-locked" : ""}`} onClick={() => update((x) => { x.security = l.level; })}>
              <span className="sec-n num">{l.level}</span>
              <span className="sec-name">{l.label}</span>
              <span className="sec-access">{l.access}</span>
              {l.level === 2 && <span className="tag">Padrão</span>}
            </button>
          ))}
        </div>
        <p className="small muted">Ler material acima do próprio nível é infração: se descoberto, o agente perde Favores e pode receber amnésicos.</p>
      </section>

      <section className="panel">
        <h3 className="panel-title">Título</h3>
        <p className="panel-sub">Uma ou duas palavras que resumem o agente. Não tem efeito mecânico, mas o Diretor pode dar 1 dado de bônus, uma vez por sessão, quando a ação combinar com ele.</p>
        <input className="input input-lg" value={s.title} maxLength={40} placeholder="Médico Cínico" autoComplete="off" aria-label="Título"
          onChange={(e) => { const v = e.target.value; update((x) => { x.title = v; }); }} />
        <div className="chip-row">
          {TITLE_EXAMPLES.map((t) => <button key={t} type="button" className="chip" onClick={() => update((x) => { x.title = t; })}>{t}</button>)}
        </div>
      </section>

      <Issues list={foundationIssues(s)} />
    </>
  );
}

// ─── 7 · Função ───────────────────────────────────────────────────

function FunctionCard({ f, onPick, selected, deptMatch, eraBlocked }: { f: FunctionDef; onPick: () => void; selected: boolean; deptMatch: boolean; eraBlocked: boolean }) {
  return (
    <button type="button" className={`fn-card ${selected ? "is-selected" : ""} ${deptMatch ? "is-match" : ""}`} disabled={eraBlocked} aria-pressed={selected} onClick={onPick}>
      <span className="pick-check"><Check /></span>
      <span className="fn-name">{f.label}</span>
      <span className="fn-tags">
        <span className={`tag ${deptMatch ? "tag-pos" : ""}`}>{f.dept ?? "—"}</span>
        <span className="tag">{formulaLabel(f.formula)}</span>
        <span className="tag">Crédito {f.credit[0]}–{f.credit[1]}</span>
        {f.era && <span className="tag tag-warn">Só na Moderna</span>}
      </span>
    </button>
  );
}

export function FuncaoStep() {
  const s = useScp();
  const update = useFicha((x) => x.update);
  const f = funcOf(s);

  return (
    <>
      <p className="lead-note">A Função equivale à ocupação de Call of Cthulhu: define os pontos de perícia ocupacional, as perícias ocupacionais e a faixa de Nível de Crédito. {s.dept && <>Em destaque, as do seu Departamento ({s.dept}).</>}</p>
      <div className="fn-grid">
        {FUNCTIONS.map((x) => (
          <FunctionCard key={x.key} f={x} selected={s.func === x.key} deptMatch={!!s.dept && x.dept === s.dept}
            eraBlocked={!!x.era && !!s.era && x.era !== s.era} onPick={() => update((d) => setFunction(d, x.key))} />
        ))}
        <button type="button" className={`fn-card fn-custom ${s.func === CUSTOM_FUNCTION ? "is-selected" : ""}`} aria-pressed={s.func === CUSTOM_FUNCTION}
          onClick={() => update((d) => setFunction(d, CUSTOM_FUNCTION))}>
          <span className="pick-check"><Check /></span>
          <span className="fn-name">Outra ocupação</span>
          <span className="fn-desc">Detetive, jornalista, soldado, professor… uma ocupação do Livro do Guardião como vida anterior.</span>
        </button>
      </div>

      {f && <FunctionDetail />}
    </>
  );
}

function FunctionDetail() {
  const s = useScp();
  const update = useFicha((x) => x.update);
  const f = funcOf(s)!;
  const custom = s.func === CUSTOM_FUNCTION;

  return (
    <div className="panel fn-detail is-entering" id="fnDetail">
      <div className="fn-detail-head">
        <div>
          <span className="eyebrow">{f.dept ? `${f.dept} · ${deptLabel(f.dept, s.era)}` : custom ? "Livro do Guardião" : "Sem Departamento"}</span>
          <h3>{f.label}</h3>
        </div>
        <div className="fn-points">
          <div><span>Ocupacionais</span><b className="num">{occPoints(s) || "—"}</b><small>{formulaLabel(f.formula)}</small></div>
          <div><span>Interesse pessoal</span><b className="num">{persPoints(s) || "—"}</b><small>INT × 2{disruption(s).skills ? ` + ${disruption(s).skills}` : ""}</small></div>
          <div><span>Nível de Crédito</span><b className="num">{f.credit[0]}–{f.credit[1]}</b><small>faixa</small></div>
        </div>
      </div>
      {f.note && <p className="fn-note">{f.note}</p>}
      {s.dept && f.dept && f.dept !== s.dept && <p className="fn-note">Função normalmente do Departamento {f.dept}; o seu é {s.dept}. Tudo bem se fizer sentido na história.</p>}

      {custom && (
        <div className="form-grid">
          <label className="field field-wide">
            <span className="field-label">Nome da ocupação</span>
            <input className="input" value={s.custom.name} maxLength={60} placeholder="Detetive particular" autoComplete="off"
              onChange={(e) => { const v = e.target.value; update((d) => updateCustom(d, { name: v })); }} />
          </label>
          <label className="field">
            <span className="field-label">Pontos ocupacionais</span>
            <select className="input" value={s.custom.formula} onChange={(e) => { const v = e.target.value; update((d) => updateCustom(d, { formula: v })); }}>
              {FORMULA_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Nível de Crédito (faixa)</span>
            <span className="split-row">
              <NumInput value={s.custom.creditMin} label="Crédito mínimo" placeholder="0" onCommit={(v) => update((d) => updateCustom(d, { creditMin: v }))} />
              <span>a</span>
              <NumInput value={s.custom.creditMax} label="Crédito máximo" onCommit={(v) => update((d) => updateCustom(d, { creditMax: v }))} />
            </span>
          </label>
        </div>
      )}

      <h4 className="slots-title">Perícias ocupacionais</h4>
      <ol className="slot-list">
        {f.slots.map((slot, i) => {
          const key = s.occPicks[i];
          if (slot.t === "skill") return <li key={i} className="slot is-fixed"><Check /><span>{skillLabel(s, slot.key)}</span></li>;
          if (slot.t === "spec") {
            const sp = key ? specOf(s, key) : undefined;
            const g = groupIndex.get(slot.group)!;
            if (!sp) return <li key={i} className="slot"><span className="muted">{g.label}</span></li>;
            return (
              <li key={i} className={`slot ${sp.name.trim() ? "is-fixed" : "is-open"}`}>
                <Check />
                <span className="slot-group">{g.label}</span>
                {sp.fixed ? <b>({sp.name})</b> : sp.options ? (
                  <select className="input input-sm" value={sp.name} aria-label={`${g.label}: especialização`} onChange={(e) => { const v = e.target.value; update((d) => renameSpec(d, key!, v)); }}>
                    {sp.options.map((o) => <option key={o}>{o}</option>)}
                  </select>
                ) : (
                  <input className="input input-sm" value={sp.name} maxLength={40} placeholder={g.placeholder} list={`fn-dl-${g.key}`} aria-label={`${g.label}: especialização`}
                    onChange={(e) => { const v = e.target.value; update((d) => renameSpec(d, key!, v)); }} />
                )}
              </li>
            );
          }
          const opts = pickOptions(s, i);
          return (
            <li key={i} className={`slot ${key ? "is-fixed" : "is-open"}`}>
              <Check />
              <select className="input input-sm" value={key ?? ""} aria-label={`Perícia ocupacional: ${slot.label}`}
                onChange={(e) => { const v = e.target.value || null; update((d) => setPick(d, i, v)); }}>
                <option value="">{slot.label[0].toUpperCase() + slot.label.slice(1)}…</option>
                {key && !opts.includes(key) && <option value={key}>{skillLabel(s, key)}</option>}
                {opts.map((k) => <option key={k} value={k}>{skillLabel(s, k)}</option>)}
              </select>
            </li>
          );
        })}
        <li className="slot is-fixed is-credit"><Check /><span>Nível de Crédito</span><small className="muted">sempre recebe pontos ocupacionais</small></li>
      </ol>
      <p className="small muted">Especializações que não estão nas vagas (outra Ciência, outra Língua…) podem ser criadas na etapa Perícias, com pontos de interesse pessoal.</p>
      <Issues list={functionIssues(s)} tone="pending" />
      <GroupLists prefix="fn-dl" />
    </div>
  );
}
