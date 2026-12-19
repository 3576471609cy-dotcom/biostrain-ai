import type { GeneticDifficulty, GramType, OxygenType, StrainCategory } from '../types/strain';

export const SERIES_COLORS = ['#22D3EE', '#818CF8', '#34D399', '#FBBF24'];

export const GRAM_STYLE: Record<GramType, string> = {
  阴性: 'border-rose-400/30 bg-rose-400/10 text-rose-200',
  阳性: 'border-violet-400/30 bg-violet-400/10 text-violet-200',
  真菌: 'border-amber-400/30 bg-amber-400/10 text-amber-200',
};

export const OXYGEN_STYLE: Record<OxygenType, string> = {
  好氧: 'border-sky-400/30 bg-sky-400/10 text-sky-200',
  兼性厌氧: 'border-teal-400/30 bg-teal-400/10 text-teal-200',
  厌氧: 'border-slate-400/30 bg-slate-400/10 text-slate-300',
};

export const DIFFICULTY_STYLE: Record<GeneticDifficulty, string> = {
  易: 'border-glow-400/35 bg-glow-400/10 text-glow-300',
  中: 'border-amber-400/35 bg-amber-400/10 text-amber-200',
  难: 'border-rose-400/35 bg-rose-400/10 text-rose-200',
};

export const CATEGORY_STYLE: Record<StrainCategory, string> = {
  原核模式菌: 'border-bio-400/30 bg-bio-400/10 text-bio-300',
  工业底盘: 'border-tech-400/30 bg-tech-400/10 text-tech-300',
  真核表达宿主: 'border-amber-400/30 bg-amber-400/10 text-amber-200',
  光合底盘: 'border-glow-400/30 bg-glow-400/10 text-glow-300',
  环境工程菌: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
  食品级菌株: 'border-lime-400/30 bg-lime-400/10 text-lime-200',
};

export const CATEGORY_SHORT: Record<StrainCategory, string> = {
  原核模式菌: '原核模式',
  工业底盘: '工业底盘',
  真核表达宿主: '真核表达',
  光合底盘: '光合底盘',
  环境工程菌: '环境工程',
  食品级菌株: '食品级',
};

export interface ScoreTone {
  label: string;
  text: string;
  bg: string;
  border: string;
  bar: string;
  glow: string;
}

export function scoreTone(score: number): ScoreTone {
  if (score >= 80) {
    return {
      label: '高匹配',
      text: 'text-bio-300',
      bg: 'bg-bio-400/10',
      border: 'border-bio-400/35',
      bar: 'from-bio-400 to-glow-400',
      glow: 'shadow-[0_0_22px_-4px_rgba(34,211,238,0.55)]',
    };
  }
  if (score >= 60) {
    return {
      label: '较匹配',
      text: 'text-tech-300',
      bg: 'bg-tech-400/10',
      border: 'border-tech-400/35',
      bar: 'from-tech-400 to-bio-400',
      glow: 'shadow-[0_0_22px_-6px_rgba(129,140,248,0.5)]',
    };
  }
  return {
    label: '可参考',
    text: 'text-slate-300',
    bg: 'bg-slate-400/10',
    border: 'border-slate-400/25',
    bar: 'from-slate-500 to-slate-400',
    glow: '',
  };
}

export function toolingHint(difficulty: GeneticDifficulty, tags: string[]): string {
  const tagText = tags.slice(0, 3).join(' / ');
  if (difficulty === '易') {
    return `遗传操作工具成熟，常规质粒转化、CRISPR / 同源重组敲除均可高效实施${tagText ? `；常用标签：${tagText}` : ''}。`;
  }
  if (difficulty === '中') {
    return `具备可用的遗传操作体系，通常需要整合型载体、优化转化条件或筛选标记${tagText ? `；常用标签：${tagText}` : ''}。`;
  }
  return `遗传操作难度较高，转化与同源重组效率偏低，建议采用接合转移 / 原生质体转化并预留较长培养周期${tagText ? `；常用标签：${tagText}` : ''}。`;
}

export function difficultyBars(difficulty: GeneticDifficulty): number {
  if (difficulty === '易') return 1;
  if (difficulty === '中') return 2;
  return 3;
}
