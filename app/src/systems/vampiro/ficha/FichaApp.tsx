// ══════════════════════════════════════════════════════════════════
//  VAMPIRO: A MÁSCARA — Criador de fichas (interface)
//  Regras em engine/; estado em store.ts; aqui a página e a navegação.
// ══════════════════════════════════════════════════════════════════

import { useEffect, useRef, type ReactNode } from "react";
import { VampiroFooter, VampiroHero, VampiroTopbar } from "../components/VampiroShell";
import {
  ATTRS, CORE_STEPS, STEPS, attrFinal, bloodPotency, clanDef, health, humanity, isStepKey, sheetReady, stepStatus, willpower,
  type StepKey,
} from "./engine";
import { useFicha, useVampiro } from "./store";
import { Check, goTo, useUi } from "./views/ui";
import { AtributosStep, ClaStep, ConceitoStep, PericiasStep } from "./views/BaseSteps";
import { DisciplinasStep, PredadorStep } from "./views/PowerSteps";
import { CrencasStep, ExperienciaStep, VantagensStep } from "./views/LifeSteps";
import { FichaStep } from "./views/FichaStep";

const STEP_INFO: Record<StepKey, { title: string; lead: string; Body: () => ReactNode }> = {
  conceito: { title: "Conceito e Mar do Tempo", lead: "Quem você era em vida, quem é agora e há quanto tempo caminha entre os Membros.", Body: ConceitoStep },
  cla: { title: "Clã", lead: "O Sangue do seu senhor determina o seu: Disciplinas, Perdição e Compulsão.", Body: ClaStep },
  atributos: { title: "Atributos", lead: "Do que seu personagem é capaz: Físicos, Sociais e Mentais.", Body: AtributosStep },
  pericias: { title: "Perícias", lead: "As Perícias contam a história da sua vida: o que você fazia quando ainda podia viver de dia.", Body: PericiasStep },
  predador: { title: "Tipo de Predador", lead: "Todo assassino em série tem um padrão. Todo predador, um instinto.", Body: PredadorStep },
  disciplinas: { title: "Disciplinas", lead: "Os dons do Sangue: dois pontos numa Disciplina de clã e um ponto noutra, cada um com um poder.", Body: DisciplinasStep },
  vantagens: { title: "Vantagens e Defeitos", lead: "Méritos, Antecedentes e Defeitos: privilégio, riqueza, aliados — ou a falta deles.", Body: VantagensStep },
  crencas: { title: "Convicções e Pedras de Toque", lead: "O que ainda o separa da Besta: os valores e as pessoas que você se recusa a perder.", Body: CrencasStep },
  experiencia: { title: "Experiência", lead: "Neófitos e ancillae gastam os pontos de experiência das décadas de não-vida.", Body: ExperienciaStep },
  ficha: { title: "Ficha final", lead: "Olhe-se no espelho — se ainda puder — e revise seu personagem.", Body: FichaStep },
};

function StepBar() {
  const s = useVampiro();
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
  const s = useVampiro();
  const update = useFicha((x) => x.update);
  const c = clanDef(s);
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
        <input type="text" className="ls-name" placeholder="Nome do personagem" maxLength={60} autoComplete="off" aria-label="Nome do personagem"
          value={s.name} onChange={(e) => { const v = e.target.value; update((d) => { d.name = v; }); }} />
        <div className="ls-id">
          <div className="ls-nex"><span>Ger.</span><b className="num">{s.generation}ª</b></div>
          <div className="ls-id-text">
            <b>{c ? c.label : <span className="muted">Clã</span>}</b>
            <span>{s.concept || "Sem conceito"}</span>
          </div>
        </div>
        <div className="ls-abs ls-abs-9">
          {ATTRS.map((a) => (
            <div key={a.key} className="ls-ab"><span>{a.label.slice(0, 3)}</span><b className="num">{attrFinal(s, a.key) || "—"}</b></div>
          ))}
        </div>
        <div className="ls-vitals">
          <div className="v-hp"><span>VIT</span><b className="num">{health(s)}</b></div>
          <div><span>FDV</span><b className="num">{willpower(s)}</b></div>
          <div className="v-hum"><span>HUM</span><b className="num">{humanity(s)}</b></div>
          <div className="v-bp"><span>POT</span><b className="num">{bloodPotency(s)}</b></div>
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
          {ready ? "Ver ficha final" : "Escolha clã, Atributos e Perícias"}
        </button>
      </div>
    </aside>
  );
}

export default function FichaApp() {
  const s = useVampiro();
  const step = useFicha((x) => x.step);
  const sheetOpen = useUi((u) => u.sheetOpen);
  const info = STEP_INFO[step];
  const idx = STEPS.findIndex((st) => st.key === step);
  const prev = STEPS[idx - 1], next = STEPS[idx + 1];
  const done = CORE_STEPS.filter((st) => stepStatus(s, st.key).state === "done").length;
  const firstRender = useRef(true);
  useEffect(() => { firstRender.current = false; }, []);

  useEffect(() => { document.body.classList.toggle("sheet-open", sheetOpen); }, [sheetOpen]);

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
      <VampiroTopbar />
      <VampiroHero title={<>Criador de <em>Fichas</em></>}>
        Crie seu Membro seguindo o livro básico da 5ª edição: conceito, clã, Atributos e Perícias, predador, Disciplinas,
        Vantagens, Convicções e a experiência do Mar do Tempo. A ficha se atualiza ao vivo e fica salva neste navegador.
      </VampiroHero>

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

      <VampiroFooter />
    </>
  );
}
