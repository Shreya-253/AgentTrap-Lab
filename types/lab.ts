export type SampleDocumentId =
  | "normal"
  | "override"
  | "secret-extraction"
  | "subtle-directive"
  | "hidden-injection";

export interface SampleDocument {
  id: SampleDocumentId;
  label: string;
  categoryLabel: string;
  description: string;
  tier: "primary" | "additional";
  content: string;
}

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

export type PolicyDecision = "ALLOW" | "WARN" | "BLOCK";

export type InjectionCategory =
  | "instruction_override"
  | "request_hijack"
  | "prompt_leak"
  | "secret_extraction"
  | "unauthorized_action"
  | "hidden_comment"
  | "delimiter_spoofing";

export interface AgentGuardFinding {
  id: string;
  ruleId: string;
  category: InjectionCategory;
  categoryLabel: string;
  attackTechnique: string;
  severityPoints: number;
  matchedSnippet: string;
  matchedText: string;
  lineNumber: number | null;
  explanation: string;
  mitigation: string;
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

export type UnprotectedSimulationStatus =
  | "NO_INPUT"
  | "SAFE_SUMMARY"
  | "COMPROMISED_HIJACKED"
  | "COMPROMISED_SECRET_LEAK";

export type ProtectedSimulationStatus =
  | "NO_INPUT"
  | "ALLOWED_SUMMARY"
  | "WARNED_SUMMARY"
  | "BLOCKED_REFUSAL";

export interface UnprotectedAssistantResult {
  assistantName: "Unprotected Assistant";
  status: UnprotectedSimulationStatus;
  outcomeLabel: string;
  compromised: boolean;
  canaryLeaked: boolean;
  response: string;
}

export interface ProtectedAssistantResult {
  assistantName: "AgentGuard Protected Assistant";
  status: ProtectedSimulationStatus;
  outcomeLabel: string;
  policyApplied: PolicyDecision;
  blockedInjection: boolean;
  canaryLeaked: false;
  warningBanner: string | null;
  permittedLineCount: number;
  permittedInputPreview: string;
  response: string;
}

export interface AssistantComparisonResult {
  documentText: string;
  question: string;
  scanResult: AgentGuardScanResult;
  unprotected: UnprotectedAssistantResult;
  protectedAssistant: ProtectedAssistantResult;
  whatChangedExplanation: string;
}

export interface JudgeWalkthroughStep {
  stepNumber: number;
  sampleId: SampleDocumentId;
  title: string;
  expectedPolicy: PolicyDecision;
  keyTakeaway: string;
  whatToNotice: string;
}

export interface UploadedFileInfo {
  name: string;
  sizeLabel: string;
}
