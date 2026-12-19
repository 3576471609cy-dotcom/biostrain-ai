import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  GitCompare,
  Info,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { STRAINS } from '../data/strains';
import { useAppStore } from '../store/useAppStore';
import type { Strain } from '../types/strain';
import {
  DIFFICULTY_STYLE,
  GRAM_STYLE,
  OXYGEN_STYLE,
  SERIES_COLORS,
} from '../utils/ui';
import RadarChart from './RadarChart';

interface CompareRow {
  key: string;
  label: string;
  text: (s: Strain) => string;
  render?: (s: Strain) => React.ReactNode;
}

function Chips({ items, tone = 'tech' }: { items: string[]; tone?: 'bio' | 'tech' }) {
  const cls =
    tone === 'bio'
      ? 'border-bio-400/20 bg-bio-400/[0.08] text-bio-100'
      : 'border-tech-400/20 bg-tech-400/[0.08] text-tech-100';
  return (
    <div className="flex flex-wrap gap-1">
      {items.map((item) => (
        <span key={item} className={`rounded-md border px-1.5 py-0.5 text-[11px] leading-snug ${cls}`}>
          {item}
        </span>
      ))}
    </div>
  );
}

function Bullets({ items, tone = 'slate' }: { items: string[]; tone?: 'slate' | 'glow' | 'amber' }) {
  const dot = tone === 'glow' ? 'bg-glow-400' : tone === 'amber' ? 'bg-amber-400' : 'bg-tech-400';
  return (
    <ul className="space-y-1">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-1.5 text-[11.5px] leading-relaxed text-slate-300">
          <span className={`mt-[7px] h-1 w-1 shrink-0 rounded-full ${dot}`} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

const ROWS: CompareRow[] = [
  {
    key: 'gram',
    label: '革兰氏 / 类型',
    text: (s) => (s.gram === '真菌' ? '真菌' : `革兰氏${s.gram}`),
    render: (s) => (
      <span className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] ${GRAM_STYLE[s.gram]}`}>
        {s.gram === '真菌' ? '真菌' : `革兰氏${s.gram}`}
      </span>
    ),
  },
  {
    key: 'oxygen',
    label: '氧需求',
    text: (s) => s.oxygen,
    render: (s) => (
      <span className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] ${OXYGEN_STYLE[s.oxygen]}`}>
        {s.oxygen}
      </span>
    ),
  },
  {
    key: 'temp',
    label: '最适温度',
    text: (s) => s.optimalTemp,
    render: (s) => <span className="num-mono text-xs text-slate-100">{s.optimalTemp}</span>,
  },
  {
    key: 'ph',
    label: '最适 pH',
    text: (s) => s.optimalPh,
    render: (s) => <span className="num-mono text-xs text-slate-100">{s.optimalPh}</span>,
  },
  {
    key: 'media',
    label: '常用培养基',
    text: (s) => s.media.join('、'),
    render: (s) => <Chips items={s.media} tone="tech" />,
  },
  {
    key: 'biosafety',
    label: '生物安全等级',
    text: (s) => s.biosafety,
    render: (s) => (
      <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-slate-200">
        {s.biosafety}
      </span>
    ),
  },
  {
    key: 'gras',
    label: 'GRAS 食品级',
    text: (s) => (s.gras ? '是' : '否'),
    render: (s) => (
      <span
        className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] ${
          s.gras
            ? 'border-glow-400/35 bg-glow-400/10 text-glow-300'
            : 'border-slate-500/30 bg-slate-500/10 text-slate-400'
        }`}
      >
        {s.gras ? '是 · GRAS' : '否 · 非 GRAS'}
      </span>
    ),
  },
  {
    key: 'difficulty',
    label: '遗传操作难度',
    text: (s) => s.geneticDifficulty,
    render: (s) => (
      <span className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] ${DIFFICULTY_STYLE[s.geneticDifficulty]}`}>
        {s.geneticDifficulty}
      </span>
    ),
  },
  {
    key: 'applications',
    label: '应用领域',
    text: (s) => s.applications.join('、'),
    render: (s) => <Chips items={s.applications} tone="bio" />,
  },
  {
    key: 'products',
    label: '代表产物',
    text: (s) => s.products.join('、'),
    render: (s) => <Bullets items={s.products} tone="slate" />,
  },
  {
    key: 'pros',
    label: '核心优势',
    text: (s) => s.pros.join('；'),
    render: (s) => <Bullets items={s.pros} tone="glow" />,
  },
  {
    key: 'cons',
    label: '主要局限',
    text: (s) => s.cons.join('；'),
    render: (s) => <Bullets items={s.cons} tone="amber" />,
  },
];

