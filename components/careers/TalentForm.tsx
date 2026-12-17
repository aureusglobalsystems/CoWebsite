'use client';

import { useMemo, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { readFirstTouch } from '@/components/FirstTouch';
import Link from 'next/link';
import {
  ALL_LISTED_SKILLS, AVAILABILITY, CAREERS_ACCENT as ACCENT, COMMITMENT, LEVELS, LINKEDIN_URL, MAIN_ROLES, MORE_ROLES,
  PLATFORMS, SKILL_GROUPS, STATUS, TALENT_SHEET_URL,
} from '@/lib/careers';

const label: React.CSSProperties = { fontFamily: 'Space Mono, monospace', fontSize: '0.5rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: '8px' };
const input: React.CSSProperties = { width: '100%', background: '#fafafa', border: '1px solid #e8e8e8', borderRadius: '12px', padding: '14px 16px', fontFamily: 'Inter, sans-serif', fontSize: '0.9rem', color: '#111', outline: 'none' };
const groupLabel: React.CSSProperties = { fontFamily: 'Inter, sans-serif', fontSize: '0.74rem', fontWeight: 600, color: '#555', margin: '14px 0 8px' };
const hint: React.CSSProperties = { fontFamily: 'Inter, sans-serif', fontSize: '0.74rem', color: '#999', marginTop: '6px', lineHeight: 1.5 };
const plain: React.CSSProperties = { textTransform: 'none', letterSpacing: 0 };

const MAIN_ROLE_VALUES = MAIN_ROLES.map((r) => r.value);
const LISTED_ROLES = [...MAIN_ROLE_VALUES, ...MORE_ROLES];

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="talent-section">
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '20px' }}>
        <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.6rem', color: ACCENT, letterSpacing: '0.1em' }}>{n}</span>
        <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '18px', letterSpacing: '-0.02em', color: '#111', margin: 0 }}>{title}</h3>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>{children}</div>
    </section>
  );
}

/** Free-text "add your own" for a chip list: Enter or + Add turns the text into chips (commas add several). */
function AddOwn({ id, placeholder, onAdd }: { id: string; placeholder: string; onAdd: (values: string[]) => void }) {
  const [text, setText] = useState('');
  const add = () => {
    const values = text.split(',').map((v) => v.trim().slice(0, 60)).filter(Boolean);
    if (values.length) onAdd(values);
    setText('');
  };
  return (
    <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
      <label htmlFor={id} style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{placeholder}</label>
      <input id={id} style={{ ...input, padding: '11px 14px' }} placeholder={placeholder} value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
      <button type="button" className="calc-chip" style={{ flexShrink: 0 }} onClick={add} disabled={!text.trim()}>+ Add</button>
    </div>
  );
}

function Chips({ items, selected, onToggle, removable }: { items: string[]; selected: string[]; onToggle: (v: string) => void; removable?: boolean }) {
  return (
    <div className="calc-chips">
      {items.map((v) => {
        const on = selected.includes(v);
        return (
          <button type="button" key={v} aria-pressed={on} aria-label={removable ? `Remove ${v}` : undefined}
            className={`calc-chip${on ? ' on' : ''}`} onClick={() => onToggle(v)}>{v}{removable ? ' ×' : ''}</button>
        );
      })}
    </div>
  );
}

const empty = {
  name: '', email: '', phone: '', linkedin: '', resume: '', location: '', years: '',
  level: '', roles: [] as string[], platforms: [] as string[], cert: '', skills: [] as string[],
  availability: '', commitment: '', status: '', rate: '', notes: '',
  consent: false, _gotcha: '',
};
type ListKey = 'roles' | 'platforms' | 'skills';

