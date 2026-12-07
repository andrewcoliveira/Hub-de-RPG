// ══════════════════════════════════════════════════════════════════
//  Moldura das páginas de Vampiro: A Máscara: barra do topo, capa e rodapé.
// ══════════════════════════════════════════════════════════════════

import type { ReactNode } from "react";
import { ThemeToggle } from "@/shared/components/ThemeToggle";
import { Toaster } from "@/shared/components/Toaster";

/** Rosa com gota de sangue (desenho original, não é o ankh oficial). */
export function Emblem({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M60 18c-14 0-24 9-24 21 0 14 12 22 24 22s24-8 24-22c0-12-10-21-24-21z" />
      <path d="M60 26c-7 0-12 5-12 11 0 7 6 11 12 11" />
      <path d="M60 30c6 2 9 6 8 11" />
      <path d="M60 61v44" />
      <path d="M60 78c-10-8-20-6-26 0 8 4 18 5 26 0zM60 90c10-8 20-6 26 0-8 4-18 5-26 0z" />
      <path d="M60 105c-4 6-4 9 0 11 4-2 4-5 0-11z" fill="currentColor" />
    </svg>
  );
}

export function VampiroTopbar() {
  return (
    <header className="topbar">
      <a className="hub-link" href="../index.html" title="Voltar ao Hub de RPG">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        <span>Hub</span>
      </a>
      <span className="sys-name">Vampiro: A Máscara</span>
      <nav className="page-tabs" aria-label="Ferramentas de Vampiro: A Máscara">
        <a href="ficha.html" aria-current="page"><span className="long">Criador de </span>Fichas</a>
      </nav>
      <ThemeToggle />
    </header>
  );
}

export function VampiroHero({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <section className="page-hero">
      <div className="page-hero-inner">
        <Emblem className="page-hero-logo" />
        <div className="page-hero-text">
          <span className="hero-stamp">5ª edição · Livro Básico</span>
          <h1>{title}</h1>
          <p>{children}</p>
        </div>
      </div>
    </section>
  );
}

export function VampiroFooter() {
  return (
    <footer className="site-footer">
      <nav aria-label="Rodapé">
        <a href="../index.html">Hub de RPG</a>
        <a href="ficha.html">Criador de Fichas</a>
      </nav>
      <p>
        Vampiro: A Máscara e o Mundo das Trevas pertencem à Paradox Interactive. Ferramenta de fã, sem vínculo oficial.
        Os termos aparecem em português com o original do livro em inglês.
      </p>
      <Toaster />
    </footer>
  );
}
