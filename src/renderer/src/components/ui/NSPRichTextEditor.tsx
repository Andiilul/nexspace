import { Box, Button, Flex, Stack } from "@chakra-ui/react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { colors } from "../../../../shared/palette";

export default function NSPRichTextEditor({
  onChange,
  disabled = false,
  initialContent,
}: {
  onChange: (content: string) => void;
  disabled?: boolean;
  initialContent?: string;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: false,
        underline: false,
      }),
    ],
    content: initialContent
      ? JSON.parse(initialContent)
      : { type: "doc", content: [{ type: "paragraph" }] },
    editable: !disabled,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-label": "Note content",
        "aria-multiline": "true",
        "data-selectable": "",
      },
    },
    onUpdate: ({ editor }) => onChange(JSON.stringify(editor.getJSON())),
  });
  useEditorState({ editor, selector: ({ editor }) => editor?.state });
  const tools = editor
    ? [
        {
          label: "Bold",
          text: "B",
          active: editor.isActive("bold"),
          run: () => editor.chain().focus().toggleBold().run(),
        },
        {
          label: "Italic",
          text: "I",
          active: editor.isActive("italic"),
          run: () => editor.chain().focus().toggleItalic().run(),
        },
        {
          label: "Strikethrough",
          text: "S",
          active: editor.isActive("strike"),
          run: () => editor.chain().focus().toggleStrike().run(),
        },
        {
          label: "Heading",
          text: "H2",
          active: editor.isActive("heading", { level: 2 }),
          run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
        },
        {
          label: "Bullet list",
          text: "• List",
          active: editor.isActive("bulletList"),
          run: () => editor.chain().focus().toggleBulletList().run(),
        },
        {
          label: "Numbered list",
          text: "1. List",
          active: editor.isActive("orderedList"),
          run: () => editor.chain().focus().toggleOrderedList().run(),
        },
        {
          label: "Quote",
          text: "Quote",
          active: editor.isActive("blockquote"),
          run: () => editor.chain().focus().toggleBlockquote().run(),
        },
        {
          label: "Code block",
          text: "</>",
          active: editor.isActive("codeBlock"),
          run: () => editor.chain().focus().toggleCodeBlock().run(),
        },
        {
          label: "Undo",
          text: "↶",
          active: false,
          run: () => editor.chain().focus().undo().run(),
        },
        {
          label: "Redo",
          text: "↷",
          active: false,
          run: () => editor.chain().focus().redo().run(),
        },
      ]
    : [];
  return (
    <Stack
      gap="0"
      borderWidth="1px"
      borderColor={colors.border}
      borderRadius="md"
      overflow="hidden"
      opacity={disabled ? 0.7 : 1}
    >
      <Flex
        gap="1"
        p="2"
        wrap="wrap"
        bg={colors.surfaceRaised}
        role="group"
        aria-label="Text formatting"
      >
        {tools.map((tool) => (
          <Button
            key={tool.label}
            size="xs"
            variant="ghost"
            disabled={disabled}
            title={tool.label}
            aria-label={tool.label}
            aria-pressed={tool.active}
            bg={tool.active ? colors.surfaceSelected : undefined}
            onClick={tool.run}
          >
            {tool.text}
          </Button>
        ))}
      </Flex>
      <Box
        pointerEvents={disabled ? "none" : undefined}
        css={{
          "& .tiptap": {
            padding: "16px",
            minHeight: "180px",
            maxHeight: "35vh",
            overflowY: "auto",
            outline: "none",
            userSelect: "text",
            lineHeight: "1.8",
          },
          "& .tiptap:focus": {
            outline: `2px solid ${colors.focus}`,
            outlineOffset: "-2px",
          },
          "& .tiptap ul": { listStyleType: "disc", paddingLeft: "24px" },
          "& .tiptap ol": { listStyleType: "decimal", paddingLeft: "24px" },
          "& .tiptap blockquote": {
            borderLeft: `3px solid ${colors.accent}`,
            paddingLeft: "12px",
          },
          "& .tiptap pre": {
            background: colors.canvas,
            padding: "12px",
            whiteSpace: "pre-wrap",
          },
        }}
      >
        <EditorContent editor={editor} />
      </Box>
    </Stack>
  );
}
