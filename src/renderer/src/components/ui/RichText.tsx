import { Fragment, type ReactNode } from "react";

type DocumentNode = {
  attrs?: { level?: number };
  type?: string;
  text?: string;
  content?: DocumentNode[];
  marks?: { type: string }[];
};

// Render supported document nodes as React elements, never raw HTML.
function render(node: DocumentNode, key: number): ReactNode {
  const children = Array.isArray(node.content)
    ? node.content.map(render)
    : null;
  switch (node.type) {
    case "text": {
      let text: ReactNode = node.text ?? "";
      for (const mark of node.marks ?? []) {
        if (mark.type === "bold") text = <strong>{text}</strong>;
        if (mark.type === "italic") text = <em>{text}</em>;
        if (mark.type === "strike") text = <s>{text}</s>;
        if (mark.type === "code") text = <code>{text}</code>;
      }
      return <Fragment key={key}>{text}</Fragment>;
    }
    case "heading":
      return node.attrs?.level === 1 ? (
        <h1 key={key}>{children}</h1>
      ) : node.attrs?.level === 3 ? (
        <h3 key={key}>{children}</h3>
      ) : (
        <h2 key={key}>{children}</h2>
      );
    case "codeBlock":
      return (
        <pre key={key}>
          <code>{children}</code>
        </pre>
      );
    case "horizontalRule":
      return <hr key={key} />;
    case "paragraph":
      return <p key={key}>{children}</p>;
    case "bulletList":
      return <ul key={key}>{children}</ul>;
    case "orderedList":
      return <ol key={key}>{children}</ol>;
    case "listItem":
      return <li key={key}>{children}</li>;
    case "blockquote":
      return <blockquote key={key}>{children}</blockquote>;
    case "hardBreak":
      return <br key={key} />;
    default:
      return <Fragment key={key}>{children}</Fragment>;
  }
}

export default function RichText({ content }: { content: string }) {
  try {
    const document: unknown = JSON.parse(content);
    if (!document || typeof document !== "object" || !("type" in document))
      return <p>Unsupported note format.</p>;
    return render(document as DocumentNode, 0);
  } catch {
    return <p>{content}</p>;
  }
}
