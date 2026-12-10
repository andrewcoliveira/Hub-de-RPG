// ══════════════════════════════════════════════════════════════════
//  SCP-CTHULHU — Criador de fichas (interface)
//  Regras em engine/; estado em store.ts; aqui a página e a navegação.
// ══════════════════════════════════════════════════════════════════

import { useEffect, useRef, type ReactNode } from "react";
import { ScpFooter, ScpHero, ScpTopbar } from "../components/ScpShell";
import {
  CHARS, CORE_STEPS, STEPS, charFinal, disruption, eraDef, funcOf, hpMax, isStepKey, luckFinal, rm, sanStart, sheetReady,
  stepStatus, type StepKey,
} from "./engine";
import { useFicha, useScp } from "./store";
import { Check, goTo, useUi } from "./views/ui";
import { CaracteristicasStep, DerivadosStep, EraStep, IdadeStep } from "./views/StartSteps";
import { DisrupcaoStep, FuncaoStep, FundacaoStep } from "./views/FoundationSteps";
import { PericiasStep } from "./views/SkillsStep";
import { AspectosStep } from "./views/AspectsStep";
import { EquipamentoStep } from "./views/GearStep";
import { FichaStep } from "./views/FichaStep";

const STEP_INFO: Record<StepKey, { title: string; lead: string; Body: () => ReactNode }> = {
  era: { title: "Era e identificação", lead: "1920, com a Fundação jovem e cercada de inimigos, ou a Era Moderna, global e burocrática. E o nome no crachá.", Body: EraStep },
  caracteristicas: { title: "Características", lead: "As oito características de Call of Cthulhu, mais a Sorte: role os dados ou distribua 460 pontos.", Body: CaracteristicasStep },
  idade: { title: "Idade", lead: "A experiência rende testes de EDU; o tempo cobra Força, Constituição, Destreza e Aparência.", Body: IdadeStep },
  derivados: { title: "Atributos derivados", lead: "Pontos de Vida, Sanidade, Pontos de Magia, Resistência Memética, Movimento e Bônus de Dano.", Body: DerivadosStep },
  disrupcao: { title: "Classe de Disrupção", lead: "O nível de poder da campanha, definido pelo Diretor: quanto mais forte o agente começa, menos ele evolui.", Body: DisrupcaoStep },
  fundacao: { title: "Posição na Fundação", lead: "Departamento, Classe de Pessoal, Nível de Segurança e o Título que resume o agente.", Body: FundacaoStep },
  funcao: { title: "Função", lead: "A ocupação do agente: pontos de perícia, perícias ocupacionais e a faixa de Nível de Crédito.", Body: FuncaoStep },
  pericias: { title: "Perícias", lead: "Gaste os pontos ocupacionais e os de interesse pessoal. Nenhuma perícia começa acima de 90%.", Body: PericiasStep },
  aspectos: { title: "Aspectos", lead: "As vantagens do SCP RPG: História, Talento e Poder, e no máximo uma Desvantagem.", Body: AspectosStep },
  equipamento: { title: "Equipamento e histórico", lead: "Uniformes com Índice de Suspeita, armas, itens de uso diário, depósito e o passado do agente.", Body: EquipamentoStep },
  ficha: { title: "Ficha de Agente", lead: "Revise o arquivo do agente antes de enviá-lo ao Diretor.", Body: FichaStep },
};

