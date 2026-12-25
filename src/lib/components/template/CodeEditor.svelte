<script lang="ts">
  import { completePath } from "#lib/template/completion";
  import { CUSTOM_FILTERS } from "#lib/template/render";
  import type { Theme } from "#lib/theme/generate";
  import { liquid } from "@codemirror/lang-liquid";
  import { LanguageDescription, type LanguageSupport } from "@codemirror/language";
  import { languages } from "@codemirror/language-data";
  import { setDiagnostics, type Diagnostic } from "@codemirror/lint";
  import { Annotation, Compartment, EditorState, type Extension } from "@codemirror/state";
  import { basicSetup, EditorView } from "codemirror";
  import { untrack } from "svelte";
  import type { Attachment } from "svelte/attachments";
  import { editorTheme } from "./editor-theme";

  type Props = {
    value: string;
    /** Name in CodeMirror's language catalog. */
    language: string;
    ariaLabel: string;
    /** Enables Liquid and completes its colors. */
    theme?: Theme;
    readonly?: boolean;
    error?: { message: string; line?: number };
    describedBy?: string;
    onchange?: (value: string) => void;
  };

  let {
    value,
    language,
    ariaLabel,
    theme,
    readonly = false,
    error,
    describedBy,
    onchange,
  }: Props = $props();

  const external = Annotation.define<boolean>();
  const languageSlot = new Compartment();

  let view = $state.raw<EditorView>();

  function languageExtension(base?: LanguageSupport): Extension {
    if (!theme) return base ?? [];

    const colors = theme;
    return liquid({
      base,
      variables: completePath(colors, []).map((label) => ({ label, type: "variable" })),
      properties: (path) =>
        completePath(colors, path).map((label) => ({ label, type: "property" })),
      filters: CUSTOM_FILTERS.map((label) => ({ label, type: "function" })),
    });
  }

  function diagnostics(state: EditorState): Diagnostic[] {
    if (!error?.line || error.line > state.doc.lines) return [];

    const { from, to } = state.doc.line(error.line);
    return [{ from, to, severity: "error", message: error.message }];
  }

  const editor: Attachment<HTMLElement> = (parent) => {
    const created = untrack(
      () =>
        new EditorView({
          parent,
          doc: value,
          extensions: [
            basicSetup,
            editorTheme,
            languageSlot.of(languageExtension()),
            EditorState.readOnly.of(readonly),
            EditorView.contentAttributes.of(() => ({
              "aria-label": ariaLabel,
              "aria-readonly": String(readonly),
              "aria-invalid": String(error !== undefined),
              ...(describedBy && { "aria-describedby": describedBy }),
            })),
            EditorView.updateListener.of((update) => {
              const isExternal = update.transactions.some((tr) => tr.annotation(external));
              if (update.docChanged && !isExternal) onchange?.(update.state.doc.toString());
            }),
          ],
        })
    );
    view = created;

    return () => {
      created.destroy();
      view = undefined;
    };
  };

  $effect(() => {
    if (!view || view.state.doc.eq(view.state.toText(value))) return;
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: value },
      annotations: external.of(true),
    });
  });

  $effect(() => {
    if (view) view.dispatch(setDiagnostics(view.state, diagnostics(view.state)));
  });

  $effect(() => {
    const target = view;
    const description = LanguageDescription.matchLanguageName(languages, language, false);
    if (!target || !description) return;

    let cancelled = false;
    description.load().then(
      (support) => {
        if (cancelled) return;
        target.dispatch({ effects: languageSlot.reconfigure(languageExtension(support)) });
      },
      () => {
        // The text stays editable without its language's highlighting.
      }
    );
    return () => {
      cancelled = true;
    };
  });
</script>

<div
  {@attach editor}
  class="min-h-0 grow overflow-hidden rounded-field border border-base-content/20 text-sm focus-within:outline-2 focus-within:outline-offset-2"
></div>
