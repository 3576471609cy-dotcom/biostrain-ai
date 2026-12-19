import { Check, ChevronDown, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { APPLICATION_TAGS, STRAINS } from '../data/strains';
import { useAppStore } from '../store/useAppStore';
import type { GeneticDifficulty, GramType, OxygenType, BiosafetyLevel } from '../types/strain';

const GRAM_OPTIONS: GramType[] = ['阴性', '阳性', '真菌'];
const OXYGEN_OPTIONS: OxygenType[] = ['好氧', '兼性厌氧', '厌氧'];
const BSL_OPTIONS: BiosafetyLevel[] = ['BSL-1', 'BSL-2'];
const DIFFICULTY_OPTIONS: GeneticDifficulty[] = ['易', '中', '难'];

function FilterGroup({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <h4 className="text-xs font-medium tracking-wide text-slate-300">{title}</h4>
        {hint && <span className="font-mono text-[10px] text-slate-600">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function OptionChip({
  label,
  active,
  count,
  onClick,
}: {
  label: string;
  active: boolean;
  count?: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs transition ${
        active
          ? 'border-bio-400/50 bg-bio-400/15 text-bio-50 shadow-[0_0_16px_-6px_rgba(34,211,238,0.65)]'
          : 'border-white/[0.07] bg-white/[0.025] text-slate-400 hover:border-white/20 hover:bg-white/[0.05] hover:text-slate-200'
      }`}
    >
      {active && <Check className="h-3 w-3 text-bio-300" />}
      <span>{label}</span>
      {count !== undefined && (
        <span className={`font-mono text-[10px] ${active ? 'text-bio-300/80' : 'text-slate-600'}`}>{count}</span>
      )}
    </button>
  );
}

export default function FilterSidebar() {
  const manual = useAppStore((s) => s.manual);
  const toggleManualOption = useAppStore((s) => s.toggleManualOption);
  const setGras = useAppStore((s) => s.setGras);
  const resetManualFilters = useAppStore((s) => s.resetManualFilters);
  const [mobileOpen, setMobileOpen] = useState(false);

  const counts = useMemo(
    () => ({
      gram: Object.fromEntries(
        GRAM_OPTIONS.map((g) => [g, STRAINS.filter((s) => s.gram === g).length]),
      ) as Record<GramType, number>,
      oxygen: Object.fromEntries(
        OXYGEN_OPTIONS.map((o) => [o, STRAINS.filter((s) => s.oxygen === o).length]),
      ) as Record<OxygenType, number>,
      biosafety: Object.fromEntries(
        BSL_OPTIONS.map((b) => [b, STRAINS.filter((s) => s.biosafety === b).length]),
      ) as Record<BiosafetyLevel, number>,
      difficulty: Object.fromEntries(
        DIFFICULTY_OPTIONS.map((d) => [d, STRAINS.filter((s) => s.geneticDifficulty === d).length]),
      ) as Record<GeneticDifficulty, number>,
      applications: Object.fromEntries(
        APPLICATION_TAGS.map((a) => [a, STRAINS.filter((s) => s.applications.includes(a)).length]),
      ) as Record<string, number>,
      grasYes: STRAINS.filter((s) => s.gras).length,
      grasNo: STRAINS.filter((s) => !s.gras).length,
    }),
    [],
  );

  const activeCount =
    manual.gram.length +
    manual.oxygen.length +
    manual.biosafety.length +
    manual.geneticDifficulty.length +
    manual.applications.length +
    (manual.gras !== 'all' ? 1 : 0) +
    (manual.category ? 1 : 0);

  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between gap-2 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-bio-400/25 bg-bio-400/10 text-bio-300">
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </span>
            <h3 className="text-sm font-semibold tracking-wide text-slate-100">筛选条件</h3>
            {activeCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-bio-400/20 px-1.5 font-mono text-[10px] font-semibold text-bio-200">
                {activeCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={resetManualFilters}
              disabled={activeCount === 0}
              title="重置左侧筛选条件"
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-slate-400 transition hover:bg-white/[0.06] hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <RotateCcw className="h-3 w-3" />
              重置
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="展开或收起筛选条件"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition hover:text-slate-100 lg:hidden"
            >
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${mobileOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        <div className="hairline" />

        <div className="hidden space-y-5 px-4 py-4 lg:block">
          <FilterContent
            manual={manual}
            counts={counts}
            toggleManualOption={toggleManualOption}
            setGras={setGras}
          />
        </div>

        {/* 移动端折叠内容 */}
        <div className={`${mobileOpen ? 'block' : 'hidden'} space-y-5 px-4 py-4 lg:hidden`}>
          <FilterContent
            manual={manual}
            counts={counts}
            toggleManualOption={toggleManualOption}
            setGras={setGras}
          />
        </div>
      </div>

      {/* 数据概览 */}
      <div className="glass-soft mt-3 hidden rounded-2xl px-4 py-3.5 lg:block">
        <div className="panel-label mb-2.5">Knowledge Snapshot</div>
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span>BSL-1 菌株</span>
            <span className="num-mono text-slate-200">{counts.biosafety['BSL-1']}</span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>GRAS 菌株</span>
            <span className="num-mono text-glow-300">{counts.grasYes}</span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>已完成测序</span>
            <span className="num-mono text-slate-200">{STRAINS.filter((s) => s.genomeSequenced).length}</span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>可对比上限</span>
            <span className="num-mono text-bio-300">4</span>
          </div>
        </div>
        <p className="mt-3 border-t border-white/[0.06] pt-2.5 text-[11px] leading-relaxed text-slate-500">
          筛选条件与 AI 解析出的自然语言条件会同时生效；若二者冲突，结果列表将为空。
        </p>
      </div>
    </aside>
  );
}

interface FilterContentProps {
  manual: ReturnType<typeof useAppStore.getState>['manual'];
  counts: {
    gram: Record<GramType, number>;
    oxygen: Record<OxygenType, number>;
    biosafety: Record<BiosafetyLevel, number>;
    difficulty: Record<GeneticDifficulty, number>;
    applications: Record<string, number>;
    grasYes: number;
    grasNo: number;
  };
  toggleManualOption: ReturnType<typeof useAppStore.getState>['toggleManualOption'];
  setGras: ReturnType<typeof useAppStore.getState>['setGras'];
}

function FilterContent({ manual, counts, toggleManualOption, setGras }: FilterContentProps) {
  return (
    <>
      {manual.category && (
        <FilterGroup title="菌株类别" hint="来自顶部胶囊">
          <OptionChip
            label={manual.category}
            active
            onClick={() => toggleManualOption('category', manual.category as never)}
          />
        </FilterGroup>
      )}

      <FilterGroup title="革兰氏 / 类型" hint="单选可取消">
        <div className="flex flex-wrap gap-1.5">
          {GRAM_OPTIONS.map((g) => (
            <OptionChip
              key={g}
              label={g}
              count={counts.gram[g]}
              active={manual.gram.includes(g)}
              onClick={() => toggleManualOption('gram', g)}
            />
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="氧需求">
        <div className="flex flex-wrap gap-1.5">
          {OXYGEN_OPTIONS.map((o) => (
            <OptionChip
              key={o}
              label={o}
              count={counts.oxygen[o]}
              active={manual.oxygen.includes(o)}
              onClick={() => toggleManualOption('oxygen', o)}
            />
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="生物安全等级">
        <div className="flex flex-wrap gap-1.5">
          {BSL_OPTIONS.map((b) => (
            <OptionChip
              key={b}
              label={b}
              count={counts.biosafety[b]}
              active={manual.biosafety.includes(b)}
              onClick={() => toggleManualOption('biosafety', b)}
            />
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="GRAS 食品级">
        <div className="flex gap-1.5">
          {(
            [
              { value: 'all', label: '不限' },
              { value: 'yes', label: `是 · ${counts.grasYes}` },
              { value: 'no', label: `否 · ${counts.grasNo}` },
            ] as const
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setGras(opt.value)}
              className={`flex-1 rounded-lg border px-2 py-1.5 text-xs transition ${
                manual.gras === opt.value
                  ? 'border-glow-400/50 bg-glow-400/15 text-glow-200 shadow-[0_0_16px_-6px_rgba(52,211,153,0.65)]'
                  : 'border-white/[0.07] bg-white/[0.025] text-slate-400 hover:border-white/20 hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="遗传操作难度">
        <div className="flex flex-wrap gap-1.5">
          {DIFFICULTY_OPTIONS.map((d) => (
            <OptionChip
              key={d}
              label={d}
              count={counts.difficulty[d]}
              active={manual.geneticDifficulty.includes(d)}
              onClick={() => toggleManualOption('geneticDifficulty', d)}
            />
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="应用领域" hint="多选 · 任一命中">
        <div className="flex flex-wrap gap-1.5">
          {APPLICATION_TAGS.map((app) => (
            <OptionChip
              key={app}
              label={app}
              count={counts.applications[app] ?? 0}
              active={manual.applications.includes(app)}
              onClick={() => toggleManualOption('applications', app)}
            />
          ))}
        </div>
      </FilterGroup>
    </>
  );
}
