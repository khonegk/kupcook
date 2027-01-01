import { useLanguage } from '../stores/Language';
import { Link } from 'react-router-dom';
import { BookOpen } from './Icons';
import type { Recipe, Lang } from '../types';
export function RecipeCard({ recipe, lang }: { recipe: Recipe; lang?: Lang }) {
  const { t, language:preferred } = useLanguage();
  const wanted = lang || preferred;
  const language = recipe['title_' + wanted as 'title_ru' | 'title_en'] ? wanted : recipe.title_ru ? 'ru' : 'en';
  return <Link className="recipe-card" to={'/recipe/' + recipe.id}>
    {recipe.image_url ? <img className="card-image" src={recipe.image_url} alt=""/> :
      <div className="card-placeholder"><BookOpen size={32} strokeWidth={1.2}/><span>{t("Без фотографии")}</span></div>}
    <div className="card-body"><h3>{language === 'ru' ? recipe.title_ru : recipe.title_en}</h3>
      <div className="card-meta"><span>{recipe.category}</span><span>{[recipe.title_ru && 'RU', recipe.title_en && 'EN'].filter(Boolean).join(' / ')}</span></div>
    </div>
  </Link>;
}
export function RecipeGrid({ recipes, lang }: { recipes: Recipe[]; lang?: Lang }) {
  const { t } = useLanguage();
  return recipes.length ? <div className="grid">{recipes.map(r => <RecipeCard key={r.id} recipe={r} lang={lang}/>)}</div>
    : <div className="empty">{t("Рецептов пока нет")}</div>;
}
