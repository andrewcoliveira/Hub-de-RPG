// ══════════════════════════════════════════════════════════════════
//  11 · FICHA FINAL — Ficha de Agente, impressão, texto e JSON
// ══════════════════════════════════════════════════════════════════

import { useRef, useState } from "react";
import { copyText, downloadBlob, downloadJson, slugify } from "@/shared/browser";
import { readTheme } from "@/shared/theme";
import { toast } from "@/shared/components/Toaster";
import {
  ASPECT_TYPES, CHARS, FAVOR_KEYS, FREE_GROUPS, HISTORY_FIELDS, SECURITY_LEVELS, UNARMED, armorIndex, aspectIndex, blankState,
  build, charFinal, charsComplete, damageBonus, damageWithDb, deptLabel, disruption, eraDef, funcOf, hpMax, isOccupational,
  luckFinal, mov, mpMax, ritualIndex, rm, sanMax, sanStart, sanitizeState, sheetReady, sheetText, shownSkills,
  skillLabel, skillValue, startingFavors, uniformIndex, uniformSus, weaponSkillValue, type StepKey,
} from "../engine";
import { useFicha, useScp } from "../store";
import { goTo } from "./ui";
import { Emblem } from "../../components/ScpShell";

const pad = (n: number) => String(n).padStart(2, "0");
const STATES = ["Lesão Grave", "Morrendo", "Inconsciente", "Insanidade temporária", "Insanidade indefinida", "Classe E"];

function Missing() {
  const s = useScp();
  const missing: [StepKey, string][] = [];
  if (!s.era) missing.push(["era", "Escolha a Era"]);
  if (!charsComplete(s)) missing.push(["caracteristicas", "Defina as características"]);
  if (s.age === null) missing.push(["idade", "Defina a idade"]);
  if (!s.func) missing.push(["funcao", "Escolha a Função"]);
  return (
    <div className="panel missing">
      <h3>Arquivo incompleto</h3>
      <p className="muted">Para emitir a Ficha de Agente ainda falta:</p>
      <ul>{missing.map(([k, t]) => <li key={t}><button type="button" className="btn btn-sm" onClick={() => goTo(k)}>{t} →</button></li>)}</ul>
    </div>
  );
}

const Box = () => <span className="box" aria-hidden="true" />;

