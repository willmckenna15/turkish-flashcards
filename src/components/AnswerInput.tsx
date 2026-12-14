import { forwardRef, type KeyboardEvent, type TextareaHTMLAttributes } from "react";
import { noAutocorrect } from "../lib/noAutocorrect";

type AnswerInputProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "value" | "onChange" | "rows" | "wrap"
> & {
  value: string;
  onValueChange: (value: string) => void;
};

// A one-line answer box that behaves like a text input (Enter submits the
// form, no line breaks) but is a <textarea> underneath. Chrome on Android
// pins its autofill strip (saved passwords, cards, addresses) above the
// keyboard for every <input> and ignores autocomplete="off" for it; it
// doesn't do that for a textarea.
export const AnswerInput = forwardRef<HTMLTextAreaElement, AnswerInputProps>(function AnswerInput(
  { value, onValueChange, onKeyDown, className = "", ...rest },
  ref
) {
  function submit(el: HTMLTextAreaElement) {
    el.form?.requestSubmit();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit(e.currentTarget);
      return;
    }
    onKeyDown?.(e);
  }

  return (
    <textarea
      ref={ref}
      {...noAutocorrect("answer-xyz")}
      rows={1}
      wrap="off"
      enterKeyHint="go"
      value={value}
      onChange={(e) => {
        const raw = e.target.value;
        // Some Android keyboards insert the line break without a usable
        // Enter keydown, so treat one arriving here as Enter too.
        if (/[\r\n]/.test(raw)) {
          onValueChange(raw.replace(/[\r\n]+/g, ""));
          submit(e.target);
          return;
        }
        onValueChange(raw);
      }}
      onKeyDown={handleKeyDown}
      className={`resize-none overflow-hidden whitespace-pre ${className}`}
      {...rest}
    />
  );
});
