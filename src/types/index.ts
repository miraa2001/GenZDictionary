export interface DictionaryEntry {
 id: string; word: string; pronunciation?: string; partOfSpeech: string; categoryId: string;
 englishDefinition: string; arabicMeaning: string; usageContext: string; example: string;
 editorsNote: string; aliases: string[]; usageWarning?: string;
}
export type Mode = 'book' | 'explore' | 'search';
