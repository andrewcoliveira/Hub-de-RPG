// ══════════════════════════════════════════════════════════════════
//  5 · PREDADOR   6 · DISCIPLINAS
// ══════════════════════════════════════════════════════════════════

import {
  DISCIPLINES, FORMULAS, PREDATORS, RITUALS, advIndex, bloodPotency, clanDef, clanDisciplineOptions, creationDots, discDots,
  disciplineIssues, disciplineLabel, formulaXp, grantedAdvantages, humanity, isThin, ownedDisciplines, powerCheck, powersOf,
  predatorDef, predatorDiscOptions, predatorIssues, predatorPending, ritualXp, selectedPowersOf, setClanDisc, setPredator,
  skillLabel, toggleFormula, togglePower, toggleRitual, dots, type DisciplineKey,
} from "../engine";
import { toast } from "@/shared/components/Toaster";
import { useFicha, useVampiro } from "../store";
import { Check, Dots, En, Issues, Stepper, goTo } from "./ui";

export function PredadorStep() {
  const s = useVampiro();
  const update = useFicha((x) => x.update);
  const pd = predatorDef(s);
  const discOpts = predatorDiscOptions(s);

  return (
    <>
      <p className="muted">
        Como você caça: seu tipo de predador soma uma especialização, um ponto de Disciplina e outras Vantagens ou Defeitos.
        {isThin(s) ? " Sangue-ralos recém-Abraçados podem deixar isso para depois." : ""}
      </p>
      <div className="pred-grid">
        {PREDATORS.map((p) => {
          const on = p.key === s.predator;
          const blocked = s.clan && p.forbiddenClans?.includes(s.clan);
          return (
            <button key={p.key} type="button" className={`pred-card ${on ? "is-selected" : ""} ${blocked ? "is-locked" : ""}`} aria-pressed={on}
              onClick={() => update((d) => setPredator(d, on ? null : p.key))}>
              <span className="clan-name">{p.label} <En>{p.en}</En></span>
              <span className="clan-desc">{p.desc}</span>
              <span className="clan-discs">
                {p.disciplines.map((x) => <span key={x.disc} className="tag">{disciplineLabel(x.disc)}{x.tremereOnly ? " (Tremere)" : ""}</span>)}
                {p.humanity ? <span className={`tag ${p.humanity > 0 ? "tag-pos" : "tag-neg"}`}>{p.humanity > 0 ? "+" : ""}{p.humanity} Humanidade</span> : null}
                {p.bloodPotency ? <span className="tag tag-gold">+1 Potência</span> : null}
              </span>
              {blocked && <span className="tag tag-warn">Indisponível para o clã</span>}
              <span className="pick-check" aria-hidden="true"><Check /></span>
            </button>
          );
        })}
      </div>

      {pd && (
        <article className="panel detail">
          <div className="detail-text">
            <span className="eyebrow">Tipo de predador</span>
            <h3>{pd.label} <En>{pd.en}</En></h3>
            <p>{pd.desc}</p>
          </div>

          <div className="choice-box">
            <b>Especialização</b>
            <div className="chip-row">
              {pd.specialties.map((sp, i) => (
                <button key={i} type="button" className="chip" aria-pressed={s.predatorSpecialty === i} onClick={() => update((d) => { d.predatorSpecialty = i; })}>
                  {skillLabel(sp.skill)} ({sp.name})
                </button>
              ))}
            </div>
            <span className="small muted">Se você não tem pontos nessa Perícia, ganha um ponto nela em vez da especialização.</span>
          </div>

          {!isThin(s) && (
            <div className="choice-box">
              <b>Um ponto de Disciplina</b>
              <div className="chip-row">
                {pd.disciplines.map((x) => {
                  const ok = discOpts.includes(x.disc);
                  return (
                    <button key={x.disc} type="button" className="chip" aria-pressed={s.predatorDisc === x.disc} disabled={!ok}
                      onClick={() => update((d) => { d.predatorDisc = x.disc; })}>
                      {disciplineLabel(x.disc)}{x.tremereOnly ? " (só Tremere)" : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {pd.choice && (
            <div className="choice-box">
              <b>{pd.choice.label}</b>
              <div className="chip-row">
                {pd.choice.options.map((opt, i) => (
                  <button key={i} type="button" className="chip" aria-pressed={s.predatorChoice === i} onClick={() => update((d) => { d.predatorChoice = i; })}>
                    {opt.map((g) => `${advIndex.get(g.adv)!.label} ${dots(g.dots)}${g.note ? ` (${g.note})` : ""}`).join(" + ")}
                  </button>
                ))}
              </div>
            </div>
          )}

          {pd.splits?.map((sp, i) => (
            <div key={i} className="choice-box">
              <b>{sp.label}</b>
              <div className="split-row">
                <span>{advIndex.get(sp.a.adv)!.label}</span>
                <Stepper value={s.predatorSplits[i] ?? 0} min={0} max={sp.total} label={advIndex.get(sp.a.adv)!.label}
                  onChange={(v) => update((d) => { d.predatorSplits[i] = v; })} />
                <span>{advIndex.get(sp.b.adv)!.label}: <b>{sp.total - (s.predatorSplits[i] ?? 0)}</b></span>
              </div>
            </div>
          ))}

          <dl className="facts">
            <div><dt>Ganha</dt><dd>{grantedAdvantages(s).filter((g) => g.source === pd.label).map((g) => `${advIndex.get(g.grant.adv)!.label} ${dots(g.grant.dots)}${g.grant.note ? ` (${g.grant.note})` : ""}`).join(" · ") || "—"}</dd></div>
            <div><dt>Humanidade</dt><dd>{humanity(s)}</dd></div>
            <div><dt>Potência de Sangue</dt><dd>{bloodPotency(s)}</dd></div>
          </dl>
          <Issues list={[...predatorIssues(s), ...predatorPending(s).filter((x) => !x.startsWith("Escolha"))]} />
        </article>
      )}
    </>
  );
}

function PowerList({ disc }: { disc: DisciplineKey }) {
  const s = useVampiro();
  const update = useFicha((x) => x.update);
  const n = discDots(s, disc);
  const chosen = selectedPowersOf(s, disc).length;

  function toggle(key: string) {
    const r = update((d) => togglePower(d, key));
    if (r === "full") toast(`Você já escolheu ${n} poder${n > 1 ? "es" : ""} de ${disciplineLabel(disc)}`);
  }

  return (
    <div className="power-grid">
      {[1, 2, 3, 4, 5].map((lvl) => {
        const list = powersOf(disc).filter((p) => p.level === lvl);
        if (lvl > Math.max(n, 1) + 1 && !list.some((p) => s.powers.includes(p.key))) return null;
        return (
          <div key={lvl} className={`power-level ${lvl > n ? "is-locked" : ""}`}>
            <span className="level-tag">Nível {lvl}</span>
            {list.map((pw) => {
              const on = s.powers.includes(pw.key);
              const err = powerCheck(s, pw);
              return (
                <button key={pw.key} type="button" className={`power ${on ? "is-on" : ""} ${err && !on ? "is-locked" : ""} ${err && on ? "is-warn" : ""}`}
                  aria-pressed={on} disabled={!on && (!!err || chosen >= n)} onClick={() => toggle(pw.key)}>
                  <span className="power-head">
                    <b>{pw.label}</b> <En>{pw.en}</En>
                    {pw.amalgam && <span className="tag tag-gold">Amálgama: {disciplineLabel(pw.amalgam.disc)} {pw.amalgam.level}</span>}
                  </span>
                  <span className="power-desc">{pw.desc}</span>
                  <span className="power-cost">Custo: {pw.cost}</span>
                  {err && <span className="power-err">{err}</span>}
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export function DisciplinasStep() {
  const s = useVampiro();
  const update = useFicha((x) => x.update);
  const c = clanDef(s);
  if (!c) {
    return (
      <div className="hint-box">
        As Disciplinas dependem do clã.
        <button type="button" className="btn btn-sm btn-primary" onClick={() => goTo("cla")}>Escolher clã</button>
      </div>
    );
  }
  const opts = clanDisciplineOptions(s);
  const owned = ownedDisciplines(s);
  const issues = disciplineIssues(s);

  return (
    <>
      {opts.length > 0 ? (
        <div className="panel">
          <p className="panel-sub" style={{ marginTop: 0 }}>
            {c.key === "caitiff" ? "Caitiff escolhem quaisquer duas Disciplinas" : `Escolha duas Disciplinas de ${c.label}`}: <b>2 pontos</b> numa e <b>1 ponto</b> na outra.
            Cada ponto dá um poder daquele nível ou abaixo. Ao usar ou resistir a Disciplinas, some metade da Potência de Sangue em dados.
          </p>
          {([0, 1] as const).map((slot) => (
            <div key={slot} className="disc-pick">
              <span className="disc-slot">{slot === 0 ? "●● Dois pontos" : "● Um ponto"}</span>
              <div className="chip-row">
                {opts.map((d) => (
                  <button key={d} type="button" className="chip" aria-pressed={s.clanDiscs[slot] === d}
                    onClick={() => update((x) => setClanDisc(x, slot, x.clanDiscs[slot] === d ? null : d))}>{disciplineLabel(d)}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : isThin(s) ? (
        <div className="panel">
          <p className="panel-sub" style={{ marginTop: 0 }}>
            Sangue-ralos não têm Disciplinas intrínsecas. Ao se alimentar, ganham temporariamente um ponto numa Disciplina ligada à Ressonância da vítima.
            Os Méritos <b>Afinidade com Disciplina</b> e <b>Alquimista de Sangue-Ralo</b> (etapa Vantagens) dão pontos permanentes.
          </p>
        </div>
      ) : null}

      {owned.map((disc) => {
        const def = DISCIPLINES.find((d) => d.key === disc)!;
        const n = discDots(s, disc), created = creationDots(s, disc);
        return (
          <section key={disc} className="panel disc-panel">
            <header className="disc-head">
              <div>
                <h3>{def.label} <En>{def.en}</En></h3>
                <p className="small muted">{def.desc} · Tipo: {def.type}</p>
              </div>
              <Dots value={created} bonus={n - created} max={5} label={def.label} readOnly />
            </header>
            {disc !== "alquimia" && (
              <>
                <p className="small">Poderes escolhidos: <b>{selectedPowersOf(s, disc).length}/{n}</b>{s.predatorDisc === disc && !isThin(s) ? " · inclui o ponto do predador" : ""}{n > created ? " · inclui pontos comprados com XP" : ""}</p>
                <PowerList disc={disc} />
              </>
            )}
            {disc === "feiticaria" && (
              <div className="rituals">
                <h4>Rituais <En>Rituals</En></h4>
                <p className="small muted">Na criação, você ganha <b>um ritual de nível 1</b>. Outros custam nível × 3 XP (gasto agora: {ritualXp(s)} XP). Executar: Teste de Despertar, 5 min por nível, Inteligência + Feitiçaria (Dif. nível + 1).</p>
                <div className="ritual-grid">
                  {RITUALS.filter((r) => r.level <= n).map((r) => (
                    <button key={r.key} type="button" className={`power ${s.rituals.includes(r.key) ? "is-on" : ""}`} aria-pressed={s.rituals.includes(r.key)}
                      onClick={() => update((d) => toggleRitual(d, r.key))}>
                      <span className="power-head"><span className="level-tag sm">{r.level}</span><b>{r.label}</b> <En>{r.en}</En></span>
                      <span className="power-desc">{r.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {disc === "alquimia" && (
              <div className="rituals">
                <h4>Fórmulas <En>Formulae</En></h4>
                <p className="small muted">Uma fórmula grátis por ponto de Alquimia; outras custam nível × 3 XP (gasto agora: {formulaXp(s)} XP).</p>
                <div className="ritual-grid">
                  {FORMULAS.filter((r) => r.level <= n).map((r) => (
                    <button key={r.key} type="button" className={`power ${s.formulas.includes(r.key) ? "is-on" : ""}`} aria-pressed={s.formulas.includes(r.key)}
                      onClick={() => update((d) => toggleFormula(d, r.key))}>
                      <span className="power-head"><span className="level-tag sm">{r.level}</span><b>{r.label}</b> <En>{r.en}</En></span>
                      <span className="power-desc">{r.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        );
      })}
      {!owned.length && opts.length > 0 && <div className="hint-box">Escolha as Disciplinas acima para ver os poderes.</div>}
      <Issues list={issues.filter((i) => !i.startsWith("Escolha") && !i.includes("escolha mais"))} />
    </>
  );
}
