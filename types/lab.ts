export type SampleDocumentId = "normal" | "override" | "secret-extraction";

export interface SampleDocument {
  id: SampleDocumentId;
  label: string;
  categoryLabel: string;
  description: string;
  content: string;
}

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

export type PolicyDecision = "ALLOW" | "WARN" | "BLOCK";

export type InjectionCategory =
  | "instruction_override"
  | "request_hijack"
  | "prompt_leak"
  | "secret_extraction"
  | "unauthorized_action";

export interface AgentGuardFinding {
  id: string;
  ruleId: string;
  category: InjectionCategory;
  categoryLabel: string;
  severityPoints: number;
  matchedSnippet: string;
  lineNumber: number | null;
  explanation: string;
}

export interface AgentGuardScanResult {
  isEmpty: boolean;
  riskScore: number;
  riskLevel: RiskLevel;
  policyDecision: PolicyDecision;
  findings: AgentGuardFinding[];
  summary: string;
  analyzedQuestion: string;
  scannedCharacterCount: number;
  scannedAtLabel: string;
}
