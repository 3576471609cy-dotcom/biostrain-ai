import type { ReactNode } from 'react';
import type { Citation } from '../types/strain';

interface AnswerMarkdownProps {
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
  return text.split(INLINE_RE).map((part, i) => {
    if (!part) return null;
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="font-semibold text-[#1d1d1f]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={key} className="italic text-[#6e6e73]">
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
            className="apple-focus mx-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#0071e3]/10 px-1 align-[1px] text-[11px] font-semibold leading-none text-[#0071e3] transition hover:bg-[#0071e3] hover:text-white"
          >
            {index}
          </button>
        );
      }
      return (
        <span key={key} className="apple-mono mx-0.5 text-[11px] text-[#86868b]">
          [{index}]
        </span>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

/** 浅色 Markdown 渲染：### 小节标题、列表、引用块、加粗 / 斜体与可点击的 [n] 证据角标 */
export default function AnswerMarkdown({ content, citations, streaming, onCitation }: AnswerMarkdownProps) {
  const blocks: ReactNode[] = [];
  let section = '';

  content.split('\n').forEach((rawLine, idx) => {
    const line = rawLine.replace(/\s+$/, '');
    const trimmed = line.trim();
    const key = `md-${idx}`;
    if (!trimmed) return;

    if (trimmed.startsWith('### ')) {
      section = trimmed.slice(4).trim();
      blocks.push(
        <h3 key={key} className="flex items-center gap-2 pt-3 text-[16px] font-semibold tracking-[-0.01em] text-[#1d1d1f] first:pt-0">
          <span className="h-4 w-[3px] rounded-full bg-[#0071e3]" />
          {renderInline(section, citations, onCitation, key)}
        </h3>,
      );
      return;
    }

    if (trimmed.startsWith('> ')) {
      blocks.push(
        <p key={key} className="rounded-2xl bg-[#f5f5f7] px-4 py-3 text-[13px] leading-relaxed text-[#6e6e73]">
          {renderInline(trimmed.slice(2), citations, onCitation, key)}
        </p>,
      );
      return;
    }

    const nested = line.match(/^\s{2,}-\s+(.*)$/);
    if (nested) {
      blocks.push(
        <div key={key} className="ml-5 flex items-start gap-2.5 text-[14px] leading-relaxed text-[#6e6e73]">
          <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[#c7c7cc]" />
          <span className="min-w-0 flex-1">{renderInline(nested[1], citations, onCitation, key)}</span>
        </div>,
      );
      return;
    }

    const numbered = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (numbered) {
      blocks.push(
        <div key={key} className="flex items-start gap-3 rounded-2xl bg-[#f5f5f7] px-4 py-3 text-[15px] leading-relaxed text-[#1d1d1f]">
          <span className="apple-mono mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0071e3] text-[11px] font-semibold text-white">
            {numbered[1]}
          </span>
          <span className="min-w-0 flex-1">{renderInline(numbered[2], citations, onCitation, key)}</span>
        </div>,
      );
      return;
    }

    const bullet = trimmed.match(/^-\s+(.*)$/);
    if (bullet) {
      const isRef = section === '参考来源';
      blocks.push(
        <div
          key={key}
          className={`flex items-start gap-2.5 leading-relaxed ${
            isRef ? 'text-[13px] text-[#86868b]' : 'text-[15px] text-[#1d1d1f]/85'
          }`}
        >
          <span className={`mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full ${isRef ? 'bg-[#c7c7cc]' : 'bg-[#0071e3]'}`} />
          <span className="min-w-0 flex-1">{renderInline(bullet[1], citations, onCitation, key)}</span>
        </div>,
      );
      return;
    }

    blocks.push(
      <p key={key} className="text-[15px] leading-[1.75] text-[#1d1d1f]/85">
        {renderInline(trimmed, citations, onCitation, key)}
      </p>,
    );
  });

  return (
    <div className="space-y-2.5">
      {blocks}
      {streaming && <span className="ml-0.5 inline-block h-[15px] w-[2px] animate-pulse bg-[#0071e3] align-[-2px]" aria-hidden />}
    </div>
  );
}
