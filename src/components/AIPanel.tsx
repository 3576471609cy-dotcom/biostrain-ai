import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BrainCircuit,
  Check,
  Copy,
  CornerDownLeft,
  FileSearch,
  ListTree,
  Loader2,
  Send,
  Sparkles,
  Square,
  Trash2,
  TriangleAlert,
  Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import type { ChatMessage } from '../types/strain';
import { QUICK_EXAMPLES } from './HeroSearch';
import MarkdownAnswer from './MarkdownAnswer';
import RagProgress from './RagProgress';

const FOLLOW_UPS = [
  '这些菌株的主要缺点是什么？',
  '它们的培养条件分别是？',
  '遗传改造难度大吗？',
  '帮我对比一下排名前二的菌株',
];

function AssistantBubble({ message }: { message: ChatMessage }) {
  const openEvidence = useAppStore((s) => s.openEvidence);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-1.5"
    >
      <div className="flex items-center gap-1.5">
        <span className="flex h-5 w-5 items-center justify-center rounded-md border border-bio-400/30 bg-gradient-to-br from-bio-400/25 to-tech-400/20 text-bio-200">
          <Sparkles className="h-2.5 w-2.5" />
        </span>
        <span className="text-[11px] font-semibold tracking-wide text-slate-100">BioStrain AI</span>
        <span
          className={`rounded border px-1.5 py-px font-mono text-[9px] ${
            message.fromLLM
              ? 'border-tech-400/30 bg-tech-400/10 text-tech-300'
              : 'border-white/10 bg-white/[0.04] text-slate-400'
          }`}
        >
          {message.fromLLM ? '在线 LLM' : '本地模拟'}
        </span>
        {message.streaming ? (
          <span className="ml-auto inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-bio-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-bio-400" />
            generating
          </span>
        ) : (
          message.content && (
            <button
              type="button"
              onClick={handleCopy}
              className="ml-auto inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] text-slate-500 transition hover:bg-white/[0.06] hover:text-slate-200"
            >
              {copied ? <Check className="h-3 w-3 text-glow-300" /> : <Copy className="h-3 w-3" />}
              {copied ? '已复制' : '复制'}
            </button>
          )
        )}
      </div>

      <div className="rounded-2xl rounded-tl-md border border-white/[0.07] bg-gradient-to-b from-white/[0.045] to-white/[0.018] px-3.5 py-3">
        {message.content ? (
          <MarkdownAnswer
            content={message.content}
            citations={message.citations}
            streaming={message.streaming}
            onCitation={(c) =>
              openEvidence({
                refId: c.refId,
                strainId: c.strainId,
                field: c.field,
                text: c.text,
                citationIndex: c.index,
              })
            }
          />
        ) : (
          <div className="flex items-center gap-2 py-1.5 text-xs text-slate-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-bio-300" />
            <span>正在组织回答</span>
            <span className="inline-flex gap-1">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  animate={{ opacity: [0.25, 1, 0.25], y: [0, -2, 0] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                  className="h-1 w-1 rounded-full bg-bio-300"
                />
              ))}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function AIPanel() {
  const messages = useAppStore((s) => s.messages);
  const parsed = useAppStore((s) => s.parsed);
  const isAnswering = useAppStore((s) => s.isAnswering);
  const hasSearched = useAppStore((s) => s.hasSearched);
  const aiError = useAppStore((s) => s.aiError);
  const llmMode = useAppStore((s) => s.llmMode);
  const activeQuery = useAppStore((s) => s.activeQuery);
  const submitSearch = useAppStore((s) => s.submitSearch);
  const runFollowUp = useAppStore((s) => s.runFollowUp);
  const stopGenerating = useAppStore((s) => s.stopGenerating);
  const clearSearch = useAppStore((s) => s.clearSearch);

  const [followUp, setFollowUp] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, isAnswering]);

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = followUp.trim();
    if (!text || isAnswering) return;
    setFollowUp('');
    if (hasSearched) void runFollowUp(text);
    else void submitSearch(text);
  };

  const handleQuickPrompt = (prompt: string) => {
    if (isAnswering) return;
    void submitSearch(prompt);
  };

  const chips = parsed?.explainTags ?? [];
  const showFollowUps = hasSearched && !isAnswering && messages.length > 0;

  return (
    <aside className="lg:col-span-2 xl:col-span-1 xl:sticky xl:top-24 xl:self-start">
      <div className="glass-panel flex h-[76vh] min-h-[540px] flex-col overflow-hidden rounded-2xl xl:h-[calc(100vh-7.5rem)] xl:max-h-[900px] xl:min-h-[560px]">
        {/* 头部 */}
        <div className="relative flex items-center gap-2.5 px-4 py-3.5">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-bio-400/50 to-transparent" />
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-bio-400/30 bg-gradient-to-br from-bio-400/25 via-tech-400/15 to-transparent text-bio-200 shadow-[0_0_22px_-8px_rgba(34,211,238,0.8)]">
            <BrainCircuit className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border border-ink-900 bg-glow-400" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-display text-sm font-semibold tracking-wide text-slate-50">AI 选型助手</h3>
              <span className="rounded border border-tech-400/25 bg-tech-400/10 px-1.5 py-px font-mono text-[9px] uppercase tracking-wider text-tech-300">
                RAG
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-400">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-glow-400 opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-glow-400" />
              </span>
              <span className="truncate">
                {llmMode ? '在线 LLM 增强模式 · OpenAI-compatible' : 'AI 检索增强模式 · 本地知识库模拟'}
              </span>
            </div>
          </div>
          {hasSearched && (
            <button
              type="button"
              onClick={clearSearch}
              title="清空当前对话与搜索条件"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] text-slate-500 transition hover:border-white/20 hover:bg-white/[0.05] hover:text-slate-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="hairline" />

        {/* 可滚动内容 */}
        <div ref={scrollRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {!hasSearched ? (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex h-full flex-col"
            >
              {/* 欢迎视觉 */}
              <div className="relative mx-auto mt-2 flex h-28 w-28 items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-0 rounded-full border border-bio-400/20"
                >
                  <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bio-300 shadow-[0_0_12px_3px_rgba(34,211,238,0.6)]" />
                </motion.div>
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-3.5 rounded-full border border-dashed border-tech-400/25"
                >
                  <span className="absolute bottom-0 right-2 h-1 w-1 rounded-full bg-tech-300 shadow-[0_0_10px_2px_rgba(129,140,248,0.6)]" />
                </motion.div>
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-bio-400/20 via-tech-400/15 to-glow-400/10 shadow-glow-cyan">
                  <BrainCircuit className="h-7 w-7 text-bio-200" />
                  <span className="absolute inset-0 rounded-2xl bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.18),transparent_55%)]" />
                </div>
              </div>

              <div className="mt-4 text-center">
                <h4 className="font-display text-base font-semibold text-slate-50">描述需求，让 AI 完成选型推理</h4>
                <p className="mx-auto mt-1.5 max-w-[290px] text-xs leading-relaxed text-slate-400">
                  在本地知识库中解析条件、检索 10 株代表性菌株、计算匹配度，并流式生成带证据引用的建议。
                </p>
              </div>

              <div className="mt-4 space-y-1.5">
                {[
                  { icon: ListTree, title: '自然语言 → 结构化条件', desc: '革兰氏 / 氧需求 / GRAS / 应用领域' },
                  { icon: Zap, title: '规则检索 + 匹配度排序', desc: '硬性过滤 + 六维能力评分加权' },
                  { icon: FileSearch, title: '结论带 [n] 证据角标', desc: '点击角标即可溯源原文片段' },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex items-center gap-2.5 rounded-xl border border-white/[0.05] bg-white/[0.02] px-2.5 py-2">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-bio-300">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11.5px] font-medium text-slate-200">{title}</div>
                      <div className="text-[10.5px] text-slate-500">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4">
                <div className="panel-label mb-2">试试这样问</div>
                <div className="space-y-1.5">
                  {QUICK_EXAMPLES.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleQuickPrompt(prompt)}
                      disabled={isAnswering}
                      className="group flex w-full items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-left text-[11.5px] leading-snug text-slate-300 transition hover:border-bio-400/35 hover:bg-bio-400/[0.07] hover:text-bio-50 disabled:opacity-50"
                    >
                      <span>{prompt}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-bio-300" />
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <>
              <RagProgress />

              {/* 条件解析胶囊 */}
              {parsed && (
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
                      <Sparkles className="h-3 w-3 text-bio-400" />
                      条件解析
                    </span>
                    <span className="font-mono text-[9px] tracking-wider text-slate-600">NL → STRUCTURED</span>
                  </div>
                  {chips.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      <AnimatePresence>
                        {chips.map((chip, idx) => (
                          <motion.span
                            key={chip.key}
                            initial={{ opacity: 0, y: 8, scale: 0.85 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ delay: 0.08 + idx * 0.07, type: 'spring', stiffness: 380, damping: 22 }}
                            className="inline-flex max-w-full items-center gap-1 rounded-lg border border-bio-400/25 bg-bio-400/[0.08] px-2 py-1 text-[11px]"
                          >
                            <span className="shrink-0 text-slate-400">{chip.label}</span>
                            <span className="text-slate-600">=</span>
                            <span className="truncate font-medium text-bio-100">{chip.value}</span>
                          </motion.span>
                        ))}
                      </AnimatePresence>
                    </div>
                  ) : (
                    <p className="text-[11px] leading-relaxed text-slate-500">
                      未识别到明确的结构化条件，已使用整句关键词与能力评分进行检索排序。可以尝试加入“革兰氏阳性 / 好氧 / 食品级 / 产酶”等描述。
                    </p>
                  )}
                  {activeQuery && (
                    <div className="mt-2.5 border-t border-white/[0.05] pt-2 text-[10.5px] leading-relaxed text-slate-500">
                      原始问题：
                      <span className="text-slate-300">「{activeQuery}」</span>
                    </div>
                  )}
                </div>
              )}

              {/* 消息列表 */}
              <div className="space-y-4">
                {messages.map((message) =>
                  message.role === 'user' ? (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex justify-end"
                    >
                      <div className="max-w-[92%] rounded-2xl rounded-br-md border border-tech-400/25 bg-gradient-to-br from-tech-500/20 to-bio-500/10 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-slate-100">
                        {message.content}
                      </div>
                    </motion.div>
                  ) : (
                    <AssistantBubble key={message.id} message={message} />
                  ),
                )}
              </div>

              {aiError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-400/10 px-3 py-2.5 text-xs text-rose-200">
                  <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{aiError}</span>
                </div>
              )}

              {/* 追问建议 */}
              {showFollowUps && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap gap-1.5 pt-1">
                  {FOLLOW_UPS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void runFollowUp(q)}
                      className="rounded-full border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 text-[11px] text-slate-400 transition hover:border-tech-400/40 hover:bg-tech-400/10 hover:text-tech-100"
                    >
                      {q}
                    </button>
                  ))}
                </motion.div>
              )}
            </>
          )}
        </div>

        {/* 底部输入 */}
        <div className="border-t border-white/[0.07] bg-ink-900/40 px-3 pb-3 pt-2.5">
          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-2.5 py-1.5 transition focus-within:border-bio-400/50 focus-within:shadow-[0_0_0_1px_rgba(34,211,238,0.2),0_0_22px_-8px_rgba(34,211,238,0.6)]"
          >
            <input
              value={followUp}
              onChange={(e) => setFollowUp(e.target.value)}
              placeholder={hasSearched ? '继续追问，例如：这些菌株的主要缺点？' : '输入菌株需求，或先在上方搜索'}
              aria-label="向 AI 追问"
              className="min-w-0 flex-1 bg-transparent px-1 py-2 text-xs text-slate-100 outline-none placeholder:text-slate-500"
            />
            {isAnswering ? (
              <button
                type="button"
                onClick={stopGenerating}
                title="停止生成"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rose-400/40 bg-rose-400/15 text-rose-200 transition hover:bg-rose-400/25"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!followUp.trim()}
                title="发送"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-bio-400 to-tech-400 text-ink-950 transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:brightness-100"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            )}
          </form>
          <div className="mt-2 flex items-center justify-between gap-2 px-1 text-[10px] text-slate-600">
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft className="h-2.5 w-2.5" />
              Enter 发送 · 结果仅供选型参考，需核对原始资料与实验验证
            </span>
            {hasSearched && (
              <span className="hidden shrink-0 font-mono text-[9px] uppercase tracking-wider text-slate-600 sm:inline">
                {isAnswering ? 'streaming' : 'ready'}
              </span>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
