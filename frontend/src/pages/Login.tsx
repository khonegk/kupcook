import { useLanguage } from '../stores/Language';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../stores/Auth';
import type { User } from '../types';
export function Login({ register = false }: { register?: boolean }) {
  const { t } = useLanguage();
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(''); setBusy(true);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const result = await api<{ user: User }>('/auth/' + (register ? 'register' : 'login'), 'POST', data);
      setUser(result.user); navigate('/mine');
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  return <section className="form-panel narrow"><h1>{t(register ? 'Регистрация' : 'Вход')}</h1>
    <form onSubmit={submit}>
      {register && <label>{t("Имя автора")}<input name="name" required maxLength={100}/></label>}
      <label>Email<input name="email" type="email" required autoComplete="email"/></label>
      <label>{t("Пароль")}<input name="password" type="password" required minLength={6} autoComplete={register ? 'new-password' : 'current-password'}/></label>
      {error && <p className="error">{error}</p>}
      <button className="primary" disabled={busy}>{t(register ? 'Создать аккаунт' : 'Войти')}</button>
    </form>
    <p>{t(register ? 'Уже есть аккаунт?' : 'Нет аккаунта?')} <Link to={register ? '/login' : '/register'}>{t(register ? 'Войти' : 'Регистрация')}</Link></p>
  </section>;
}
