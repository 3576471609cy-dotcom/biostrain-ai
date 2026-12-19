import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import PetriArt from '../components/PetriArt';
import { STRAINS } from '../data/strains';
import { getStrainTheme } from '../utils/appleTheme';

interface LineupPageProps {
  onBack: () => void;
  onOpenStrain: (id: string) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export default function LineupPage({ onBack, onOpenStrain }: LineupPageProps) {
  return (
    <div>
      {/* 局部吸顶导航 */}
      <div className="apple-glass sticky top-[45px] z-30 border-b border-black/[0.08]">
        <div className="mx-auto flex h-12 max-w-[1040px] items-center justify-between gap-3 px-5 md:px-8">
          <button
            type="button"
            onClick={onBack}
            className="apple-focus inline-flex shrink-0 items-center gap-0.5 rounded-sm text-[13px] font-medium text-[#0066cc] hover:underline"
          >
            <ChevronLeft className="h-4 w-4" />
            返回总览
          </button>
          <span className="text-[13px] font-semibold text-[#1d1d1f]">菌株阵容</span>
          <span className="apple-mono text-[11px] text-[#86868b]">{STRAINS.length} 株</span>
        </div>
      </div>

      <div className="mx-auto max-w-[1040px] px-5 pb-24 pt-12 md:px-8 md:pb-32 md:pt-16">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EASE }}
        >
          <p className="text-[13px] font-medium tracking-wide text-[#0071e3]">菌株阵容</p>
          <h1 className="mt-3 text-[38px] font-semibold leading-[1.08] tracking-[-0.035em] text-[#1d1d1f] sm:text-[52px] md:text-[62px]">
            挑一株，进去看看。
          </h1>
          <p className="mx-auto mt-4 max-w-[540px] text-[16px] leading-relaxed text-[#6e6e73] md:text-[18px]">
            一共 {STRAINS.length} 株常用菌株，每株都有自己的页面。点开任意一张卡片，就能看到它的参数、用途、优缺点和文献出处。
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:mt-14 md:grid-cols-2">
          {STRAINS.map((strain, i) => {
            const theme = getStrainTheme(i);
            return (
              <motion.button
                key={strain.id}
                type="button"
                onClick={() => onOpenStrain(strain.id)}
                aria-label={`打开 ${strain.chineseName} 档案`}
                className="apple-focus group relative flex min-h-[400px] flex-col overflow-hidden rounded-[28px] p-7 text-left transition-shadow duration-500 hover:shadow-[0_34px_70px_-34px_rgba(0,0,0,0.32)] md:min-h-[440px] md:p-9"
                style={{ background: theme.cardBg }}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.65, delay: (i % 2) * 0.07, ease: EASE }}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="apple-mono text-[12px] font-medium tracking-wider text-[#6e6e73]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="rounded-full border border-black/[0.05] bg-white/60 px-3 py-1 text-[12px] font-medium text-[#1d1d1f]/70 backdrop-blur-md">
                    {strain.category}
                  </span>
                </div>

                <div className="relative flex flex-1 items-center justify-center py-4">
                  <div
                    className="absolute h-[200px] w-[200px] rounded-full opacity-70 blur-2xl transition-transform duration-700 group-hover:scale-110 sm:h-[230px] sm:w-[230px]"
                    style={{ background: `radial-gradient(circle, ${theme.glowA}66 0%, transparent 70%)` }}
                  />
                  <PetriArt
                    accent={theme.accent}
                    secondary={theme.secondary}
                    variant={i}
                    className="relative h-[185px] w-[185px] transition-transform duration-700 ease-out group-hover:scale-[1.06] sm:h-[215px] sm:w-[215px]"
                  />
                </div>

                <div>
                  <h2 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-[#1d1d1f] sm:text-[28px]">
                    {strain.chineseName}
                  </h2>
                  <p className="mt-1 truncate text-[14px] text-[#6e6e73] sm:text-[15px]">{strain.latinName}</p>
                  <span
                    className="mt-4 inline-flex items-center gap-1 text-[15px] font-medium"
                    style={{ color: theme.accent }}
                  >
                    查看档案
                    <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
