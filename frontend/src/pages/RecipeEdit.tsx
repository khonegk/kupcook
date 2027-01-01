import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, readImage } from '../api';
import type { Lang, Recipe, FrameStyle } from '../types';
import { FramePicker } from '../components/RecipeFrame';
import { ImageEditor, defaultView, type ImageView } from '../components/ImageEditor';
import { useLanguage } from '../stores/Language';
import { useAuth } from '../stores/Auth';
type Values = Pick<Recipe, 'category'|'title_ru'|'ingredients_ru'|'instructions_ru'|'title_en'|'ingredients_en'|'instructions_en'|'image_url'|'is_public'> & ImageView & { frame_style: FrameStyle };
const initial: Values = { ...defaultView, category:'Разное', title_ru:'', ingredients_ru:'', instructions_ru:'', title_en:'', ingredients_en:'', instructions_en:'', image_url:'', is_public:false, frame_style:'scallop' };
export function RecipeEdit() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [values, setValues] = useState<Values>(initial);
  const [lang, setLang] = useState<Lang>('ru');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(!id);
  useEffect(() => {
    if (id && user) api<Recipe>('/recipes/' + id).then(r => {
      if (r.user_id !== user.id) { setError(t('Нет доступа')); return; }
      setValues({ ...defaultView, ...r, image_ratio:r.image_ratio ?? 1, image_zoom:r.image_zoom ?? 1, image_x:r.image_x ?? 50, image_y:r.image_y ?? 50, frame_style:r.frame_style || 'scallop' });
      setLang(r.title_ru ? 'ru' : 'en'); setLoaded(true);
    }).catch(e => setError(e.message));
  }, [id, user?.id]);
  function change(key: keyof Values, value: string | boolean) { setValues(v => ({ ...v, [key]:value })); }
  async function submit(e: FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    try { await api('/recipes' + (id ? '/' + id : ''), id ? 'PUT' : 'POST', values); navigate('/mine'); }
    catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  if (!loaded) return <p className={error ? 'error' : ''}>{error || t('Загрузка...')}</p>;
  return <section className="form-panel"><h1>{t(id ? 'Редактировать рецепт' : 'Новый рецепт')}</h1>
    <form onSubmit={submit}>
      <label>{t("Категория")}<input value={values.category} onChange={e => change('category', e.target.value)}/></label>
      <div className="segmented">{(['ru','en'] as const).map(l => <button type="button" key={l} className={lang === l ? 'selected' : ''} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}</div>
      {(['ru','en'] as const).map(l => <div key={l} hidden={lang !== l}>
        <label>{t('Название')} ({l.toUpperCase()})<input value={values['title_' + l as 'title_ru'|'title_en']} onChange={e => change('title_' + l as keyof Values, e.target.value)}/></label>
        <label>{t('Ингредиенты, по одному на строку')}<textarea rows={5} value={values['ingredients_' + l as 'ingredients_ru'|'ingredients_en']} onChange={e => change('ingredients_' + l as keyof Values, e.target.value)}/></label>
        <label>{t('Шаги приготовления, по одному на строку')}<textarea rows={6} value={values['instructions_' + l as 'instructions_ru'|'instructions_en']} onChange={e => change('instructions_' + l as keyof Values, e.target.value)}/></label>
      </div>)}
      <label>{t("Фотография")}<input type="file" accept="image/*" onChange={async e => {
        const file = e.target.files?.[0]; if (!file) return;
        try { change('image_url', await readImage(file)); setError(''); } catch (e) { setError((e as Error).message); }
      }}/></label>
      {values.image_url && <div><img className="preview" src={values.image_url} alt="Предпросмотр"/><button type="button" className="quiet" onClick={() => change('image_url','')}>{t("Убрать фото")}</button></div>}
      <ImageEditor image={values.image_url} frame={values.frame_style} view={values} onChange={v => setValues(old => ({ ...old, ...v }))}/>
      <FramePicker value={values.frame_style} onChange={style => change('frame_style', style)}/>
      <label className="check"><input type="checkbox" checked={!!values.is_public} onChange={e => change('is_public', e.target.checked)}/>{t("Публичный рецепт")}</label>
      {error && <p className="error">{error}</p>}
      <button className="primary" disabled={busy}>{t("Сохранить рецепт")}</button>
    </form>
  </section>;
}
