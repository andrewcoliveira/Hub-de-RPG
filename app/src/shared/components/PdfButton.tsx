// Botão "Baixar PDF" das fichas: gera o PDF preenchível sob demanda e baixa.

import { useState, type ReactNode } from "react";
import { downloadBlob } from "@/shared/browser";
import { toast } from "@/shared/components/Toaster";

export interface PdfFile { name: string; blob: Blob }

const ICON = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6v18h12V7zM14 3v4h4M12 11v6M9 14l3 3 3-3" /></svg>;

export function PdfButton({ build, disabled, className = "btn btn-primary", icon = ICON }: {
  /** Normalmente `() => import("../pdf").then((m) => m.makeSheetPdf(...))`, para o pdf-lib só carregar no clique. */
  build: () => Promise<PdfFile>;
  disabled?: boolean;
  className?: string;
  /** Ícone antes do texto (padrão: folha com seta, no estilo `.btn svg`). */
  icon?: ReactNode;
}) {
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      const { name, blob } = await build();
      downloadBlob(name, blob);
      toast("PDF baixado: dá para editar os campos em qualquer leitor de PDF");
    } catch {
      toast("Não foi possível gerar o PDF. Tente de novo ou use Imprimir.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" className={className} disabled={disabled || busy} aria-busy={busy} onClick={run}
      title="PDF preenchível no tema atual: dá para alterar valores, marcar caixas e escrever no próprio PDF">
      {icon}
      {busy ? "Gerando PDF…" : "Baixar PDF"}
    </button>
  );
}
