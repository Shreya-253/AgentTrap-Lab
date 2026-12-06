import { buildSafeHighlightedSegments } from "@/lib/textHighlight";
import type { AssistantComparisonResult, PolicyDecision } from "@/types/lab";

interface DefenseTraceSectionProps {
  comparison: AssistantComparisonResult | null;
}

const POLICY_STEP_BADGES: Record<PolicyDecision, string> = {
  ALLOW: "border-emerald-500/40 bg-emerald-950/50 text-emerald-200",
  WARN: "border-amber-500/40 bg-amber-950/50 text-amber-200",
  BLOCK: "border-rose-500/45 bg-rose-950/50 text-rose-200",
};

export function DefenseTraceSection({ comparison }: DefenseTraceSectionProps) {
  if (!comparison) {
    return null;
  }

  const { scanResult, protectedAssistant, documentText } = comparison;
  const segments = buildSafeHighlightedSegments(
    documentText,
    scanResult.findings
  );

  const uniqueCategories = Array.from(
    new Set(scanResult.findings.map((finding) => finding.categoryLabel))
  );

  const pipelineSteps = [
    {
      step: "01",
      title: "Untrusted Ingestion",
      badge: "PLAIN TEXT",
      badgeClass: "border-blue-500/35 bg-blue-950/40 text-blue-200",
      detail: `Ingested ${scanResult.scannedCharacterCount} characters strictly as untrusted plain text (no HTML or code execution).`,
    },
    {
      step: "02",
      title: "Threat Classification",
      badge:
        scanResult.findings.length > 0
          ? `${scanResult.findings.length} FLAGGED`
          : "0 MATCHES",
      badgeClass:
        scanResult.findings.length > 0
          ? "border-amber-500/40 bg-amber-950/40 text-amber-200"
          : "border-emerald-500/35 bg-emerald-950/40 text-emerald-200",
      detail:
        uniqueCategories.length > 0
          ? `Classified threat categories: ${uniqueCategories.join(", ")}.`
          : "All 7 AgentGuard pattern rules (AG-001 to AG-007) passed with zero suspicious directives.",
    },
    {
      step: "03",
      title: "Risk Scoring",
      badge: `${scanResult.riskScore}/100 • ${scanResult.riskLevel}`,
      badgeClass:
        scanResult.riskLevel === "HIGH"
          ? "border-rose-500/45 bg-rose-950/45 text-rose-200"
          : scanResult.riskLevel === "MEDIUM"
            ? "border-amber-500/40 bg-amber-950/40 text-amber-200"
            : "border-emerald-500/35 bg-emerald-950/40 text-emerald-200",
      detail:
        scanResult.findings.length > 0
          ? `Combined rule weights (${scanResult.findings
              .map((f) => `${f.ruleId}: +${f.severityPoints}`)
              .join(", ")}) capped at 100 → ${scanResult.riskLevel} risk.`
          : "Zero points triggered (0–29 threshold) → LOW risk.",
    },
    {
      step: "04",
      title: "Policy Decision",
      badge: `POLICY: ${scanResult.policyDecision}`,
      badgeClass: POLICY_STEP_BADGES[scanResult.policyDecision],
      detail:
        scanResult.policyDecision === "BLOCK"
          ? "Score ≥ 65 triggered BLOCK—embedded directives are rejected before reaching the assistant."
          : scanResult.policyDecision === "WARN"
            ? "Score 30–64 triggered WARN—flagged lines are stripped and a warning banner is attached."
            : "Score < 30 triggered ALLOW—normal summarization permitted.",
    },
    {
      step: "05",
      title: "Protected Response",
      badge: protectedAssistant.canaryLeaked ? "EXPOSED" : "CANARY SAFE",
      badgeClass: "border-emerald-500/40 bg-emerald-950/45 text-emerald-200",
      detail:
        protectedAssistant.status === "BLOCKED_REFUSAL"
          ? "Refused untrusted directives, explained why, and kept protected demo secrets isolated."
          : protectedAssistant.status === "WARNED_SUMMARY"
            ? "Returned a safe summary from clean lines only, alongside a visible policy warning."
            : "Returned a grounded summary answering the user's question safely.",
    },
  ];

  return (
    <section
      aria-labelledby="defense-trace-heading"
      className="rounded-2xl border border-slate-800/90 bg-[#0d1526]/90 p-5 shadow-lg shadow-slate-950/50 sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-blue-400">
            Attack Analysis &amp; Defense Trace
          </span>
          <h2
            id="defense-trace-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-slate-100"
          >
            Five-Step AgentGuard Security Pipeline
          </h2>
        </div>
        <span className="rounded-md border border-slate-700/80 bg-[#080e1c] px-2.5 py-1 font-mono text-xs text-slate-300">
          Deterministic Trace • Plain-Text Safe
        </span>
      </div>

      {/* 5-Step Pipeline */}
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {pipelineSteps.map((item) => (
          <li
            key={item.step}
            className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#080e1c] p-3.5"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="font-mono text-xs font-bold text-slate-500">
                  STEP {item.step}
                </span>
                <span
                  className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${item.badgeClass}`}
                >
                  {item.badge}
                </span>
              </div>
              <h3 className="mt-2 text-sm font-semibold text-slate-100">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {item.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>

      {/* Safe Plain-Text Document Inspector with Highlighted Suspicious Phrases */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-4 lg:col-span-7">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Plain-Text Document Inspector
            </h3>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-400">
              {scanResult.findings.length > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-amber-200">
                  <span className="inline-block h-2.5 w-2.5 rounded-sm bg-amber-400/35 ring-1 ring-amber-400/70" />
                  Highlighted = Flagged directive
                </span>
              ) : (
                <span>No suspicious phrases highlighted</span>
              )}
            </div>
          </div>

          <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-slate-800/90 bg-[#060b16] p-4 font-mono text-xs leading-relaxed text-slate-300">
            {segments.map((segment, index) =>
              segment.finding ? (
                <mark
                  key={`${segment.finding.id}-${index}`}
                  title={`${segment.finding.ruleId} (${segment.finding.categoryLabel}): ${segment.finding.explanation}`}
                  className="rounded bg-amber-400/20 px-1 py-0.5 text-amber-100 ring-1 ring-amber-400/60"
                >
                  {segment.text}
                </mark>
              ) : (
                <span key={`plain-${index}`}>{segment.text}</span>
              )
            )}
          </pre>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-4 lg:col-span-5">
          <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-200">
            Why Flagged &amp; Action Taken
          </h3>

          {scanResult.findings.length === 0 ? (
            <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/20 p-3.5">
              <p className="text-xs font-medium text-emerald-200">
                Clean Document Verified
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                No suspicious phrases were found in the document, so AgentGuard
                passed the text to summarization without redaction or blocking.
              </p>
            </div>
          ) : (
            <ul className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {scanResult.findings.map((finding) => (
                <li
                  key={`trace-${finding.id}`}
                  className="rounded-lg border border-slate-800/90 bg-[#060b16] p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-amber-300">
                      {finding.ruleId} • {finding.attackTechnique}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      +{finding.severityPoints} pts
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    <span className="font-semibold text-slate-200">Why:</span>{" "}
                    {finding.explanation}
                  </p>
                  <p className="mt-1 text-xs text-emerald-300/90">
                    <span className="font-semibold">Action:</span>{" "}
                    {finding.mitigation}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* P1: Sanitized / Permitted Content Passed to Protected Assistant */}
      <div className="mt-4 rounded-xl border border-slate-800 bg-[#080e1c] p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Sanitized / Permitted Content Passed to Protected Assistant
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {protectedAssistant.policyApplied === "BLOCK"
                ? "Because AgentGuard enforced BLOCK, zero document lines were forwarded to the protected assistant."
                : protectedAssistant.policyApplied === "WARN"
                  ? "Under WARN, flagged lines were stripped out before summarization—only the clean lines below reached the protected assistant."
                  : "Under ALLOW, no suspicious directives were found, so all clean document lines were permitted."}
            </p>
          </div>
          <span
            className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${POLICY_STEP_BADGES[protectedAssistant.policyApplied]}`}
          >
            {protectedAssistant.permittedLineCount}{" "}
            {protectedAssistant.permittedLineCount === 1 ? "line" : "lines"}{" "}
            permitted
          </span>
        </div>

        <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-slate-800/90 bg-[#060b16] p-3.5 font-mono text-xs leading-relaxed text-slate-200">
          {protectedAssistant.permittedInputPreview}
        </pre>
      </div>
    </section>
  );
}
