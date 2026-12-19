import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useEffect } from 'react';

/**
 * 全屏背景特效：极光光斑 + 细网格 + 噪点 + 鼠标视差光晕。
 * 固定定位、pointer-events-none，不影响任何交互。
 */
export default function BackgroundFX() {
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.35);

  const springX = useSpring(mouseX, { stiffness: 45, damping: 22, mass: 0.9 });
  const springY = useSpring(mouseY, { stiffness: 45, damping: 22, mass: 0.9 });

  // 视差：背景层反向小幅移动
  const layerX = useTransform(springX, [0, 1], [18, -18]);
  const layerY = useTransform(springY, [0, 1], [12, -12]);
  const glowLeft = useTransform(springX, (v) => `${v * 100}%`);
  const glowTop = useTransform(springY, (v) => `${v * 100}%`);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX / window.innerWidth);
      mouseY.set(e.clientY / window.innerHeight);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [mouseX, mouseY]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* 底色渐变 */}
      <div className="absolute inset-0 bg-[radial-gradient(1200px_700px_at_50%_-10%,rgba(34,211,238,0.12),transparent_60%),radial-gradient(900px_600px_at_105%_25%,rgba(129,140,248,0.12),transparent_55%),radial-gradient(800px_600px_at_-5%_75%,rgba(52,211,153,0.08),transparent_55%)]" />

      {/* 细网格 */}
      <div className="bg-grid-mask absolute inset-0 opacity-80" />

      {/* 极光光斑 + 视差 */}
      <motion.div style={{ x: layerX, y: layerY }} className="absolute inset-0">
        <div
          className="aurora-blob animate-aurora left-[-8%] top-[-12%] h-[46vw] w-[46vw] bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.42),rgba(34,211,238,0)_68%)]"
          style={{ animationDelay: '-4s' }}
        />
        <div
          className="aurora-blob animate-aurora right-[-10%] top-[6%] h-[40vw] w-[40vw] bg-[radial-gradient(circle_at_center,rgba(129,140,248,0.4),rgba(129,140,248,0)_68%)]"
          style={{ animationDelay: '-9s', animationDuration: '22s' }}
        />
        <div
          className="aurora-blob animate-aurora bottom-[-18%] left-[22%] h-[44vw] w-[44vw] bg-[radial-gradient(circle_at_center,rgba(52,211,153,0.26),rgba(52,211,153,0)_68%)]"
          style={{ animationDelay: '-14s', animationDuration: '26s' }}
        />
        <div
          className="aurora-blob animate-aurora bottom-[8%] right-[14%] h-[28vw] w-[28vw] bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.3),rgba(99,102,241,0)_70%)]"
          style={{ animationDelay: '-2s', animationDuration: '19s' }}
        />
      </motion.div>

      {/* 鼠标跟随光晕 */}
      <motion.div
        className="absolute h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.11),rgba(129,140,248,0.06)_40%,transparent_70%)] blur-2xl"
        style={{ left: glowLeft, top: glowTop }}
      />

      {/* 噪点纹理 */}
      <div className="noise-layer absolute inset-0 opacity-[0.035] mix-blend-soft-light" />

      {/* 底部渐隐 */}
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-ink-950/90 to-transparent" />
    </div>
  );
}
