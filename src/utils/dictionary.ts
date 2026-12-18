import { categories } from '../data/categories';
import { dictionary } from '../data/dictionary';
import type { DictionaryEntry } from '../types';
export const normalize=(text:string)=>text.toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064B-\u065F\u0670ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/[’‘]/g,"'").trim();
export function searchEntries(query:string,entries:DictionaryEntry[]=dictionary) {
 const terms=normalize(query).split(/\s+/).filter(Boolean);
 return entries.filter(e=>{const text=normalize([e.word,e.englishDefinition,e.arabicMeaning,categories.find(c=>c.id===e.categoryId)?.name,...e.aliases].join(' '));return terms.every(term=>text.includes(term));});
}
export function wordOfTheDay(date=new Date()) {
 // UTC is used only for day arithmetic; the supplied date's LOCAL calendar fields choose the day.
 const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
 return dictionary[((day%dictionary.length)+dictionary.length)%dictionary.length];
}
export const sortedEntries=(entries:DictionaryEntry[])=>[...entries].sort((a,b)=>a.word.localeCompare(b.word,'en'));
