import { dictionary } from './dictionary';
// Correct meanings come directly from the shared dictionary. Explicit distractors keep each question unambiguous.
const words = ['Slay','Tea','Cooked','Rizz','Ghosting','No cap','Lock in','Receipts','Green flag','Parasocial'];
export const quiz = words.map((word,index)=>{
 const entry=dictionary.find(e=>e.word===word)!;
 const distractors = [dictionary.find(e=>e.word===words[(index+3)%words.length])!,dictionary.find(e=>e.word===words[(index+6)%words.length])!,dictionary.find(e=>e.word===words[(index+8)%words.length])!];
 const options=distractors.map(e=>e.englishDefinition);
 const answer=index%4;
 options.splice(answer,0,entry.englishDefinition);
 return {id:entry.id,word,options,answer,explanation:entry.englishDefinition};
});
export function resultMessage(score:number) {
 return score===quiz.length?'Certified Slay Queen':score>=8?'Your aura points are immaculate':score>=5?'A little delulu, but we respect it':'Back to the dictionary, bestie.';
}
