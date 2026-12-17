import { useCallback } from "react";
import { useLanguage } from "../lib/i18n";
import type { GrammarConcept } from "../types";

// Turkish names for the grammar syllabus (api/_shared/grammarConcepts.ts),
// keyed by concept id, using the terms a Turkish grammar book would. Only the
// names and categories are translated; the longer descriptions stay in
// English for now.
const NAMES_TR: Record<string, string> = {
  "tense-present-continuous": "Şimdiki zaman (-iyor)",
  "tense-present-formal": "Resmî şimdiki zaman (-makta/-mekte)",
  "tense-past-definite": "Görülen geçmiş zaman (-di)",
  "tense-future": "Gelecek zaman (-yacak/-yecek)",
  "tense-aorist": "Geniş zaman (-ir/-ar)",
  "tense-habitual-past": "Geniş zamanın hikâyesi (-irdi/-ardı)",
  "tense-reported-past": "Duyulan geçmiş zaman (-miş)",
  "tense-reported-other": "Rivayet birleşik zaman (-iyormuş/-acakmış)",
  "tense-past-continuous": "Şimdiki zamanın hikâyesi (-iyordu)",
  "tense-past-perfect": "Miş'li geçmişin hikâyesi (-mişti)",
  "tense-future-in-past": "Gelecek zamanın hikâyesi (-(y)acaktı)",
  "tense-future-perfect": "Gelecekte tamamlanmış eylem (-miş olacak)",
  "be-personal-endings": "Ad cümlesi kişi ekleri (-im, -sin, -iz)",
  "be-past": "Ek fiilin hikâyesi (-ydi/-ydı)",
  "be-reported": "Ek fiilin rivayeti (-ymiş/-ymış)",
  "be-negation-degil": "değil ile olumsuzluk",
  "structure-existential": "Varlık bildiren var/yok",
  "structure-copula": "Ek fiil (-dir, olmak)",
  "case-nominative": "Yalın hâl",
  "case-accusative": "Belirtme hâli (-i/-ı/-u/-ü)",
  "case-dative": "Yönelme hâli (-e/-a)",
  "case-locative": "Bulunma hâli (-de/-da)",
  "case-ablative": "Ayrılma hâli (-den/-dan)",
  "case-genitive": "İlgi hâli (-in/-ın)",
  "noun-compound": "Ad tamlamaları (-(s)i)",
  "pronoun-personal-cases": "Kişi zamirleri ve hâl ekleri",
  "pronoun-demonstrative": "İşaret zamirleri (bu/şu/o)",
  "pronoun-reflexive": "Dönüşlü ve karşılıklı zamirler (kendi, birbiri)",
  "pronoun-indefinite": "Belgisiz zamirler ve hiç (herkes, kimse, hiçbir)",
  "question-words": "Soru sözcükleri (ne, kim, nerede, nasıl…)",
  "numbers-counting": "Sayılar ve sayma",
  "proper-noun-apostrophe": "Özel adlarda kesme işareti (Ankara'ya)",
  "time-expressions": "Saat söyleme ve zaman ifadeleri",
  "suffix-plural": "Çoğul eki (-ler/-lar)",
  "suffix-possessive": "İyelik ekleri (-im, -in, -i, -imiz…)",
  "suffix-vowel-harmony": "Ünlü uyumu",
  "suffix-consonant-mutation": "Ünsüz yumuşaması (p/ç/t/k → b/c/d/g)",
  "suffix-buffer-consonants": "Kaynaştırma ünsüzleri (y, n, s, ş)",
  "suffix-instrumental": "Vasıta eki (-(y)le/-(y)la)",
  "suffix-with": "Sahiplik eki (-li/-lı)",
  "suffix-without": "Yokluk eki (-siz/-sız)",
  "suffix-lik": "-lik/-lık eki",
  "suffix-ci": "Meslek eki (-ci/-cı/-çi/-çı)",
  "suffix-verb-forming": "İsimden fiil yapan ekler (-le/-la, -leş/-laş)",
  "suffix-diminutive": "Küçültme eki (-cik/-cık)",
  "suffix-relative-ki": "Aitlik eki -ki",
  "suffix-ordinal": "Sıra sayıları (-(i)nci)",
  "suffix-adverbial": "Zarf yapan -ce/-ca eki",
  "suffix-reduplication": "Pekiştirme ve ikilemeler (kıpkırmızı, yavaş yavaş)",
  "modal-ability": "Yeterlilik (-ebilir/-abilir)",
  "modal-inability": "Yeterliliğin olumsuzu (-eme/-ama)",
  "modal-necessity": "Gereklilik kipi (-meli/-malı)",
  "modal-lazim": "lazım/gerek ile gereklilik (-mem lazım)",
  "modal-zorunda": "zorunda ile zorunluluk (-mek zorunda)",
  "modal-conditional": "Dilek-şart kipi (-se/-sa)",
  "modal-conditional-real": "Gerçek şart (zamandan sonra -(y)se/-(y)sa)",
  "modal-counterfactual": "Gerçekleşmemiş şart ve dilekler (-seydi/-saydı, keşke)",
  "modal-optative": "İstek kipi (-(y)eyim/-(y)elim)",
  "modal-imperative": "Emir kipi (git, gidin, gitsin)",
  "verb-passive": "Edilgen çatı (-il/-in/-n)",
  "verb-causative": "Ettirgen çatı (-dir/-t/-ir)",
  "verb-reflexive": "Dönüşlü çatı (-in/-n)",
  "verb-reciprocal": "İşteş çatı (-iş/-ış)",
  "verb-compound": "Birleşik fiiller (etmek, olmak, yapmak)",
  "verb-iver": "Tezlik fiili (-iver)",
  "verbal-noun-infinitive": "Mastar (-mek/-mak)",
  "verbal-noun-dative": "Yönelme hâlinde isim-fiil (-meye/-maya)",
  "verbal-noun-accusative": "Belirtme hâlinde isim-fiil (-meyi/-mayı)",
  "verbal-noun-ablative": "Ayrılma hâlinde mastar (-mekten/-maktan)",
  "verbal-noun-possessed": "İyelikli isim-fiil (-mesi/-ması)",
  "structure-word-order": "Söz dizimi ve vurgu (ÖNY)",
  "structure-question": "Soru eki (mi/mı/mu/mü)",
  "structure-tag-question": "Onay soruları (değil mi?)",
  "structure-negation": "Fiil olumsuzluğu (-me/-ma)",
  "structure-postpositions": "Edatlar (için, gibi, ile, kadar)",
  "structure-postpositions-dative": "Yönelme hâli alan edatlar (-e kadar, göre, doğru, karşı)",
  "structure-postpositions-ablative": "Ayrılma hâli alan edatlar (-den beri, sonra, önce, başka)",
  "structure-spatial-nouns": "Yer bildiren adlar (alt, üst, iç, ön, arka, yan…)",
  "structure-conjunctions": "Bağlaçlar (ve, ama, çünkü, ki)",
  "structure-correlative": "Ortak bağlaçlar (hem…hem, ya…ya, ne…ne)",
  "structure-ki": "ki ile kurulan cümleler",
  "structure-comparison": "Karşılaştırma (daha, en, kadar)",
  "structure-as-if": "Benzetme (-mış gibi, sanki)",
  "structure-indirect-speech": "Dolaylı anlatım",
  "converb-ip": "Sıralama zarf-fiili (-ip/-ıp)",
  "converb-arak": "Durum zarf-fiili (-erek/-arak)",
  "converb-a-a": "Tekrar zarf-fiili (-e -e / -a -a)",
  "converb-madan": "Olumsuz zarf-fiil (-meden/-madan)",
  "converb-ken": "Eş zamanlılık (-ken)",
  "converb-inca": "Zaman zarf-fiili (-ince/-ınca)",
  "clause-when": "-diğinde, -diği zaman cümleleri",
  "clause-before-after": "Önce/sonra cümleleri (-meden önce, -dikten sonra)",
  "clause-as-soon-as": "-ir -mez yapısı",
  "clause-until-since": "-ene kadar, -eli cümleleri",
  "clause-dikce": "-dikçe/-dıkça yapısı",
  "clause-purpose": "Amaç cümleleri (-mek için, -sin diye, -mesi için)",
  "clause-reason": "Sebep cümleleri (-diği için, -diğinden)",
  "clause-concession": "Karşıtlık (-se de, -se bile, -mesine rağmen)",
  "structure-relative-clause": "Nesne sıfat-fiilleri (-diği/-eceği)",
  "clause-subject-participle": "Özne sıfat-fiili (-en/-an)",
  "clause-mis-participle": "Sıfat olarak -miş/-mış",
  "clause-noun-clause": "İsim cümlecikleri (-diğini, -eceğini)",
};

