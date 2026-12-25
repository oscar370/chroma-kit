import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorView } from "@codemirror/view";
import { tags } from "@lezer/highlight";

const mix = (color: string, amount: number) =>
  `color-mix(in oklab, var(--color-${color}) ${amount}%, transparent)`;

const highlightStyle = HighlightStyle.define([
  { tag: [tags.keyword, tags.definitionKeyword, tags.modifier], color: "var(--color-primary)" },
  { tag: [tags.brace, tags.punctuation, tags.operator], color: mix("base-content", 70) },
  { tag: [tags.string, tags.number, tags.bool, tags.color], color: "var(--color-accent)" },
  { tag: [tags.propertyName, tags.attributeName], color: "var(--color-secondary)" },
  { tag: [tags.function(tags.variableName), tags.className], color: "var(--color-primary)" },
  { tag: tags.comment, color: mix("base-content", 60), fontStyle: "italic" },
]);

const appearance = EditorView.theme({
  "&": {
    height: "100%",
    color: "var(--color-base-content)",
    backgroundColor: "var(--color-base-100)",
  },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.5" },
  ".cm-content": { caretColor: "var(--color-base-content)" },
  ".cm-cursor": { borderLeftColor: "var(--color-base-content)" },
  ".cm-gutters": {
    color: mix("base-content", 60),
    backgroundColor: "var(--color-base-100)",
    border: "none",
  },
  ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: mix("base-content", 5) },
  "& > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground":
    { backgroundColor: mix("primary", 25) },
  ".cm-tooltip, .cm-panels": {
    color: "var(--color-base-content)",
    backgroundColor: "var(--color-base-200)",
    borderColor: "var(--color-base-300)",
  },
  ".cm-tooltip-autocomplete ul li[aria-selected]": {
    color: "var(--color-primary-content)",
    backgroundColor: "var(--color-primary)",
  },
});

export const editorTheme = [appearance, syntaxHighlighting(highlightStyle)];
