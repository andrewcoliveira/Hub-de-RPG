// ══════════════════════════════════════════════════════════════════
//  10 · Equipamento e histórico — uniformes, armas, itens e depósito
// ══════════════════════════════════════════════════════════════════

import {
  ARMORS, CATALOG, CATALOG_KINDS, EVERYDAY_SLOTS, HISTORY_FIELDS, SUS_EFFECTS, UNARMED, UNIFORMS, WEAPONS, addWeapon,
  allSkillKeys, armorIndex, damageBonus, damageWithDb, inEra, removeWeapon, skillIndex, skillLabel, uniformIndex, uniformSus,
  updateWeapon, weaponSkillValue, type WeaponPick,
} from "../engine";
import { useFicha, useScp } from "../store";
import { Tri } from "./ui";

function WeaponRow({ w }: { w: WeaponPick }) {
  const s = useScp();
  const update = useFicha((x) => x.update);
  const set = (patch: Partial<WeaponPick>) => update((d) => updateWeapon(d, w.id, patch));
  const skills = allSkillKeys(s).filter((k) => skillIndex.get(k)?.kind || k === "arremessar");
  const custom = !w.ref;
  return (
    <div className={`wp-row ${custom ? "is-custom" : ""}`}>
      <div className="wp-main">
        {custom ? (
          <input className="input input-sm wp-name" value={w.label} maxLength={60} placeholder="Nome da arma" aria-label="Nome da arma" onChange={(e) => set({ label: e.target.value })} />
        ) : <b className="wp-name">{w.label}</b>}
        {custom ? (
          <select className="input input-sm" value={w.skill} aria-label="Perícia da arma" onChange={(e) => set({ skill: e.target.value })}>
            {skills.map((k) => <option key={k} value={k}>{skillLabel(s, k)}</option>)}
          </select>
        ) : <span className="muted small">{skillLabel(s, w.skill)}</span>}
        <Tri v={weaponSkillValue(s, w.skill)} />
        <button type="button" className="btn btn-icon btn-ghost" aria-label={`Remover ${w.label || "arma"}`} onClick={() => update((d) => removeWeapon(d, w.id))}>×</button>
      </div>
      {custom ? (
        <div className="wp-fields">
          {([["damage", "Dano", "1D6+BD"], ["range", "Alcance", "15 m"], ["attacks", "Ataques", "1"], ["ammo", "Munição", "6"], ["malf", "Defeito", "100"]] as const).map(([k, label, ph]) => (
            <label key={k} className="field"><span className="field-label">{label}</span>
              <input className="input input-sm" value={w[k]} maxLength={40} placeholder={ph} onChange={(e) => set({ [k]: e.target.value } as Partial<WeaponPick>)} />
            </label>
          ))}
        </div>
      ) : (
        <div className="wp-stats">
          <span><small>Dano</small>{damageWithDb(w.damage, damageBonus(s))}</span>
          <span><small>Alcance</small>{w.range}</span>
          <span><small>Ataques</small>{w.attacks}</span>
          <span><small>Munição</small>{w.ammo}</span>
        </div>
      )}
    </div>
  );
}

