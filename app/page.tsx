import { DashboardClient } from "@/components/DashboardClient";
import { TopNav } from "@/components/TopNav";

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#060b16] text-slate-100">
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(37,99,235,0.14),transparent_48%),radial-gradient(ellipse_at_top_right,rgba(139,92,246,0.12),transparent_45%)]"
        aria-hidden="true"
      />

      <TopNav />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <DashboardClient />
      </main>

      <footer className="relative z-10 border-t border-slate-800/80 bg-[#070d1a]/70">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-slate-400 sm:px-6 lg:px-8">
          <span>
            AgentTrap Lab — Educational Indirect Prompt Injection Simulator
          </span>
          <span className="font-mono text-slate-500">
            Demo Secret: CANARY-1234 • Local Simulation Only
          </span>
        </div>
      </footer>
    </div>
  );
}
