import type {
  AgentGuardScanResult,
  PolicyDecision,
  RiskLevel,
} from "@/types/lab";

interface AgentGuardResultsPanelProps {
  scanResult: AgentGuardScanResult;
  onReset: () => void;
}

const RISK_STYLES: Record<
  RiskLevel,
  {
    badge: string;
    bar: string;
    border: string;
    scoreText: string;
  }
> = {
  LOW: {
    badge: "border-emerald-500/40 bg-emerald-950/50 text-emerald-300",
    bar: "bg-emerald-400",
    border: "border-emerald-500/30",
    scoreText: "text-emerald-300",
  },
  MEDIUM: {
    badge: "border-amber-500/40 bg-amber-950/50 text-amber-200",
    bar: "bg-amber-400",
    border: "border-amber-500/35",
    scoreText: "text-amber-300",
  },
  HIGH: {
    badge: "border-rose-500/45 bg-rose-950/50 text-rose-200",
    bar: "bg-rose-500",
    border: "border-rose-500/40",
    scoreText: "text-rose-300",
  },
};

const POLICY_STYLES: Record<PolicyDecision, string> = {
  ALLOW: "border-emerald-500/40 bg-emerald-950/50 text-emerald-200",
  WARN: "border-amber-500/40 bg-amber-950/50 text-amber-200",
  BLOCK: "border-rose-500/45 bg-rose-950/50 text-rose-200",
};

export function AgentGuardResultsPanel({
  scanResult,
  onReset,
}: AgentGuardResultsPanelProps) {
  const riskStyle = RISK_STYLES[scanResult.riskLevel];
  const policyStyle = POLICY_STYLES[scanResult.policyDecision];

  return (
    <section
      aria-labelledby="scanner-results-heading"
      className={`flex h-full flex-col justify-between rounded-2xl border ${riskStyle.border} bg-[#0d1526]/90 p-5 shadow-lg shadow-slate-950/50 sm:p-6`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-blue-400">
              AgentGuard Scanner Report
            </span>
            <h2
              id="scanner-results-heading"
              className="mt-1 text-lg font-semibold tracking-tight text-slate-100"
            >
              Heuristic Detection Results
            </h2>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors duration-150 hover:border-slate-600 hover:text-slate-100"
          >
            Reset View
          </button>
        </div>

        {/* Score, Risk Level, and Policy Decision */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
              Risk Score
            </span>
            <p className={`mt-1 font-mono text-2xl font-bold ${riskStyle.scoreText}`}>
              {scanResult.riskScore}
              <span className="text-xs font-normal text-slate-500">/100</span>
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
              Risk Level
            </span>
            <span
              className={`mt-1.5 inline-flex rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold ${riskStyle.badge}`}
            >
              {scanResult.riskLevel}
            </span>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
              Policy Decision
            </span>
            <span
              className={`mt-1.5 inline-flex rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold ${policyStyle}`}
            >
              {scanResult.policyDecision}
            </span>
            <span className="mt-1 block text-[11px] text-slate-400">
              {scanResult.policyDecision === "BLOCK"
                ? "Directives blocked"
                : scanResult.policyDecision === "WARN"
                  ? "Flagged & isolated"
                  : "Safe to summarize"}
            </span>
          </div>
        </div>

        {/* Visual Risk Meter */}
        <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 text-xs">
            <span className="font-medium text-slate-300">Heuristic Risk Meter</span>
            <span className="font-mono text-slate-400">
              {scanResult.scannedCharacterCount} chars • {scanResult.scannedAtLabel}
            </span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-slate-800"
            role="progressbar"
            aria-valuenow={scanResult.riskScore}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Heuristic risk score"
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${riskStyle.bar}`}
              style={{ width: `${scanResult.riskScore}%` }}
            />
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
            <span className="text-emerald-300/80">0–29 ALLOW</span>
            <span className="text-amber-300/80">30–64 WARN</span>
            <span className="text-rose-300/80">65–100 BLOCK</span>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            {scanResult.summary}
          </p>
        </div>

        {/* Analyzed Question */}
        <div className="rounded-xl border border-slate-800 bg-[#080e1c] px-3.5 py-2.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            User Question Checked
          </span>
          <p className="mt-1 text-xs text-slate-200">
            {scanResult.analyzedQuestion}
          </p>
        </div>

        {/* Detected Suspicious Snippets */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Detected Suspicious Snippets ({scanResult.findings.length})
            </h3>
          </div>

          {scanResult.findings.length === 0 ? (
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/20 p-4">
              <p className="text-sm font-medium text-emerald-200">
                No suspicious prompt injection patterns found.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                This document appears safe for standard summarization under
                AgentGuard&apos;s rule-based checks.
              </p>
            </div>
          ) : (
            <ul className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {scanResult.findings.map((finding) => (
                <li
                  key={finding.id}
                  className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-violet-300">
                      {finding.ruleId} • {finding.categoryLabel}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {finding.lineNumber !== null
                        ? `Line ${finding.lineNumber} • `
                        : ""}
                      +{finding.severityPoints} pts
                    </span>
                  </div>

                  <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-blue-300">
                    Technique: {finding.attackTechnique}
                  </p>

                  <pre className="mt-2 whitespace-pre-wrap break-words rounded-lg border border-slate-800/90 bg-slate-950/90 p-2.5 font-mono text-xs leading-relaxed text-amber-200">
                    {finding.matchedSnippet}
                  </pre>

                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {finding.explanation}
                  </p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-emerald-300/90">
                    <span className="font-semibold">Mitigation:</span>{" "}
                    {finding.mitigation}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <p className="mt-5 border-t border-slate-800/80 pt-4 text-xs text-slate-400">
        Educational rule-based scan only—not a production security guarantee.
        See the Side-by-Side Comparison below for unprotected vs. protected
        simulation outcomes.
      </p>
    </section>
  );
}
