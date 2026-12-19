import { motion } from 'framer-motion';
import { ArrowUp, BookOpen, ChevronDown, ChevronLeft, ChevronRight, Search, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import AnswerMarkdown from '../components/AnswerMarkdown';
import { getReference } from '../data/references';
import { STRAINS } from '../data/strains';
import { generateAnswerStream, parseNaturalLanguageQuery } from '../services/aiService';
import type { Citation, ExplainTag, RankedStrain } from '../types/strain';
import { rankStrains } from '../utils/matching';

interface AiSearchPageProps {
  initialQuery?: string;
  onOpenStrain: (id: string) => void;
  onBack: () => void;
  onOpenLineup: () => void;
}

type Phase = 'idle' | 'thinking' | 'streaming' | 'done';
type Stage = 'parse' | 'match' | 'write';

const EASE = [0.22, 1, 0.36, 1] as const;

const EXAMPLES = [
  '找一株 GRAS、耐低 pH 的酵母，用来分泌表达工业酶',
  '想找食品级、能口服递送的乳酸菌',
  '需要遗传操作容易、表达量高的大肠杆菌',
  '有没有能在光照下固定二氧化碳的底盘？',
  '能耐受有机溶剂、降解芳香族污染物的环境菌',
  '厌氧发酵产丁醇的工业菌株',
  '用甲醇诱导、高分泌外源蛋白的真核宿主',
  '工业规模产氨基酸的革兰氏阳性菌',
];

const STAGES: { key: Stage; label: string }[] = [
  { key: 'parse', label: '理解需求' },
  { key: 'match', label: '匹配菌株' },
  { key: 'write', label: '生成回答' },
];

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    let timer = 0;
    const abort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    if (signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    timer = window.setTimeout(() => {
      signal.removeEventListener('abort', abort);
      resolve();
    }, ms);
    signal.addEventListener('abort', abort, { once: true });
  });
}

