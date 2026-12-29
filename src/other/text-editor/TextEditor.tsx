import "katex/dist/katex.min.css";

import MDEditor from "@uiw/react-md-editor";
import { toText } from "hast-util-to-text";
import React, { useState } from "react";
import rehypeKatex from "rehype-katex";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { PluggableList, unified } from "unified";

import { ContentContainer, EditorContainer } from "./TextEditor.styled";

export interface TextEditorProps {
    onSave: (descriptionObject: { value: string }, description: string) => void;
    descriptionObject: { value: string };
    editable: boolean;
}

// `$` stays plain text, as in the former TOAST UI editor: math is a `$$` block. Its `$$math`
// opening fence parses as a `$$` fence with the meta "math", so stored descriptions keep rendering.
const mathOptions = { singleDollarTextMath: false };

// The preview renders raw HTML (rehype-raw), and descriptions are shown to other users.
// KaTeX reads the `math-inline` / `math-display` classes, which the default schema would drop.
const sanitizeSchema = {
    ...defaultSchema,
    attributes: {
        ...defaultSchema.attributes,
        code: [["className", /^language-./, "math-inline", "math-display"]],
    },
};

const previewOptions = {
    remarkPlugins: [[remarkMath, mathOptions]] as PluggableList,
    rehypePlugins: [[rehypeSanitize, sanitizeSchema], rehypeKatex] as PluggableList,
};

const plainTextProcessor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath, mathOptions)
    .use(remarkRehype);

/** The text of the rendered markdown, formulas as their TeX source. */
function toPlainText(markdown: string): string {
    return toText(plainTextProcessor.runSync(plainTextProcessor.parse(markdown)));
}

function TextEditor({ onSave, descriptionObject, editable }: TextEditorProps) {
    const [markdown, setMarkdown] = useState(descriptionObject?.value || "");

    const onChange = (value?: string) => {
        const nextMarkdown = value ?? "";
        setMarkdown(nextMarkdown);
        onSave({ value: nextMarkdown }, toPlainText(nextMarkdown));
    };

    return (
        <EditorContainer id="editor" data-color-mode="light">
            <ContentContainer isViewer={!editable}>
                {editable ? (
                    <MDEditor
                        value={markdown}
                        onChange={onChange}
                        preview="edit"
                        height="100%"
                        visibleDragbar={false}
                        previewOptions={previewOptions}
                        textareaProps={{ placeholder: "Please enter text." }}
                    />
                ) : (
                    <MDEditor.Markdown
                        source={descriptionObject?.value || "No description"}
                        remarkPlugins={previewOptions.remarkPlugins}
                        rehypePlugins={previewOptions.rehypePlugins}
                    />
                )}
            </ContentContainer>
        </EditorContainer>
    );
}

export default TextEditor;
