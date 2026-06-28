import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Insights() {
  const insightsList = [
    {
      number: '01',
      title: 'The Depreciation Cliff',
      description: 'A high-end structural frame shreds up to 20% of total asset valuation inside immediate initial operating intervals.',
      tag: 'ASSET CALIBRATION',
      metric: '−20% VECTOR',
      bgImg: 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=1200&q=80',
    },
    {
      number: '02',
      title: 'Maintenance Multipliers',
      description: 'Bypassing strict diagnostic adjustment cycles generates cascading structural wear over downstream components.',
      tag: 'SYSTEM RECOVERY',
      metric: '3× GAIN DELTA',
      bgImg: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=1200&q=80',
    }
  ];

  useEffect(() => {
    gsap.fromTo('.insight-card', 
      { y: 40, opacity: 0 },
      { 
        y: 0, 
        opacity: 1, 
        duration: 0.8, 
        stagger: 0.15, 
        scrollTrigger: { 
          trigger: '.insight-grid', 
          start: 'top 85%' 
        } 
      }
    );
  }, []);

  return (
    <section id="insights-section" className="relative w-full bg-white text-zinc-900 border-t border-zinc-200 py-24 px-6 sm:px-12 lg:px-20">
      <div className="max-w-[1800px] mx-auto w-full">
        <div className="max-w-xl mb-16 space-y-3">
          <span className="text-[10px] font-mono tracking-[0.3em] text-[#1A56DB] font-black uppercase block">// SYSTEM CONTEXT INTEL</span>
          <h2 className="font-serif text-3xl sm:text-5xl font-black tracking-tight leading-tight">Countering the invisible drain.</h2>
        </div>

        <div className="insight-grid grid lg:grid-cols-2 gap-6">
          {insightsList.map((item, idx) => (
            <div 
              key={idx} 
              className="insight-card border border-zinc-200 bg-zinc-50 p-6 md:p-8 flex flex-col justify-between h-[360px] relative overflow-hidden group"
            >
              {/* BACKDROP IMAGE LAYER - Smooth transition on grid interaction */}
              <div className="absolute inset-0 w-full h-full z-0 transition-transform duration-700 ease-out scale-100 group-hover:scale-105 pointer-events-none select-none overflow-hidden">
                <img 
                  src={item.bgImg} 
                  alt={item.title}
                  className="w-full h-full object-cover opacity-[0.02] group-hover:opacity-[0.07] grayscale contrast-125 transition-opacity duration-500"
                  loading="lazy"
                />
              </div>

              <div className="flex justify-between items-start z-10">
                <span className="text-[10px] font-mono bg-zinc-900 text-white px-3 py-1 font-bold tracking-widest">{item.tag}</span>
                <span className="font-serif text-5xl font-black text-zinc-200 group-hover:text-[#1A56DB] transition-colors">{item.number}</span>
              </div>
              
              <div className="z-10 space-y-3">
                <h3 className="font-serif text-xl font-bold tracking-tight text-zinc-900">{item.title}</h3>
                <p className="text-zinc-500 text-xs leading-relaxed max-w-sm">{item.description}</p>
              </div>
              
              <div className="border-t border-zinc-200 pt-4 z-10 flex justify-between items-center text-[10px] font-mono tracking-wider">
                <span className="text-zinc-400">METRIC ANALYSIS</span>
                <span className="text-[#1A56DB] font-black">{item.metric}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}