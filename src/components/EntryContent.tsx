import type { DictionaryEntry } from '../types';
import { AlertCircle } from 'lucide-react';
export function EntryContent({entry}:{entry:DictionaryEntry}) {
 return <div className="entry-content">
 <div className="definition-grid"><section><h3 className="eyebrow">The definition</h3><p className="definition">{entry.englishDefinition}</p></section><section><h3 className="eyebrow">In Arabic <span lang="ar">/ بالعربي</span></h3><p className="arabic" lang="ar" dir="rtl">{entry.arabicMeaning}</p></section></div>
 <section className="context"><h3 className="eyebrow">When to use it</h3><p>{entry.usageContext}</p></section>
 <section className="example"><h3 className="eyebrow">In a sentence</h3><blockquote>“{entry.example}”</blockquote><span className="example-arrow" aria-hidden="true">↗</span></section>
 <section className="editor"><h3 className="eyebrow">Editor's note</h3><p>{entry.editorsNote}</p></section>
 {entry.usageWarning&&<p className="usage-warning"><AlertCircle size={16} aria-hidden="true"/><span>{entry.usageWarning}</span></p>}
 </div>;
}
