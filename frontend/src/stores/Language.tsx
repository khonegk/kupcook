import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Lang } from '../types';
const en: Record<string, string> = {
  'Главная':'Home', 'Каталог':'Catalog', 'Мои рецепты':'My recipes', 'Авторы':'Authors',
  'Профиль':'Profile', 'Выбор языка':'Language', 'Выход из аккаунта':'Log out',
  'Войти':'Log in', 'Регистрация':'Register', 'Книга рецептов':'Recipe book',
  'Меню':'Menu', 'Выбрать язык':'Choose language', 'Загрузка...':'Loading...',
  'Рецепты, которыми делятся':'Recipes to share',
  'Открывайте блюда других авторов и собирайте собственную книгу рецептов.':'Discover dishes from other authors and build your own recipe book.',
  'Добавить рецепт':'Add recipe', 'Создать аккаунт':'Create account',
  'Личная коллекция':'Personal collection', 'Кулинарная библиотека':'Recipe library',
  'Последние рецепты':'Recent recipes', 'Каталог рецептов':'Recipe catalog',
  'Поиск рецептов и авторов':'Search recipes and authors', 'Все языки':'All languages',
  'Все':'All', 'Открыть':'Open', 'Изменить':'Edit', 'Удалить':'Delete',
  'Публичный':'Public', 'Личный':'Private', 'Рецептов пока нет':'No recipes yet',
  'Без фотографии':'No photo', 'Поиск авторов':'Search authors',
  'Редактировать профиль':'Edit profile', 'Публичные рецепты':'Public recipes',
  'Имя автора':'Author name', 'О себе':'About', 'Аватар':'Avatar', 'Обложка':'Cover',
  'Сохранить профиль':'Save profile', 'Пароль':'Password', 'Нет аккаунта?':'No account?',
  'Уже есть аккаунт?':'Already have an account?', 'Вход':'Log in',
  'Категория':'Category', 'Редактировать рецепт':'Edit recipe', 'Новый рецепт':'New recipe',
  'Название':'Title', 'Ингредиенты, по одному на строку':'Ingredients, one per line',
  'Шаги приготовления, по одному на строку':'Instructions, one per line',
  'Фотография':'Photo', 'Убрать фото':'Remove photo', 'Публичный рецепт':'Public recipe',
  'Сохранить рецепт':'Save recipe', 'Рамка фотографии':'Photo frame',
  'Фестоны':'Stamp', 'Двойная линия':'Double line', 'Полосы':'Stripes', 'Уголки':'Corners',
  'Без узора':'Plain', 'Ингредиенты':'Ingredients', 'Рецепт':'Recipe',
  'Скопировать ссылку':'Copy link', 'Ссылка скопирована':'Link copied',
  'Форма фотографии':'Photo shape', 'Квадрат':'Square', 'Прямоугольник':'Rectangle',
  'Масштаб':'Zoom', 'По горизонтали':'Horizontal position', 'По вертикали':'Vertical position',
  'Редактор фотографии':'Photo editor', 'Сбросить кадр':'Reset crop',
  'Рамка сохранена':'Frame saved', 'Сохранить рамку':'Save frame',
  'Не удалось скопировать ссылку':'Could not copy link',
  'Иллюстрация тарелки':'Plate illustration', 'Предпросмотр':'Preview',
  'Разное':'Other', 'Без имени':'Unnamed',
  'Ошибка запроса':'Request failed', 'Слишком большой файл':'File is too large',
  'Выберите изображение до 8 МБ':'Choose an image up to 8 MB',
  'Не удалось прочитать файл':'Could not read the file',
  'Заполните название, ингредиенты и шаги для каждой версии':'Fill in the title, ingredients and steps for each version',
  'Заполните хотя бы одну языковую версию':'Fill in at least one language version',
  'Укажите email и пароль от 6 символов':'Enter an email and a password of at least 6 characters',
  'Этот email уже используется':'This email is already in use',
  'Неверный email или пароль':'Incorrect email or password',
  'Профиль не найден':'Profile not found', 'Укажите имя':'Enter a name',
  'Рецепт не найден':'Recipe not found', 'Нет доступа':'Access denied',
  'Страница не найдена или требуется вход':'Page not found or login required'
};
export function translate(s: string, language: Lang) { return language === 'en' ? en[s] || s : s; }
interface LanguageState { language: Lang; setLanguage: (l: Lang) => void; t: (s: string) => string }
const Context = createContext<LanguageState | null>(null);
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Lang>(() => localStorage.getItem('language') === 'en' ? 'en' : 'ru');
  useEffect(() => { localStorage.setItem('language', language); document.documentElement.lang = language; }, [language]);
  return <Context.Provider value={{ language, setLanguage, t: s => translate(s, language) }}>{children}</Context.Provider>;
}
export function useLanguage() {
  const value = useContext(Context);
  if (!value) throw new Error('LanguageProvider missing');
  return value;
}