const CATEGORIES_TR: Record<string, string> = {
  Tenses: "Zamanlar",
  "'To be' & existence": "Ek fiil ve varlık",
  Cases: "Hâl ekleri",
  "Nouns & pronouns": "Adlar ve zamirler",
  "Suffixes & word formation": "Ekler ve sözcük yapımı",
  Modality: "Kipler",
  "Verb forms": "Fiil çatıları",
  "Verbal nouns": "İsim-fiiller",
  "Sentence structure": "Cümle yapısı",
  "Converbs & clauses": "Zarf-fiiller ve yan cümleler",
  // English syllabus
  "Verb basics": "Temel fiil yapıları",
  Modals: "Kip belirteçleri (modals)",
  "Nouns & determiners": "İsimler ve belirleyiciler",
  Pronouns: "Zamirler",
  "Adjectives & adverbs": "Sıfatlar ve zarflar",
  Prepositions: "Edatlar",
  "Verb patterns": "Fiil kalıpları",
  "Clauses & sentences": "Yan cümleler ve cümle yapısı",
};

export function conceptNameIn(concept: GrammarConcept, lang: "en" | "tr"): string {
  return lang === "tr" ? (concept.nameTr ?? NAMES_TR[concept.id] ?? concept.name) : concept.name;
}

export function categoryNameIn(category: string, lang: "en" | "tr"): string {
  return lang === "tr" ? (CATEGORIES_TR[category] ?? category) : category;
}

export function useConceptName() {
  const { lang } = useLanguage();
  return useCallback((concept: GrammarConcept) => conceptNameIn(concept, lang), [lang]);
}

export function useCategoryName() {
  const { lang } = useLanguage();
  return useCallback((category: string) => categoryNameIn(category, lang), [lang]);
}
