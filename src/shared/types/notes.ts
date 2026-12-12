export interface UpdateNoteInput {
  title: string;
  content: string;
}
export interface CreateNoteInput {
  projectID: string;
  title: string;
  content: string;
}
export interface RichTextNode {
  type: string;
  text?: string;
  attrs?: { level?: number; start?: number };
  content?: RichTextNode[];
  marks?: { type: string }[];
}

export function validateNoteContent(content: unknown): string {
  if (typeof content !== "string" || content.length > 1_000_000)
    throw new Error("Isi note tidak valid atau terlalu panjang.");
  let doc: RichTextNode;
  try {
    doc = JSON.parse(content);
  } catch {
    throw new Error("Format rich text tidak valid.");
  }
  const types = [
    "doc",
    "paragraph",
    "text",
    "heading",
    "bulletList",
    "orderedList",
    "listItem",
    "blockquote",
    "hardBreak",
    "codeBlock",
    "horizontalRule",
  ];
  let count = 0;
  let text = "";
  function visit(node: RichTextNode, depth: number) {
    if (
      !node ||
      typeof node !== "object" ||
      !types.includes(node.type) ||
      depth > 30 ||
      ++count > 10000
    )
      throw new Error("Dokumen rich text tidak valid.");
    if (node.type === "text") {
      if (typeof node.text !== "string") throw new Error("Teks tidak valid.");
      text += node.text;
    }
    if (node.type === "heading" && ![1, 2, 3].includes(node.attrs?.level ?? 0))
      throw new Error("Heading tidak valid.");
    if (
      node.marks !== undefined &&
      (!Array.isArray(node.marks) ||
        node.marks.some(
          (mark) =>
            !mark || !["bold", "italic", "strike", "code"].includes(mark.type),
        ))
    )
      throw new Error("Format teks tidak valid.");
    if (node.content !== undefined) {
      if (!Array.isArray(node.content)) throw new Error("Dokumen tidak valid.");
      node.content.forEach((child) => visit(child, depth + 1));
    }
  }
  if (doc?.type !== "doc") throw new Error("Dokumen tidak valid.");
  visit(doc, 0);
  if (!text.trim()) throw new Error("Isi note tidak boleh kosong.");
  return content;
}
