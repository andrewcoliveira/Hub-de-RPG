// ══════════════════════════════════════════════════════════════════
//  10 · FICHA FINAL — revisão, impressão, texto e JSON
// ══════════════════════════════════════════════════════════════════

import { useRef } from "react";
import { copyText, downloadJson, slugify } from "@/shared/browser";
import { PdfButton } from "@/shared/components/PdfButton";
import { toast } from "@/shared/components/Toaster";
import { readTheme } from "@/shared/theme";
import {
  ATTRS, CATEGORY_LABEL, DISCIPLINES, SKILLS, advIndex, ageDef, attrFinal, attrsComplete, baneSeverity, blankState, bloodPotency,
  bloodPotencyRow, clanDef, discDots, formulaIndex, grantedAdvantages, health, humanity, powerIndex, predatorDef, predatorSpecialty,
  ritualIndex, sanitizeState, sheetReady, sheetText, skillFinal, skillsComplete, thinIndex, willpower, dots, type Category,
  type StepKey,
} from "../engine";
import { useFicha, useVampiro } from "../store";
import { Dots, En, goTo } from "./ui";
import { Emblem } from "../../components/VampiroShell";

const CATS: Category[] = ["fisico", "social", "mental"];

function Missing() {
  const s = useVampiro();
  const missing: [StepKey, string][] = [];
  if (!s.clan) missing.push(["cla", "Escolha um clã"]);
  if (!attrsComplete(s)) missing.push(["atributos", "Distribua os Atributos"]);
  if (!skillsComplete(s)) missing.push(["pericias", "Distribua as Perícias"]);
  return (
    <div className="panel missing">
      <h3>A noite ainda não caiu</h3>
      <p className="muted">Para montar a ficha ainda falta:</p>
      <ul>{missing.map(([k, t]) => <li key={t}><button type="button" className="btn btn-sm" onClick={() => goTo(k)}>{t} →</button></li>)}</ul>
    </div>
  );
}

function Track({ n, label }: { n: number; label: string }) {
  return <span className="track" aria-label={`${label}: ${n}`}>{Array.from({ length: n }, (_, i) => <span key={i} />)}</span>;
}

