import { Link } from 'react-router-dom';
import { ArrowUpRight, Bookmark } from 'lucide-react';
import { dictionary } from '../data/dictionary';
import { categories } from '../data/categories';
import { sortedEntries } from '../utils/dictionary';
import { BookmarkButton } from './Dictionary';
export function Favorites({ favorites, openWord, toggleFavorite }: { favorites: string[]; openWord: (id: string) => void; toggleFavorite: (id: string) => void }) {
  const entries = sortedEntries(dictionary.filter(entry => favorites.includes(entry.id)));
  return <div className="page-shell favorites-page"><div className="page-heading"><div className="keepers-title"><h1>The keepers.</h1>{entries.length > 0 && <span className="keepers-count">{entries.length}</span>}</div></div>
    {entries.length ? <div className="favorite-list">{entries.map(entry => <article className="favorite-row" key={entry.id}><button onClick={() => openWord(entry.id)}><span className="eyebrow">{categories.find(category => category.id === entry.categoryId)?.name}</span><h2>{entry.word} <ArrowUpRight size={26} /></h2></button><BookmarkButton word={entry.word} active onClick={() => toggleFavorite(entry.id)} /></article>)}</div> : <div className="empty-state keepers-empty"><Bookmark size={44} strokeWidth={1.3} aria-hidden="true" /><h2>No keepers yet.</h2><Link className="button dark" to="/dictionary">Find your favorites <ArrowUpRight /></Link></div>}
  </div>;
}
