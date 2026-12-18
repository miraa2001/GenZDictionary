import { useEffect, useState } from 'react';
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Menu, X, Sparkles } from 'lucide-react';
import { dictionary,entryById } from './data/dictionary';
import { useStored } from './hooks/useStored';
import type { Mode } from './types';
import { Cover, Dedication } from './pages/Cover';
import { Dictionary } from './pages/Dictionary';
import { Translator } from './pages/Translator';
import { Favorites } from './pages/Favorites';
import { Exam } from './pages/Exam';
import { wordOfTheDay } from './utils/dictionary';
export default function App(){
 const [selected,setSelected,readingStorage]=useStored('selected',dictionary[0].id,(v):v is string=>typeof v==='string'&&entryById.has(v));
 const [mode,setMode]=useStored<Mode>('mode','book',(v):v is Mode=>v==='book'||v==='explore');
 const [favorites,setFavorites,favoriteStorage]=useStored<string[]>('favorites',[],(v):v is string[]=>Array.isArray(v)&&v.every(id=>typeof id==='string'&&entryById.has(id)));
 const [opened,setOpened]=useStored('opened',false,(v):v is boolean=>typeof v==='boolean');
 const [menu,setMenu]=useState(false);
 const location=useLocation(),navigate=useNavigate();
 useEffect(()=>{setMenu(false);window.scrollTo(0,0);const title=location.pathname.split('/')[1];document.title=`${title?title[0].toUpperCase()+title.slice(1):'A Very Gen Z Christmas'} — The Unofficial Dictionary`; document.querySelector<HTMLElement>('main')?.focus();},[location.pathname]);
 const openWord=(id:string)=>{setSelected(id);setMode('book');navigate('/dictionary');};
 const toggleFavorite=(id:string)=>setFavorites(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);
 const surprise=()=>{const current=dictionary.findIndex(e=>e.id===selected);const offset=1+Math.floor(Math.random()*(dictionary.length-1));openWord(dictionary[(current+offset)%dictionary.length].id);};
 const today=wordOfTheDay();
 return <><a className="skip-link" href="#main" onClick={e=>{e.preventDefault();document.getElementById('main')?.focus();document.getElementById('main')?.scrollIntoView();}}>Skip to content</a><header className="site-header"><NavLink to="/" className="wordmark" aria-label="Home — the unofficial dictionary">the unofficial<span>GEN Z DICTIONARY<span className="logo-dot">*</span></span></NavLink><button className="icon-button mobile-menu" aria-label={menu?'Close navigation':'Open navigation'} aria-expanded={menu} aria-controls="navigation" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button><nav id="navigation" className={menu?'navigation is-open':'navigation'} aria-label="Main navigation">{[['/','The gift'],['/dictionary','Dictionary'],['/translator','Translator'],['/favorites','Favorites'],['/exam','Final exam']].map(([path,label])=><NavLink end={path==='/'} to={path} key={path}>{label}{path==='/favorites'&&favorites.length>0&&<span className="nav-count" aria-hidden="true">{favorites.length}</span>}</NavLink>)}</nav></header>
 <main id="main" tabIndex={-1}>
 {(!readingStorage||!favoriteStorage)&&<p className="storage-notice" role="status">Your browser isn’t allowing local saves. Everything works for this visit; progress may not survive a refresh.</p>}
 <Routes><Route path="/" element={<Cover opened={opened} onOpen={()=>{setOpened(true);navigate('/dedication');}} onResume={()=>navigate('/dictionary')}/>}/><Route path="/dedication" element={<Dedication/>}/><Route path="/dictionary" element={<Dictionary selected={selected} setSelected={setSelected} mode={mode} setMode={setMode} favorites={favorites} toggleFavorite={toggleFavorite} surprise={surprise}/>}/><Route path="/translator" element={<Translator/>}/><Route path="/favorites" element={<Favorites favorites={favorites} openWord={openWord} toggleFavorite={toggleFavorite}/>}/><Route path="/exam" element={<Exam/>}/><Route path="*" element={<div className="page-shell"><p className="eyebrow">A small detour</p><h1>This page went on a side quest.</h1><NavLink className="button" to="/">Back to the gift <ArrowUpRight/></NavLink></div>}/></Routes>
 </main>
 {location.pathname!=='/'&&location.pathname!=='/dedication'&&<aside className="daily-strip"><span><Sparkles size={18}/> Word of the day</span><button onClick={()=>openWord(today.id)}>{today.word} <ArrowUpRight size={18}/></button><span className="daily-aside">A little vocabulary upgrade. On the house.</span></aside>}
 <footer className="site-footer"><p>Made with love, corporate chaos, and questionable amounts of caffeine<br className="desktop-break"/> by <strong>Rahaf & Mira.</strong></p><span>Christmas 2026 <span aria-hidden="true">↗</span></span><small>*Unofficial in every sense. A personal gift, with love. Not a YOUMNA product.</small></footer></>;
}


