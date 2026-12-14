// Spread onto a text input where Turkish (or a meaning) is typed, so a phone
// keyboard doesn't "correct" or capitalise it, underline it as misspelt, or
// offer autofill. `name` is deliberately one browsers don't recognise, for
// the same reason.
export function noAutocorrect(name: string) {
  return {
    autoComplete: "off",
    autoCorrect: "off",
    autoCapitalize: "off",
    spellCheck: false,
    name,
  } as const;
}