export function EquipamentoStep() {
  const s = useScp();
  const update = useFicha((x) => x.update);
  const uniforms = UNIFORMS.filter((u) => inEra(u.era, s.era));

  function addToStorage(label: string) {
    update((d) => { d.storage = d.storage.trim() ? `${d.storage.trim()}\n${label}` : label; });
  }

  return (
    <>
      <p className="lead-note">A Fundação fornece o equipamento de missão que o briefing justifica, sem custo e limitado pelo Nível de Segurança. Aqui ficam o que o agente <strong>sempre</strong> leva, os uniformes e o que guarda no depósito.</p>

      <section className="panel">
        <h3 className="panel-title">Uniformes e Índice de Suspeita (SUS)</h3>
        <p className="panel-sub">O SUS mede o quanto o visual chama atenção em público, e é ignorado quando a roupa combina com o lugar. Ocultar: o tamanho da maior arma que o uniforme esconde (P, M, G).</p>
        <div className="uni-grid">
          {s.uniforms.map((u, i) => {
            const def = u.key ? uniformIndex.get(u.key) : undefined;
            return (
              <div key={i} className="uni-card">
                <span className="eyebrow">Uniforme {"AB"[i]}</span>
                <select className="input" value={u.key ?? ""} aria-label={`Uniforme ${"AB"[i]}`}
                  onChange={(e) => { const v = e.target.value || null; update((d) => { d.uniforms[i].key = v; }); }}>
                  <option value="">Nenhum</option>
                  {uniforms.map((x) => <option key={x.key} value={x.key}>{x.label} (SUS {x.sus})</option>)}
                </select>
                {def && (
                  <>
                    <div className="uni-stats">
                      <span><small>SUS</small><b className="num">{uniformSus(s, def.key)}</b></span>
                      <span><small>Ocultar</small><b>{def.conceal}</b></span>
                    </div>
                    {def.special && <p className="small muted">{def.special}</p>}
                    <label className="field"><span className="field-label">Arma oculta</span>
                      <input className="input input-sm" value={u.hidden} maxLength={60} placeholder="Revólver .38"
                        onChange={(e) => { const v = e.target.value; update((d) => { d.uniforms[i].hidden = v; }); }} />
                    </label>
                  </>
                )}
              </div>
            );
          })}
        </div>
        <details className="sub-box">
          <summary>Efeito do SUS em testes sociais com civis</summary>
          <div className="table-wrap">
            <table className="prog-table">
              <thead><tr><th>SUS</th><th>Reação do público</th><th>Efeito</th></tr></thead>
              <tbody>{SUS_EFFECTS.map((r) => <tr key={r.sus} className="is-past"><td>{r.sus}</td><td>{r.reaction}</td><td>{r.effect}</td></tr>)}</tbody>
            </table>
          </div>
        </details>
      </section>

      <section className="panel">
        <h3 className="panel-title">Armas e proteção</h3>
        <div className="wp-list">
          <div className="wp-row is-fixed">
            <div className="wp-main"><b className="wp-name">{UNARMED.label}</b><span className="muted small">{skillLabel(s, UNARMED.skill)}</span><Tri v={weaponSkillValue(s, UNARMED.skill)} /></div>
            <div className="wp-stats"><span><small>Dano</small>{damageWithDb(UNARMED.damage, damageBonus(s))}</span><span><small>Alcance</small>{UNARMED.range}</span><span><small>Ataques</small>1</span></div>
          </div>
          {s.weapons.map((w) => <WeaponRow key={w.id} w={w} />)}
        </div>
        <div className="add-row">
          <select className="input input-sm" value="" aria-label="Acrescentar arma de referência" onChange={(e) => { const v = e.target.value; if (v) update((d) => addWeapon(d, v)); }}>
            <option value="">+ Arma de referência…</option>
            {WEAPONS.filter((w) => inEra(w.era, s.era)).map((w) => <option key={w.key} value={w.key}>{w.label} ({w.damage})</option>)}
          </select>
          <button type="button" className="chip" onClick={() => update((d) => addWeapon(d, null))}>+ Arma personalizada</button>
        </div>
        <label className="field armor-field">
          <span className="field-label">Armadura</span>
          <select className="input" value={s.armor ?? ""} onChange={(e) => { const v = e.target.value || null; update((d) => { d.armor = v; }); }}>
            <option value="">Nenhuma</option>
            {ARMORS.filter((a) => inEra(a.era, s.era)).map((a) => <option key={a.key} value={a.key}>{a.label} ({a.armor})</option>)}
          </select>
          {s.armor && <small className="muted">Reduz o dano em {armorIndex.get(s.armor)!.armor}.</small>}
        </label>
      </section>

      <div className="gear-cols">
        <section className="panel">
          <h3 className="panel-title">Itens de uso diário</h3>
          <p className="panel-sub">Até {EVERYDAY_SLOTS} itens pequenos que o agente sempre carrega.</p>
          <ol className="everyday">
            {s.everyday.map((v, i) => (
              <li key={i}><input className="input input-sm" value={v} maxLength={80} placeholder={["Isqueiro", "Canivete", "Caderno", "Lanterna", "Relógio de bolso"][i]} aria-label={`Item de uso diário ${i + 1}`}
                onChange={(e) => { const x = e.target.value; update((d) => { d.everyday[i] = x; }); }} /></li>
            ))}
          </ol>
        </section>
        <section className="panel">
          <h3 className="panel-title">Depósito</h3>
          <p className="panel-sub">Itens guardados no Site ou em casa, acessíveis entre missões. Um por linha.</p>
          <textarea className="input storage" rows={6} value={s.storage} maxLength={2000} aria-label="Depósito"
            onChange={(e) => { const v = e.target.value; update((d) => { d.storage = v; }); }} />
        </section>
      </div>

      <details className="panel sub-panel catalog">
        <summary>Catálogo da Fundação <small className="muted">tecnologia, memética, antimemética e taumaturgia</small></summary>
        <div className="sub-body">
          <p className="small muted">Controlado (N): exige Nível de Segurança N para requisitar sem Favor. Itens acima do seu nível, ou fora do briefing, custam Favores. Na Era 1920 todo item memético é Instável.</p>
          {CATALOG_KINDS.map((k) => {
            const items = CATALOG.filter((x) => x.kind === k.key && inEra(x.era, s.era));
            if (!items.length) return null;
            return (
              <div key={k.key} className="cat-block">
                <h4>{k.label}</h4>
                <ul className="cat-list">
                  {items.map((it) => (
                    <li key={it.label}>
                      <div>
                        <b>{it.label}</b>
                        {it.control !== undefined && (
                          <span className={`tag ${it.control <= s.security ? "tag-pos" : "tag-warn"}`}>{it.control <= s.security ? `Nível ${it.control}: liberado` : `Nível ${it.control}: exige Favor`}</span>
                        )}
                        <p>{it.desc}</p>
                      </div>
                      <button type="button" className="btn btn-sm" onClick={() => addToStorage(it.label)}>+ Depósito</button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </details>

      <section className="panel">
        <h3 className="panel-title">Histórico</h3>
        <div className="desc-grid hist-grid">
          {HISTORY_FIELDS.map((f) => (
            <label key={f.key} className="field">
              <span className="field-label">{f.label}</span>
              <textarea className="input" rows={2} value={s.history[f.key]} maxLength={1500} placeholder={f.ph}
                onChange={(e) => { const v = e.target.value; update((d) => { d.history[f.key] = v; }); }} />
            </label>
          ))}
        </div>
      </section>
    </>
  );
}