export default function TalentForm() {
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const set = <K extends keyof typeof empty>(k: K, v: (typeof empty)[K]) => setForm((f) => ({ ...f, [k]: v }));
  const toggle = (k: ListKey, v: string) => setForm((f) => ({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] }));
  const addOwn = (k: ListKey, values: string[]) => setForm((f) => {
    const have = f[k].map((x) => x.toLowerCase());
    return { ...f, [k]: [...f[k], ...values.filter((v) => !have.includes(v.toLowerCase()))] };
  });

  const customRoles = form.roles.filter((r) => !LISTED_ROLES.includes(r));
  const customPlatforms = form.platforms.filter((p) => !PLATFORMS.includes(p));
  const customSkills = form.skills.filter((s) => !ALL_LISTED_SKILLS.includes(s));

  // Only the skill groups that match the roles and platforms picked (plus Core).
  const picked = useMemo(() => new Set([...form.roles, ...form.platforms]), [form.roles, form.platforms]);
  const visibleGroups = SKILL_GROUPS.filter((g) => !g.for || g.for.some((k) => picked.has(k)));
  const visibleSkills = new Set(visibleGroups.flatMap((g) => g.items));
  const skillsToSend = form.skills.filter((s) => visibleSkills.has(s) || customSkills.includes(s));

  // "Senior Data Engineer · AWS, Microsoft Fabric" — shown back to the person so the combo is clear.
  const profile = form.roles.length
    ? `${form.level ? form.level + ' ' : ''}${form.roles.join(' / ')}${form.platforms.length ? ' · ' + form.platforms.join(', ') : ''}`
    : '';

  const DATABRICKS_SKILLS = SKILL_GROUPS.find((g) => g.group === 'Databricks')?.items ?? [];
  const knowsDatabricks = form.platforms.some((p) => /databricks/i.test(p)) || skillsToSend.some((s) => DATABRICKS_SKILLS.includes(s) || /databricks/i.test(s));

  const ready = form.name && form.email && form.linkedin && form.roles.length > 0 && form.level && form.consent;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    if (!TALENT_SHEET_URL) { setStatus('error'); return; }
    setStatus('submitting');
    try {
      // Google Apps Script web app → private Google Sheet (see scripts/talent-network-apps-script.gs).
      // Field names are the ones the Sheet has always used: specialism = roles, cloud = platforms,
      // databricks = "Yes"/"No" (picked the platform or any Databricks skill). Apps Script sends no CORS headers, hence text/plain + no-cors.
      const { roles, platforms, ...rest } = form;
      await fetch(TALENT_SHEET_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          ...rest,
          specialism: roles.join(', '),
          cloud: platforms.join(', '),
          databricks: knowsDatabricks ? 'Yes' : 'No',
          skills: skillsToSend.join(', '),
          consent: form.consent ? 'Yes' : 'No',
          ...readFirstTouch(),
        }),
      });
      setStatus('success');
      trackEvent('talent_signup', { level: form.level, specialism: roles[0] || '', availability: form.availability || 'unspecified' });
    } catch { setStatus('error'); }
  };

  if (status === 'success') {
    return (
      <div role="status" style={{ padding: '72px 0', textAlign: 'center' }}>
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: ACCENT, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', color: 'white', fontSize: '1.5rem' }}>✓</div>
        <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '24px', letterSpacing: '-0.03em', marginBottom: '12px' }}>You&apos;re in the network</h3>
        <p style={{ fontFamily: 'Inter, sans-serif', color: '#888', lineHeight: 1.6, maxWidth: '420px', margin: '0 auto' }}>
          We&apos;ll be in touch when a project matches your skills and availability. We never share your profile with a client without asking you first.
        </p>
        <div style={{ marginTop: '32px', padding: '24px', border: '1px solid #ececec', borderRadius: '16px', maxWidth: '420px', marginInline: 'auto' }}>
          <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '16px', color: '#111', marginBottom: '6px' }}>One more thing</p>
          <p style={{ fontFamily: 'Inter, sans-serif', color: '#888', fontSize: '0.86rem', lineHeight: 1.6, marginBottom: '16px' }}>
            We share new roles on our LinkedIn page. Follow us to see them when they open.
          </p>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="calc-cta"
            onClick={() => trackEvent('linkedin_follow_click', { location: 'careers_success' })}>Follow AGS on LinkedIn ↗</a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '36px' }}>
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form._gotcha} onChange={(e) => set('_gotcha', e.target.value)} style={{ display: 'none' }} />

      <Section n="01" title="What you do">
        <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
          <legend style={label}>Your role * <span style={plain}>(pick one or more)</span></legend>
          <div className="talent-roles">
            {MAIN_ROLES.map((r) => (
              <button type="button" key={r.value} aria-pressed={form.roles.includes(r.value)}
                className={`need-option${form.roles.includes(r.value) ? ' selected' : ''}`} onClick={() => toggle('roles', r.value)}>
                <span><strong>{r.value}</strong><small>{r.hint}</small></span>
              </button>
            ))}
          </div>
          <p style={groupLabel}>Also</p>
          <Chips items={MORE_ROLES} selected={form.roles} onToggle={(v) => toggle('roles', v)} />
          {customRoles.length > 0 && <div style={{ marginTop: '10px' }}><Chips items={customRoles} selected={customRoles} onToggle={(v) => toggle('roles', v)} removable /></div>}
          <AddOwn id="t-role-own" placeholder="Another role? Type it and press Enter" onAdd={(v) => addOwn('roles', v)} />
        </fieldset>

        <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
          <legend style={label}>Platforms you work on <span style={plain}>(pick all that apply)</span></legend>
          <Chips items={PLATFORMS} selected={form.platforms} onToggle={(v) => toggle('platforms', v)} />
          {customPlatforms.length > 0 && <div style={{ marginTop: '10px' }}><Chips items={customPlatforms} selected={customPlatforms} onToggle={(v) => toggle('platforms', v)} removable /></div>}
          <AddOwn id="t-platform-own" placeholder="Another platform? e.g. Oracle Cloud, Teradata" onAdd={(v) => addOwn('platforms', v)} />
        </fieldset>

        <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
          <legend style={label}>Level *</legend>
          <div className="talent-levels">
            {LEVELS.map((l) => (
              <button type="button" key={l.value} aria-pressed={form.level === l.value}
                className={`need-option${form.level === l.value ? ' selected' : ''}`} onClick={() => set('level', l.value)}>
                <span><strong>{l.value}</strong><small>{l.hint}</small></span>
              </button>
            ))}
          </div>
        </fieldset>

        {profile && (
          <p className="talent-profile" aria-live="polite">
            <span style={{ ...label, display: 'inline', marginRight: '8px' }}>Your profile</span>{profile}
          </p>
        )}

        <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
          <legend style={label}>Skills you use in real projects <span style={plain}>(pick all that apply)</span></legend>
          {visibleGroups.map((g) => (
            <div key={g.group}>
              <p style={groupLabel}>{g.group}</p>
              <Chips items={g.items} selected={form.skills} onToggle={(v) => toggle('skills', v)} />
            </div>
          ))}
          {form.roles.length + form.platforms.length === 0 && (
            <p style={hint}>Pick your role and platforms above to see the skills that go with them.</p>
          )}
          {customSkills.length > 0 && <div style={{ marginTop: '12px' }}><Chips items={customSkills} selected={customSkills} onToggle={(v) => toggle('skills', v)} removable /></div>}
          <AddOwn id="t-skill-own" placeholder="Skill or tool not listed? Commas add several" onAdd={(v) => addOwn('skills', v)} />
        </fieldset>

        <div>
          <label htmlFor="t-cert" style={label}>Certifications</label>
          <input id="t-cert" style={input} placeholder="e.g. AWS Data Engineer Associate, Fabric DP-700, SnowPro Core" value={form.cert} onChange={(e) => set('cert', e.target.value)} />
        </div>
      </Section>

      <Section n="02" title="About you">
        <div className="form-row">
          <div>
            <label htmlFor="t-name" style={label}>Full name *</label>
            <input id="t-name" autoComplete="name" style={input} value={form.name} onChange={(e) => set('name', e.target.value)} required />
          </div>
          <div>
            <label htmlFor="t-email" style={label}>Email *</label>
            <input id="t-email" type="email" autoComplete="email" inputMode="email" style={input} value={form.email} onChange={(e) => set('email', e.target.value)} required suppressHydrationWarning />
          </div>
        </div>
        <div className="form-row">
          <div>
            <label htmlFor="t-linkedin" style={label}>LinkedIn profile URL *</label>
            <input id="t-linkedin" type="url" inputMode="url" style={input} placeholder="https://linkedin.com/in/…" value={form.linkedin} onChange={(e) => set('linkedin', e.target.value)} required />
          </div>
          <div>
            <label htmlFor="t-phone" style={label}>Phone / WhatsApp</label>
            <input id="t-phone" type="tel" autoComplete="tel" inputMode="tel" style={input} placeholder="+91 98765 43210" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </div>
        </div>
        <div className="form-row">
          <div>
            <label htmlFor="t-years" style={label}>Total years of experience</label>
            <input id="t-years" type="number" min={0} max={40} inputMode="numeric" style={input} value={form.years} onChange={(e) => set('years', e.target.value)} />
          </div>
          <div>
            <label htmlFor="t-location" style={label}>City, country</label>
            <input id="t-location" autoComplete="address-level2" style={input} value={form.location} onChange={(e) => set('location', e.target.value)} />
          </div>
        </div>
        <div>
          <label htmlFor="t-resume" style={label}>Résumé link (recommended)</label>
          <input id="t-resume" type="url" inputMode="url" style={input} placeholder="Google Drive, OneDrive or Dropbox link" value={form.resume} onChange={(e) => set('resume', e.target.value)} />
          <p style={hint}>Upload your CV to Google Drive, OneDrive or Dropbox, set sharing to &ldquo;Anyone with the link can view&rdquo;, and paste the link here.</p>
        </div>
      </Section>

      <Section n="03" title="Work you want">
        <div className="form-row">
          <div>
            <label htmlFor="t-availability" style={label}>Available from</label>
            <select id="t-availability" style={{ ...input, appearance: 'none' }} value={form.availability} onChange={(e) => set('availability', e.target.value)}>
              <option value="">Select…</option>
              {AVAILABILITY.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="t-commitment" style={label}>Looking for</label>
            <select id="t-commitment" style={{ ...input, appearance: 'none' }} value={form.commitment} onChange={(e) => set('commitment', e.target.value)}>
              <option value="">Select…</option>
              {COMMITMENT.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div>
            <label htmlFor="t-status" style={label}>Current status</label>
            <select id="t-status" style={{ ...input, appearance: 'none' }} value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="">Select…</option>
              {STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="t-rate" style={label}>Expected rate</label>
            <input id="t-rate" style={input} placeholder="e.g. ₹2,50,000 / month or $35 / hour" value={form.rate} onChange={(e) => set('rate', e.target.value)} />
          </div>
        </div>
        <div>
          <label htmlFor="t-notes" style={label}>Anything else?</label>
          <textarea id="t-notes" style={{ ...input, height: '96px', resize: 'none' }} placeholder="Recent projects, domains you know, time-zone preferences…" value={form.notes} onChange={(e) => set('notes', e.target.value)} />
        </div>
      </Section>

      <label style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontFamily: 'Inter, sans-serif', fontSize: '0.82rem', color: '#555', lineHeight: 1.55, cursor: 'pointer' }}>
        <input type="checkbox" checked={form.consent} onChange={(e) => set('consent', e.target.checked)} required style={{ marginTop: '3px', accentColor: ACCENT, width: '16px', height: '16px', flexShrink: 0 }} />
        <span>I am 18 or older and agree that Aureus Global Systems LLP may store my details and contact me about suitable projects, as described in the{' '}
          <Link href="/privacy" target="_blank" style={{ color: '#111', textDecoration: 'underline' }}>privacy policy</Link>. My profile will be shared with a client only after I agree for that role, and I can withdraw this consent at any time. *</span>
      </label>

      {status === 'error' && (
        <p role="alert" style={{ fontFamily: 'Inter, sans-serif', color: '#ef4444', fontSize: '0.82rem' }}>
          Something went wrong. Please check your connection and try again in a minute.
        </p>
      )}

      <button type="submit" disabled={status === 'submitting' || !ready} style={{
        padding: '17px', borderRadius: '12px', border: 'none', background: '#111', color: 'white',
        fontFamily: 'Space Mono, monospace', fontSize: '0.64rem', letterSpacing: '0.16em', textTransform: 'uppercase',
        cursor: ready ? 'pointer' : 'not-allowed', opacity: status === 'submitting' || !ready ? 0.5 : 1, transition: 'opacity 0.2s',
      }}>
        {status === 'submitting' ? 'Sending…' : ready ? 'Join the network →' : 'Fill the required fields (*) to join'}
      </button>
    </form>
  );
}
