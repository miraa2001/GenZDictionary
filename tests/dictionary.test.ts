import { describe,it,expect,vi,afterEach } from 'vitest';
import { dictionary,entryById } from '../src/data/dictionary';
import { categories } from '../src/data/categories';
import { searchEntries,wordOfTheDay,sortedEntries } from '../src/utils/dictionary';
import { quiz,resultMessage } from '../src/data/quiz';
import { corporateTranslations } from '../src/data/corporateTranslations';
import { readStorage,writeStorage } from '../src/utils/storage';
const requested = [
`Slay; Ate; Left no crumbs; Mother; Queen; Iconic; Serving; It's giving; Face card; Understood the assignment; GOAT; Goated; Fire; Bussin'; Hits different; Gagged; Obsessed; Aura; Aura farming; W`,
`Pick me; Wannabe; Cringe; Ick; Red flag; Green flag; Beige flag; Mid; Basic; Extra; NPC; Karen; Salty; Pressed; Sus; Shady; Glazing; Simp; Try-hard; Unserious; Chopped; Mogging; Unc`,
`Delulu; Delulu is the solulu; Cooked; Crash out; Spiraling; Brain rot; Chronically online; Touch grass; Tweaking; Fighting for my life; Mentally checked out; Overstimulated; In my flop era; It's so over; We're so back; Lock in; Locked in; Let her cook; She's cooking`,
`Tea; Spill the tea; Clock it; Clock that tea; Lore; Lore drop; Canon event; Plot twist; For the plot; Roman Empire; Rent-free; Caught in 4K; Receipts; Throwing shade; Clapback; Side-eye; Rage bait; Rage baiting; Yapping; Yapper`,
`Periodt; No cap; Cap; Bet; Real; Valid; Facts; Lowkey; Highkey; BFFR; FR; FR FR; Deadass; IYKYK; I'm dead; I'm crying; Screaming; Bruh; Girlie; Bestie; Pookie; Chat; Say less; And I oop; Not me…`,
`Main character energy; In my … era; Demure; Brat; Soft life; Girlboss; Girl dinner; Girl math; Glow up; Vibe check; Core; Mood; It's a whole vibe; Romanticizing; Beige mom`,
`Rizz; Situationship; Ghosting; Breadcrumbing; Soft launch; Hard launch; Beige relationship; Stan; Ship; Thirst trap; Gaslighting; Love bombing; Parasocial`,
`Corporate girlie; Corporate baddie; Corporate yap; Meeting that could've been an email; Quiet quitting; Bare minimum Monday; Acting my wage; Weaponized incompetence; Delusionship; Emotional support water bottle; NPC mode; Side quest; Skill issue; L`,
`💀; 😭; 🥹; 🙂; 🙃; 🤡; 🫠; 💅; 👁️👄👁️; 🚩; 🧍‍♀️; 🫦; 🥴; ✨; 🗿; 🤨`,
];
describe('complete editorial content',()=>{
 it('contains every requested word in its correct chapter, with no extras or duplicates',()=>{
  requested.forEach((list,i)=>expect(dictionary.filter(e=>e.categoryId===categories[i].id).map(e=>e.word)).toEqual(list.split('; ')));
  expect(new Set(dictionary.map(e=>e.id)).size).toBe(dictionary.length);
  expect(new Set(dictionary.map(e=>e.word)).size).toBe(dictionary.length);
  expect(entryById.size).toBe(dictionary.length);
 });
 it('has complete bilingual entries and valid categories',()=>{for(const e of dictionary){expect(categories.some(c=>c.id===e.categoryId)).toBe(true);for(const field of ['word','partOfSpeech','englishDefinition','arabicMeaning','usageContext','example','editorsNote'] as const)expect(e[field]?.length).toBeGreaterThan(0);expect(e.arabicMeaning).toMatch(/[\u0600-\u06ff]/);expect(e.aliases).toBeInstanceOf(Array);if(e.categoryId==='emoji')expect(e.pronunciation).toBeUndefined();}});
 it('keeps notes distinct and marks sensitive vocabulary',()=>{
  expect(new Set(dictionary.map(e=>e.editorsNote)).size).toBe(dictionary.length);
  for(const word of ['BFFR','Simp','Mogging','Chopped','Gaslighting','Love bombing','Parasocial','Tweaking'])expect(dictionary.find(e=>e.word===word)?.usageWarning).toBeTruthy();
 });
});
describe('discovery',()=>{
 it('searches English, Palestinian Arabic, category and aliases',()=>{
  expect(searchEntries('exceptionally well').some(e=>e.word==='Slay')).toBe(true);
  expect(searchEntries('ابدعتي').some(e=>e.word==='Slay')).toBe(true);
  expect(searchEntries('greatest of all time').some(e=>e.word==='GOAT')).toBe(true);
  expect(searchEntries('corporate gen z').every(e=>e.categoryId==='corporate')).toBe(true);
  expect(searchEntries('skull').some(e=>e.word==='💀')).toBe(true);
  expect(searchEntries('xyzzzz')).toHaveLength(0);
  expect(searchEntries('')).toHaveLength(dictionary.length);
 });
 it('sorts alphabetically without mutating the dataset',()=>{const original=dictionary[0];const sorted=sortedEntries(dictionary);expect(dictionary[0]).toBe(original);expect(sorted).toEqual([...dictionary].sort((a,b)=>a.word.localeCompare(b.word,'en')));});
 it('selects a deterministic word for each local calendar day',()=>{expect(wordOfTheDay(new Date(2026,11,25,0))).toBe(wordOfTheDay(new Date(2026,11,25,23,59)));expect(wordOfTheDay(new Date(2026,11,26))).not.toBe(wordOfTheDay(new Date(2026,11,25)));});
});
describe('exam and translator',()=>{
 it('has ten answerable, distinct questions sourced from the dictionary',()=>{expect(quiz).toHaveLength(10);for(const q of quiz){expect(new Set(q.options).size).toBe(4);expect(q.options[q.answer]).toBe(entryById.get(q.id)?.englishDefinition);}});
 it('has all result tiers and requested phrase pairs',()=>{expect(new Set([0,5,8,10].map(resultMessage)).size).toBe(4);expect(corporateTranslations).toHaveLength(17);expect(corporateTranslations[0].genZ).toBe('You guys ate and left no crumbs.');});
});
describe('resilient persistence',()=>{
 afterEach(()=>vi.unstubAllGlobals());
 it('handles blocked storage and malformed JSON',()=>{vi.stubGlobal('localStorage',{getItem:()=>{throw Error('blocked');},setItem:()=>{throw Error('blocked');}});expect(readStorage('key','fallback',(v):v is string=>typeof v==='string')).toBe('fallback');expect(writeStorage('key','value')).toBe(false);vi.stubGlobal('localStorage',{getItem:()=>'{broken'});expect(readStorage('key','fallback',(v):v is string=>typeof v==='string')).toBe('fallback');});
 it('validates decoded values before using them',()=>{vi.stubGlobal('localStorage',{getItem:()=>JSON.stringify({bad:true})});expect(readStorage('key','fallback',(v):v is string=>typeof v==='string')).toBe('fallback');});
});
