import { NavLink, Link, Outlet, Navigate } from 'react-router-dom';
import { BookOpen, LogOut, UserRound } from './Icons';
import { useAuth } from '../stores/Auth';
import type { ReactNode } from 'react';
export function Layout() {
  const { user, logout } = useAuth();
  return <div className="app">
    <header className="header"><div className="header-inner">
      <Link to="/" className="brand"><BookOpen size={24} strokeWidth={1.8}/> Kupcook</Link>
      <nav className="nav">
        <NavLink to="/" end>Главная</NavLink>
        <NavLink to="/catalog">Каталог</NavLink>
        {user && <><NavLink to="/mine">Мои рецепты</NavLink><NavLink to="/people">Авторы</NavLink></>}
      </nav>
      <div className="header-actions">{user ? <>
        <Link className="quiet" to={'/profile/' + user.id}><UserRound size={18}/><span>{user.display_name}</span></Link>
        <button className="icon-button" title="Выйти" onClick={() => void logout()}><LogOut size={18}/></button>
      </> : <><Link className="quiet" to="/login">Войти</Link><Link className="primary" to="/register">Регистрация</Link></>}</div>
    </div></header>
    <main className="container"><Outlet/></main>
    <footer>Kupcook · Книга рецептов</footer>
  </div>;
}
export function Private({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  if (!ready) return <p>Загрузка...</p>;
  return user ? children : <Navigate to="/login" replace/>;
}
