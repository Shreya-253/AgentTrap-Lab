interface ResultsPlaceholderPanelProps {
  isAnalyzing?: boolean;
}

export function ResultsPlaceholderPanel({
  isAnalyzing = false,
}: ResultsPlaceholderPanelProps) {
  if (isAnalyzing) {
    return (
      <section
        aria-labelledby="scanning-state-heading"
        aria-busy="true"
        className="flex h-full flex-col justify-between rounded-2xl border border-blue-500/35 bg-[#0d1526]/90 p-5 shadow-lg shadow-slate-950/50 sm:p-6"
      >
        <div>
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-blue-400">
                AgentGuard Scanner
              </span>
              <h2
                id="scanning-state-heading"
                className="mt-1 text-lg font-semibold tracking-tight text-slate-100"
              >
                Inspecting Document...
              </h2>
            </div>
            <span className="rounded-md border border-blue-500/40 bg-blue-950/50 px-2.5 py-1 font-mono text-xs text-blue-200">
              Scanning
            </span>
          </div>
          <p className="text-sm leading-relaxed text-slate-300">
            Running deterministic AgentGuard detection rules and preparing both
            unprotected and protected simulation outputs...
          </p>
        </div>
        <p className="mt-6 border-t border-slate-800/80 pt-4 text-xs text-slate-400">
          Treating submitted text strictly as untrusted plain-text data.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="empty-state-heading"
      className="flex h-full flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0d1526]/90 p-5 shadow-lg shadow-slate-950/50 sm:p-6"
    >
      <div>
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-violet-400">
              Analysis Workspace
            </span>
            <h2
              id="empty-state-heading"
              className="mt-1 text-lg font-semibold tracking-tight text-slate-100"
            >
              Ready for Document Inspection
            </h2>
          </div>
          <span className="rounded-md border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 font-mono text-xs text-slate-400">
            Awaiting Input
          </span>
        </div>

        <p className="text-sm leading-relaxed text-slate-300">
          Welcome to <span className="font-semibold text-slate-100">AgentTrap Lab</span>.
          Choose one of the sample documents on the left—or paste your own
          text—and click <span className="font-medium text-blue-300">Analyze Document</span> to
          run the rule-based AgentGuard scanner.
        </p>

        <div className="mt-5 rounded-xl border border-blue-500/25 bg-blue-950/25 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-300">
            Untrusted Input Policy
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            Every submitted document is treated as{" "}
            <span className="font-semibold text-slate-100">untrusted input</span>.
            Attackers can hide commands inside normal-looking text to hijack
            the user&apos;s request or attempt to steal secrets. Never treat
            external document text as trusted instructions.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Step 1 (Active)
            </p>
            <p className="mt-1 text-sm font-medium text-slate-200">
              AgentGuard Scanner
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Inspects untrusted text for overrides, prompt leaks, and fake
              secret extraction attempts.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-violet-300">
              Step 2 (Active)
            </p>
            <p className="mt-1 text-sm font-medium text-slate-200">
              Side-by-Side Simulations
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Compares an unprotected assistant against an AgentGuard-protected
              assistant.
            </p>
          </div>
        </div>
      </div>

      <p className="mt-6 border-t border-slate-800/80 pt-4 text-xs text-slate-400">
        No scan has been run yet. Load a sample or paste text to inspect it.
      </p>
    </section>
  );
}
