import { grammarConcepts, grammarConceptCategories } from "../../api/_shared/grammarConcepts";
import {
  englishGrammarConcepts,
  englishGrammarConceptCategories,
} from "../../api/_shared/englishGrammarConcepts";
import type { GrammarConcept, GrammarTrack } from "../types";

export { grammarConcepts, grammarConceptCategories, englishGrammarConcepts, englishGrammarConceptCategories };

export function conceptsFor(track: GrammarTrack): GrammarConcept[] {
  return track === "en" ? englishGrammarConcepts : grammarConcepts;
}

export function categoriesFor(track: GrammarTrack): string[] {
  return track === "en" ? englishGrammarConceptCategories : grammarConceptCategories;
}

const byId = new Map([...grammarConcepts, ...englishGrammarConcepts].map((c) => [c.id, c]));

// Looks a concept up in either syllabus.
export function findConcept(id: string): GrammarConcept | undefined {
  return byId.get(id);
}