function Sheet() {
  const s = useVampiro();
  const c = clanDef(s)!;
  const pd = predatorDef(s);
  const bp = bloodPotency(s), row = bloodPotencyRow(bp);
  const ps = predatorSpecialty(s);
  const advs = [...grantedAdvantages(s).map((g) => ({ key: g.grant.adv, dots: g.grant.dots, note: g.grant.note ?? "", src: g.source })), ...s.advantages.map((a) => ({ ...a, src: "" }))];

  return (
    <article className="sheet gothic">
      <header className="sheet-head">
        <Emblem className="sheet-sigil" />
        <div className="sheet-title">
          <span className="eyebrow">Vampiro: A Máscara · Ficha de personagem</span>
          <h3>{s.name || <span className="muted">Membro sem nome</span>}</h3>
          <p>{c.label} · {s.generation}ª Geração · {ageDef(s).label}{s.sect ? ` · ${s.sect}` : ""}{pd ? ` · ${pd.label}` : ""}</p>
          {s.concept && <p className="sheet-concept">“{s.concept}”</p>}
        </div>
      </header>

      <dl className="sheet-meta">
        {s.details.mask && <div><dt>Máscara</dt><dd>{s.details.mask}</dd></div>}
        {s.details.kindredName && <div><dt>Nome entre os Membros</dt><dd>{s.details.kindredName}</dd></div>}
        {s.details.sire && <div><dt>Senhor</dt><dd>{s.details.sire}</dd></div>}
        {s.details.ambition && <div><dt>Ambição</dt><dd>{s.details.ambition}</dd></div>}
        {s.details.desire && <div><dt>Desejo</dt><dd>{s.details.desire}</dd></div>}
      </dl>

      <section className="sheet-sec">
        <h4>Atributos</h4>
        <div className="sheet-traits">
          {CATS.map((cat) => (
            <div key={cat} className="sheet-traitcol">
              <span className="eyebrow">{CATEGORY_LABEL[cat]}</span>
              {ATTRS.filter((a) => a.cat === cat).map((a) => (
                <div key={a.key} className="sheet-trait"><span>{a.label}</span><Dots value={attrFinal(s, a.key)} label={a.label} readOnly /></div>
              ))}
            </div>
          ))}
        </div>
      </section>

      <div className="sheet-vitals">
        <div><span>Vitalidade</span><Track n={health(s)} label="Vitalidade" /><b className="num">{health(s)}</b></div>
        <div><span>Força de Vontade</span><Track n={willpower(s)} label="Força de Vontade" /><b className="num">{willpower(s)}</b></div>
        <div><span>Humanidade</span><Track n={humanity(s)} label="Humanidade" /><b className="num">{humanity(s)}</b></div>
        <div><span>Potência de Sangue</span><Dots value={bp} max={5} label="Potência de Sangue" readOnly /><b className="num">{bp}</b></div>
      </div>
      <p className="small muted">
        Potência {bp}: surto de sangue {row.surge} · cura {row.mend} por Teste · bônus de poder {row.powerBonus} · rerrolar Despertar {row.rerouse} ·
        Severidade da Perdição {baneSeverity(s)} · alimentação: {row.feeding}. Fome inicial: 1.
      </p>

      <section className="sheet-sec">
        <h4>Perícias</h4>
        <div className="sheet-traits">
          {CATS.map((cat) => (
            <div key={cat} className="sheet-traitcol">
              <span className="eyebrow">{CATEGORY_LABEL[cat]}</span>
              {SKILLS.filter((k) => k.cat === cat).map((k) => {
                const sp = [...s.specialties.filter((x) => x.skill === k.key && x.name.trim()).map((x) => x.name), ...(ps?.skill === k.key ? [ps.name] : [])];
                return (
                  <div key={k.key} className={`sheet-trait ${skillFinal(s, k.key) ? "" : "is-zero"}`}>
                    <span>{k.label}{sp.length ? <small> ({sp.join(", ")})</small> : null}</span>
                    <Dots value={skillFinal(s, k.key)} label={k.label} readOnly />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      <div className="sheet-cols">
        <section className="sheet-sec">
          <h4>Disciplinas</h4>
          {DISCIPLINES.filter((d) => discDots(s, d.key)).length ? DISCIPLINES.filter((d) => discDots(s, d.key)).map((d) => (
            <div key={d.key} className="sheet-disc">
              <div className="sheet-trait"><b>{d.label}</b><Dots value={discDots(s, d.key)} label={d.label} readOnly /></div>
              <ul className="sheet-features">
                {s.powers.map((k) => powerIndex.get(k)!).filter((p) => p.disc === d.key).sort((a, b) => a.level - b.level).map((p) => (
                  <li key={p.key}><b>{p.label}</b> <small>(nível {p.level} · {p.cost})</small> {p.desc}</li>
                ))}
                {d.key === "feiticaria" && s.rituals.map((k) => ritualIndex.get(k)!).map((r) => <li key={r.key}><b>Ritual: {r.label}</b> <small>(nível {r.level})</small> {r.desc}</li>)}
                {d.key === "alquimia" && s.formulas.map((k) => formulaIndex.get(k)!).map((r) => <li key={r.key}><b>Fórmula: {r.label}</b> <small>(nível {r.level})</small> {r.desc}</li>)}
              </ul>
            </div>
          )) : <p className="muted">Nenhuma.</p>}
        </section>
        <section className="sheet-sec">
          <h4>Vantagens e Defeitos</h4>
          <table className="sheet-table compact">
            <tbody>
              {advs.map((a, i) => {
                const def = advIndex.get(a.key)!;
                return (
                  <tr key={i} className={def.kind === "flaw" ? "is-flaw" : ""}>
                    <td>{def.kind === "flaw" ? "Defeito: " : ""}<b>{def.label}</b>{a.note ? <small className="muted"> ({a.note})</small> : null}{a.src ? <small className="muted"> · {a.src}</small> : null}</td>
                    <td className="num">{dots(a.dots)}</td>
                  </tr>
                );
              })}
              {s.thinMerits.map((k) => <tr key={k}><td>Mérito de sangue-ralo: <b>{thinIndex.get(k)!.label}</b></td><td /></tr>)}
              {s.thinFlaws.map((k) => <tr key={k} className="is-flaw"><td>Defeito de sangue-ralo: <b>{thinIndex.get(k)!.label}</b></td><td /></tr>)}
              {!advs.length && !s.thinMerits.length && <tr><td className="muted">Nenhuma.</td><td /></tr>}
            </tbody>
          </table>
        </section>
      </div>

      <section className="sheet-sec">
        <h4>Convicções e Pedras de Toque</h4>
        <ul className="sheet-features">
          {s.convictions.filter((x) => x.text).map((x, i) => <li key={i}><b>{x.text}</b> — {x.touchstone || <span className="muted">sem Pedra de Toque</span>}{x.touchstoneDesc ? <small className="muted"> ({x.touchstoneDesc})</small> : null}</li>)}
          {!s.convictions.some((x) => x.text) && <li className="muted">Nenhuma ainda.</li>}
        </ul>
      </section>

      <section className="sheet-sec">
        <h4>Perdição e Compulsão de {c.label}</h4>
        <p className="small"><b>Perdição (Severidade {baneSeverity(s)}):</b> {c.bane}{s.details.baneNote ? <> <i>— {s.details.baneNote}</i></> : null}</p>
        {c.compulsion && <p className="small"><b>Compulsão — {c.compulsion.name}:</b> {c.compulsion.desc}</p>}
      </section>

      {(s.details.appearance || s.details.history || s.details.notes) && (
        <section className="sheet-sec">
          <h4>Descrição</h4>
          <dl className="facts">
            {s.details.appearance && <div><dt>Aparência</dt><dd>{s.details.appearance}</dd></div>}
            {s.details.history && <div><dt>História</dt><dd>{s.details.history}</dd></div>}
            {s.details.notes && <div><dt>Anotações</dt><dd>{s.details.notes}</dd></div>}
          </dl>
        </section>
      )}
    </article>
  );
}

export function FichaStep() {
  const s = useVampiro();
  const replace = useFicha((x) => x.replace);
  const fileRef = useRef<HTMLInputElement>(null);
  const ready = sheetReady(s);

  function exportSheet() {
    downloadJson(`${slugify(s.name, "vampiro")}.json`, { app: "vampiro-ficha", version: 1, state: s });
    toast("Ficha exportada");
  }

  async function importSheet(file: File) {
    try {
      const json = JSON.parse(await file.text());
      const raw = json?.state ?? json;
      if (!raw || typeof raw !== "object" || !("attrs" in raw) || !("clanDiscs" in raw)) throw new Error("formato");
      if (!confirm("Substituir a ficha atual pela importada?")) return;
      replace(sanitizeState(raw));
      toast("Ficha importada");
    } catch {
      toast("Arquivo inválido: não parece uma ficha exportada daqui");
    }
  }

  function newSheet() {
    if (!confirm("Começar uma nova ficha? A ficha atual será apagada deste navegador.")) return;
    replace(blankState());
    goTo("conceito");
    toast("Nova ficha iniciada");
  }

  return (
    <>
      <div className="sheet-actions no-print">
        <PdfButton disabled={!ready} build={() => import("../pdf").then((m) => m.makeSheetPdf(s, readTheme()))} />
        <button type="button" className="btn" disabled={!ready} onClick={() => window.print()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3h10v6M7 18H4v-7h16v7h-3M7 14h10v7H7z" /></svg>
          Imprimir
        </button>
        <button type="button" className="btn" disabled={!ready} onClick={async () => toast((await copyText(sheetText(s))) ? "Ficha copiada como texto" : "Não foi possível copiar")}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h8" /></svg>
          Copiar texto
        </button>
        <button type="button" className="btn" onClick={exportSheet}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>
          Exportar
        </button>
        <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 21h14" /></svg>
          Importar
        </button>
        <button type="button" className="btn btn-danger" onClick={newSheet}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          Nova ficha
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) importSheet(f); }} />
      </div>
      <div>{ready ? <Sheet /> : <Missing />}</div>
      <p className="small muted no-print">Termos em português com o original em inglês: <En>Health, Willpower, Humanity, Blood Potency, Bane, Compulsion…</En></p>
    </>
  );
}