function StepBar() {
  const s = useScp();
  const step = useFicha((x) => x.step);
  const ref = useRef<HTMLDivElement>(null);
  const done = CORE_STEPS.filter((st) => stepStatus(s, st.key).state === "done").length;

  useEffect(() => {
    const box = ref.current, cur = box?.querySelector<HTMLElement>(".is-current");
    if (box && cur && box.scrollWidth > box.clientWidth) {
      box.scrollTo({ left: cur.offsetLeft - box.clientWidth / 2 + cur.clientWidth / 2, behavior: "smooth" });
    }
  }, [step]);

  return (
    <nav className="stepper-bar" aria-label="Etapas da ficha">
      <div className="stepper" ref={ref} style={{ ["--p" as string]: `${(done / CORE_STEPS.length) * 100}%` }}>
        <span className="stepper-track" aria-hidden="true"><span /></span>
        {STEPS.map((st, i) => {
          const status = stepStatus(s, st.key);
          const cur = step === st.key;
          return (
            <button key={st.key} type="button" className={`stp is-${status.state} ${cur ? "is-current" : ""}`} aria-current={cur ? "step" : undefined} onClick={() => goTo(st.key)}>
              <span className="stp-dot">{status.state === "done" ? <Check /> : status.state === "warn" ? "!" : i + 1}</span>
              <span className="stp-text"><span className="stp-label">{st.label}</span><span className="stp-status">{status.text}</span></span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function LiveSheet() {
  const s = useScp();
  const update = useFicha((x) => x.update);
  const f = funcOf(s);
  const ready = sheetReady(s);

  return (
    <aside className="live-sheet no-print" aria-label="Ficha ao vivo">
      <div className="ls-card">
        <div className="ls-top">
          <span className="eyebrow">Ficha ao vivo</span>
          <button type="button" className="btn btn-icon btn-ghost ls-close" aria-label="Fechar ficha" onClick={() => useUi.setState({ sheetOpen: false })}>
            <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <input type="text" className="ls-name" placeholder="Nome do agente" maxLength={60} autoComplete="off" aria-label="Nome do agente"
          value={s.name} onChange={(e) => { const v = e.target.value; update((d) => { d.name = v; }); }} />
        <div className="ls-id">
          <div className="ls-nex"><span>Nível</span><b className="num">{s.security}</b></div>
          <div className="ls-id-text">
            <b>{f ? f.label : <span className="muted">Função</span>}</b>
            <span>{[s.title && `“${s.title}”`, s.era && eraDef(s.era).label, s.dept, `Classe ${s.personnel}`, disruption(s).label].filter(Boolean).join(" · ")}</span>
          </div>
        </div>
        <div className="ls-abs">
          {CHARS.map((c) => (
            <div key={c.key} className="ls-ab"><span>{c.abbr}</span><b className="num">{charFinal(s, c.key) || "—"}</b></div>
          ))}
        </div>
        <div className="ls-vitals">
          <div className="v-hp"><span>PV</span><b className="num">{charFinal(s, "con") && charFinal(s, "tam") ? hpMax(s) : "—"}</b></div>
          <div className="v-san"><span>SAN</span><b className="num">{charFinal(s, "pod") ? sanStart(s) : "—"}</b></div>
          <div><span>SORTE</span><b className="num">{luckFinal(s) || "—"}</b></div>
          <div><span>RM</span><b className="num">{charFinal(s, "pod") && charFinal(s, "int") ? rm(s) : "—"}</b></div>
        </div>
        <ul className="ls-check">
          {CORE_STEPS.map((st) => {
            const status = stepStatus(s, st.key);
            return (
              <li key={st.key} className={`is-${status.state}`}>
                <button type="button" onClick={() => goTo(st.key)}>
                  <span className="ls-dot" aria-hidden="true">{status.state === "done" && <Check />}</span>
                  <span className="ls-step">{st.label}</span>
                  <em>{status.text}</em>
                </button>
              </li>
            );
          })}
        </ul>
        <button type="button" className="btn btn-primary ls-cta" disabled={!ready} onClick={() => goTo("ficha")}>
          {ready ? "Ver Ficha de Agente" : "Era, características, idade e Função"}
        </button>
      </div>
    </aside>
  );
}

export default function FichaApp() {
  const s = useScp();
  const step = useFicha((x) => x.step);
  const sheetOpen = useUi((u) => u.sheetOpen);
  const info = STEP_INFO[step];
  const idx = STEPS.findIndex((st) => st.key === step);
  const prev = STEPS[idx - 1], next = STEPS[idx + 1];
  const done = CORE_STEPS.filter((st) => stepStatus(s, st.key).state === "done").length;
  const firstRender = useRef(true);
  useEffect(() => { firstRender.current = false; }, []);

  useEffect(() => { document.body.classList.toggle("sheet-open", sheetOpen); }, [sheetOpen]);
  useEffect(() => { document.documentElement.dataset.era = s.era ?? ""; }, [s.era]);

  useEffect(() => {
    history.replaceState(null, "", `#${useFicha.getState().step}`);
    const onHash = () => {
      const k = decodeURIComponent(location.hash.slice(1));
      if (isStepKey(k) && k !== useFicha.getState().step) goTo(k);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") useUi.setState({ sheetOpen: false }); };
    window.addEventListener("hashchange", onHash);
    document.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("hashchange", onHash); document.removeEventListener("keydown", onKey); };
  }, []);

  return (
    <>
      <ScpTopbar />
      <ScpHero title={<>Criador de <em>Fichas</em></>}>
        Crie seu agente da Fundação com as regras do SCP-Cthulhu: características e idade de Call of Cthulhu 7ª edição,
        Classe de Disrupção, Departamento, Função, perícias, Aspectos e uniformes. A ficha se atualiza ao vivo e fica salva neste navegador.
      </ScpHero>

      <StepBar />

      <div className="wizard">
        <main className="wizard-main">
          <section key={step} className={`step ${firstRender.current ? "" : "is-entering"}`} id={`step-${step}`} aria-labelledby={`t-${step}`}>
            <header className={`step-head ${step === "ficha" ? "no-print" : ""}`}>
              <span className="step-kicker">Passo {idx + 1} de {STEPS.length}</span>
              <h2 id={`t-${step}`} tabIndex={-1}>{info.title}</h2>
              <p>{info.lead}</p>
            </header>
            <info.Body />
          </section>

          <div className="step-nav no-print">
            <button type="button" className="btn" style={{ visibility: prev ? "visible" : "hidden" }} onClick={() => prev && goTo(prev.key)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
              <span>{prev?.label}</span>
            </button>
            <button type="button" className="btn btn-primary" style={{ visibility: next ? "visible" : "hidden" }} onClick={() => next && goTo(next.key)}>
              <span>{next?.label}</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </div>
        </main>

        <LiveSheet />
        <div className="ls-backdrop no-print" onClick={() => useUi.setState({ sheetOpen: false })} />
      </div>

      <button type="button" className="sheet-fab no-print" onClick={() => useUi.setState({ sheetOpen: true })}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 12h7M9 16h7" /></svg>
        <span>Ficha</span>
        <b className="num">{done}/{CORE_STEPS.length}</b>
      </button>

      <ScpFooter />
    </>
  );
}
