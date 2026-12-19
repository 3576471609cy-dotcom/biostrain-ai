import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  FileSearch,
  Quote,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { resolveEvidence, useAppStore } from '../store/useAppStore';
import { CATEGORY_STYLE } from '../utils/ui';

/** 当前会话内的人工确认状态（纯前端） */
const confirmedKeys = new Set<string>();

export default function EvidenceDrawer() {
  const target = useAppStore((s) => s.evidenceTarget);
  const closeEvidence = useAppStore((s) => s.closeEvidence);
  const openStrain = useAppStore((s) => s.openStrain);

  const resolved = target ? resolveEvidence(target) : null;
  const key = target ? `${target.refId}|${target.strainId ?? ''}|${target.field ?? ''}` : '';
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    setConfirmed(key ? confirmedKeys.has(key) : false);
  }, [key]);

  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeEvidence();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [target, closeEvidence]);

  const toggleConfirm = () => {
    if (!key) return;
    if (confirmedKeys.has(key)) {
      confirmedKeys.delete(key);
      setConfirmed(false);
    } else {
      confirmedKeys.add(key);
      setConfirmed(true);
    }
  };

  return (
    <AnimatePresence>
      {target && resolved && (
        <>
          <motion.div
            key="evidence-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={closeEvidence}
            className="fixed inset-0 z-[70] bg-ink-950/60 backdrop-blur-sm"
          />
          <motion.aside
            key="evidence-drawer"
            initial={{ x: '104%' }}
            animate={{ x: 0 }}
            exit={{ x: '104%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 33, mass: 0.85 }}
            role="dialog"
            aria-label="证据溯源"
            className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-[460px] flex-col border-l border-white/10 bg-ink-900/95 shadow-[-30px_0_80px_-30px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
          >
            {/* 头部 */}
            <div className="relative overflow-hidden border-b border-white/[0.07] px-5 py-4">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(360px_160px_at_10%_0%,rgba(52,211,153,0.14),transparent_65%),radial-gradient(320px_160px_at_100%_10%,rgba(34,211,238,0.12),transparent_60%)]" />
              <div className="relative flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-glow-400/30 bg-glow-400/10 text-glow-300">
                    <FileSearch className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-sm font-semibold tracking-wide text-slate-50">证据溯源</h3>
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-500">
                      Evidence Grounding · HITL
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {target.citationIndex !== undefined && (
                    <span className="citation-mark !translate-y-0 !cursor-default">
                      {target.citationIndex}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={closeEvidence}
                    aria-label="关闭证据抽屉"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-400 transition hover:border-white/25 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {/* 所属菌株 */}
              {resolved.strain && (
                <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${CATEGORY_STYLE[resolved.strain.category]}`}
                        >
                          {resolved.strain.category}
                        </span>
                        <span className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                          {resolved.strain.strainCode}
                        </span>
                      </div>
                      <div className="mt-2 text-sm font-semibold text-slate-50">{resolved.strain.chineseName}</div>
                      <div className="mt-0.5 truncate text-[11px] italic text-slate-400">{resolved.strain.latinName}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        openStrain(resolved.strain!.id);
                        closeEvidence();
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-bio-400/25 bg-bio-400/10 px-2 py-1.5 text-[10.5px] text-bio-100 transition hover:border-bio-400/50 hover:bg-bio-400/20"
                    >
                      菌株档案
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              )}

              {/* 字段与证据 */}
              <div>
                <div className="panel-label mb-2">关联字段 · Field</div>
                <div className="flex items-center gap-2 rounded-xl border border-bio-400/25 bg-bio-400/[0.08] px-3 py-2.5">
                  <BadgeCheck className="h-4 w-4 shrink-0 text-bio-300" />
                  <span className="text-xs font-medium text-bio-100">{resolved.field}</span>
                </div>
              </div>

              <div>
                <div className="panel-label mb-2">证据片段 · Evidence</div>
                <div className="relative rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.05] to-white/[0.02] p-4">
                  <Quote className="absolute right-3 top-3 h-6 w-6 text-white/[0.06]" />
                  <p className="relative text-[13px] leading-relaxed text-slate-200">{resolved.text}</p>
                </div>
              </div>

              {/* 文献信息 */}
              {resolved.reference ? (
                <div>
                  <div className="panel-label mb-2">来源文献 · Reference</div>
                  <div className="rounded-2xl border border-tech-400/20 bg-gradient-to-br from-tech-400/[0.09] to-white/[0.02] p-4">
                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-tech-400/25 bg-tech-400/10 text-tech-300">
                        <BookOpen className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h4 className="text-[13px] font-semibold leading-snug text-slate-50">
                          {resolved.reference.title}
                        </h4>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {resolved.reference.source} · {resolved.reference.year}
                        </p>
                        <div className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-slate-400">
                          {resolved.reference.id}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 rounded-xl border border-white/[0.07] bg-ink-950/40 px-3 py-2.5">
                      <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">原文片段</div>
                      <p className="text-[11.5px] leading-relaxed text-slate-300">{resolved.reference.snippet}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-3 py-2.5 text-xs text-rose-200">
                  未找到编号为 {target.refId} 的参考文献。
                </div>
              )}

              {/* Human-in-the-loop 确认 */}
              <div
                className={`rounded-2xl border p-4 transition ${
                  confirmed
                    ? 'border-glow-400/35 bg-glow-400/[0.08]'
                    : 'border-white/[0.08] bg-white/[0.025]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200">
                    <ShieldCheck className={`h-4 w-4 ${confirmed ? 'text-glow-300' : 'text-slate-400'}`} />
                    Human-in-the-loop
                  </span>
                  {confirmed && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-glow-400/40 bg-glow-400/15 px-2 py-0.5 text-[10px] font-medium text-glow-200">
                      <Sparkles className="h-2.5 w-2.5" />
                      已人工确认
                    </span>
                  )}
                </div>
                <p className="mt-2 text-[11.5px] leading-relaxed text-slate-400">
                  请对照文献原文核对上述字段。确认状态仅保存在当前浏览器会话中，用于演示“AI 生成 + 人工复核”的闭环流程。
                </p>
                <button
                  type="button"
                  onClick={toggleConfirm}
                  className={`mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                    confirmed
                      ? 'border border-glow-400/40 bg-glow-400/10 text-glow-200 hover:bg-glow-400/15'
                      : 'bg-gradient-to-r from-glow-400 to-bio-400 text-ink-950 hover:brightness-110'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {confirmed ? '已确认该字段（点击取消确认）' : '确认该字段'}
                </button>
              </div>

              <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-slate-600">
                <Quote className="mt-0.5 h-3 w-3 shrink-0" />
                内置证据与文献为课程演示用的规范化整理文本，正式研究请核对原始文献、保藏中心条目与实验验证结果。
              </p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
