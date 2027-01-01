import { useLanguage } from '../stores/Language';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, readImage } from '../api';
import { RecipeGrid } from '../components/RecipeCard';
import { useAuth } from '../stores/Auth';
import type { Lang, Recipe, User } from '../types';
export function People() {
  const { t } = useLanguage();
  const [people, setPeople] = useState<User[]>([]);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { api<User[]>('/profiles').then(setPeople).catch(e => setError(e.message)); }, []);
  return <section className="section"><h1>{t("Авторы")}</h1><label className="search"><input placeholder={t('Поиск авторов')} value={query} onChange={e => setQuery(e.target.value)}/></label>
    {error && <p className="error">{error}</p>}
    <div className="list">{people.filter(p => (p.display_name + ' ' + p.bio).toLowerCase().includes(query.toLowerCase())).map(p =>
      <Link className="list-row" key={p.id} to={'/profile/' + p.id}><Avatar user={p}/><div><strong>{p.display_name}</strong><p>{p.bio}</p></div></Link>)}</div>
  </section>;
}
function Avatar({ user }: { user: User }) {
  return user.avatar_url ? <img className="avatar" src={user.avatar_url} alt=""/> :
    <span className="avatar initial">{user.display_name.slice(0,1).toUpperCase()}</span>;
}
const socials = ['social_instagram','social_youtube','social_tiktok','social_telegram'] as const;
export function Profile() {
  const { t } = useLanguage();
  const { id } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [lang, setLang] = useState<'all' | Lang>('all');
  const [category, setCategory] = useState('Все');
  const [error, setError] = useState('');
  useEffect(() => {
    api<User>('/profiles/' + id).then(setProfile).catch(e => setError(e.message));
    api<Recipe[]>('/recipes').then(r => setRecipes(r.filter(x => x.user_id === id))).catch(e => setError(e.message));
  }, [id]);
  if (error) return <p className="error">{error}</p>;
  if (!profile) return <p>{t("Загрузка...")}</p>;
  const filtered = recipes.filter(r => (category === 'Все' || r.category === category) && (lang === 'all' || !!r['title_' + lang as 'title_ru'|'title_en']));
  return <section className="section">
    <div className="cover">{profile.cover_url && <img src={profile.cover_url} alt=""/>}</div>
    <div className="profile-header"><Avatar user={profile}/><div><h1>{profile.display_name}</h1><p>{profile.bio}</p>
      <div className="actions">{socials.filter(k => /^https?:\/\//i.test(profile[k] || '')).map(k =>
        <a key={k} className="quiet" href={profile[k]} target="_blank" rel="noreferrer">{k.replace('social_','')}</a>)}</div>
    </div>{user?.id === id && <Link className="secondary" to="/profile/edit">{t("Редактировать профиль")}</Link>}</div>
    <h2>{t('Публичные рецепты')} · {recipes.length}</h2>
    <div className="toolbar"><div className="chips">{['Все', ...new Set(recipes.map(r => r.category))].map(c =>
      <button key={c} className={category === c ? 'selected' : ''} onClick={() => setCategory(c)}>{t(c)}</button>)}</div>
      <div className="segmented">{(['all','ru','en'] as const).map(l => <button key={l} className={lang === l ? 'selected' : ''} onClick={() => setLang(l)}>{l === 'all' ? t('Все') : l.toUpperCase()}</button>)}</div></div>
    <RecipeGrid recipes={filtered} lang={lang === 'all' ? undefined : lang}/>
  </section>;
}
export function ProfileEdit() {
  const { t } = useLanguage();
  const { user, setUser } = useAuth();
  const [values, setValues] = useState<User | null>(user);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  if (!values) return null;
  const fields = [['display_name','Имя автора'],['bio','О себе'],['social_instagram','Instagram'],['social_youtube','YouTube'],['social_tiktok','TikTok'],['social_telegram','Telegram']] as const;
  async function submit(e: FormEvent) {
    e.preventDefault();
    try { const r = await api<{ user:User }>('/profile', 'PUT', values); setUser(r.user); navigate('/profile/' + r.user.id); }
    catch (e) { setError((e as Error).message); }
  }
  return <section className="form-panel"><h1>{t("Редактировать профиль")}</h1><form onSubmit={submit}>
    {fields.map(([key,label]) => <label key={key}>{t(label)}<input required={key === 'display_name'} value={values[key] || ''} onChange={e => setValues(v => v && ({ ...v, [key]:e.target.value }))}/></label>)}
    {(['avatar_url','cover_url'] as const).map(key => <label key={key}>{t(key === 'avatar_url' ? 'Аватар' : 'Обложка')}<input type="file" accept="image/*" onChange={async e => {
      const file = e.target.files?.[0]; if (!file) return;
      try { const image = await readImage(file); setValues(v => v && ({ ...v, [key]:image })); setError(''); }
      catch (e) { setError((e as Error).message); }
    }}/>{values[key] && <img className="preview" src={values[key]} alt="Предпросмотр"/>}</label>)}
    {error && <p className="error">{error}</p>}<button className="primary">{t("Сохранить профиль")}</button>
  </form></section>;
}
