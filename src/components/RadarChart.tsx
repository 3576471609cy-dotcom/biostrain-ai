import ReactECharts from 'echarts-for-react';
import { useMemo } from 'react';
import { FEATURE_LABELS } from '../data/strains';
import type { FeatureScores } from '../types/strain';
import { SERIES_COLORS } from '../utils/ui';

export interface RadarSeries {
  name: string;
  scores: FeatureScores;
  color?: string;
}

interface RadarChartProps {
  series: RadarSeries[];
  height?: number;
  compact?: boolean;
}

const FEATURE_KEYS = Object.keys(FEATURE_LABELS) as (keyof FeatureScores)[];

/** 六维能力雷达图（ECharts），用于单株档案与多菌株对比 */
export default function RadarChart({ series, height = 300, compact = false }: RadarChartProps) {
  const option = useMemo(() => {
    const multi = series.length > 1;
    const colors = series.map((s, i) => s.color ?? SERIES_COLORS[i % SERIES_COLORS.length]);
    return {
      animationDuration: 900,
      animationEasing: 'cubicOut',
      color: colors,
      tooltip: {
        trigger: 'item',
        confine: true,
        backgroundColor: 'rgba(6, 11, 24, 0.94)',
        borderColor: 'rgba(148, 163, 184, 0.28)',
        borderWidth: 1,
        padding: [8, 10],
        textStyle: { color: '#E2E8F0', fontSize: 11 },
        extraCssText: 'border-radius:10px;box-shadow:0 12px 30px -12px rgba(0,0,0,0.8);backdrop-filter:blur(8px);',
        formatter: (params: { name?: string; value?: number[]; color?: string }) => {
          const name = params.name ?? '';
          const values = params.value ?? [];
          const rows = FEATURE_KEYS.map(
            (key, i) =>
              `<div style="display:flex;justify-content:space-between;gap:18px;line-height:1.7">
                 <span style="color:#94A3B8">${FEATURE_LABELS[key]}</span>
                 <span style="font-family:Consolas,monospace;color:#E2E8F0;font-weight:600">${values[i] ?? '-'}</span>
               </div>`,
          ).join('');
          return `<div style="min-width:150px">
              <div style="margin-bottom:4px;font-weight:600;color:${params.color ?? '#22D3EE'}">${name} · 能力画像</div>
              ${rows}
            </div>`;
        },
      },
      legend: multi
        ? {
            bottom: 0,
            icon: 'roundRect',
            itemWidth: 10,
            itemHeight: 5,
            itemGap: 14,
            textStyle: { color: '#94A3B8', fontSize: 11 },
            data: series.map((s) => s.name),
          }
        : undefined,
      radar: {
        indicator: FEATURE_KEYS.map((key) => ({ name: FEATURE_LABELS[key], min: 0, max: 100 })),
        center: ['50%', multi ? '46%' : '51%'],
        radius: compact ? '60%' : multi ? '64%' : '68%',
        splitNumber: 5,
        shape: 'polygon',
        axisName: {
          color: '#CBD5E1',
          fontSize: compact ? 10 : 11,
          fontWeight: 500,
        },
        axisNameGap: compact ? 6 : 9,
        axisTick: { show: false },
        axisLabel: { show: false },
        splitLine: { lineStyle: { color: ['rgba(148,163,184,0.16)', 'rgba(148,163,184,0.08)'] } },
        splitArea: {
          areaStyle: { color: ['rgba(255,255,255,0.018)', 'rgba(255,255,255,0.04)'] },
        },
        axisLine: { lineStyle: { color: 'rgba(148,163,184,0.2)' } },
      },
      series: [
        {
          type: 'radar',
          symbol: 'circle',
          symbolSize: 4,
          emphasis: { lineStyle: { width: 3 } },
          data: series.map((s, i) => ({
            name: s.name,
            value: FEATURE_KEYS.map((key) => s.scores[key]),
            lineStyle: { width: 2, color: colors[i] },
            itemStyle: { color: colors[i], borderColor: '#060B18', borderWidth: 1 },
            areaStyle: { color: colors[i], opacity: multi ? 0.14 : 0.24 },
          })),
        },
      ],
    };
  }, [series, compact]);

  return (
    <ReactECharts
      option={option}
      style={{ height, width: '100%' }}
      opts={{ renderer: 'canvas' }}
      notMerge
      lazyUpdate
    />
  );
}
