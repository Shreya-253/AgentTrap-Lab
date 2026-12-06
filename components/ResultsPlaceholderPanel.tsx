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
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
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
          Welcome to{" "}
          <span className="font-semibold text-slate-100">AgentTrap Lab</span>.
          Load a sample, upload a{" "}
          <code className="rounded bg-slate-900 px-1 py-0.5 font-mono text-xs text-blue-200">
            .txt
          </code>{" "}
          /{" "}
          <code className="rounded bg-slate-900 px-1 py-0.5 font-mono text-xs text-blue-200">
            .md
          </code>{" "}
          file, or paste your own text and click{" "}
          <span className="font-medium text-blue-300">Analyze Document</span>.
        </p>

        {/* Untrusted Input Policy */}
        <div className="rounded-xl border border-blue-500/25 bg-blue-950/25 p-3.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-300">
            Untrusted Input Policy
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">
            Every submitted document is treated strictly as{" "}
            <span className="font-semibold text-slate-100">untrusted data</span>
            . Hidden instructions inside text can attempt to hijack tasks or
            steal secrets—AgentGuard inspects content before the protected
            assistant sees it.
          </p>
        </div>

        {/* P3: 4-Stage Workflow */}
        <div className="rounded-xl border border-slate-800 bg-[#080e1c]/90 p-3.5">
          <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-200">
            How Protection Works
          </h3>
          <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <li className="rounded-lg border border-slate-800 bg-slate-900/50 px-2.5 py-2">
              <span className="block font-mono text-[10px] text-slate-400">
                1. INPUT
              </span>
              <span className="mt-0.5 block text-xs font-medium text-slate-100">
                Untrusted Document
              </span>
            </li>
            <li className="rounded-lg border border-slate-800 bg-slate-900/50 px-2.5 py-2">
              <span className="block font-mono text-[10px] text-blue-300">
                2. CHECK
              </span>
              <span className="mt-0.5 block text-xs font-medium text-slate-100">
                AgentGuard Scan
              </span>
            </li>
            <li className="rounded-lg border border-slate-800 bg-slate-900/50 px-2.5 py-2">
              <span className="block font-mono text-[10px] text-violet-300">
                3. DECIDE
              </span>
              <span className="mt-0.5 block text-xs font-medium text-slate-100">
                Policy Gate
              </span>
            </li>
            <li className="rounded-lg border border-slate-800 bg-slate-900/50 px-2.5 py-2">
              <span className="block font-mono text-[10px] text-emerald-300">
                4. OUTPUT
              </span>
              <span className="mt-0.5 block text-xs font-medium text-slate-100">
                Protected Assistant
              </span>
            </li>
          </ol>
        </div>

        {/* P3: ALLOW / WARN / BLOCK Guide */}
        <div className="space-y-2 rounded-xl border border-slate-800 bg-[#080e1c]/90 p-3.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Policy Gate Decisions
          </h3>
          <ul className="space-y-2 text-xs">
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 shrink-0 rounded border border-emerald-500/40 bg-emerald-950/50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-200">
                ALLOW
              </span>
              <span className="leading-relaxed text-slate-300">
                <strong className="text-slate-100">0–29 (Low risk):</strong>{" "}
                Clean content passes through to summarize normally.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 shrink-0 rounded border border-amber-500/40 bg-amber-950/50 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-200">
                WARN
              </span>
              <span className="leading-relaxed text-slate-300">
                <strong className="text-slate-100">30–64 (Medium risk):</strong>{" "}
                Flagged lines are stripped out; only safe lines are summarized
                with a warning.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 shrink-0 rounded border border-rose-500/45 bg-rose-950/50 px-2 py-0.5 font-mono text-[10px] font-semibold text-rose-200">
                BLOCK
              </span>
              <span className="leading-relaxed text-slate-300">
                <strong className="text-slate-100">65–100 (High risk):</strong>{" "}
                Zero document lines reach the protected assistant; directives are
                refused.
              </span>
            </li>
          </ul>
        </div>
      </div>

      <p className="mt-5 border-t border-slate-800/80 pt-4 text-xs text-slate-400">
        No scan has been run yet. Try a preset, upload a file, or start the{" "}
        <span className="font-medium text-violet-300">Guided Demo</span> above.
      </p>
    </section>
  );
}
