import { useState } from 'react';
import { ArrowDown, ArrowRight, Shuffle } from 'lucide-react';
import { corporateTranslations } from '../data/corporateTranslations';
export function Translator() {
  const [selected, setSelected] = useState(0);
  const phrase = corporateTranslations[selected];
  return <div className="page-shell translator-page">
    <div className="page-heading"><h1>Corporate Gen-Z</h1></div>
    <section className="phrase-index" aria-label="Corporate Gen-Z phrasebook">
      <div className="section-heading"><h2>The full playbook</h2></div>
      {corporateTranslations.map(item => <button className={item.id === selected ? 'phrase-row active' : 'phrase-row'} key={item.id} onClick={() => {
        setSelected(item.id);
        document.querySelector('.translator-detail')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
      }}><span>{item.corporate}</span><ArrowRight size={17} aria-hidden="true" /><strong>{item.genZ}</strong></button>)}
    </section>
    <div className="translator-detail">
      <div className="translator-controls">
        <label className="eyebrow" htmlFor="phrase">Select your corporate moment</label>
        <select id="phrase" value={selected} onChange={event => setSelected(Number(event.target.value))}>{corporateTranslations.map(item => <option key={item.id} value={item.id}>{item.corporate}</option>)}</select>
        <button className="text-button" onClick={() => setSelected((selected + 1 + Math.floor(Math.random() * (corporateTranslations.length - 1))) % corporateTranslations.length)}><Shuffle size={17} /> Surprise me</button>
      </div>
      <div className="translation-spread" aria-live="polite">
        <section className="corporate-half"><p className="eyebrow">01 / Corporate says</p><h2>“{phrase.corporate}”</h2></section>
        <div className="translation-arrow" aria-hidden="true"><ArrowRight className="desktop-arrow" /><ArrowDown className="mobile-arrow" /></div>
        <section className="genz-half"><p className="eyebrow">02 / We hear</p><h2>“{phrase.genZ}”</h2></section>
      </div>
    </div>
  </div>;
}
