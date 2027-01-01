import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, readImage } from '../api';
import type { Lang, Recipe } from '../types';
type Values = Pick<Recipe, 'category'|'title_ru'|'ingredients_ru'|'instructions_ru'|'title_en'|'ingredients_en'|'instructions_en'|'image_url'|'is_public'>;
const initial: Values = { category:'Разное', title_ru:'', ingredients_ru:'', instructions_ru:'', title_en:'', ingredients_en:'', instructions_en:'', image_url:'', is_public:false };
export function RecipeEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [values, setValues] = useState<Values>(initial);
  const [lang, setLang] = useState<Lang>('ru');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (id) api<Recipe>('/recipes/' + id).then(r => { setValues(r); setLang(r.title_ru ? 'ru' : 'en'); }).catch(e => setError(e.message));
  }, [id]);
  function change(key: keyof Values, value: string | boolean) { setValues(v => ({ ...v, [key]:value })); }
  async function submit(e: FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    try { await api('/recipes' + (id ? '/' + id : ''), id ? 'PUT' : 'POST', values); navigate('/mine'); }
    catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  return <section className="form-panel"><h1>{id ? 'Редактировать рецепт' : 'Новый рецепт'}</h1>
    <form onSubmit={submit}>
      <label>Категория<input value={values.category} onChange={e => change('category', e.target.value)}/></label>
      <div className="segmented">{(['ru','en'] as const).map(l => <button type="button" key={l} className={lang === l ? 'selected' : ''} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}</div>
      {(['ru','en'] as const).map(l => <div key={l} hidden={lang !== l}>
        <label>{l === 'ru' ? 'Название' : 'Title'}<input value={values['title_' + l as 'title_ru'|'title_en']} onChange={e => change('title_' + l as keyof Values, e.target.value)}/></label>
        <label>{l === 'ru' ? 'Ингредиенты, по одному на строку' : 'Ingredients, one per line'}<textarea rows={5} value={values['ingredients_' + l as 'ingredients_ru'|'ingredients_en']} onChange={e => change('ingredients_' + l as keyof Values, e.target.value)}/></label>
        <label>{l === 'ru' ? 'Шаги приготовления, по одному на строку' : 'Instructions, one per line'}<textarea rows={6} value={values['instructions_' + l as 'instructions_ru'|'instructions_en']} onChange={e => change('instructions_' + l as keyof Values, e.target.value)}/></label>
      </div>)}
      <label>Фотография<input type="file" accept="image/*" onChange={async e => {
        const file = e.target.files?.[0]; if (!file) return;
        try { change('image_url', await readImage(file)); setError(''); } catch (e) { setError((e as Error).message); }
      }}/></label>
      {values.image_url && <div><img className="preview" src={values.image_url} alt="Предпросмотр"/><button type="button" className="quiet" onClick={() => change('image_url','')}>Убрать фото</button></div>}
      <label className="check"><input type="checkbox" checked={!!values.is_public} onChange={e => change('is_public', e.target.checked)}/> Публичный рецепт</label>
      {error && <p className="error">{error}</p>}
      <button className="primary" disabled={busy}>Сохранить рецепт</button>
    </form>
  </section>;
}
