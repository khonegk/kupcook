import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './stores/Auth';
import { LanguageProvider } from './stores/Language';
import { Layout, Private } from './components/Layout';
import { Catalog } from './pages/Catalog';
import { Login } from './pages/Login';
import { RecipeEdit } from './pages/RecipeEdit';
import { RecipeDetail } from './pages/RecipeDetail';
import { People, Profile, ProfileEdit } from './pages/Profiles';
import './styles/app.css';
createRoot(document.getElementById('root')!).render(
  <BrowserRouter><LanguageProvider><AuthProvider><Routes><Route element={<Layout/>}>
    <Route index element={<Catalog home/>}/>
    <Route path="catalog" element={<Catalog/>}/>
    <Route path="login" element={<Login/>}/>
    <Route path="register" element={<Login register/>}/>
    <Route path="mine" element={<Private><Catalog mine/></Private>}/>
    <Route path="recipes/new" element={<Private><RecipeEdit/></Private>}/>
    <Route path="recipes/:id/edit" element={<Private><RecipeEdit/></Private>}/>
    <Route path="recipe/:id" element={<RecipeDetail/>}/>
    <Route path="people" element={<People/>}/>
    <Route path="profile/edit" element={<Private><ProfileEdit/></Private>}/>
    <Route path="profile/:id" element={<Profile/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Route></Routes></AuthProvider></LanguageProvider></BrowserRouter>
);
