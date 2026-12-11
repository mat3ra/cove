import "@toast-ui/editor/dist/toastui-editor.css";
import "prismjs/themes/prism.css";
// eslint-disable-next-line import/no-unresolved
import "@toast-ui/editor-plugin-code-syntax-highlight/dist/toastui-editor-plugin-code-syntax-highlight.css";

import Editor from "@toast-ui/editor";
import Viewer from "@toast-ui/editor/dist/toastui-editor-viewer";
// eslint-disable-next-line import/no-unresolved
import { CustomHTMLRenderer, EditorPlugin } from "@toast-ui/editor/types/editor";
// @ts-ignore
import codeSyntaxHighlight from "@toast-ui/editor-plugin-code-syntax-highlight/dist/toastui-editor-plugin-code-syntax-highlight-all.js";
import katex from "katex";
import Prism from "prismjs";
import React, { useLayoutEffect, useRef } from "react";

import { ContentContainer, EditorContainer } from "./TextEditor.styled";

function katexPlugin() {
    const toHTMLRenderers: CustomHTMLRenderer = {
        math(node) {
            const html = katex.renderToString(node.literal || "", {
                throwOnError: false,
            });
            return [
                { type: "openTag", tagName: "div", outerNewLine: true },
                { type: "html", content: html },
                { type: "closeTag", tagName: "div", outerNewLine: true },
            ];
        },
    };

    return { toHTMLRenderers };
}

export interface TextEditorProps {
    onSave: (descriptionObject: { value: string }, description: string) => void;
    descriptionObject: { value: string };
    editable: boolean;
}

const plugins: EditorPlugin[] = [katexPlugin, [codeSyntaxHighlight, { highlighter: Prism }]];

function createEditor(
    element: HTMLElement,
    initialValue: string,
    onChange: (editor: Editor) => void,
) {
    const editor: Editor = new Editor({
        el: element,
        height: "100%",
        initialValue,
        placeholder: "Please enter text.",
        previewStyle: "tab",
        initialEditType: "markdown",
        useCommandShortcut: true,
        plugins,
        events: { change: () => onChange(editor) },
    });

    return editor;
}

function TextEditor({ onSave, descriptionObject, editable }: TextEditorProps) {
    const rootRef = useRef<HTMLDivElement>(null);
    const latestProps = useRef({ onSave, descriptionObject });
    latestProps.current = { onSave, descriptionObject };

    // A new instance only when `editable` toggles; the value is read at creation. A layout effect:
    // destroy() must run in the commit, before the toolbar's ResizeObserver reports the new layout,
    // or its throttled handler re-renders the destroyed toolbar (removeChild error).
    useLayoutEffect(() => {
        const element = rootRef.current;

        if (!element) {
            return undefined;
        }

        const value = latestProps.current.descriptionObject?.value;
        const instance = editable
            ? createEditor(element, value || "", (editor) => {
                  // @ts-ignore
                  const plainText = editor.preview.el.textContent;
                  latestProps.current.onSave({ value: editor.getMarkdown() }, plainText);
              })
            : new Viewer({ el: element, initialValue: value || "No description", plugins });

        return () => instance.destroy();
    }, [editable]);

    return (
        <EditorContainer id="editor">
            <ContentContainer isViewer={!editable}>
                <div ref={rootRef} />
            </ContentContainer>
        </EditorContainer>
    );
}

export default TextEditor;
