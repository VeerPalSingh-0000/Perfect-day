"use client";

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";

export interface JournalEditorHandle {
  focus: () => void;
  insertQuote: (initialText?: string) => void;
  insertBullet: () => void;
  insertTime: () => void;
  insertGratitude: () => void;
  insertDivider: () => void;
}

interface JournalEditorProps {
  entryId: string;
  initialContent: string;
  placeholder?: string;
  onChange: (value: string) => void;
}

/**
 * Populate editor DOM safely (no innerHTML injection) from stored text.
 * Supports:
 *  - `> quote text` and `“quote text”` -> italic serif <blockquote>
 *  - `---` -> <hr />
 *  - normal lines -> <p>
 */
function hydrateEditorDOM(root: HTMLElement, text: string) {
  root.replaceChildren();
  const normalized = text.replace(/\r\n/g, "\n");
  if (!normalized.trim()) {
    const p = document.createElement("p");
    p.appendChild(document.createElement("br"));
    root.appendChild(p);
    root.dataset.empty = "true";
    return;
  }

  const lines = normalized.split("\n");
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (trimmed === "---") {
      root.appendChild(document.createElement("hr"));
      continue;
    }

    const isMdQuote = rawLine.startsWith("> ");
    const isCurlyQuote =
      trimmed.startsWith("“") && trimmed.endsWith("”") && trimmed.length >= 2;

    if (isMdQuote || isCurlyQuote) {
      const bq = document.createElement("blockquote");
      const inner = isMdQuote
        ? rawLine.slice(2)
        : trimmed.slice(1, -1).trim();
      if (inner) {
        bq.textContent = inner;
      } else {
        bq.appendChild(document.createElement("br"));
      }
      root.appendChild(bq);
      continue;
    }

    const p = document.createElement("p");
    if (rawLine) {
      p.textContent = rawLine;
    } else {
      p.appendChild(document.createElement("br"));
    }
    root.appendChild(p);
  }

  root.dataset.empty = "false";
}

/** Serialize editor DOM back to clean plain text / markdown for Firestore & export. */
function serializeEditorDOM(root: HTMLElement): string {
  const blocks: string[] = [];

  root.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const val = node.textContent ?? "";
      if (val) blocks.push(val);
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    const tag = node.tagName.toLowerCase();

    if (tag === "hr") {
      blocks.push("---");
    } else if (tag === "blockquote") {
      const text = (node.innerText ?? node.textContent ?? "").replace(/\n+/g, " ").trim();
      blocks.push(text ? `> ${text}` : "> ");
    } else {
      const text = (node.innerText ?? node.textContent ?? "").replace(/\n$/, "");
      blocks.push(text);
    }
  });

  // Trim trailing empty placeholder line
  while (blocks.length > 0 && blocks[blocks.length - 1] === "") {
    blocks.pop();
  }
  return blocks.join("\n");
}

function placeCaretInside(el: HTMLElement, atStart = false) {
  const sel = window.getSelection();
  if (!sel) return;
  const range = document.createRange();
  if (el.firstChild && el.firstChild.nodeType === Node.TEXT_NODE) {
    const pos = atStart ? 0 : (el.firstChild.textContent?.length ?? 0);
    range.setStart(el.firstChild, pos);
  } else {
    range.setStart(el, 0);
  }
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}

function getCurrentBlock(root: HTMLElement): HTMLElement | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  let node: Node | null = sel.getRangeAt(0).startContainer;
  if (!root.contains(node)) return null;
  while (node && node.parentNode !== root) {
    node = node.parentNode;
  }
  return node instanceof HTMLElement ? node : null;
}

