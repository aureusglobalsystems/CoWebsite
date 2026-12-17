'use client';

import Link from 'next/link';
import { trackEvent } from '@/lib/analytics';

type Step = { href: string; label: string };

/**
 * A compact "what next" bar placed early on long pages (case studies), where most readers still are.
 * Gives every visitor a second page to go to; clicks are tracked as cta_click with a location.
 */
export function NextStepsBar({ accent, primary, links, location }: { accent: string; primary: Step; links: Step[]; location: string }) {
  return (
    <div className="page-container" style={{ marginTop: '-28px', position: 'relative', zIndex: 1 }}>
      <div style={{ background: 'white', border: '1px solid #ececec', borderRadius: '18px', boxShadow: '0 10px 30px rgba(0,0,0,0.06)', padding: '18px 22px', display: 'flex', flexWrap: 'wrap', gap: '14px 24px', alignItems: 'center' }}>
        <span className="label" style={{ color: accent }}>Next step</span>
        <Link href={primary.href} className="label" onClick={() => trackEvent('cta_click', { location, cta: primary.label })}
          style={{ padding: '12px 22px', borderRadius: '100px', background: accent, color: 'white', textDecoration: 'none' }}>{primary.label}</Link>
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="label" onClick={() => trackEvent('cta_click', { location, cta: l.label })}
            style={{ color: '#111', textDecoration: 'underline', textUnderlineOffset: '4px' }}>{l.label}</Link>
        ))}
      </div>
    </div>
  );
}

/** An in-article card that points to a related real project, halfway through the read. */
export function RelatedCard({ accent, eyebrow, title, text, href, cta, location }: { accent: string; eyebrow: string; title: string; text: string; href: string; cta: string; location: string }) {
  return (
    <aside style={{ margin: '40px 0', border: `1px solid ${accent}30`, background: `${accent}08`, borderRadius: '18px', padding: '24px 26px' }}>
      <p className="label" style={{ color: accent, marginBottom: '8px' }}>{eyebrow}</p>
      <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '19px', letterSpacing: '-0.02em', lineHeight: 1.25, color: '#111', marginBottom: '8px' }}>{title}</p>
      <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.92rem', color: '#555', lineHeight: 1.6, marginBottom: '14px' }}>{text}</p>
      <Link href={href} className="label" onClick={() => trackEvent('cta_click', { location, cta })}
        style={{ color: '#111', textDecoration: 'underline', textUnderlineOffset: '4px' }}>{cta} →</Link>
    </aside>
  );
}
