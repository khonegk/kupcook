import { useLanguage } from '../stores/Language';
import { RecipeFrame } from './RecipeFrame';
import type { FrameStyle } from '../types';
export interface ImageView { image_ratio: number; image_zoom: number; image_x: number; image_y: number }
export const defaultView: ImageView = { image_ratio:1, image_zoom:1, image_x:50, image_y:50 };
export function ImageEditor({ image, frame, view, onChange }: { image: string; frame: FrameStyle; view: ImageView; onChange: (v: ImageView) => void }) {
  const { t } = useLanguage();
  return <fieldset className="image-editor"><legend>{t('Редактор фотографии')}</legend>
    <RecipeFrame image={image} title={t('Предпросмотр')} style={frame} view={view}/>
    <label>{t('Форма фотографии')} · {view.image_ratio.toFixed(2)}:1
      <input type="range" min="1" max="1.8" step="0.05" value={view.image_ratio} onChange={e => onChange({ ...view, image_ratio:+e.target.value })}/>
    </label>
    {([['image_zoom','Масштаб',1,3],['image_x','По горизонтали',0,100],['image_y','По вертикали',0,100]] as const).map(([key,label,min,max]) =>
      <label key={key}>{t(label)}<input type="range" min={min} max={max} step={key === 'image_zoom' ? 0.1 : 1}
        value={view[key]} onChange={e => onChange({ ...view, [key]:+e.target.value })}/></label>)}
    <button type="button" className="secondary" onClick={() => onChange(defaultView)}>{t('Сбросить кадр')}</button>
  </fieldset>;
}
