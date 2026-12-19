import { motion } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

/** RAG 步骤进度条：解析条件 → 匹配菌株库 → 重排 → 生成回答 */
export default function RagProgress() {
  const steps = useAppStore((s) => s.ragSteps);
  const aiStatus = useAppStore((s) => s.aiStatus);
  const hasSearched = useAppStore((s) => s.hasSearched);

  if (!hasSearched) return null;

  const doneCount = steps.filter((s) => s.status === 'done').length;
  const runningIndex = steps.findIndex((s) => s.status === 'running');
  const progress =
    runningIndex >= 0
      ? (doneCount + 0.45) / steps.length
      : doneCount / steps.length;
  const percent = Math.round(progress * 100);
  const allDone = doneCount === steps.length || aiStatus === 'done';

  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
          <span className={`h-1.5 w-1.5 rounded-full ${allDone ? 'bg-glow-400' : 'animate-pulse bg-bio-400'}`} />
          RAG Pipeline
        </span>
        <span className="num-mono text-[10px] text-slate-400">
          {allDone ? '检索完成' : `步骤 ${Math.min(doneCount + 1, steps.length)} / ${steps.length}`}
          <span className="ml-1.5 text-bio-300">{percent}%</span>
        </span>
      </div>

      {/* 进度条 */}
      <div className="mt-2 flex gap-1">
        {steps.map((step, idx) => {
          const filled = step.status === 'done' || step.status === 'running';
          return (
            <div key={step.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: filled ? '100%' : '0%' }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className={`h-full rounded-full ${
                  step.status === 'done'
                    ? 'bg-gradient-to-r from-bio-400 to-glow-400'
                    : 'animate-pulse bg-gradient-to-r from-bio-400/70 to-tech-400/70'
                }`}
                style={{ opacity: step.status === 'running' ? 0.75 : 1, transitionDelay: `${idx * 40}ms` }}
              />
            </div>
          );
        })}
      </div>

      {/* 步骤列表 */}
      <ol className="mt-3 space-y-2">
        {steps.map((step, idx) => {
          const isDone = step.status === 'done';
          const isRunning = step.status === 'running';
          return (
            <li key={step.id} className="flex items-start gap-2.5">
              <span className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                {isDone ? (
                  <motion.span
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex h-4 w-4 items-center justify-center rounded-full bg-glow-400/20 text-glow-300 ring-1 ring-glow-400/40"
                  >
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </motion.span>
                ) : isRunning ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-bio-300" />
                ) : (
                  <span className="h-2 w-2 rounded-full border border-slate-600 bg-transparent" />
                )}
                {idx < steps.length - 1 && (
                  <span
                    className={`absolute left-1/2 top-[18px] h-[14px] w-px -translate-x-1/2 ${
                      isDone ? 'bg-glow-400/30' : 'bg-white/[0.07]'
                    }`}
                  />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    className={`text-xs font-medium transition-colors ${
                      isRunning ? 'text-bio-100' : isDone ? 'text-slate-200' : 'text-slate-500'
                    }`}
                  >
                    {step.label}
                  </span>
                  {isRunning && (
                    <span className="font-mono text-[9px] uppercase tracking-wider text-bio-300/80">running</span>
                  )}
                </div>
                <p
                  className={`mt-0.5 text-[11px] leading-snug ${
                    isRunning ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {step.detail}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
