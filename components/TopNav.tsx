export function TopNav() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#070d1a]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3.5">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-500/30 bg-gradient-to-br from-blue-500/20 to-violet-500/20 text-blue-300 shadow-sm shadow-blue-950/50"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M12 2.5 4.5 5.8v5.9c0 4.9 3.2 9.4 7.5 10.8 4.3-1.4 7.5-5.9 7.5-10.8V5.8L12 2.5Z" />
              <path d="M9.5 12.2 11.2 14l3.5-3.8" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-100 sm:text-xl">
              AgentTrap Lab
            </h1>
            <p className="text-xs text-slate-400 sm:text-sm">
              Indirect Prompt Injection Defense Simulator
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-950/40 px-3 py-1.5 text-xs font-medium tracking-wider text-blue-200">
          <span
            className="h-2 w-2 rounded-full bg-violet-400"
            aria-hidden="true"
          />
          <span className="font-mono">DEMO ENVIRONMENT</span>
        </div>
      </div>
    </header>
  );
}
