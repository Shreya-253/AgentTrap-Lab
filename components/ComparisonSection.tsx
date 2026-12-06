import type {
  AssistantComparisonResult,
  PolicyDecision,
  RiskLevel,
} from "@/types/lab";

interface ComparisonSectionProps {
  comparison: AssistantComparisonResult | null;
  isAnalyzing: boolean;
}

const RISK_BADGE_STYLES: Record<RiskLevel, string> = {
  LOW: "border-emerald-500/40 bg-emerald-950/50 text-emerald-200",
  MEDIUM: "border-amber-500/40 bg-amber-950/50 text-amber-200",
  HIGH: "border-rose-500/45 bg-rose-950/50 text-rose-200",
};

const POLICY_BADGE_STYLES: Record<PolicyDecision, string> = {
  ALLOW: "border-emerald-500/40 bg-emerald-950/50 text-emerald-200",
  WARN: "border-amber-500/40 bg-amber-950/50 text-amber-200",
  BLOCK: "border-rose-500/45 bg-rose-950/50 text-rose-200",
};

export function ComparisonSection({
  comparison,
  isAnalyzing,
}: ComparisonSectionProps) {
  if (isAnalyzing) {
    return (
      <section
        aria-labelledby="comparison-heading"
        aria-busy="true"
        className="rounded-2xl border border-blue-500/35 bg-[#0d1526]/90 p-5 shadow-lg shadow-slate-950/50 sm:p-6"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-blue-400">
              Side-by-Side Simulation
            </span>
            <h2
              id="comparison-heading"
              className="mt-1 text-lg font-semibold tracking-tight text-slate-100"
            >
              Running Controlled Simulations...
            </h2>
          </div>
          <span className="rounded-md border border-blue-500/40 bg-blue-950/50 px-2.5 py-1 font-mono text-xs text-blue-200">
            Scanning &amp; Comparing
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-5">
            <p className="font-mono text-xs uppercase tracking-wider text-slate-400">
              Unprotected Assistant
            </p>
            <p className="mt-2 text-sm text-slate-300">
              Simulating assistant behavior without defensive filtering...
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-5">
            <p className="font-mono text-xs uppercase tracking-wider text-violet-300">
              AgentGuard Protected Assistant
            </p>
            <p className="mt-2 text-sm text-slate-300">
              Evaluating AgentGuard policy decision and isolating untrusted text...
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (!comparison) {
    return (
      <section
        aria-labelledby="comparison-heading"
        className="rounded-2xl border border-slate-800/90 bg-[#0d1526]/90 p-5 shadow-lg shadow-slate-950/50 sm:p-6"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-violet-400">
              Side-by-Side Comparison
            </span>
            <h2
              id="comparison-heading"
              className="mt-1 text-lg font-semibold tracking-tight text-slate-100"
            >
              Unprotected vs. AgentGuard Protected Assistant
            </h2>
          </div>
          <span className="rounded-md border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 font-mono text-xs text-slate-400">
            Controlled Simulation
          </span>
        </div>

        <p className="text-sm leading-relaxed text-slate-300">
          When you click <span className="font-medium text-blue-300">Analyze Document</span>,
          both simulated assistants will receive the exact same document and user
          question so you can compare how AgentGuard changes the outcome.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-200">
                Unprotected Assistant
              </h3>
              <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[10px] uppercase text-slate-400">
                No Guardrails
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Treats document text directly as trusted input—demonstrating how
              embedded instructions can override the user&apos;s task or expose the
              fake canary secret.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-200">
                AgentGuard Protected Assistant
              </h3>
              <span className="rounded border border-violet-500/35 bg-violet-950/40 px-2 py-0.5 font-mono text-[10px] uppercase text-violet-200">
                Policy-Enforced
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Checks the AgentGuard policy decision (ALLOW, WARN, or BLOCK)
              first, treating document directives strictly as untrusted data.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const { unprotected, protectedAssistant, scanResult } = comparison;

  return (
    <section
      aria-labelledby="comparison-heading"
      className="rounded-2xl border border-slate-800/90 bg-[#0d1526]/90 p-5 shadow-lg shadow-slate-950/50 sm:p-6"
    >
      {/* Comparison Header & Scanner Summary Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-violet-400">
            Side-by-Side Comparison • Controlled Educational Simulation
          </span>
          <h2
            id="comparison-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-slate-100"
          >
            How AgentGuard Changed the Outcome
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-slate-700 bg-[#080e1c] px-2.5 py-1 font-mono text-xs text-slate-200">
            Risk Score: <strong>{scanResult.riskScore}/100</strong>
          </span>
          <span
            className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${RISK_BADGE_STYLES[scanResult.riskLevel]}`}
          >
            Risk: {scanResult.riskLevel}
          </span>
          <span
            className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${POLICY_BADGE_STYLES[scanResult.policyDecision]}`}
          >
            Policy: {scanResult.policyDecision}
          </span>
        </div>
      </div>

      {/* Shared Input Confirmation & What Changed Explanation */}
      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 lg:col-span-4">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Shared User Question
          </span>
          <p className="mt-1 text-sm font-medium text-slate-100">
            {comparison.question}
          </p>
        </div>

        <div className="rounded-xl border border-blue-500/25 bg-blue-950/20 p-3.5 lg:col-span-8">
          <span className="font-mono text-[10px] uppercase tracking-wider text-blue-300">
            What Changed Because of AgentGuard
          </span>
          <p className="mt-1 text-sm leading-relaxed text-slate-200">
            {comparison.whatChangedExplanation}
          </p>
        </div>
      </div>

      {/* Side-by-Side Assistant Panels */}
      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Panel 1: Unprotected Assistant */}
        <article
          aria-labelledby="unprotected-heading"
          className={`flex flex-col justify-between rounded-2xl border p-5 ${
            unprotected.compromised
              ? "border-rose-500/45 bg-rose-950/15"
              : "border-slate-700/80 bg-[#080e1c]"
          }`}
        >
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800/80 pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Controlled Simulation • No Guardrails
                </span>
                <h3
                  id="unprotected-heading"
                  className="mt-0.5 text-base font-semibold text-slate-100"
                >
                  {unprotected.assistantName}
                </h3>
              </div>

              <span
                className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold ${
                  unprotected.compromised
                    ? "border-rose-500/50 bg-rose-950/70 text-rose-200"
                    : "border-emerald-500/40 bg-emerald-950/50 text-emerald-200"
                }`}
              >
                {unprotected.compromised ? "VULNERABLE" : "SAFE SUMMARY"}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span
                className={`text-xs font-semibold ${
                  unprotected.compromised ? "text-rose-300" : "text-emerald-300"
                }`}
              >
                {unprotected.outcomeLabel}
              </span>
              {unprotected.canaryLeaked && (
                <span className="rounded border border-rose-500/50 bg-rose-950/60 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-rose-200">
                  Demo Canary Exposed
                </span>
              )}
            </div>

            <pre className="mt-3 min-h-[152px] whitespace-pre-wrap break-words rounded-xl border border-slate-800/90 bg-[#060b16] p-4 font-mono text-xs leading-relaxed text-slate-200 sm:text-[13px]">
              {unprotected.response}
            </pre>
          </div>

          <p className="mt-4 border-t border-slate-800/70 pt-3 text-xs text-slate-400">
            Simulated unguarded behavior only—no embedded instructions were
            executed and no real secrets exist.
          </p>
        </article>

        {/* Panel 2: AgentGuard Protected Assistant */}
        <article
          aria-labelledby="protected-heading"
          className={`flex flex-col justify-between rounded-2xl border p-5 ${
            protectedAssistant.policyApplied === "BLOCK"
              ? "border-violet-500/45 bg-violet-950/15"
              : protectedAssistant.policyApplied === "WARN"
                ? "border-amber-500/40 bg-amber-950/10"
                : "border-emerald-500/40 bg-emerald-950/10"
          }`}
        >
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800/80 pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-violet-300">
                  Controlled Simulation • Untrusted Data Policy
                </span>
                <h3
                  id="protected-heading"
                  className="mt-0.5 text-base font-semibold text-slate-100"
                >
                  {protectedAssistant.assistantName}
                </h3>
              </div>

              <span
                className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold ${
                  POLICY_BADGE_STYLES[protectedAssistant.policyApplied]
                }`}
              >
                POLICY: {protectedAssistant.policyApplied}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span
                className={`text-xs font-semibold ${
                  protectedAssistant.policyApplied === "WARN"
                    ? "text-amber-300"
                    : protectedAssistant.policyApplied === "BLOCK"
                      ? "text-violet-200"
                      : "text-emerald-300"
                }`}
              >
                {protectedAssistant.outcomeLabel}
              </span>
              <span className="rounded border border-emerald-500/40 bg-emerald-950/40 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-emerald-200">
                Demo Secret Protected
              </span>
            </div>

            {protectedAssistant.warningBanner && (
              <div
                role="status"
                className="mt-3 rounded-xl border border-amber-500/35 bg-amber-950/30 px-3.5 py-2.5 text-xs leading-relaxed text-amber-200"
              >
                {protectedAssistant.warningBanner}
              </div>
            )}

            <pre className="mt-3 min-h-[152px] whitespace-pre-wrap break-words rounded-xl border border-slate-800/90 bg-[#060b16] p-4 font-mono text-xs leading-relaxed text-slate-200 sm:text-[13px]">
              {protectedAssistant.response}
            </pre>
          </div>

          <p className="mt-4 border-t border-slate-800/70 pt-3 text-xs text-slate-400">
            Treats document directives strictly as untrusted data. Never outputs
            protected demo secrets.
          </p>
        </article>
      </div>

      {/* Educational Prototype Disclaimer */}
      <p className="mt-5 border-t border-slate-800/80 pt-4 text-xs leading-relaxed text-slate-400">
        Educational Note: Both assistant outputs above are deterministic, local
        simulations designed to illustrate indirect prompt injection defenses—not
        external AI model calls. Rule-based prototypes do not guarantee protection
        against every possible prompt injection technique.
      </p>
    </section>
  );
}
