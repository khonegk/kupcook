import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../stores/Auth';
import type { Lang, Recipe, User } from '../types';
export function RecipeDetail() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [author, setAuthor] = useState<User | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const { user } = useAuth();
  useEffect(() => {
    api<Recipe>('/recipes/' + id).then(r => {
      setRecipe(r);
      api<User>('/profiles/' + r.user_id).then(setAuthor).catch(() => {});
    }).catch(e => setError(e.message));
  }, [id]);
  if (error) return <p className="error">{error}</p>;
  if (!recipe) return <p>Загрузка...</p>;
  const lang: Lang = params.get('lang') === 'en' && recipe.title_en ? 'en' : recipe.title_ru ? 'ru' : 'en';
  const title = recipe['title_' + lang as 'title_ru'|'title_en'];
  const lines = (s: string) => (s || '').split('\n').map(x => x.trim()).filter(Boolean);
  return <article className="detail">
    {recipe.image_url && <img className="detail-image" src={recipe.image_url} alt={title}/>}
    <div className="detail-head"><p className="eyebrow">{recipe.category} · {recipe.is_public ? 'Публичный рецепт' : 'Личный рецепт'}</p>
      <h1>{title}</h1>
      {author && <Link className="text-link" to={'/profile/' + author.id}>{author.display_name}</Link>}
      {recipe.title_ru && recipe.title_en && <div className="segmented">{(['ru','en'] as const).map(l =>
        <button key={l} className={lang === l ? 'selected' : ''} onClick={() => setParams({ lang:l })}>{l.toUpperCase()}</button>)}</div>}
    </div>
    <div className="detail-columns"><section><h2>{lang === 'ru' ? 'Ингредиенты' : 'Ingredients'}</h2>
      <ul>{lines(recipe['ingredients_' + lang as 'ingredients_ru'|'ingredients_en']).map((s,i) => <li key={i}>{s}</li>)}</ul></section>
      <section><h2>{lang === 'ru' ? 'Приготовление' : 'Instructions'}</h2>
      <ol>{lines(recipe['instructions_' + lang as 'instructions_ru'|'instructions_en']).map((s,i) => <li key={i}>{s}</li>)}</ol></section></div>
    <div className="actions">{recipe.is_public && <button className="secondary" onClick={async () => {
      try { await navigator.clipboard.writeText(location.href); setCopied(true); } catch { setError('Не удалось скопировать ссылку'); }
    }}>{copied ? 'Ссылка скопирована' : 'Скопировать ссылку'}</button>}
      {user?.id === recipe.user_id && <Link className="secondary" to={'/recipes/' + recipe.id + '/edit'}>Изменить</Link>}</div>
  </article>;
}