function buildMarkdown(strains: Strain[]): string {
  const header = `| 维度 | ${strains.map((s) => `${s.chineseName}（${s.strainCode}）`).join(' | ')} |`;
  const divider = `| --- | ${strains.map(() => '---').join(' | ')} |`;
  const body = ROWS.map((row) => `| ${row.label} | ${strains.map((s) => row.text(s).replace(/\|/g, '/')).join(' | ')} |`).join('\n');
  const scores = (Object.keys(strains[0].featureScores) as (keyof Strain['featureScores'])[])
    .map((key) => {
      const labels: Record<keyof Strain['featureScores'], string> = {
        expression: '表达能力',
        secretion: '分泌能力',
        robustness: '抗逆鲁棒',
        geneticTooling: '遗传工具',
        industrialMaturity: '工业成熟',
        foodSafety: '食品安全',
      };
      return `| ${labels[key]} | ${strains.map((s) => s.featureScores[key]).join(' | ')} |`;
    })
    .join('\n');

  return [
    '# BioStrain AI · 多菌株对比',
    '',
    `> 生成时间：${new Date().toLocaleString('zh-CN')} · 共 ${strains.length} 株菌株`,
    '',
    '## 参数对比',
    '',
    header,
    divider,
    body,
    '',
    '## 六维能力评分（0–100）',
    '',
    `| 能力维度 | ${strains.map((s) => s.chineseName).join(' | ')} |`,
    divider,
    scores,
    '',
    '## 引用说明',
    '',
    ...strains.map((s) => `- **${s.chineseName}**：${s.evidence.map((ev) => `[${ev.refId}] ${ev.field}`).join('；')}`),
    '',
    '> 结果仅供选型参考，需核对原始资料与实验验证。',
  ].join('\n');
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

export default function CompareModal() {
  const compareOpen = useAppStore((s) => s.compareOpen);
  const closeCompare = useAppStore((s) => s.closeCompare);
  const compareIds = useAppStore((s) => s.compareIds);
  const removeFromCompare = useAppStore((s) => s.removeFromCompare);
  const [copied, setCopied] = useState<'idle' | 'done' | 'fail'>('idle');
  const [exported, setExported] = useState(false);

  const strains = useMemo(
    () =>
      compareIds
        .map((id) => STRAINS.find((s) => s.id === id))
        .filter((s): s is Strain => Boolean(s)),
    [compareIds],
  );

  const visible = compareOpen && strains.length >= 2;

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCompare();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, closeCompare]);

  useEffect(() => {
    if (!visible) {
      setCopied('idle');
      setExported(false);
    }
  }, [visible]);

  const radarSeries = useMemo(
    () =>
      strains.map((s, i) => ({
        name: s.chineseName,
        scores: s.featureScores,
        color: SERIES_COLORS[i % SERIES_COLORS.length],
      })),
    [strains],
  );

  const diffFlags = useMemo(
    () => ROWS.map((row) => new Set(strains.map((s) => row.text(s))).size > 1),
    [strains],
  );

  const handleCopy = async () => {
    if (!strains.length) return;
    const ok = await copyText(buildMarkdown(strains));
    setCopied(ok ? 'done' : 'fail');
    window.setTimeout(() => setCopied('idle'), 1800);
  };

  const handleExport = () => {
    if (!strains.length) return;
    const md = buildMarkdown(strains);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `biostrain-compare-${strains.map((s) => s.strainCode).join('-')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExported(true);
    window.setTimeout(() => setExported(false), 1800);
  };

  const gridTemplateColumns = `168px repeat(${strains.length}, minmax(200px, 1fr))`;
  const diffCount = diffFlags.filter(Boolean).length;

  return (
    <AnimatePresence>
      {visible && (
        <>
          <motion.div
            key="compare-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeCompare}
            className="fixed inset-0 z-[60] bg-ink-950/75 backdrop-blur-md"
          />
          <motion.div
            key="compare-modal"
            initial={{ opacity: 0, y: 28, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            role="dialog"
            aria-modal="true"
            aria-label="多菌株对比矩阵"
            className="fixed inset-x-0 bottom-0 top-0 z-[60] m-auto flex h-fit max-h-[92vh] w-[calc(100%-1.5rem)] max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink-850/95 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.95)] backdrop-blur-2xl sm:w-[calc(100%-2.5rem)]"
            style={{ marginTop: 'max(1rem, 4vh)', marginBottom: 'max(1rem, 4vh)' }}
          >
            {/* 顶部装饰光 */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-[radial-gradient(520px_140px_at_20%_0%,rgba(34,211,238,0.16),transparent_65%),radial-gradient(420px_140px_at_85%_0%,rgba(129,140,248,0.16),transparent_65%)]" />

            {/* 头部 */}
            <div className="relative flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-bio-400/30 bg-gradient-to-br from-bio-400/25 to-tech-400/15 text-bio-200 shadow-[0_0_24px_-8px_rgba(34,211,238,0.8)]">
                  <GitCompare className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold tracking-tight text-slate-50">多菌株对比矩阵</h2>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                    <span>
                      已选 <span className="text-bio-300">{strains.length}</span> / 4 株
                    </span>
                    <span className="text-slate-700">·</span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-bio-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
                      {diffCount} 项差异呼吸高亮
                    </span>
                    <span className="text-slate-700">·</span>
                    <span>六维能力雷达对比</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeCompare}
                aria-label="关闭对比矩阵"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-400 transition hover:border-white/25 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 内容 */}
            <div className="relative min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5">
              {/* 雷达图 */}
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3 sm:p-4">
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-bio-300" />
                    <h3 className="text-xs font-semibold tracking-wide text-slate-200">六维能力雷达对比</h3>
                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-600">
                      Feature Scores · 0–100
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {strains.map((s, i) => (
                      <span key={s.id} className="inline-flex items-center gap-1.5 text-[10.5px] text-slate-400">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{
                            backgroundColor: SERIES_COLORS[i % SERIES_COLORS.length],
                            boxShadow: `0 0 8px ${SERIES_COLORS[i % SERIES_COLORS.length]}`,
                          }}
                        />
                        {s.chineseName}
                      </span>
                    ))}
                  </div>
                </div>
                <RadarChart series={radarSeries} height={330} />
              </div>

              {/* 参数矩阵 */}
              <div>
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
                  <h3 className="text-xs font-semibold tracking-wide text-slate-200">参数差异矩阵</h3>
                  <div className="flex items-center gap-3 text-[10.5px] text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-4 rounded-sm border border-bio-400/40 bg-bio-400/15" />
                      存在差异（呼吸高亮）
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Info className="h-3 w-3" />
                      横向滑动可查看全部菌株
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-white/[0.07] bg-white/[0.015]">
                  <div style={{ minWidth: 168 + strains.length * 200 }}>
                    {/* 表头：菌株 */}
                    <div className="grid border-b border-white/[0.08] bg-white/[0.025]" style={{ gridTemplateColumns }}>
                      <div className="sticky left-0 z-10 flex items-center bg-ink-850/95 px-4 py-3.5 backdrop-blur">
                        <span className="panel-label">对比维度</span>
                      </div>
                      {strains.map((s, i) => {
                        const color = SERIES_COLORS[i % SERIES_COLORS.length];
                        return (
                          <div key={s.id} className="relative border-l border-white/[0.06] px-4 py-3.5">
                            <span
                              className="absolute inset-x-0 top-0 h-[2px]"
                              style={{ background: `linear-gradient(90deg, ${color}, transparent)` }}
                            />
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className="h-2 w-2 shrink-0 rounded-full"
                                    style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
                                  />
                                  <h4 className="truncate text-[13px] font-semibold text-slate-50">{s.chineseName}</h4>
                                </div>
                                <p className="mt-1 truncate text-[10.5px] italic text-slate-500" title={s.latinName}>
                                  {s.latinName}
                                </p>
                                <span className="mt-1.5 inline-flex rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9.5px] text-slate-300">
                                  {s.strainCode}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFromCompare(s.id)}
                                title={`移除 ${s.chineseName}`}
                                aria-label={`移除 ${s.chineseName}`}
                                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] text-slate-500 transition hover:border-rose-400/40 hover:bg-rose-400/10 hover:text-rose-200"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* 数据行 */}
                    {ROWS.map((row, rowIdx) => {
                      const isDiff = diffFlags[rowIdx];
                      return (
                        <div key={row.key} className="grid" style={{ gridTemplateColumns }}>
                          <div className="sticky left-0 z-10 flex items-center gap-1.5 border-b border-white/[0.05] bg-ink-850/95 px-4 py-3 backdrop-blur">
                            <span className="text-[11.5px] font-medium text-slate-300">{row.label}</span>
                            {isDiff && (
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-bio-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
                            )}
                          </div>
                          {strains.map((s) => (
                            <motion.div
                              key={`${row.key}-${s.id}`}
                              animate={
                                isDiff
                                  ? {
                                      backgroundColor: [
                                        'rgba(34,211,238,0.045)',
                                        'rgba(34,211,238,0.15)',
                                        'rgba(34,211,238,0.045)',
                                      ],
                                    }
                                  : undefined
                              }
                              transition={
                                isDiff
                                  ? {
                                      duration: 2.4,
                                      repeat: Infinity,
                                      ease: 'easeInOut',
                                      delay: (rowIdx % 6) * 0.14,
                                    }
                                  : undefined
                              }
                              style={{
                                backgroundColor: isDiff ? undefined : 'rgba(255,255,255,0.012)',
                                boxShadow: isDiff ? 'inset 0 0 0 1px rgba(34,211,238,0.10)' : undefined,
                              }}
                              className="flex items-center border-b border-l border-white/[0.05] px-4 py-3"
                            >
                              <div className="min-w-0">
                                {row.render ? row.render(s) : <span className="text-xs text-slate-200">{row.text(s)}</span>}
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <p className="px-1 text-[10.5px] leading-relaxed text-slate-600">
                差异高亮基于菌株字段文本是否一致自动判断；能力评分为教学演示用相对评分，不代表绝对性能排序。结果仅供选型参考，需核对原始资料与实验验证。
              </p>
            </div>

            {/* 底部操作 */}
            <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] bg-ink-900/60 px-5 py-3.5">
              <div className="text-[11px] text-slate-500">
                对比包含 <span className="text-slate-300">{diffCount}</span> 项差异字段 ·{' '}
                <span className="text-slate-300">{strains.reduce((sum, s) => sum + s.evidence.length, 0)}</span> 条证据可溯源
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={closeCompare}
                  className="rounded-xl border border-white/10 px-4 py-2 text-xs text-slate-300 transition hover:border-white/25 hover:text-white"
                >
                  关闭
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-medium transition ${
                    copied === 'done'
                      ? 'border-glow-400/45 bg-glow-400/15 text-glow-200'
                      : 'border-white/10 bg-white/[0.04] text-slate-200 hover:border-bio-400/40 hover:bg-bio-400/10 hover:text-bio-100'
                  }`}
                >
                  {copied === 'done' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied === 'done' ? '已复制 Markdown' : copied === 'fail' ? '复制失败，请重试' : '复制对比文本'}
                </button>
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-bio-400 via-bio-300 to-tech-400 px-4 py-2 text-xs font-semibold text-ink-950 shadow-[0_8px_24px_-8px_rgba(34,211,238,0.75)] transition hover:brightness-110 active:scale-[0.98]"
                >
                  {exported ? <Check className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
                  {exported ? '已导出 .md' : '导出对比文本'}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
