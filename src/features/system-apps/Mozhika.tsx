import React from "react";
import { Editor, rootCtx, defaultValueCtx } from "@milkdown/core";
import { Milkdown, MilkdownProvider, useEditor, useInstance } from "@milkdown/react";
import { commonmark } from "@milkdown/preset-commonmark";
import { gfm } from "@milkdown/preset-gfm";
import { history } from "@milkdown/plugin-history";
import { listener, listenerCtx } from "@milkdown/plugin-listener";
import { callCommand } from "@milkdown/utils";
import { toggleStrongCommand, toggleEmphasisCommand, wrapInHeadingCommand, wrapInBulletListCommand, wrapInOrderedListCommand, wrapInBlockquoteCommand } from "@milkdown/preset-commonmark";
import { toggleStrikethroughCommand } from "@milkdown/preset-gfm";
import { useStore } from "~/shared/stores";

import { RiBold, RiItalic, RiStrikethrough, RiH1, RiH2, RiH3, RiListUnordered, RiListOrdered, RiDoubleQuotesL } from "react-icons/ri";

const Toolbar = () => {
  const [loading, getEditor] = useInstance();

  const action = (command: any, payload?: any) => {
    if (loading) return;
    const editor = getEditor();
    if (!editor) return;
    editor.action(callCommand(command.key, payload));
  };

  return (
    <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-200 dark:border-white/10 bg-[#f3f3f3] dark:bg-[#2d2d32] select-none">
      <button onClick={() => action(toggleStrongCommand)} className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-gray-800 dark:text-gray-200" title="Bold"><RiBold size={18} /></button>
      <button onClick={() => action(toggleEmphasisCommand)} className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-gray-800 dark:text-gray-200" title="Italic"><RiItalic size={18} /></button>
      <button onClick={() => action(toggleStrikethroughCommand)} className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-gray-800 dark:text-gray-200" title="Strikethrough"><RiStrikethrough size={18} /></button>
      <div className="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" />
      <button onClick={() => action(wrapInHeadingCommand, 1)} className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-gray-800 dark:text-gray-200" title="Heading 1"><RiH1 size={18} /></button>
      <button onClick={() => action(wrapInHeadingCommand, 2)} className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-gray-800 dark:text-gray-200" title="Heading 2"><RiH2 size={18} /></button>
      <button onClick={() => action(wrapInHeadingCommand, 3)} className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-gray-800 dark:text-gray-200" title="Heading 3"><RiH3 size={18} /></button>
      <div className="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" />
      <button onClick={() => action(wrapInBulletListCommand)} className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-gray-800 dark:text-gray-200" title="Bullet List"><RiListUnordered size={18} /></button>
      <button onClick={() => action(wrapInOrderedListCommand)} className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-gray-800 dark:text-gray-200" title="Ordered List"><RiListOrdered size={18} /></button>
      <button onClick={() => action(wrapInBlockquoteCommand)} className="p-1.5 rounded hover:bg-black/10 dark:hover:bg-white/10 text-gray-800 dark:text-gray-200" title="Quote"><RiDoubleQuotesL size={18} /></button>
    </div>
  );
};

const MilkdownEditor = () => {
  const { typoraMd, setTyporaMd } = useStore((state) => ({
    typoraMd: state.typoraMd,
    setTyporaMd: state.setTyporaMd
  }));

  useEditor((root) =>
    Editor.make()
      .config((ctx) => {
        ctx.set(rootCtx, root);
        ctx.set(defaultValueCtx, typoraMd);
        ctx
          .get(listenerCtx)
          .mounted((ctx) => {
            const wrapper = ctx.get(rootCtx) as HTMLDivElement;
            const editor = wrapper.querySelector(
              ".editor[role='textbox']"
            ) as HTMLDivElement;
            wrapper.onclick = () => editor?.focus();
          })
          .markdownUpdated((_, markdown) => setTyporaMd(markdown));

        root.className =
          "typora bg-white dark:bg-[#1a1c24] text-c-700 h-full overflow-y-auto px-4 py-2";
      })
      .use(listener)
      .use(commonmark)
      .use(gfm)
      .use(history)
  );

  return <Milkdown />;
};

export default function Mozhika() {
  return (
    <div className="notepad h-full w-full flex flex-col bg-white dark:bg-[#1a1c24] overflow-hidden rounded-lg">
      <div className="windowScreen flex flex-col h-full w-full" data-dock="true">
        <MilkdownProvider>
          {/* Toolbar Area */}
          <Toolbar />
          
          {/* Editor Area */}
          <div className="restWindow flex-1 relative overflow-hidden bg-white dark:bg-[#1a1c24]">
            <div className="w-full h-full absolute inset-0">
              <MilkdownEditor />
            </div>
          </div>
        </MilkdownProvider>
      </div>
    </div>
  );
}
