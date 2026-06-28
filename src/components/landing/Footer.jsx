export default function Footer() {
  return (
    <footer className="w-full bg-[#09090B] border-t border-zinc-900 py-16 px-6 sm:px-12 lg:px-20 text-zinc-500 font-mono text-[10px] tracking-wider">
      <div className="max-w-[1800px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-6">
        <span className="font-serif text-sm font-bold text-white tracking-tight">DRIVE<span className="text-[#1A56DB] italic font-normal">IQ</span> LABS</span>
        <p>© {new Date().getFullYear()} DRIVEIQ INTELLIGENCE ENGINE. ALL PLATFORM LOGIC PROTECTED.</p>
        <div className="flex gap-6 uppercase text-zinc-400 font-bold">
          <a href="#" className="hover:text-[#1A56DB] transition-colors">TWITTER</a>
          <a href="#" className="hover:text-[#1A56DB] transition-colors">LINKEDIN</a>
        </div>
      </div>
    </footer>
  );
}