---
"@feitio/core": minor
"@feitio/vanilla": minor
"@feitio/astro": minor
"@feitio/react": minor
---

Six new components for writing and talking with an agent. RichTextEditor writes with a little form (bold, italic, lists, links) and keeps it as Markdown: the browser's own editable text with a small, tested Markdown model, no editor library; its tools are words, Ctrl or Cmd with B, I and K work, and pasting keeps only the forms it knows. RichTextView shows that Markdown for reading and nothing more. DiffView shows what changed between two versions line by line, with signs, hidden words for screen readers and folds that need no script. ChatThread is a log region that never pulls down someone reading above ("New messages" instead), keeps a failed message with Send again and says "Writing…" in words; ChatComposer sends with Enter, keeps the text until the page says it went, and keeps an unsent text across reloads; ProposalCard, only inside a chat, is accepted or refused right there and stays as a record. New entry points `@feitio/vanilla/text` (`richTexts`, `markdownHtml`, `diffLines`) and `@feitio/vanilla/chat` (`chats`).
