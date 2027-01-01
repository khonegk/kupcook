import { useLanguage } from '../stores/Language';
import type { FrameStyle, Recipe } from '../types';
import type { CSSProperties } from 'react';
const frames: { id: FrameStyle; label: string }[] = [
  { id:'scallop', label:'Фестоны' },
  { id:'double', label:'Двойная линия' },
  { id:'stripe', label:'Полосы' },
  { id:'corner', label:'Уголки' },
  { id:'plain', label:'Без узора' }
];
type View = Pick<Recipe, 'image_ratio'|'image_zoom'|'image_x'|'image_y'>;
export function RecipeFrame({ style = 'scallop', image, title, view = {} }: { style?: FrameStyle; image?: string; title: string; view?: View }) {
  const { t } = useLanguage();
  const ratio = Math.min(1.8, Math.max(1, Number(view.image_ratio ?? 1)));
  const position = (view.image_x ?? 50) + '% ' + (view.image_y ?? 50) + '%';
  return <div className={'recipe-frame frame-' + style} style={{ '--ratio':ratio } as CSSProperties}>
    <div className="frame-content">
      {image ? <img src={image} alt={title} style={{ objectPosition:position, transformOrigin:position, transform:'scale(' + (view.image_zoom ?? 1) + ')' }}/> :
        <div className="plate-art" aria-label={t('Иллюстрация тарелки')} role="img"><span/></div>}
    </div>
  </div>;
}
export function FramePicker({ value, onChange }: { value: FrameStyle; onChange: (style: FrameStyle) => void }) {
  const { t } = useLanguage();
  return <fieldset className="frame-picker"><legend>{t("Рамка фотографии")}</legend>
    <div className="frame-options">{frames.map(f => <button type="button" key={f.id} aria-pressed={value === f.id}
      className={value === f.id ? 'chosen' : ''} onClick={() => onChange(f.id)}>
      <span className={'frame-sample frame-' + f.id}><i/></span><span>{t(f.label)}</span>
    </button>)}</div>
  </fieldset>;
}
