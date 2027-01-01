import { translate } from './stores/Language';
function message(s: string) { return translate(s, localStorage.getItem('language') === 'en' ? 'en' : 'ru'); }
export async function api<T>(path: string, method = 'GET', data?: unknown): Promise<T> {
  const response = await fetch('/api' + path, {
    method,
    headers: data === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: data === undefined ? undefined : JSON.stringify(data)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(message(result.error || 'Ошибка запроса'));
  return result as T;
}
export function readImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/') || file.size > 8 * 1024 * 1024)
    return Promise.reject(new Error(message('Выберите изображение до 8 МБ')));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(message('Не удалось прочитать файл')));
    reader.readAsDataURL(file);
  });
}
