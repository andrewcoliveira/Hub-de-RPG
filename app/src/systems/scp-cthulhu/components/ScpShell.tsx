// ══════════════════════════════════════════════════════════════════
//  Moldura das páginas de SCP-Cthulhu: barra do topo, capa e rodapé.
// ══════════════════════════════════════════════════════════════════

import type { ReactNode } from "react";
import { ThemeToggle } from "@/shared/components/ThemeToggle";
import { Toaster } from "@/shared/components/Toaster";

/** Selo de contenção: anel com três setas para dentro (inspirado no símbolo da Fundação, CC BY-SA 3.0). */
export function Emblem({ className }: { className?: string }) {
  const arrow = <path d="M60 10v26M49 27l11 13 11-13" />;
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="60" cy="60" r="50" strokeWidth="4" />
      <circle cx="60" cy="60" r="41" strokeWidth="1.6" strokeDasharray="3 5" />
      <circle cx="60" cy="60" r="12" />
      {arrow}
      <g transform="rotate(120 60 60)">{arrow}</g>
      <g transform="rotate(240 60 60)">{arrow}</g>
    </svg>
  );
}

export function ScpTopbar() {
  return (
    <header className="topbar">
      <a className="hub-link" href="../index.html" title="Voltar ao Hub de RPG">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        <span>Hub</span>
      </a>
      <span className="sys-name">SCP-Cthulhu</span>
      <nav className="page-tabs" aria-label="Ferramentas de SCP-Cthulhu">
        <a href="ficha.html" aria-current="page"><span className="long">Criador de </span>Fichas</a>
      </nav>
      <ThemeToggle />
    </header>
  );
}

export function ScpHero({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <section className="page-hero">
      <div className="page-hero-inner">
        <Emblem className="page-hero-logo" />
        <div className="page-hero-text">
          <span className="hero-stamp">Assegurar · Conter · Proteger</span>
          <h1>{title}</h1>
          <p>{children}</p>
        </div>
      </div>
    </section>
  );
}

export function ScpFooter() {
  return (
    <footer className="site-footer">
      <nav aria-label="Rodapé">
        <a href="../index.html">Hub de RPG</a>
        <a href="ficha.html">Criador de Fichas</a>
      </nav>
      <p>
        Universo SCP: comunidade do <a href="https://scp-wiki.wikidot.com" target="_blank" rel="noopener">SCP Wiki</a>, sob{" "}
        <a href="https://scp-wiki.wikidot.com/licensing-guide" target="_blank" rel="noopener">CC BY-SA 3.0</a>.
        Call of Cthulhu é marca da Chaosium Inc. Ferramenta de fã para o suplemento SCP-Cthulhu, sem vínculo oficial.
      </p>
      <Toaster />
    </footer>
  );
}
