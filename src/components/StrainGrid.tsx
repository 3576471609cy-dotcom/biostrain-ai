import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpDown,
  FilterX,
  Info,
  RotateCcw,
  SearchX,
  Sparkles,
  X,
} from 'lucide-react';
import { useMemo } from 'react';
import { STRAINS } from '../data/strains';
import { useAppStore, type SortMode } from '../store/useAppStore';
import { baselineRanking, combineFilters, rankStrains, sortRanked } from '../utils/matching';
import StrainCard from './StrainCard';

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'match', label: '匹配度' },
  { value: 'temp', label: '温度' },
  { value: 'difficulty', label: '难度' },
];

function SkeletonCard({ index }: { index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="glass-panel flex h-full flex-col rounded-2xl p-5"
    >
      <div className="flex items-center justify-between">
        <div className="skeleton-line h-5 w-20 rounded-full" />
        <div className="skeleton-line h-10 w-16 rounded-xl" />
      </div>
      <div className="skeleton-line mt-4 h-5 w-3/5" />
      <div className="skeleton-line mt-2 h-3 w-2/5" />
      <div className="mt-4 flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton-line h-5 w-14 rounded-md" />
        ))}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton-line h-12 rounded-xl" />
        ))}
      </div>
      <div className="skeleton-line mt-4 h-3 w-full" />
      <div className="skeleton-line mt-2 h-3 w-4/5" />
      <div className="mt-6 flex justify-end gap-2">
        <div className="skeleton-line h-7 w-16 rounded-lg" />
        <div className="skeleton-line h-7 w-16 rounded-lg" />
        <div className="skeleton-line h-7 w-16 rounded-lg" />
      </div>
    </motion.div>
  );
}

export default function StrainGrid() {
  const parsed = useAppStore((s) => s.parsed);
  const manual = useAppStore((s) => s.manual);
  const activeQuery = useAppStore((s) => s.activeQuery);
  const sort = useAppStore((s) => s.sort);
  const setSort = useAppStore((s) => s.setSort);
  const isAnswering = useAppStore((s) => s.isAnswering);
  const aiStatus = useAppStore((s) => s.aiStatus);
  const hasSearched = useAppStore((s) => s.hasSearched);
  const clearSearch = useAppStore((s) => s.clearSearch);
  const resetAll = useAppStore((s) => s.resetAll);

  const { list, isSearching, infeasible } = useMemo(() => {
    const combined = parsed ? combineFilters(parsed, manual) : null;
    const manualActive = Boolean(
      manual.gram.length ||
        manual.oxygen.length ||
        manual.biosafety.length ||
        manual.gras !== 'all' ||
        manual.geneticDifficulty.length ||
        manual.applications.length ||
        manual.category,
    );
    const searching = Boolean(activeQuery.trim() || manualActive);
    const ranked = combined && searching ? rankStrains(combined, activeQuery) : baselineRanking();
    return {
      list: sortRanked(ranked, sort),
      isSearching: searching,
      infeasible: Boolean(combined?.infeasible),
    };
  }, [parsed, manual, activeQuery, sort]);

  const showSkeleton = isAnswering && aiStatus !== 'generating' && aiStatus !== 'done';
  const chips = parsed?.explainTags ?? [];

  return (
    <section className="min-w-0">
      {/* 标题与排序 */}
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-xl font-semibold tracking-tight text-slate-50">菌株候选库</h2>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
              <span className="text-bio-300">{list.length}</span> / {STRAINS.length} 株
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {isSearching
              ? '已按你的条件进行硬性过滤与加权排序，匹配度为规则模拟结果'
              : '点击卡片查看完整档案，勾选 2–4 株可生成对比矩阵'}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <ArrowUpDown className="mr-0.5 h-3.5 w-3.5 text-slate-500" />
          <div className="glass-soft flex rounded-xl p-1">
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSort(opt.value)}
                className={`relative rounded-lg px-3 py-1.5 text-xs transition ${
                  sort === opt.value ? 'text-ink-950' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {sort === opt.value && (
                  <motion.span
                    layoutId="sort-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-bio-300 to-bio-400 shadow-[0_0_18px_-6px_rgba(34,211,238,0.8)]"
                  />
                )}
                <span className="relative font-medium">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 已解析条件条 */}
      {(hasSearched || chips.length > 0) && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-soft mb-4 flex flex-wrap items-center gap-2 rounded-xl px-3 py-2.5"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
            <Sparkles className="h-3 w-3 text-bio-400" />
            已解析条件
          </span>
          {chips.length > 0 ? (
            chips.map((chip, idx) => (
              <motion.span
                key={chip.key}
                initial={{ opacity: 0, y: 6, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: idx * 0.055, type: 'spring', stiffness: 360, damping: 24 }}
                className="inline-flex items-center gap-1 rounded-full border border-bio-400/25 bg-bio-400/[0.08] px-2.5 py-1 text-[11px] text-bio-100"
              >
                <span className="text-slate-400">{chip.label}</span>
                <span className="text-slate-600">=</span>
                <span className="font-medium text-bio-200">{chip.value}</span>
              </motion.span>
            ))
          ) : (
            <span className="text-[11px] text-slate-500">未识别到明确结构化条件，已转入语义关键词与能力评分检索</span>
          )}
          <button
            type="button"
            onClick={clearSearch}
            className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-slate-400 transition hover:bg-white/[0.06] hover:text-slate-100"
          >
            <X className="h-3 w-3" />
            清除搜索条件
          </button>
        </motion.div>
      )}

      {/* 内容区 */}
      {showSkeleton ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <SkeletonCard key={i} index={i} />
          ))}
        </div>
      ) : list.length > 0 ? (
        <>
          <motion.div layout className="grid gap-4 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {list.map((item, index) => (
                <StrainCard
                  key={item.strain.id}
                  item={item}
                  index={index}
                  isSearching={isSearching}
                  isTop={isSearching && index === 0 && item.matchScore >= 60}
                />
              ))}
            </AnimatePresence>
          </motion.div>
          {isSearching && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2.5 text-[11px] leading-relaxed text-slate-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-600" />
              <span>
                匹配度由“硬性条件通过（革兰氏 / 氧需求 / 安全 / 难度等）+ 应用与关键词命中 + 六维能力评分”加权得到，
                仅用于候选排序；具体参数与文献请以菌株档案和证据片段为准。
              </span>
            </div>
          )}
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center"
        >
          <div className="relative mb-5">
            <div className="absolute inset-0 rounded-full bg-bio-400/20 blur-2xl" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-slate-400">
              <SearchX className="h-7 w-7" />
            </div>
          </div>
          <h3 className="font-display text-lg font-semibold text-slate-100">没有符合条件的菌株</h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
            {infeasible
              ? '自然语言解析出的条件与左侧手动筛选存在冲突（例如革兰氏类型或氧需求不一致），请调整其中一侧。'
              : '当前条件组合较为严格，本地 10 株代表性菌株中没有完全命中的结果。可以尝试放宽氧需求、GRAS 或应用领域限制。'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-bio-400 to-tech-400 px-4 py-2 text-xs font-semibold text-ink-950 transition hover:brightness-110"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              重置全部条件
            </button>
            {activeQuery && (
              <button
                type="button"
                onClick={clearSearch}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-4 py-2 text-xs text-slate-300 transition hover:border-white/25 hover:text-white"
              >
                <FilterX className="h-3.5 w-3.5" />
                仅清除搜索
              </button>
            )}
          </div>
        </motion.div>
      )}
    </section>
  );
}
