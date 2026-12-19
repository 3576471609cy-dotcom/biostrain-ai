import { Quote } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Citation } from '../types/strain';

interface MarkdownAnswerProps {
  content: string;
  citations?: Citation[];
  streaming?: boolean;
  onCitation: (citation: Citation) => void;
}

const INLINE_RE = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[\d+\])/g;

function renderInline(
  text: string,
  citations: Citation[] | undefined,
  onCitation: (citation: Citation) => void,
  keyPrefix: string,
): ReactNode[] {
  const parts = text.split(INLINE_RE);
  return parts.map((part, i) => {
    if (!part) return null;
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="font-semibold text-slate-50">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={key} className="italic text-slate-300/90">
          {part.slice(1, -1)}
        </em>
      );
    }
    const match = part.match(/^\[(\d+)\]$/);
    if (match) {
      const index = Number(match[1]);
      const citation = citations?.find((c) => c.index === index);
      if (citation) {
        return (
          <button
            key={key}
            type="button"
            onClick={() => onCitation(citation)}
            title={`查看证据 [${index}]`}
            aria-label={`查看证据 ${index}`}
            className="citation-mark"
          >
            {index}
          </button>
        );
      }
      return (
        <span key={key} className="mx-0.5 font-mono text-[10px] text-slate-500">
          [{index}]
        </span>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

/** 轻量 Markdown 渲染器：支持 ### 标题、列表、引用块、加粗、斜体与 [n] 证据角标 */
export default function MarkdownAnswer({ content, citations, streaming, onCitation }: MarkdownAnswerProps) {
  const lines = content.split('\n');
  const blocks: ReactNode[] = [];
  let section = '';

  lines.forEach((rawLine, idx) => {
    const line = rawLine.replace(/\s+$/, '');
    const trimmed = line.trim();
    const key = `line-${idx}`;

    if (!trimmed) return;

    if (trimmed.startsWith('### ')) {
      section = trimmed.slice(4).trim();
      blocks.push(
        <h3 key={key} className="flex items-center gap-2 pt-1.5 text-[13px] font-semibold tracking-wide text-slate-50">
          <span className="h-3.5 w-0.5 rounded-full bg-gradient-to-b from-bio-400 to-tech-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]" />
          {renderInline(section, citations, onCitation, key)}
        </h3>,
      );
      return;
    }

    if (trimmed.startsWith('> ')) {
      blocks.push(
        <div
          key={key}
          className="flex items-start gap-2 rounded-r-lg border-l-2 border-amber-400/50 bg-amber-400/[0.06] px-2.5 py-2 text-[11px] leading-relaxed text-amber-100/80"
        >
          <Quote className="mt-0.5 h-3 w-3 shrink-0 text-amber-300/70" />
          <span>{renderInline(trimmed.slice(2), citations, onCitation, key)}</span>
        </div>,
      );
      return;
    }

    // 二级缩进的无序列表项
    const nested = line.match(/^\s{2,}-\s+(.*)$/);
    if (nested) {
      blocks.push(
        <div key={key} className="ml-5 flex items-start gap-2 text-[11.5px] leading-relaxed text-slate-400">
          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-slate-600" />
          <span>{renderInline(nested[1], citations, onCitation, key)}</span>
        </div>,
      );
      return;
    }

    // 有序列表项（推荐卡片）
    const numbered = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (numbered) {
      blocks.push(
        <div
          key={key}
          className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.025] px-2.5 py-2 text-[12.5px] leading-relaxed text-slate-300"
        >
          <span className="num-mono mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-md border border-bio-400/30 bg-bio-400/10 text-[10px] font-semibold text-bio-300">
            {numbered[1]}
          </span>
          <span className="min-w-0 flex-1">{renderInline(numbered[2], citations, onCitation, key)}</span>
        </div>,
      );
      return;
    }

    // 无序列表项
    const bullet = trimmed.match(/^-\s+(.*)$/);
    if (bullet) {
      const isRef = section === '参考来源';
      blocks.push(
        <div
          key={key}
          className={`flex items-start gap-2 leading-relaxed ${
            isRef ? 'text-[11px] text-slate-500' : 'text-[12.5px] text-slate-300'
          }`}
        >
          <span
            className={`mt-[7px] h-1 w-1 shrink-0 rounded-full ${
              isRef ? 'bg-slate-600' : 'bg-bio-400/80 shadow-[0_0_6px_rgba(34,211,238,0.7)]'
            }`}
          />
          <span className="min-w-0 flex-1">{renderInline(bullet[1], citations, onCitation, key)}</span>
        </div>,
      );
      return;
    }

    blocks.push(
      <p key={key} className="text-[12.5px] leading-relaxed text-slate-300">
        {renderInline(trimmed, citations, onCitation, key)}
      </p>,
    );
  });

  return (
    <div className="space-y-2">
      {blocks}
      {streaming && <span className="stream-caret" aria-hidden />}
    </div>
  );
}