export const JournalEditor = forwardRef<JournalEditorHandle, JournalEditorProps>(
  function JournalEditor({ entryId, initialContent, placeholder, onChange }, ref) {
    const editorRef = useRef<HTMLDivElement | null>(null);
    const hydratedIdRef = useRef<string | null>(null);

    // Hydrate only when switching to a different entry (keeps caret stable while typing)
    useEffect(() => {
      const el = editorRef.current;
      if (!el) return;
      if (hydratedIdRef.current !== entryId) {
        hydratedIdRef.current = entryId;
        hydrateEditorDOM(el, initialContent);
      }
    }, [entryId, initialContent]);

    const emitChange = () => {
      const el = editorRef.current;
      if (!el) return;
      const serialized = serializeEditorDOM(el);
      el.dataset.empty = serialized.trim().length === 0 ? "true" : "false";
      onChange(serialized);
    };

    const insertBlockAtCursor = (node: HTMLElement, caretTarget?: HTMLElement) => {
      const root = editorRef.current;
      if (!root) return;
      root.focus();

      const current = getCurrentBlock(root);
      const isEmptyCurrent =
        current &&
        current.tagName.toLowerCase() === "p" &&
        !(current.textContent ?? "").trim();

      if (isEmptyCurrent && current) {
        root.replaceChild(node, current);
      } else if (current && current.nextSibling) {
        root.insertBefore(node, current.nextSibling);
      } else {
        root.appendChild(node);
      }

      placeCaretInside(caretTarget ?? node, false);
      emitChange();
    };

    useImperativeHandle(ref, () => ({
      focus: () => {
        editorRef.current?.focus();
      },
      insertQuote: (initialText?: string) => {
        const root = editorRef.current;
        if (!root) return;

        // If user selected text, convert it into an italic serif blockquote
        const sel = window.getSelection();
        const selectedText = sel && !sel.isCollapsed ? sel.toString().trim() : "";
        const quoteText = initialText?.trim() || selectedText;

        const bq = document.createElement("blockquote");
        if (quoteText) {
          bq.textContent = quoteText;
        } else {
          bq.appendChild(document.createElement("br"));
        }

        if (selectedText && sel && sel.rangeCount > 0 && root.contains(sel.anchorNode)) {
          sel.deleteFromDocument();
        }
        insertBlockAtCursor(bq);
      },
      insertBullet: () => {
        const p = document.createElement("p");
        p.textContent = "• ";
        insertBlockAtCursor(p);
      },
      insertTime: () => {
        const stamp = `[${new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}] `;
        const p = document.createElement("p");
        p.textContent = stamp;
        insertBlockAtCursor(p);
      },
      insertGratitude: () => {
        const root = editorRef.current;
        if (!root) return;
        const heading = document.createElement("p");
        heading.textContent = "Grateful for:";
        const first = document.createElement("p");
        first.textContent = "• ";
        const second = document.createElement("p");
        second.textContent = "• ";
        const third = document.createElement("p");
        third.textContent = "• ";

        const current = getCurrentBlock(root);
        const anchor = current?.nextSibling ?? null;
        [heading, first, second, third].forEach((n) => {
          if (anchor) root.insertBefore(n, anchor);
          else root.appendChild(n);
        });
        root.focus();
        placeCaretInside(first, false);
        emitChange();
      },
      insertDivider: () => {
        const root = editorRef.current;
        if (!root) return;
        const hr = document.createElement("hr");
        const p = document.createElement("p");
        p.appendChild(document.createElement("br"));
        const current = getCurrentBlock(root);
        if (current?.nextSibling) {
          root.insertBefore(hr, current.nextSibling);
          root.insertBefore(p, hr.nextSibling);
        } else {
          root.appendChild(hr);
          root.appendChild(p);
        }
        root.focus();
        placeCaretInside(p, true);
        emitChange();
      },
    }));

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      const root = editorRef.current;
      if (!root) return;

      if (e.key === "Enter" && !e.shiftKey) {
        const block = getCurrentBlock(root);
        if (!block) return;
        const tag = block.tagName.toLowerCase();

        // Exit quote block cleanly on Enter
        if (tag === "blockquote") {
          e.preventDefault();
          const p = document.createElement("p");
          p.appendChild(document.createElement("br"));
          if (block.nextSibling) {
            root.insertBefore(p, block.nextSibling);
          } else {
            root.appendChild(p);
          }
          // Remove quote if left empty
          if (!(block.textContent ?? "").trim()) {
            root.removeChild(block);
          }
          placeCaretInside(p, true);
          emitChange();
          return;
        }
      }

      // Convert empty blockquote back to paragraph on Backspace
      if (e.key === "Backspace") {
        const block = getCurrentBlock(root);
        if (
          block &&
          block.tagName.toLowerCase() === "blockquote" &&
          !(block.textContent ?? "").trim()
        ) {
          e.preventDefault();
          const p = document.createElement("p");
          p.appendChild(document.createElement("br"));
          root.replaceChild(p, block);
          placeCaretInside(p, true);
          emitChange();
        }
      }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
      e.preventDefault();
      const plain = e.clipboardData.getData("text/plain");
      document.execCommand("insertText", false, plain);
    };

    return (
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        spellCheck
        data-placeholder={placeholder}
        data-empty={initialContent.trim().length === 0 ? "true" : "false"}
        onInput={emitChange}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        className="journal-editor"
        aria-label="Journal entry editor"
      />
    );
  },
);
