import { useLanguage } from '../stores/Language';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, BookOpen } from '../components/Icons';
import { CookbookIllustration } from '../components/CookbookIllustration';
import { api } from '../api';
import { RecipeGrid } from '../components/RecipeCard';
import { useAuth } from '../stores/Auth';
import type { Lang, Recipe, User } from '../types';

export function Catalog({ home = false, mine = false }: { home?: boolean; mine?: boolean }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [people, setPeople] = useState<User[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Все');
  const [lang, setLang] = useState<'all' | Lang>('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    api<Recipe[]>('/recipes' + (mine ? '?mine=1' : '')).then(setRecipes).catch(e => setError(e.message)).finally(() => setLoading(false));
    if (!mine) api<User[]>('/profiles').then(setPeople).catch(() => {});
  }, [mine, user?.id]);
  const categories = useMemo(() => ['Все', ...new Set(recipes.map(r => r.category))], [recipes]);
  const q = query.trim().toLowerCase();
  const filtered = recipes.filter(r => (category === 'Все' || r.category === category)
    && (lang === 'all' || !!r['title_' + lang as 'title_ru' | 'title_en'])
    && (!q || [r.title_ru, r.title_en, r.category].some(s => s?.toLowerCase().includes(q))));
  const foundPeople = q && !mine ? people.filter(p => [p.display_name, p.bio].some(s => s?.toLowerCase().includes(q))) : [];
  async function remove(r: Recipe) {
    if (!confirm('Удалить рецепт «' + (r.title_ru || r.title_en) + '»?')) return;
    try { await api('/recipes/' + r.id, 'DELETE'); setRecipes(old => old.filter(x => x.id !== r.id)); }
    catch (e) { setError((e as Error).message); }
  }
  return <>
    {home && <section className="hero">
      <div><p className="eyebrow"><BookOpen size={16}/>{t("Книга рецептов")}</p>
        <h1>{t("Рецепты, которыми делятся")}</h1>
        <p>{t("Открывайте блюда других авторов и собирайте собственную книгу рецептов.")}</p>
        <div className="actions"><Link className="primary" to={user ? '/recipes/new' : '/register'}>{t(user ? 'Добавить рецепт' : 'Создать аккаунт')}</Link>
          <Link className="quiet" to={user ? '/mine' : '/login'}>{t(user ? 'Мои рецепты' : 'Войти')}</Link></div>
      </div>
      <div className="hero-art"><CookbookIllustration/></div>
    </section>}
    <section className="section">
      <div className="section-heading"><div><p className="eyebrow">{t(mine ? 'Личная коллекция' : 'Кулинарная библиотека')}</p>
        <h1 className={home ? 'section-title' : ''}>{t(mine ? 'Мои рецепты' : home ? 'Последние рецепты' : 'Каталог рецептов')}</h1></div>
        {mine && <Link className="primary" to="/recipes/new"><Plus size={18}/>{t("Добавить рецепт")}</Link>}
      </div>
      <div className="toolbar">
        <label className="search"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t('Поиск рецептов и авторов')}/></label>
        <div className="segmented">{(['all','ru','en'] as const).map(l => <button key={l} className={lang === l ? 'selected' : ''} onClick={() => setLang(l)}>{l === 'all' ? t('Все языки') : l.toUpperCase()}</button>)}</div>
      </div>
      <div className="chips">{categories.map(c => <button key={c} className={c === category ? 'selected' : ''} onClick={() => setCategory(c)}>{t(c)}</button>)}</div>
      {error && <p className="error">{error}</p>}
      {foundPeople.length > 0 && <div className="people-results"><h2>{t("Авторы")}</h2>{foundPeople.map(p => <Link key={p.id} to={'/profile/' + p.id}>{p.display_name}</Link>)}</div>}
      {loading ? <p>{t("Загрузка...")}</p> : mine && filtered.length ? <div className="list">
        {filtered.map(r => <div className="list-row" key={r.id}>
          <div><strong>{r.title_ru || r.title_en}</strong><p>{t(r.category)} · {t(r.is_public ? 'Публичный' : 'Личный')}</p></div>
          <div className="actions"><Link className="quiet" to={'/recipe/' + r.id}>{t("Открыть")}</Link><Link className="secondary" to={'/recipes/' + r.id + '/edit'}>{t("Изменить")}</Link>
            <button onClick={() => void remove(r)} className="danger">{t("Удалить")}</button></div>
        </div>)}
      </div> : <RecipeGrid recipes={filtered} lang={lang === 'all' ? undefined : lang}/>}
    </section>
  </>;
}