export default function AiSearchPage({ initialQuery, onOpenStrain, onBack, onOpenLineup }: AiSearchPageProps) {
  const [input, setInput] = useState(initialQuery ?? '');
  const [phase, setPhase] = useState<Phase>('idle');
  const [stage, setStage] = useState<Stage>('parse');
  const [query, setQuery] = useState('');
  const [explainTags, setExplainTags] = useState<ExplainTag[]>([]);
  const [ranked, setRanked] = useState<RankedStrain[]>([]);
  const [answer, setAnswer] = useState('');
  const [citations, setCitations] = useState<Citation[]>([]);
  const [activeCitation, setActiveCitation] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const busy = phase === 'thinking' || phase === 'streaming';

  const runSearch = useCallback(async (raw: string) => {
    const q = raw.trim();
    if (!q) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setQuery(q);
    setInput(q);
    setError(null);
    setAnswer('');
    setCitations([]);
    setRanked([]);
    setExplainTags([]);
    setActiveCitation(null);
    setPhase('thinking');
    setStage('parse');

    try {
      const parsed = parseNaturalLanguageQuery(q);
      await wait(280, controller.signal);
      setStage('match');
      const results = rankStrains(parsed, q);
      setRanked(results);
      setExplainTags(parsed.explainTags ?? []);
      await wait(360, controller.signal);
      setStage('write');
      setPhase('streaming');
      const res = await generateAnswerStream(
        q,
        results,
        [],
        (token) => setAnswer((prev) => prev + token),
        controller.signal,
      );
      setCitations(res.citations);
      setPhase('done');
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setError('这次回答没有生成成功，请再试一次。');
      setPhase('done');
    }
  }, []);

  useEffect(() => {
    if (!initialQuery) return;
    void runSearch(initialQuery);
    return () => abortRef.current?.abort();
  }, [initialQuery, runSearch]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    void runSearch(input);
  };

  const handleCitation = (citation: Citation) => {
    setActiveCitation(citation.index);
    window.setTimeout(() => {
      document.getElementById(`cite-${citation.index}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  return (
    <div>
      {/* 局部吸顶导航 */}
      <div className="apple-glass sticky top-[45px] z-30 border-b border-black/[0.08]">
        <div className="mx-auto flex h-12 max-w-[1024px] items-center justify-between gap-3 px-5 md:px-8">
          <button
            type="button"
            onClick={onBack}
            className="apple-focus inline-flex shrink-0 items-center gap-0.5 rounded-sm text-[13px] font-medium text-[#0066cc] hover:underline"
          >
            <ChevronLeft className="h-4 w-4" />
            返回总览
          </button>
          <span className="text-[13px] font-semibold text-[#1d1d1f]">智能选型检索</span>
          <span className="apple-mono text-[11px] text-[#86868b]">{STRAINS.length} 株菌</span>
        </div>
      </div>

      <div className="mx-auto max-w-[1024px] px-5 pb-24 pt-12 md:px-8 md:pb-32 md:pt-16">
        {/* 抬头与搜索框 */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[#0071e3]/[0.08] px-3.5 py-1.5 text-[12px] font-medium text-[#0071e3]">
            <Sparkles className="h-3.5 w-3.5" />
            内置 {STRAINS.length} 株菌 · 本地规则匹配 · 离线可用
          </p>
          <h1 className="mx-auto mt-4 max-w-[760px] text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#1d1d1f] sm:text-[48px] md:text-[60px]">
            把需求说清楚，
            <br className="sm:hidden" />
            剩下的交给它。
          </h1>
          <p className="mx-auto mt-4 max-w-[560px] text-[16px] leading-relaxed text-[#6e6e73] md:text-[18px]">
            用一句日常的话描述你的实验或生产目标，系统会解析其中的条件，在全部菌株里打分排序，再给出带文献出处的推荐。
          </p>

          <form
            onSubmit={handleSubmit}
            className="apple-focus mx-auto mt-8 flex max-w-[720px] items-center gap-2 rounded-[26px] border border-black/[0.08] bg-white p-2 pl-5 shadow-[0_18px_50px_-28px_rgba(0,0,0,0.35)] transition-shadow focus-within:shadow-[0_22px_60px_-26px_rgba(0,113,227,0.45)] md:mt-10"
          >
            <Search className="h-[18px] w-[18px] shrink-0 text-[#86868b]" />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="例如：找一株耐低 pH、GRAS 的酵母，用来分泌表达工业酶"
              aria-label="输入选型需求"
              className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-[15px] text-[#1d1d1f] outline-none placeholder:text-[#86868b] md:text-[16px]"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="开始检索"
              className="apple-focus flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#0071e3] px-4 text-[14px] font-medium text-white transition hover:bg-[#0077ed] disabled:cursor-not-allowed disabled:opacity-40 md:px-5"
            >
              <span className="hidden sm:inline">{busy ? '检索中' : '开始检索'}</span>
              <ArrowUp className="h-4 w-4" />
            </button>
          </form>

          <div className="mx-auto mt-5 flex max-w-[760px] flex-wrap items-center justify-center gap-2">
            {EXAMPLES.slice(0, 6).map((example) => (
              <button
                key={example}
                type="button"
                disabled={busy}
                onClick={() => void runSearch(example)}
                className="apple-focus rounded-full bg-[#f5f5f7] px-3.5 py-1.5 text-[13px] text-[#1d1d1f]/75 transition hover:bg-[#ebebef] hover:text-[#1d1d1f] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {example}
              </button>
            ))}
          </div>
        </motion.div>

        {/* 处理进度 */}
        {busy && (
          <motion.div
            className="mt-10 flex items-center justify-center gap-2 sm:gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {STAGES.map((item, i) => {
              const currentIndex = STAGES.findIndex((s) => s.key === stage);
              const isDone = phase === 'streaming' ? item.key !== 'write' : i < currentIndex;
              const isActive = phase === 'thinking' ? item.key === stage : item.key === 'write';
              return (
                <div key={item.key} className="flex items-center gap-2 sm:gap-3">
                  <span
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors duration-300 ${
                      isActive
                        ? 'bg-[#0071e3] text-white'
                        : isDone
                          ? 'bg-[#34c759]/15 text-[#248a3d]'
                          : 'bg-[#f5f5f7] text-[#86868b]'
                    }`}
                  >
                    <span className="apple-mono text-[11px]">{String(i + 1).padStart(2, '0')}</span>
                    {item.label}
                  </span>
                  {i < STAGES.length - 1 && <span className="h-px w-4 bg-black/10 sm:w-7" />}
                </div>
              );
            })}
          </motion.div>
        )}

        {/* 回答区 */}
        {(phase === 'thinking' || phase === 'streaming' || phase === 'done') && (
          <motion.section
            className="mt-10"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-medium text-[#6e6e73]">你的需求</span>
              <span className="rounded-full bg-[#f5f5f7] px-3.5 py-1.5 text-[13px] text-[#1d1d1f]">{query}</span>
            </div>
            {explainTags.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="text-[13px] font-medium text-[#6e6e73]">识别到的条件</span>
                {explainTags.map((tag) => (
                  <span
                    key={tag.key}
                    className="rounded-full border border-[#0071e3]/15 bg-[#0071e3]/[0.06] px-3 py-1 text-[12px] text-[#0066cc]"
                  >
                    {tag.label}：{tag.value}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-5 rounded-[28px] bg-[#f5f5f7] p-6 md:p-8">
              <div className="mb-4 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0071e3] text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <span className="text-[15px] font-semibold text-[#1d1d1f]">选型解读</span>
                <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[11px] text-[#86868b]">本地规则生成</span>
                {phase === 'streaming' && <span className="text-[12px] text-[#86868b]">正在整理推荐与依据…</span>}
              </div>
              {error ? (
                <p className="text-[15px] text-[#c77700]">{error}</p>
              ) : (
                <AnswerMarkdown
                  content={answer}
                  citations={citations}
                  streaming={phase === 'streaming'}
                  onCitation={handleCitation}
                />
              )}
            </div>
          </motion.section>
        )}

        {/* 候选菌株 */}
        {phase === 'done' && ranked.length > 0 && (
          <motion.section
            className="mt-12"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-[#1d1d1f] md:text-[28px]">
                符合条件的菌株
                <span className="apple-mono ml-2 text-[15px] font-medium text-[#86868b]">{ranked.length} 株</span>
              </h2>
              <button
                type="button"
                onClick={onOpenLineup}
                className="apple-link apple-focus inline-flex items-center gap-0.5 rounded-sm text-[14px]"
              >
                查看全部菌株
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {ranked.slice(0, 6).map((item, i) => {
                const s = item.strain;
                return (
                  <motion.div
                    key={s.id}
                    className="flex flex-col rounded-[24px] border border-black/[0.06] bg-white p-5 transition-shadow duration-300 hover:shadow-[0_24px_50px_-30px_rgba(0,0,0,0.35)] md:p-6"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: i * 0.05, ease: EASE }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="apple-mono text-[11px] font-medium text-[#86868b]">
                          NO.{String(i + 1).padStart(2, '0')} · {s.category}
                        </p>
                        <h3 className="mt-1 text-[19px] font-semibold leading-snug tracking-[-0.01em] text-[#1d1d1f]">
                          {s.chineseName}
                        </h3>
                        <p className="mt-0.5 truncate text-[13px] italic text-[#86868b]">{s.latinName}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-[28px] font-semibold leading-none tracking-[-0.03em] text-[#0071e3]">
                          {item.matchScore}
                        </p>
                        <p className="mt-1 text-[11px] text-[#86868b]">匹配度</p>
                      </div>
                    </div>
                    <ul className="mt-3.5 space-y-1.5">
                      {(item.matchedReasons.length ? item.matchedReasons : ['符合当前检索条件']).slice(0, 2).map((reason) => (
                        <li key={reason} className="flex items-start gap-2 text-[13px] leading-relaxed text-[#1d1d1f]/75">
                          <span className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-[#0071e3]" />
                          <span className="min-w-0">{reason}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                      <span className="truncate text-[12px] text-[#86868b]">
                        {s.gram} · {s.oxygen} · {s.biosafety}
                        {s.gras ? ' · GRAS' : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenStrain(s.id)}
                        aria-label={`打开 ${s.chineseName} 档案`}
                        className="apple-focus inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#f5f5f7] px-3.5 py-1.5 text-[13px] font-medium text-[#0066cc] transition hover:bg-[#ebebef]"
                      >
                        查看档案
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
            {ranked.length > 6 && (
              <p className="mt-4 text-center text-[13px] text-[#86868b]">
                共 {ranked.length} 株符合条件，这里先展示匹配度最高的 6 株。
              </p>
            )}
          </motion.section>
        )}

        {phase === 'done' && ranked.length === 0 && !error && (
          <motion.p
            className="mt-10 rounded-[24px] bg-[#f5f5f7] px-6 py-5 text-center text-[14px] leading-relaxed text-[#6e6e73]"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            没有找到完全符合描述的组合，可以试着少写一个限定条件，或者换一种更宽泛的说法再试。
          </motion.p>
        )}

        {/* 证据与参考文献 */}
        {phase === 'done' && citations.length > 0 && (
          <motion.section
            className="mt-12"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <h2 className="flex items-center gap-2 text-[24px] font-semibold tracking-[-0.02em] text-[#1d1d1f] md:text-[28px]">
              <BookOpen className="h-5 w-5 text-[#0071e3]" />
              证据与出处
            </h2>
            <div className="mt-5 space-y-3">
              {citations.map((c) => {
                const ref = getReference(c.refId);
                const strain = c.strainId ? STRAINS.find((s) => s.id === c.strainId) : undefined;
                const active = activeCitation === c.index;
                return (
                  <article
                    key={`${c.index}-${c.refId}-${c.strainId ?? ''}`}
                    id={`cite-${c.index}`}
                    className={`rounded-[24px] border bg-white p-5 transition-all duration-300 md:p-6 ${
                      active ? 'border-[#0071e3]/45 shadow-[0_20px_50px_-30px_rgba(0,113,227,0.55)]' : 'border-black/[0.06]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-[#0071e3] px-1 text-[11px] font-semibold text-white">
                        {c.index}
                      </span>
                      {strain && (
                        <button
                          type="button"
                          onClick={() => onOpenStrain(strain.id)}
                          className="apple-focus rounded-sm text-[14px] font-medium text-[#0066cc] hover:underline"
                        >
                          {strain.chineseName}
                        </button>
                      )}
                      {c.field && (
                        <span className="rounded-full bg-[#f5f5f7] px-2.5 py-1 text-[12px] text-[#6e6e73]">{c.field}</span>
                      )}
                    </div>
                    {c.text && (
                      <p className="mt-3 text-[15px] leading-relaxed text-[#1d1d1f]/85">{c.text}</p>
                    )}
                    {ref && (
                      <div className="mt-4 border-t border-black/[0.07] pt-3">
                        <p className="text-[13px] leading-relaxed text-[#6e6e73]">
                          <span className="font-medium text-[#1d1d1f]">{ref.title}</span>
                          <span>
                            {' '}
                            · {ref.source} · {ref.year}
                          </span>
                          <span className="apple-mono ml-2 text-[11px] text-[#86868b]">{ref.id}</span>
                        </p>
                        <details className="apple-details mt-2">
                          <summary className="apple-focus inline-flex cursor-pointer list-none items-center gap-1 rounded-sm text-[13px] font-medium text-[#0066cc] hover:underline">
                            查看文献片段
                            <ChevronDown className="apple-chevron h-4 w-4 transition-transform duration-200" />
                          </summary>
                          <blockquote className="mt-2.5 rounded-2xl bg-[#f5f5f7] p-4 text-[14px] leading-relaxed text-[#4a4a4d]">
                            {ref.snippet}
                          </blockquote>
                        </details>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* 未检索时的说明 */}
        {phase === 'idle' && (
          <motion.div
            className="mx-auto mt-12 grid max-w-[820px] gap-4 sm:grid-cols-3"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12, ease: EASE }}
          >
            {[
              { title: '听懂条件', desc: '氧需求、革兰氏类型、安全等级、温度、pH、应用方向，都能从一句话里自动拆出来。' },
              { title: '算出排序', desc: '每株菌按条件命中程度打分，优势维度再加权，结果按匹配度从高到低排。' },
              { title: '给出依据', desc: '推荐里的每条关键结论都挂着文献角标，点一下就能跳到对应证据。' },
            ].map((card) => (
              <div key={card.title} className="rounded-[24px] bg-[#f5f5f7] p-6">
                <h3 className="text-[15px] font-semibold text-[#1d1d1f]">{card.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#6e6e73]">{card.desc}</p>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
