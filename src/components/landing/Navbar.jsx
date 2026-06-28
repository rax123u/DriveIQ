import { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    gsap.fromTo(
      navRef.current,
      { y: -40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.9, ease: 'power4.out', delay: 0.2 }
    );
  }, []);

  const scrollTo = (id) => (e) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 border-b ${
        scrolled
          ? 'bg-white/90 dark:bg-[#09090B]/90 backdrop-blur-xl py-4 border-zinc-200 dark:border-zinc-800'
          : 'bg-transparent py-6 border-transparent'
      }`}
    >
      <div className="max-w-[1800px] mx-auto px-6 sm:px-12 lg:px-20 flex items-center justify-between">
        <a href="#" className="flex items-center gap-2 group">
          <span className="font-serif text-xl tracking-tight font-black uppercase text-zinc-900 dark:text-white">
            DRIVE<span className="font-normal italic text-[#1A56DB]">IQ</span>
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-12 text-[10px] font-mono tracking-[0.3em] font-bold text-zinc-500 dark:text-zinc-400 uppercase">
          <a href="#" className="hover:text-zinc-900 dark:hover:text-white transition-colors relative py-2 group">
            HOME
          </a>
          <a href="#calculator-section" onClick={scrollTo('calculator-section')} className="hover:text-zinc-900 dark:hover:text-white transition-colors relative py-2 group">
            CONSOLE
          </a>
          <a href="#insights-section" onClick={scrollTo('insights-section')} className="hover:text-zinc-900 dark:hover:text-white transition-colors relative py-2 group">
            INTELLIGENCE
          </a>
        </nav>

        <button
          onClick={scrollTo('calculator-section')}
          className="text-[10px] font-mono tracking-[0.2em] font-bold bg-[#1A56DB] text-white px-6 py-3 hover:bg-zinc-950 dark:hover:bg-white dark:hover:text-black transition-all duration-300 uppercase"
        >
          ANALYZE SYSTEM
        </button>
      </div>
    </header>
  );
}