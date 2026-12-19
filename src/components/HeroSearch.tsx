import { motion } from 'framer-motion';
import {
  ArrowRight,
  Dna,
  FlaskConical,
  Layers,
  Loader2,
  Search,
  ShieldCheck,
  Sparkles,
  WandSparkles,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { EVIDENCE_COUNT, FEATURE_DIMENSION_COUNT, SCHEMA_FIELDS } from '../data/schema';
import { STRAINS } from '../data/strains';
import { useAppStore } from '../store/useAppStore';
import type { StrainCategory } from '../types/strain';
import { CATEGORY_SHORT } from '../utils/ui';
import CountUp from './CountUp';

export const QUICK_EXAMPLES = [
  '革兰氏阳性、好氧、食品级安全、产酶的工业菌',
  '适合分泌表达外源蛋白的酵母',
  '产氨基酸的工业底盘菌',
  '遗传操作容易的重组蛋白表达菌',
];

const CATEGORY_ORDER: StrainCategory[] = [
  '原核模式菌',
  '工业底盘',
  '真核表达宿主',
  '食品级菌株',
  '环境工程菌',
];

export default function HeroSearch() {
  const queryInput = useAppStore((s) => s.queryInput);
  const setQueryInput = useAppStore((s) => s.setQueryInput);
  const submitSearch = useAppStore((s) => s.submitSearch);
  const isAnswering = useAppStore((s) => s.isAnswering);
  const activeCategory = useAppStore((s) => s.manual.category);
  const toggleManualOption = useAppStore((s) => s.toggleManualOption);
  const hasSearched = useAppStore((s) => s.hasSearched);
  const [focused, setFocused] = useState(false);

  const stats = useMemo(
    () => [
      { label: '已收录菌株', value: STRAINS.length, unit: '株', icon: Dna, tone: 'text-bio-300' },
      { label: '结构化字段', value: SCHEMA_FIELDS.length, unit: '项', icon: Layers, tone: 'text-tech-300' },
      { label: '证据条目', value: EVIDENCE_COUNT, unit: '条', icon: ShieldCheck, tone: 'text-glow-300' },
      { label: '能力评分维度', value: FEATURE_DIMENSION_COUNT, unit: '维', icon: FlaskConical, tone: 'text-amber-200' },
    ],
    [],
  );

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isAnswering) return;
    void submitSearch(queryInput);
    if (queryInput.trim()) {
      window.setTimeout(() => {
        document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 180);
    }
  };

  const handleExample = (example: string) => {
    if (isAnswering) return;
    setQueryInput(example);
    void submitSearch(example);
    window.setTimeout(() => {
      document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 180);
  };

  const activeCats = useMemo(() => {
    const present = new Set(STRAINS.map((s) => s.category));
    return CATEGORY_ORDER.filter((c) => present.has(c));
  }, []);

  return (
    <section className="relative mx-auto max-w-6xl px-1 pt-10 sm:pt-14 lg:pt-16">
      {/* 装饰性轨道环 */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-4 -z-10 hidden -translate-x-1/2 lg:block">
        <div className="animate-spin-slow relative h-[520px] w-[520px] rounded-full border border-bio-400/10">
          <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bio-400 shadow-[0_0_18px_4px_rgba(34,211,238,0.55)]" />
          <span className="absolute bottom-8 right-10 h-1.5 w-1.5 rounded-full bg-tech-400 shadow-[0_0_14px_3px_rgba(129,140,248,0.55)]" />
        </div>
        <div
          className="animate-spin-slow absolute left-1/2 top-1/2 h-[720px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.045]"
          style={{ animationDirection: 'reverse', animationDuration: '32s' }}
        >
          <span className="absolute right-16 top-24 h-1.5 w-1.5 rounded-full bg-glow-400 shadow-[0_0_14px_3px_rgba(52,211,153,0.5)]" />
        </div>
      </div>

      <div className="flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-bio-400 opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-bio-300" />
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-bio-200/90">
            Bioengineering Strain Intelligence
          </span>
          <span className="rounded-full border border-tech-400/30 bg-tech-400/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-tech-300">
            RAG
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 font-display text-[2rem] font-semibold leading-[1.16] tracking-tight text-slate-50 sm:text-5xl lg:text-[3.55rem]"
        >
          <span className="text-shimmer block">面向生物工程的</span>
          <span className="mt-1 block">
            <span className="text-gradient">菌株知识检索</span>
            <span className="mx-2 text-slate-500 sm:mx-3">与</span>
            <span className="text-gradient">AI 选型</span>
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.2 }}
          className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-[15px]"
        >
          用自然语言描述你的表达需求、培养条件与安全等级，BioStrain AI 从结构化菌株知识库中解析条件、匹配排序，
          并给出<span className="text-slate-200">带证据引用的选型建议</span>。
        </motion.p>
      </div>

      {/* 搜索区 */}
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto mt-9 max-w-3xl"
      >
        {/* 聚焦呼吸外圈 */}
        <motion.div
          aria-hidden
          animate={
            focused
              ? { opacity: [0.45, 1, 0.45], scale: [1, 1.012, 1] }
              : { opacity: 0, scale: 0.985 }
          }
          transition={
            focused
              ? { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.25 }
          }
          className="pointer-events-none absolute -inset-[3px] rounded-[22px] bg-[conic-gradient(from_120deg,rgba(34,211,238,0.75),rgba(129,140,248,0.65),rgba(52,211,153,0.7),rgba(34,211,238,0.75))] blur-[7px]"
        />

        <div
          className={`glass-panel relative flex items-center gap-2 rounded-[20px] p-2 transition-shadow duration-300 sm:gap-3 sm:p-2.5 ${
            focused ? 'shadow-glow-cyan' : 'hover:border-white/20'
          }`}
        >
          {focused && <div className="search-scan rounded-[20px]" />}
          <div className="ml-2 hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-bio-300 sm:flex">
            <Search className="h-5 w-5" />
          </div>
          <input
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="描述你的菌株需求，例如：革兰氏阳性、好氧、食品级安全、产酶的工业菌"
            aria-label="自然语言菌株需求搜索框"
            className="min-w-0 flex-1 bg-transparent px-2 py-3 text-[15px] text-slate-100 outline-none placeholder:text-slate-500 sm:px-1"
          />
          {queryInput && (
            <button
              type="button"
              onClick={() => setQueryInput('')}
              className="hidden rounded-lg px-2 py-1 text-xs text-slate-500 transition hover:text-slate-200 sm:block"
            >
              清空
            </button>
          )}
          <button
            type="submit"
            disabled={isAnswering}
            className="group relative inline-flex shrink-0 items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-bio-400 via-bio-300 to-tech-400 px-4 py-3 text-sm font-semibold text-ink-950 shadow-[0_8px_28px_-8px_rgba(34,211,238,0.8)] transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 sm:px-5"
          >
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            {isAnswering ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <WandSparkles className="h-4 w-4" />
            )}
            <span className="relative whitespace-nowrap">{isAnswering ? 'AI 解析中…' : 'AI 解析并推荐'}</span>
          </button>
        </div>

        {/* 快捷示例 */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span className="mr-1 hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500 sm:inline-flex">
            <Sparkles className="h-3 w-3 text-bio-400" />
            Try
          </span>
          {QUICK_EXAMPLES.map((example, idx) => (
            <motion.button
              key={example}
              type="button"
              onClick={() => handleExample(example)}
              disabled={isAnswering}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.42 + idx * 0.06 }}
              className="glass-soft group inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-slate-300 transition hover:border-bio-400/40 hover:bg-bio-400/10 hover:text-bio-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="h-1 w-1 rounded-full bg-bio-400/70 transition group-hover:shadow-[0_0_8px_2px_rgba(34,211,238,0.6)]" />
              {example}
              <ArrowRight className="h-3 w-3 -translate-x-0.5 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-70" />
            </motion.button>
          ))}
        </div>
      </motion.form>

      {/* 分类快捷胶囊 */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.42 }}
        className="mt-6 flex flex-wrap items-center justify-center gap-2"
      >
        <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">分类</span>
        <button
          type="button"
          onClick={() => activeCategory && toggleManualOption('category', activeCategory)}
          className={`rounded-full border px-3 py-1.5 text-xs transition ${
            activeCategory === null
              ? 'border-bio-400/50 bg-bio-400/15 text-bio-100 shadow-[0_0_18px_-6px_rgba(34,211,238,0.7)]'
              : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
          }`}
        >
          全部菌株
        </button>
        {activeCats.map((cat) => {
          const active = activeCategory === cat;
          const count = STRAINS.filter((s) => s.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => toggleManualOption('category', cat)}
              className={`group rounded-full border px-3 py-1.5 text-xs transition ${
                active
                  ? 'border-bio-400/50 bg-bio-400/15 text-bio-100 shadow-[0_0_18px_-6px_rgba(34,211,238,0.7)]'
                  : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
              }`}
            >
              {CATEGORY_SHORT[cat]}
              <span className={`ml-1.5 font-mono text-[10px] ${active ? 'text-bio-300' : 'text-slate-600'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </motion.div>

      {/* 统计条 */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.5 }}
        className="mx-auto mt-9 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {stats.map(({ label, value, unit, icon: Icon, tone }, idx) => (
          <div
            key={label}
            className="glass-soft group relative overflow-hidden rounded-2xl px-4 py-3.5 text-left transition hover:border-white/20 hover:bg-white/[0.045]"
          >
            <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-bio-400/[0.07] blur-xl transition group-hover:bg-bio-400/[0.14]" />
            <div className="flex items-center justify-between">
              <span className="text-[11px] tracking-wide text-slate-400">{label}</span>
              <Icon className={`h-3.5 w-3.5 ${tone}`} />
            </div>
            <div className="mt-1.5 flex items-baseline gap-1">
              <CountUp value={value} delay={650 + idx * 90} className="num-mono text-2xl font-semibold text-slate-50" />
              <span className="text-[11px] text-slate-500">{unit}</span>
            </div>
          </div>
        ))}
      </motion.div>

      {hasSearched && (
        <div className="mt-6 flex justify-center">
          <span className="rounded-full border border-white/[0.06] bg-white/[0.025] px-3 py-1 font-mono text-[10px] tracking-wider text-slate-500">
            LOCAL KNOWLEDGE BASE · OFFLINE READY · EVIDENCE-GROUNDED
          </span>
        </div>
      )}
    </section>
  );
}
