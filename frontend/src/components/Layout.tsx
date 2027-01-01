import { NavLink, Link, Outlet, Navigate } from 'react-router-dom';
import { BookOpen, UserRound } from './Icons';
import { useAuth } from '../stores/Auth';
import { useLanguage } from '../stores/Language';
import { PopupMenu, LanguageSelect } from './PopupMenu';
import type { ReactNode } from 'react';
export function Layout() {
  const { user, logout } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  return <div className="app">
    <header className="header"><div className="header-inner">
      <Link to="/" className="brand"><BookOpen size={24} strokeWidth={1.8}/> Kupcook</Link>
      <nav className="nav">
        <NavLink to="/" end>{t('Главная')}</NavLink>
        <NavLink to="/catalog">{t('Каталог')}</NavLink>
        {user && <><NavLink to="/mine">{t('Мои рецепты')}</NavLink><NavLink to="/people">{t('Авторы')}</NavLink></>}
      </nav>
      <div className="header-actions">{user ? <>
        <PopupMenu label={<><UserRound size={18}/><span>{user.display_name}</span><span aria-hidden="true">☰</span></>}>{close => <>
          <Link to={'/profile/' + user.id} onClick={close}>{t('Профиль')}</Link>
          <LanguageSelect value={language} onChange={setLanguage}/>
          <button onClick={() => { close(); void logout(); }}>{t('Выход из аккаунта')}</button>
        </>}</PopupMenu>
      </> : <><LanguageSelect value={language} onChange={setLanguage}/><Link className="quiet" to="/login">{t('Войти')}</Link><Link className="primary" to="/register">{t('Регистрация')}</Link></>}</div>
    </div></header>
    <main className="container"><Outlet/></main>
    <footer>Kupcook · {t('Книга рецептов')}</footer>
  </div>;
}
export function Private({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  if (!ready) return <p>Загрузка...</p>;
  return user ? children : <Navigate to="/login" replace/>;
}
