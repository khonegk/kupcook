import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../stores/Auth';
import type { FrameStyle, Lang, Recipe, User } from '../types';
import { RecipeFrame } from '../components/RecipeFrame';
import { PopupMenu, LanguageSelect } from '../components/PopupMenu';
import { useLanguage } from '../stores/Language';
export function RecipeDetail() {
  const { id } = useParams();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [author, setAuthor] = useState<User | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const { t, language, setLanguage } = useLanguage();
  const navigate = useNavigate();
  const { user } = useAuth();
  useEffect(() => {
    api<Recipe>('/recipes/' + id).then(r => {
      setRecipe(r);
      api<User>('/profiles/' + r.user_id).then(setAuthor).catch(() => {});
    }).catch(e => setError(e.message));
  }, [id]);
  if (error) return <p className="error">{error}</p>;
  if (!recipe) return <p>Загрузка...</p>;
  const lang: Lang = language === 'en' && recipe.title_en ? 'en' : recipe.title_ru ? 'ru' : 'en';
  const title = recipe['title_' + lang as 'title_ru'|'title_en'];
  const lines = (s: string) => (s || '').split('\n').map(x => x.trim()).filter(Boolean);
  return <article className="recipe-sheet">
    <div className="sheet-title"><h1>{title}</h1><div className="sheet-controls"><span className="sheet-tag">{t(recipe.category)}</span>
      <PopupMenu label={<span aria-hidden="true">☰</span>}>{close => <>
        <LanguageSelect value={language} onChange={l => { setLanguage(l); close(); }} />
        <button onClick={async () => {
          try { await navigator.clipboard.writeText(location.href); setCopied(true); close(); }
          catch { setError(t('Не удалось скопировать ссылку')); close(); }
        }}>{t(copied ? 'Ссылка скопирована' : 'Скопировать ссылку')}</button>
        {user?.id === recipe.user_id && <>
          <Link to={'/recipes/' + recipe.id + '/edit'} onClick={close}>{t('Изменить')}</Link>
          <button onClick={async () => {
            if (!confirm(t('Удалить') + ' «' + title + '»?')) return;
            try { await api('/recipes/' + recipe.id, 'DELETE'); navigate('/mine'); }
            catch (e) { setError((e as Error).message); }
            close();
          }}>{t('Удалить')}</button>
        </>}
      </>}</PopupMenu>
    </div></div>
    <div className="sheet-top">
      <RecipeFrame style={recipe.frame_style || 'scallop'} image={recipe.image_url} title={title} view={recipe}/>
      <section className="sheet-ingredients"><h2 className="sheet-tag">{t('Ингредиенты')}</h2>
        <ul>{lines(recipe['ingredients_' + lang as 'ingredients_ru'|'ingredients_en']).map((s,i) => <li key={i}>{s}</li>)}</ul>
      </section>
    </div>
    <section className="sheet-method"><h2 className="sheet-tag">{t('Рецепт')}</h2>
      <ol>{lines(recipe['instructions_' + lang as 'instructions_ru'|'instructions_en']).map((s,i) => <li key={i}>{s}</li>)}</ol>
    </section>
    <div className="sheet-meta">
      {author && <Link className="text-link" to={'/profile/' + author.id}>{author.display_name}</Link>}
    </div>
  </article>;
}
