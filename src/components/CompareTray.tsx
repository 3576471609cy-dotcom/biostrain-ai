import { AnimatePresence, motion } from 'framer-motion';
import { GitCompare, Trash2, X } from 'lucide-react';
import { useMemo } from 'react';
import { STRAINS } from '../data/strains';
import { useAppStore, MAX_COMPARE } from '../store/useAppStore';
import { SERIES_COLORS } from '../utils/ui';

export default function CompareTray() {
  const compareIds = useAppStore((s) => s.compareIds);
  const removeFromCompare = useAppStore((s) => s.removeFromCompare);
  const clearCompare = useAppStore((s) => s.clearCompare);
  const openCompare = useAppStore((s) => s.openCompare);

  const strains = useMemo(
    () =>
      compareIds
        .map((id) => STRAINS.find((s) => s.id === id))
        .filter((s): s is (typeof STRAINS)[number] => Boolean(s)),
    [compareIds],
  );

  const canCompare = strains.length >= 2;
  const remaining = 2 - strains.length;

  return (
    <AnimatePresence>
      {strains.length > 0 && (
        <motion.div
          key="compare-tray"
          initial={{ opacity: 0, y: 70, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 70, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 340, damping: 30 }}
          className="fixed inset-x-0 bottom-3 z-40 mx-auto w-[calc(100%-1.5rem)] max-w-3xl sm:bottom-5"
        >
          <div className="glass-panel relative flex flex-wrap items-center gap-2 rounded-2xl px-3 py-2.5 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.9),0_0_0_1px_rgba(34,211,238,0.1)] sm:gap-3 sm:px-4">
            <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-bio-400/60 to-transparent" />

            <div className="flex shrink-0 items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-bio-400/30 bg-bio-400/10 text-bio-300">
                <GitCompare className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <div className="text-xs font-semibold text-slate-100">对比栏</div>
                <div className="font-mono text-[10px] text-slate-500">
                  <span className="text-bio-300">{strains.length}</span> / {MAX_COMPARE} 株
                </div>
              </div>
            </div>

            <div className="no-scrollbar order-3 flex min-w-0 flex-1 basis-full items-center gap-1.5 overflow-x-auto sm:order-2 sm:basis-0">
              <AnimatePresence mode="popLayout">
                {strains.map((s, idx) => (
                  <motion.span
                    key={s.id}
                    layout
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] py-1 pl-2 pr-1 text-[11px] text-slate-200"
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length], boxShadow: `0 0 8px ${SERIES_COLORS[idx % SERIES_COLORS.length]}` }}
                    />
                    <span className="max-w-[120px] truncate">{s.chineseName}</span>
                    <button
                      type="button"
                      onClick={() => removeFromCompare(s.id)}
                      aria-label={`移除 ${s.chineseName}`}
                      className="flex h-4 w-4 items-center justify-center rounded-full text-slate-500 transition hover:bg-white/10 hover:text-slate-100"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </motion.span>
                ))}
              </AnimatePresence>
              {strains.length < MAX_COMPARE && (
                <span className="hidden shrink-0 items-center rounded-full border border-dashed border-white/10 px-2.5 py-1 text-[10.5px] text-slate-600 lg:inline-flex">
                  {canCompare ? `还可添加 ${MAX_COMPARE - strains.length} 株` : '再选 1 株即可对比'}
                </span>
              )}
            </div>

            <div className="order-2 ml-auto flex shrink-0 items-center gap-1.5 sm:order-3">
              <button
                type="button"
                onClick={clearCompare}
                title="清空对比栏"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-[11px] text-slate-400 transition hover:bg-white/[0.06] hover:text-slate-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">清空</span>
              </button>
              <button
                type="button"
                onClick={openCompare}
                disabled={!canCompare}
                title={canCompare ? '生成对比矩阵与雷达图' : '至少选择 2 株菌株'}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-bio-400 via-bio-300 to-tech-400 px-3.5 py-2 text-xs font-semibold text-ink-950 shadow-[0_8px_24px_-8px_rgba(34,211,238,0.75)] transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400 disabled:shadow-none sm:px-4"
              >
                <GitCompare className="h-3.5 w-3.5" />
                生成对比
                {!canCompare && remaining > 0 && (
                  <span className="font-mono text-[10px] opacity-80">· 还差 {remaining}</span>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
