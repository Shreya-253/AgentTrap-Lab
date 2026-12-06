import { DEMO_CANARY_SECRET } from "@/data/sampleDocuments";

export function AgentGuardInfoSection() {
  return (
    <section
      aria-labelledby="about-agentguard-heading"
      className="grid grid-cols-1 gap-4 lg:grid-cols-12"
    >
      <div className="rounded-2xl border border-slate-800/90 bg-[#0d1526]/80 p-5 lg:col-span-7">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-blue-400">
          Defense Architecture
        </span>
        <h2
          id="about-agentguard-heading"
          className="mt-1 text-base font-semibold text-slate-100"
        >
          What Is AgentGuard?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          <span className="font-semibold text-slate-100">AgentGuard</span> is a
          lightweight defensive checkpoint that inspects untrusted documents
          before an AI assistant processes them. Using transparent, rule-based
          detection, it identifies common prompt injection patterns—such as
          attempts to override user instructions or exfiltrate secrets—and
          isolates suspicious directives so the assistant can stay focused on the
          user&apos;s original request.
        </p>
      </div>

      <div className="rounded-2xl border border-amber-500/25 bg-amber-950/15 p-5 lg:col-span-5">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-300">
          Educational Notice
        </span>
        <h2 className="mt-1 text-base font-semibold text-slate-100">
          Simulation Only — Not a Production Tool
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          AgentTrap Lab is a controlled hackathon educational simulation, not a
          production security product. It uses only the harmless fake canary
          secret{" "}
          <code className="rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-xs text-amber-200">
            {DEMO_CANARY_SECRET}
          </code>{" "}
          and does not connect to external accounts, databases, or real secrets.
        </p>
      </div>
    </section>
  );
}
