import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLanguage } from '../stores/Language';
import type { Lang } from '../types';
export function PopupMenu({ label, children }: { label: ReactNode; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const { t } = useLanguage();
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) { if (!ref.current?.contains(e.target as Node)) setOpen(false); }
    function escape(e: KeyboardEvent) { if (e.key === 'Escape') { setOpen(false); trigger.current?.focus(); } }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open]);
  return <div className="popup" ref={ref}>
    <button ref={trigger} type="button" className="popup-trigger" aria-expanded={open} aria-label={t('Меню')} onClick={() => setOpen(v => !v)}>{label}</button>
    {open && <div className="popup-panel">{children(() => setOpen(false))}</div>}
  </div>;
}
export function LanguageSelect({ value, onChange, available }: { value: Lang; onChange: (l: Lang) => void; available?: Lang[] }) {
  const { t } = useLanguage();
  return <label className="menu-language">{t('Выбор языка')}
    <select value={value} onChange={e => onChange(e.target.value as Lang)}>
      <option value="ru" disabled={!!available && !available.includes('ru')}>Русский</option><option value="en" disabled={!!available && !available.includes('en')}>English</option>
    </select>
  </label>;
}
