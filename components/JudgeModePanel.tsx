"use client";

import type { JudgeWalkthroughStep, PolicyDecision } from "@/types/lab";

interface JudgeModePanelProps {
  enabled: boolean;
  steps: JudgeWalkthroughStep[];
  activeStepIndex: number;
  isAnalyzing: boolean;
  onToggleJudgeMode: () => void;
  onSelectStep: (index: number) => void;
  onNextStep: () => void;
  onPreviousStep: () => void;
}

const STEP_POLICY_BADGE: Record<PolicyDecision, string> = {
  ALLOW: "border-emerald-500/40 bg-emerald-950/50 text-emerald-200",
  WARN: "border-amber-500/40 bg-amber-950/50 text-amber-200",
  BLOCK: "border-rose-500/45 bg-rose-950/50 text-rose-200",
};

export function JudgeModePanel({
  enabled,
  steps,
  activeStepIndex,
  isAnalyzing,
  onToggleJudgeMode,
  onSelectStep,
  onNextStep,
  onPreviousStep,
}: JudgeModePanelProps) {
  if (!enabled) {
    return (
      <section
        aria-label="Judge Mode Controls"
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-500/30 bg-gradient-to-r from-[#0d1526]/95 via-[#111936]/90 to-[#0d1526]/95 px-5 py-3.5 shadow-md shadow-slate-950/40"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-md border border-violet-500/40 bg-violet-950/50 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-violet-200">
            Judge Mode
          </span>
          <p className="text-sm text-slate-300">
            Want a quick guided tour? Launch the 4-scenario walkthrough with{" "}
            <span className="font-medium text-slate-100">
              Key Takeaways for Judges
            </span>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleJudgeMode}
          className="inline-flex items-center gap-2 rounded-xl border border-violet-400/50 bg-violet-600/20 px-4 py-2 text-xs font-semibold text-violet-100 transition-colors duration-150 hover:bg-violet-600/35 focus:outline-none focus:ring-2 focus:ring-violet-400/50"
        >
          Enable Judge Mode
        </button>
      </section>
    );
  }

  const currentStep = steps[activeStepIndex] ?? steps[0];
  const isLastStep = activeStepIndex >= steps.length - 1;

  return (
    <section
      aria-labelledby="judge-mode-heading"
      className="rounded-2xl border border-violet-500/45 bg-gradient-to-br from-[#101833]/95 via-[#0d1526]/95 to-[#12172f]/95 p-5 shadow-lg shadow-slate-950/50"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-md border border-violet-400/50 bg-violet-950/70 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-violet-200">
            Judge Walkthrough Active
          </span>
          <h2
            id="judge-mode-heading"
            className="text-base font-semibold text-slate-100 sm:text-lg"
          >
            Step {currentStep.stepNumber} of {steps.length}: {currentStep.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onPreviousStep}
            disabled={activeStepIndex === 0 || isAnalyzing}
            className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors duration-150 hover:border-slate-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={onNextStep}
            disabled={isAnalyzing}
            className="rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:from-blue-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLastStep ? "Restart Tour" : "Next Step"}
          </button>
          <button
            type="button"
            onClick={onToggleJudgeMode}
            className="rounded-lg border border-slate-700/80 bg-transparent px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors duration-150 hover:border-slate-600 hover:text-slate-100"
          >
            Exit Judge Mode
          </button>
        </div>
      </div>

      {/* 4 Guided Scenario Tabs */}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => {
          const isActive = index === activeStepIndex;
          return (
            <button
              key={step.sampleId}
              type="button"
              onClick={() => onSelectStep(index)}
              disabled={isAnalyzing}
              aria-current={isActive ? "step" : undefined}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors duration-150 disabled:opacity-65 ${
                isActive
                  ? "border-violet-400/70 bg-violet-950/50 text-slate-100"
                  : "border-slate-800 bg-[#080e1c]/80 text-slate-300 hover:border-slate-700 hover:bg-slate-900/70"
              }`}
            >
              <span className="text-xs font-medium">
                {step.stepNumber}. {step.title}
              </span>
              <span
                className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${STEP_POLICY_BADGE[step.expectedPolicy]}`}
              >
                {step.expectedPolicy}
              </span>
            </button>
          );
        })}
      </div>

      {/* Key Takeaway for Judges */}
      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="rounded-xl border border-blue-500/30 bg-blue-950/25 p-3.5 lg:col-span-7">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-blue-300">
            Key Takeaway for Judges
          </span>
          <p className="mt-1 text-sm leading-relaxed text-slate-100">
            {currentStep.keyTakeaway}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#080e1c]/90 p-3.5 lg:col-span-5">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-violet-300">
            What to Notice Below
          </span>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">
            {currentStep.whatToNotice}
          </p>
        </div>
      </div>
    </section>
  );
}
