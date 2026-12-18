import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, BookOpen, List, Search, Shuffle, Plus, Minus } from 'lucide-react';
import { dictionary, entryById } from '../data/dictionary';
import { categories } from '../data/categories';
import { searchEntries, sortedEntries } from '../utils/dictionary';
import { EntryContent } from '../components/EntryContent';
import type { DictionaryEntry, Mode } from '../types';
type Props = { selected: string; setSelected: (id: string) => void; mode: Mode; setMode: (mode: Mode) => void; favorites: string[]; toggleFavorite: (id: string) => void; surprise: () => void };
const views: { id: Mode; label: string; icon: typeof List }[] = [
  { id: 'explore', label: 'Chapters', icon: List },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'book', label: 'Book Mode', icon: BookOpen },
];
export function Dictionary({ selected, setSelected, mode, setMode, favorites, toggleFavorite, surprise }: Props) {
  const entry = entryById.get(selected)!;
  const index = dictionary.indexOf(entry);
  const [query, setQuery] = useState('');
  const [openCategories, setOpenCategories] = useState<string[]>([]);
  const [openEntries, setOpenEntries] = useState<string[]>([selected]);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const results = searchEntries(query);
  const next = (delta: number) => { const target = dictionary[index + delta]; if (target) setSelected(target.id); };
  useEffect(() => {
    if (mode !== 'book') return;
    const listener = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest('input,select,textarea,button,a,[role="tab"]')) return;
      const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (delta) { event.preventDefault(); const targetEntry = dictionary[index + delta]; if (targetEntry) setSelected(targetEntry.id); }
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [index, mode, setSelected]);
  const openBook = (id: string) => {
    setSelected(id); setMode('book'); window.scrollTo({ top: 0, behavior: 'instant' });
    tabRefs.current[2]?.focus({ preventScroll: true });
  };
  const changeMode = (newMode: Mode) => {
    setMode(newMode);
    if (newMode === 'explore') setOpenEntries(prev => prev.includes(selected) ? prev : [...prev, selected]);
  };
  const toggleEntry = (id: string) => {
    setSelected(id); setOpenEntries(prev => prev.includes(id) ? prev.filter(value => value !== id) : [...prev, id]);
  };
  const renderEntry = (item: DictionaryEntry) => <ExploreEntry key={item.id} entry={item} selected={selected === item.id} open={openEntries.includes(item.id)} onToggle={() => toggleEntry(item.id)} favorite={favorites.includes(item.id)} toggleFavorite={() => toggleFavorite(item.id)} openBook={() => openBook(item.id)} />;
  return <div className="dictionary-page page-shell">
    <div className="page-heading"><div><p className="eyebrow">The unofficial field guide</p><h1>Fluent in Gen Z.</h1></div><button className="text-button" onClick={surprise}><Shuffle size={17} /> Surprise me <ArrowUpRight size={17} /></button></div>
    <div className="dictionary-toolbar"><div className="dictionary-tabs" role="tablist" aria-label="Dictionary views">
      {views.map(({ id, label, icon: Icon }, tabIndex) => <button key={id} ref={node => { tabRefs.current[tabIndex] = node; }} id={`tab-${id}`} role="tab" aria-selected={mode === id} aria-controls={`panel-${id}`} tabIndex={mode === id ? 0 : -1} onClick={() => changeMode(id)} onKeyDown={event => {
        let destination: number | undefined;
        if (event.key === 'ArrowRight') destination = (tabIndex + 1) % views.length;
        if (event.key === 'ArrowLeft') destination = (tabIndex + views.length - 1) % views.length;
        if (event.key === 'Home') destination = 0;
        if (event.key === 'End') destination = views.length - 1;
        if (destination !== undefined) { event.preventDefault(); changeMode(views[destination].id); tabRefs.current[destination]?.focus(); }
      }}><Icon size={17} aria-hidden="true" />{label}</button>)}
    </div></div>
    <section id={`panel-${mode}`} role="tabpanel" aria-labelledby={`tab-${mode}`} tabIndex={0} className={`dictionary-panel ${mode}`}>
      {mode === 'book' ? <>
        <div className="book-meta"><span>{String(categories.findIndex(c => c.id === entry.categoryId) + 1).padStart(2, '0')} / {categories.find(c => c.id === entry.categoryId)?.name}</span><span>THE DICTIONARY / {String(index + 1).padStart(3, '0')}</span></div>
        <article className="book-entry" key={entry.id} onTouchStart={event => { touch.current = { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY }; }} onTouchEnd={event => {
          if (!touch.current) return;
          const dx = event.changedTouches[0].clientX - touch.current.x, dy = event.changedTouches[0].clientY - touch.current.y;
          if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.5) next(dx < 0 ? 1 : -1);
          touch.current = null;
        }}>
          <div className="entry-title-row"><div><h2 className={`entry-word ${entry.word.length > 22 ? 'long-word' : ''}`}>{entry.word}<span className="word-period" aria-hidden="true">.</span></h2><p className="pronunciation">{entry.pronunciation && <span>{entry.pronunciation} <span aria-hidden="true">·</span> </span>}{entry.partOfSpeech}</p></div><BookmarkButton active={favorites.includes(selected)} onClick={() => toggleFavorite(selected)} word={entry.word} /></div>
          <EntryContent entry={entry} />
        </article>
        <div className="reading-controls"><button className="text-button" onClick={() => next(-1)} disabled={index === 0}><ArrowLeft size={20} /> Previous<span className="control-word">{dictionary[index - 1]?.word}</span></button><div className="reading-progress"><span>Page <b>{index + 1}</b> of {dictionary.length}</span><progress value={index + 1} max={dictionary.length} aria-label="Reading position" /></div><button className="text-button next-button" onClick={() => next(1)} disabled={index === dictionary.length - 1}><span className="control-word">{dictionary[index + 1]?.word}</span>Next <ArrowRight size={20} /></button></div>
        {index === dictionary.length - 1 && <div className="end-note"><a href="#/exam">Take the final exam ↗</a></div>}
      </> : mode === 'search' ? <div className="search-view">
        <label className="search-box"><Search size={21} aria-hidden="true" /><span className="sr-only">Search words, English or Arabic</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search words…" type="search" /></label>
        {query.trim() && <><p className="search-count" role="status">{results.length} {results.length === 1 ? 'result' : 'results'}</p><div className="search-results">{sortedEntries(results).map(renderEntry)}</div>{results.length === 0 && <div className="empty-state"><h2>No words, bestie.</h2><button className="button" onClick={() => setQuery('')}>Clear search <ArrowRight /></button></div>}</>}
      </div> : <div className="chapters-view">
        <div className="explore-actions"><span>{categories.length} chapters · {dictionary.length} entries</span><div><button className="text-button" onClick={() => { setOpenCategories(categories.map(c => c.id)); setOpenEntries(dictionary.map(item => item.id)); }}>Expand all <Plus size={15} /></button><button className="text-button" onClick={() => { setOpenCategories([]); setOpenEntries([]); }}>Collapse all <Minus size={15} /></button></div></div>
        {categories.map((category, chapterIndex) => {
          const entries = sortedEntries(dictionary.filter(item => item.categoryId === category.id));
          const isOpen = openCategories.includes(category.id);
          return <section className="category" key={category.id}><button className="category-heading" aria-expanded={isOpen} aria-controls={`chapter-${category.id}`} onClick={() => setOpenCategories(prev => isOpen ? prev.filter(id => id !== category.id) : [...prev, category.id])}><span className="chapter-number">{String(chapterIndex + 1).padStart(2, '0')}</span><span className="category-name">{category.name}</span><span className="category-count">{entries.length}</span>{isOpen ? <Minus /> : <Plus />}</button>{isOpen && <div id={`chapter-${category.id}`}>{entries.map(renderEntry)}</div>}</section>;
        })}
      </div>}
    </section>
  </div>;
}
export function BookmarkButton({ active, onClick, word }: { active: boolean; onClick: () => void; word: string }) {
  return <button className={`icon-button bookmark ${active ? 'saved' : ''}`} onClick={onClick} aria-label={`${active ? 'Remove' : 'Save'} ${word} ${active ? 'from' : 'to'} favorites`} aria-pressed={active}><Bookmark size={22} fill={active ? 'currentColor' : 'none'} /></button>;
}
function ExploreEntry({ entry, selected, open, onToggle, favorite, toggleFavorite, openBook }: { entry: DictionaryEntry; selected: boolean; open: boolean; onToggle: () => void; favorite: boolean; toggleFavorite: () => void; openBook: () => void }) {
  return <article className={`explore-entry ${selected ? 'selected' : ''}`}><div className="explore-entry-top"><button className="entry-expander" onClick={onToggle} aria-expanded={open} aria-controls={`content-${entry.id}`}><span>{entry.word}</span>{open ? <Minus size={18} /> : <Plus size={18} />}</button><BookmarkButton active={favorite} onClick={toggleFavorite} word={entry.word} /></div>{open && <div className="expanded-content" id={`content-${entry.id}`}><p className="pronunciation">{entry.pronunciation} {entry.partOfSpeech}</p><EntryContent entry={entry} /><button className="text-button" onClick={openBook}>Read in Book Mode <ArrowUpRight size={18} /></button></div>}</article>;
}