function Sheet() {
  const s = useScp();
  const f = funcOf(s)!;
  const sec = SECURITY_LEVELS[s.security];
  const favors = startingFavors(s);
  const skills = shownSkills(s);
  const emptyGroups = FREE_GROUPS.filter((g) => !s.specs.some((sp) => sp.group === g.key));
  const rows: { label: string; v: number; occ: boolean; mark: boolean }[] = [
    ...skills.map((k) => ({ label: skillLabel(s, k), v: skillValue(s, k), occ: isOccupational(s, k), mark: k !== "conhecimento" && k !== "credito" })),
    ...emptyGroups.map((g) => ({ label: `${g.label} (___)`, v: g.base, occ: false, mark: true })),
  ].sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
  const db = damageBonus(s);
  const weapons = [{ id: "u", label: UNARMED.label, skill: UNARMED.skill, damage: UNARMED.damage, range: UNARMED.range, attacks: UNARMED.attacks, ammo: UNARMED.ammo, malf: "—" }, ...s.weapons];
  const history = HISTORY_FIELDS.filter((h) => s.history[h.key].trim());

  return (
    <article className="sheet dossier">
      <header className="sheet-head">
        <Emblem className="sheet-sigil" />
        <div className="sheet-title">
          <span className="eyebrow">SCP-Cthulhu · Ficha de Agente · {s.era ? eraDef(s.era).label : ""}</span>
          <h3>{s.name || <span className="muted">Agente sem nome</span>}</h3>
          <p>{s.title && <span className="sheet-titulo">“{s.title}”</span>} {f.label}</p>
        </div>
        <div className="sheet-clearance">
          <span>Nível</span><b className="num">{s.security}</b><small>{sec.label}</small>
        </div>
      </header>

      <dl className="sheet-meta">
        <div><dt>Departamento</dt><dd>{s.dept ? `${s.dept} · ${deptLabel(s.dept, s.era)}` : "—"}</dd></div>
        <div><dt>Classe de Pessoal</dt><dd>{s.personnel}</dd></div>
        <div><dt>Classe de Disrupção</dt><dd>{disruption(s).label}</dd></div>
        <div><dt>Idade / Sexo</dt><dd>{s.age}{s.sex ? ` · ${s.sex}` : ""}</dd></div>
        {s.player && <div><dt>Jogador</dt><dd>{s.player}</dd></div>}
        {(s.residence || s.birthplace) && <div><dt>Residência / Nascimento</dt><dd>{[s.residence, s.birthplace].filter(Boolean).join(" · ")}</dd></div>}
        <div><dt>Capítulos sobrevividos</dt><dd>{s.chapters}</dd></div>
      </dl>

      <section className="sheet-sec">
        <h4>Características</h4>
        <div className="sheet-chars">
          {CHARS.map((c) => {
            const v = charFinal(s, c.key);
            return (
              <div key={c.key} className="sheet-char">
                <span className="char-abbr">{c.abbr}{c.key === "int" && <small> Ideia</small>}{c.key === "edu" && <small> Saber</small>}</span>
                <b className="num">{v}</b>
                <span className="num">{Math.floor(v / 2)} · {Math.floor(v / 5)}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="sheet-sec">
        <h4>Atributos derivados</h4>
        <div className="sheet-vitals">
          <div><span>Pontos de Vida</span><b className="num">{hpMax(s)}</b><small>máximo</small></div>
          <div><span>Sanidade</span><b className="num">{sanStart(s)}</b><small>máx. {sanMax(s)}</small></div>
          <div><span>Sorte</span><b className="num">{luckFinal(s)}</b><small>&nbsp;</small></div>
          <div><span>Pontos de Magia</span><b className="num">{mpMax(s)}</b><small>&nbsp;</small></div>
          <div><span>Res. Memética</span><b className="num">{rm(s)}</b><small>{Math.floor(rm(s) / 2)} · {Math.floor(rm(s) / 5)}</small></div>
          <div><span>Movimento</span><b className="num">{mov(s)}</b><small>&nbsp;</small></div>
          <div><span>Dano extra / Corpo</span><b className="num">{db} / {build(s)}</b><small>&nbsp;</small></div>
          <div><span>Reverência</span><b className="rev" aria-label="0 de 5">△△△△△</b><small>0 / 5</small></div>
        </div>
        <p className="sheet-state">{STATES.map((x) => <span key={x}><Box /> {x}</span>)}</p>
      </section>

      <section className="sheet-sec sec-flow">
        <h4>Perícias <small className="muted">· valor, ½ e ⅕ · ● ocupacional · ☐ marca de evolução</small></h4>
        <ul className="sheet-skills">
          {rows.map((r) => (
            <li key={r.label} className={`${r.occ ? "is-occ" : ""} ${r.v > 0 ? "" : "is-zero"}`}>
              {r.mark ? <Box /> : <span className="box-sp" />}
              <span className="sk-l">{r.occ && <i className="sk-dot" aria-label="ocupacional" />}{r.label}</span>
              <b className="num">{pad(r.v)}</b>
              <span className="num">{pad(Math.floor(r.v / 2))}</span>
              <span className="num">{pad(Math.floor(r.v / 5))}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="sheet-sec">
        <h4>Combate</h4>
        <div className="table-wrap">
          <table className="sheet-table compact combat">
            <thead><tr><th>Arma</th><th>Perícia</th><th className="num">Valor · ½ · ⅕</th><th>Dano</th><th>Alcance</th><th>Ataques</th><th>Munição</th><th>Defeito</th></tr></thead>
            <tbody>
              {weapons.map((w) => {
                const v = weaponSkillValue(s, w.skill);
                return (
                  <tr key={w.id}>
                    <th>{w.label || "Arma"}</th><td>{skillLabel(s, w.skill)}</td>
                    <td className="num">{v} · {Math.floor(v / 2)} · {Math.floor(v / 5)}</td>
                    <td>{damageWithDb(w.damage, db)}</td><td>{w.range}</td><td>{w.attacks}</td><td>{w.ammo}</td><td>{w.malf || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="sheet-line">
          <span><b>Armadura:</b> {s.armor ? `${armorIndex.get(s.armor)!.label} (${armorIndex.get(s.armor)!.armor})` : "nenhuma"}</span>
          <span><b>Esquivar:</b> {skillValue(s, "esquivar")} · {Math.floor(skillValue(s, "esquivar") / 2)} · {Math.floor(skillValue(s, "esquivar") / 5)}</span>
        </p>
      </section>

      <div className="sheet-cols">
        <section className="sheet-sec sec-flow">
          <h4>Aspectos</h4>
          {s.aspects.length ? (
            <ul className="sheet-features">
              {s.aspects.map((a) => {
                const d = aspectIndex.get(a.key)!;
                const extra = [a.choice && d.choice !== "armas" ? a.choice : d.choice === "armas" ? skillLabel(s, a.choice || "armas:pistolas") : "", a.note].filter(Boolean).join(" · ");
                return (
                  <li key={a.key}>
                    <b>{d.label}</b> <small>{ASPECT_TYPES.find((t) => t.key === d.type)!.label}{extra ? ` · ${extra}` : ""}</small>
                    <br /><span className="muted">{d.desc}</span>
                  </li>
                );
              })}
            </ul>
          ) : <p className="muted">Nenhum Aspecto.</p>}
          {s.rituals.length > 0 && (
            <p className="sheet-line"><span><b>Rituais:</b> {s.rituals.map((k) => `${ritualIndex.get(k)!.label} (${ritualIndex.get(k)!.cost})`).join("; ")}</span></p>
          )}
        </section>

        <section className="sheet-sec sec-flow">
          <h4>Uniformes</h4>
          <table className="sheet-table compact">
            <thead><tr><th></th><th>Uniforme</th><th className="num">SUS</th><th>Ocultar</th><th>Arma oculta</th></tr></thead>
            <tbody>
              {s.uniforms.map((u, i) => {
                const d = u.key ? uniformIndex.get(u.key) : undefined;
                return (
                  <tr key={i}>
                    <th>{"AB"[i]}</th><td>{d?.label ?? "—"}{d?.special ? <small className="muted"> · {d.special}</small> : null}</td>
                    <td className="num">{d ? uniformSus(s, d.key) : ""}</td><td>{d?.conceal ?? ""}</td><td>{u.hidden}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <h4 className="sheet-sub">Itens de uso diário</h4>
          <ol className="sheet-items">{s.everyday.map((x, i) => <li key={i}>{x || <span className="blank" />}</li>)}</ol>
          {s.storage.trim() && (<><h4 className="sheet-sub">Depósito</h4><p className="sheet-storage">{s.storage.trim()}</p></>)}
        </section>
      </div>

      <section className="sheet-sec">
        <h4>Favores do grupo <small className="muted">· máximo 7 por tipo</small></h4>
        <div className="table-wrap">
          <table className="sheet-table compact favors">
            <thead><tr>{FAVOR_KEYS.map((k) => <th key={k} className="num">{k}</th>)}</tr></thead>
            <tbody><tr>{FAVOR_KEYS.map((k) => <td key={k} className="num">{favors[k] ?? ""}</td>)}</tr></tbody>
          </table>
        </div>
        {s.aspects.some((a) => a.key === "recrutado") && (
          <p className="sheet-line"><span>+1 Favor com {s.aspects.find((a) => a.key === "recrutado")!.choice || "o Grupo de Interesse"} (Recrutado do GdI).</span></p>
        )}
      </section>

      {history.length > 0 && (
        <section className="sheet-sec sec-flow">
          <h4>Histórico</h4>
          <dl className="sheet-history">
            {history.map((h) => <div key={h.key}><dt>{h.label}</dt><dd>{s.history[h.key]}</dd></div>)}
          </dl>
        </section>
      )}
    </article>
  );
}

export function FichaStep() {
  const s = useScp();
  const replace = useFicha((x) => x.replace);
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const ready = sheetReady(s);

  /** PDF de verdade, com campos editáveis, no tema em uso (claro ou escuro). */
  async function downloadPdf() {
    setBusy(true);
    try {
      const { makeSheetPdf, pdfFileName } = await import("../pdf");
      downloadBlob(pdfFileName(s), await makeSheetPdf(s, readTheme()));
      toast("PDF baixado: dá para editar os campos em qualquer leitor de PDF");
    } catch {
      toast("Não foi possível gerar o PDF. Tente de novo ou use Imprimir.");
    } finally {
      setBusy(false);
    }
  }

  function exportSheet() {
    downloadJson(`${slugify(s.name, "agente")}.json`, { app: "scp-cthulhu-ficha", version: 1, state: s });
    toast("Ficha exportada");
  }

  async function importSheet(file: File) {
    try {
      const json = JSON.parse(await file.text());
      const raw = json?.state ?? json;
      if (!raw || typeof raw !== "object" || !("chars" in raw) || !("alloc" in raw)) throw new Error("formato");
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
    goTo("era");
    toast("Nova ficha iniciada");
  }

  return (
    <>
      <div className="sheet-actions no-print">
        <button type="button" className="btn btn-primary" disabled={!ready || busy} aria-busy={busy} onClick={downloadPdf}
          title="PDF preenchível no tema atual: dá para alterar valores, marcar perícias e escrever itens">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6v18h12V7zM14 3v4h4M12 11v6M9 14l3 3 3-3" /></svg>
          {busy ? "Gerando PDF…" : "Baixar PDF"}
        </button>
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
    </>
  );
}
