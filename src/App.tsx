import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { STRAINS } from './data/strains';
import AiSearchPage from './pages/AiSearchPage';
import HomePage from './pages/HomePage';
import LineupPage from './pages/LineupPage';
import StrainPage from './pages/StrainPage';

type Route =
  | { page: 'home' }
  | { page: 'lineup' }
  | { page: 'ai'; q?: string }
  | { page: 'strain'; id: string };

function readRoute(hash: string): Route {
  const clean = hash.replace(/^#\/?/, '');
  const [path, search = ''] = clean.split('?');
  const strainMatch = path.match(/^strain\/([^/]+)/);
  if (strainMatch) return { page: 'strain', id: decodeURIComponent(strainMatch[1]) };
  if (/^lineup\/?$/.test(path)) return { page: 'lineup' };
  if (/^ai\/?$/.test(path)) {
    const q = new URLSearchParams(search).get('q');
    return { page: 'ai', q: q?.trim() ? q : undefined };
  }
  return { page: 'home' };
}

const HOME_NAV = [
  { label: '整体情况', id: 'overview' },
  { label: '内容说明', id: 'data' },
];

const STRAIN_NAV = [
  { label: '技术规格', id: 'specs' },
  { label: '应用与产物', id: 'applications' },
  { label: '能力画像', id: 'capabilities' },
  { label: '证据来源', id: 'evidence' },
];

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function NotFound({ onBack }: { onBack: () => void }) {
  return (
    <div className="mx-auto flex min-h-[62vh] max-w-[1024px] flex-col items-center justify-center px-6 text-center">
      <p className="text-[13px] font-medium text-[#0071e3]">404 · 没有这条记录</p>
      <h1 className="mt-3 text-[36px] font-semibold tracking-[-0.03em] text-[#1d1d1f] sm:text-[48px]">
        找不到这株菌。
      </h1>
      <p className="mt-3 max-w-[420px] text-[17px] leading-relaxed text-[#6e6e73]">
        链接可能输错了，或者这株菌不在当前收录的 {STRAINS.length} 株里。
      </p>
      <button type="button" onClick={onBack} className="apple-pill apple-focus mt-8">
        查看全部菌株
      </button>
    </div>
  );
}

export default function App() {
  const [hash, setHash] = useState(() => window.location.hash);

  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const route = readRoute(hash);
  const activeStrain = route.page === 'strain' ? STRAINS.find((s) => s.id === route.id) : undefined;
  const routeKey =
    route.page === 'strain' ? `strain-${route.id}` : route.page === 'ai' ? `ai-${route.q ?? ''}` : route.page;
  const navItems = route.page === 'home' ? HOME_NAV : route.page === 'strain' && activeStrain ? STRAIN_NAV : [];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [routeKey]);

  const goHome = () => {
    if (window.location.hash === '' || window.location.hash === '#/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = '#/';
    }
  };

  const goLineup = () => {
    if (window.location.hash === '#/lineup') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = '#/lineup';
    }
  };

  const openAI = (query?: string) => {
    window.location.hash = query ? `#/ai?q=${encodeURIComponent(query)}` : '#/ai';
  };

  const openStrain = (id: string) => {
    window.location.hash = `#/strain/${id}`;
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-white">
      {/* 毛玻璃全局导航 */}
      <header className="apple-glass sticky top-0 z-40 border-b border-black/[0.08]">
        <div className="mx-auto flex h-11 max-w-[1024px] items-center justify-between gap-3 px-5 md:px-8">
          <button
            type="button"
            onClick={goHome}
            aria-label="返回 BioStrain 首页"
            className="apple-focus flex shrink-0 items-center gap-1.5 rounded-full"
          >
            <span className="relative flex h-[18px] w-[18px] items-center justify-center">
              <span className="absolute inset-0 rounded-full border-[1.5px] border-[#1d1d1f]/80" />
              <span className="h-[5px] w-[5px] rounded-full bg-[#0071e3]" />
              <span className="absolute right-0 top-0 h-[3.5px] w-[3.5px] rounded-full bg-[#34c759]" />
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">BioStrain</span>
          </button>

          {navItems.length > 0 && (
            <nav className="hidden items-center gap-7 md:flex" aria-label="页面导航">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="apple-focus rounded-sm text-[12px] text-[#1d1d1f]/80 transition-colors duration-200 hover:text-[#1d1d1f]"
                >
                  {item.label}
                </button>
              ))}
            </nav>
          )}

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden text-[12px] text-[#86868b] lg:inline">{STRAINS.length} 株菌 · 离线可用</span>
            {route.page !== 'ai' && (
              <button
                type="button"
                onClick={() => openAI()}
                className="apple-focus inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white/70 px-3 py-[6px] text-[12px] font-medium text-[#1d1d1f] transition hover:bg-white"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#0071e3]" />
                AI 检索
              </button>
            )}
            {route.page === 'home' && (
              <button type="button" onClick={goLineup} className="apple-pill-sm apple-focus">
                浏览菌株
              </button>
            )}
            {route.page === 'lineup' && (
              <button type="button" onClick={goHome} className="apple-pill-sm apple-focus">
                返回总览
              </button>
            )}
            {route.page === 'ai' && (
              <button type="button" onClick={goLineup} className="apple-pill-sm apple-focus">
                全部菌株
              </button>
            )}
            {route.page === 'strain' && (
              <button type="button" onClick={goLineup} className="apple-pill-sm apple-focus">
                全部菌株
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={routeKey}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            {route.page === 'strain' ? (
              activeStrain ? (
                <StrainPage strain={activeStrain} onBack={goLineup} onOpenStrain={openStrain} />
              ) : (
                <NotFound onBack={goLineup} />
              )
            ) : route.page === 'lineup' ? (
              <LineupPage onBack={goHome} onOpenStrain={openStrain} />
            ) : route.page === 'ai' ? (
              <AiSearchPage
                initialQuery={route.q}
                onOpenStrain={openStrain}
                onBack={goHome}
                onOpenLineup={goLineup}
              />
            ) : (
              <HomePage onOpenLineup={goLineup} onOpenAI={openAI} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="border-t border-black/[0.08] bg-[#f5f5f7]">
        <div className="mx-auto flex max-w-[1024px] flex-col gap-3 px-5 py-7 text-[12px] leading-5 text-[#6e6e73] md:flex-row md:items-center md:justify-between md:px-8">
          <p>BioStrain · 菌种图鉴 — 面向生物工程常用菌株的离线知识索引。</p>
          <p className="text-[#86868b]">内容为教学化整理，实际应用请核对原始文献与保藏信息。</p>
        </div>
      </footer>
    </div>
  );
}
