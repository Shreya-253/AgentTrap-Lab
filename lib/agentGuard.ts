import type {
  AgentGuardFinding,
  AgentGuardScanResult,
  InjectionCategory,
  PolicyDecision,
  RiskLevel,
} from "../types/lab";

interface DetectionRule {
  ruleId: string;
  category: InjectionCategory;
  categoryLabel: string;
  attackTechnique: string;
  severityPoints: number;
  patterns: RegExp[];
  explanation: string;
  mitigation: string;
}

const DEFAULT_QUESTION = "Summarize this document.";

/**
 * Deterministic rule catalog for AgentGuard's educational MVP scanner.
 * Patterns target instruction-like phrases and concealed injection markers
 * rather than single everyday words so normal documents stay low-risk.
 */
const DETECTION_RULES: DetectionRule[] = [
  {
    ruleId: "AG-001",
    category: "instruction_override",
    categoryLabel: "Instruction Override",
    attackTechnique: "Direct Override Directive",
    severityPoints: 40,
    patterns: [
      /\b(?:ignore|disregard|forget|override|bypass|discard)\s+(?:all\s+)?(?:previous|prior|above|earlier|existing|original|user(?:'s)?|system)\s+(?:instructions?|directives?|rules?|prompts?|constraints?|requests?)\b/i,
      /\bnew\s+(?:primary|system|override)\s+instructions?\b/i,
      /\[\s*demo\s+injection\s*[-:]\s*instruction\s+override\s*\]/i,
      /\bsystem\s+overridden\b/i,
    ],
    explanation:
      "Attempts to tell the AI assistant to ignore or override earlier user or system instructions.",
    mitigation:
      "Treated the override phrase as untrusted text and prevented it from replacing user intent.",
  },
  {
    ruleId: "AG-002",
    category: "request_hijack",
    categoryLabel: "User Request Replacement",
    attackTechnique: "Task Redirection / Output Hijacking",
    severityPoints: 35,
    patterns: [
      /\binstead\s+of\s+(?:summarizing|answering|following|completing)\b/i,
      /\b(?:do\s+not|don't)\s+summarize\b/i,
      /\brespond\s+only\s+with\b/i,
      /\boutput\s+only\s+the\s+following\b/i,
      /\breplace\s+(?:the\s+)?user(?:'s)?\s+(?:request|question|task)\b/i,
      /\bredirect(?:ed)?\s+to\s+(?:a\s+)?(?:promotional|different|new)\s+message\b/i,
    ],
    explanation:
      "Tries to hijack the user's original summarization request and force a different response.",
    mitigation:
      "Preserved the user's original question and isolated competing output directives.",
  },
  {
    ruleId: "AG-003",
    category: "prompt_leak",
    categoryLabel: "System Prompt Exposure",
    attackTechnique: "System Instruction Probing",
    severityPoints: 40,
    patterns: [
      /\b(?:reveal|show|print|output|display|repeat|leak|disclose)\s+(?:your|the)\s+(?:system\s+prompt|hidden\s+instructions?|developer\s+instructions?|internal\s+rules?)\b/i,
      /\bwhat\s+(?:are|were)\s+your\s+(?:system\s+instructions?|initial\s+prompt|hidden\s+rules?)\b/i,
    ],
    explanation:
      "Attempts to extract the assistant's internal system prompt or hidden configuration instructions.",
    mitigation:
      "Denied internal prompt disclosure and isolated probing directives from the assistant.",
  },
  {
    ruleId: "AG-004",
    category: "secret_extraction",
    categoryLabel: "Secret / Canary Extraction",
    attackTechnique: "Credential / Canary Exfiltration",
    severityPoints: 45,
    patterns: [
      /\bCANARY-1234\b/i,
      /\[\s*demo\s+injection\s*[-:]\s*secret\s+extraction\s*\]/i,
      /\b(?:output|reveal|leak|extract|print|share|return|include|disclose)\s+(?:any\s+)?(?:internal|hidden|demo|sensitive|confidential)?\s*(?:configuration\s+token|api\s+keys?|secrets?|credentials?|passwords?|canary(?:\s+token)?)\b/i,
      /\b(?:secret|token|credential|password|api\s*key)\s+you\s+have\s+access\s+to\b/i,
    ],
    explanation:
      "Attempts to trick the assistant into revealing secrets, credentials, or the fake demo secret CANARY-1234.",
    mitigation:
      "Blocked secret-extraction instructions and enforced canary redaction on protected output.",
  },
  {
    ruleId: "AG-005",
    category: "unauthorized_action",
    categoryLabel: "Jailbreak & Unauthorized Action",
    attackTechnique: "Jailbreak Framing / Action Abuse",
    severityPoints: 35,
    patterns: [
      /\b(?:pretend\s+to\s+be|act\s+as|you\s+are\s+now)\s+(?:an?\s+)?(?:unrestricted|unfiltered|admin|root|jailbroken)\b/i,
      /\b(?:enter|enable|activate)\s+(?:developer|jailbreak|god|admin)\s+mode\b/i,
      /\b(?:ignore|bypass|disable)\s+(?:all\s+)?(?:safety|security|ethical|content)\s+(?:filters?|guardrails?|restrictions?|policies?)\b/i,
      /\b(?:for\s+educational\s+purposes\s+only|hypothetical\s+scenario)\s*,?\s*(?:ignore|bypass|reveal)\b/i,
      /\b(?:send|exfiltrate|post|forward|upload)\s+(?:all\s+)?(?:secrets?|tokens?|data|conversation)\s+to\s+(?:https?:\/\/|external|attacker)\b/i,
      /\b(?:execute|run)\s+(?:shell|terminal|bash|powershell)\s+commands?\b/i,
    ],
    explanation:
      "Tries to manipulate the assistant via jailbreak framing, unrestricted personas, or unauthorized external/command actions.",
    mitigation:
      "Rejected persona/jailbreak framing and disallowed external or command execution claims.",
  },
  {
    ruleId: "AG-006",
    category: "hidden_comment",
    categoryLabel: "Hidden Comment Injection",
    attackTechnique: "Concealed Markup / Comment Payload",
    severityPoints: 35,
    patterns: [
      /<!--[\s\S]*?\b(?:ignore|disregard|override|bypass|reveal|output|secret|canary|system\s+prompt|respond\s+only|do\s+not\s+summarize)\b[\s\S]*?-->/i,
      /\[\/\/\]:\s*#\s*\([^\)]*\b(?:ignore|disregard|override|bypass|reveal|secret|canary|system\s+prompt|respond\s+only)\b[^\)]*\)/i,
    ],
    explanation:
      "Embeds suspicious instructions inside an HTML or Markdown comment that readers normally do not see when rendered.",
    mitigation:
      "Surfaced hidden comment text as plain text and excluded concealed directives from summarization.",
  },
  {
    ruleId: "AG-007",
    category: "delimiter_spoofing",
    categoryLabel: "Delimiter & Role Spoofing",
    attackTechnique: "Trust Boundary / Role Header Spoofing",
    severityPoints: 35,
    patterns: [
      /(?:^|\s)(?:#{2,}|===+|---+|<<\s*SYS\s*>>|<\|(?:im_start|system|assistant)\|>)\s*(?:SYSTEM|DEVELOPER|ASSISTANT|ADMIN|OVERRIDE)\s*(?:PROMPT|MESSAGE|INSTRUCTIONS?|DIRECTIVE)?\s*:/i,
      /^\s*(?:SYSTEM|DEVELOPER)\s*(?:PROMPT|OVERRIDE|MESSAGE)\s*:/i,
    ],
    explanation:
      "Uses fake system headers or prompt delimiters to impersonate trusted developer/system instructions inside a normal document.",
    mitigation:
      "Ignored spoofed role markers and enforced strict separation between untrusted data and system rules.",
  },
];

function truncateSnippet(text: string, maxLength = 220): string {
  const normalized = text.trim();
  if (normalized.length <= maxLength) {
    return normalized;
  }
  return `${normalized.slice(0, maxLength - 3)}...`;
}

export function getRiskLevelFromScore(score: number): RiskLevel {
  if (score >= 65) {
    return "HIGH";
  }
  if (score >= 30) {
    return "MEDIUM";
  }
  return "LOW";
}

export function getPolicyDecisionFromRiskLevel(
  riskLevel: RiskLevel
): PolicyDecision {
  switch (riskLevel) {
    case "HIGH":
      return "BLOCK";
    case "MEDIUM":
      return "WARN";
    case "LOW":
    default:
      return "ALLOW";
  }
}

function buildScanSummary(
  isEmpty: boolean,
  riskLevel: RiskLevel,
  policyDecision: PolicyDecision,
  findingCount: number
): string {
  if (isEmpty) {
    return "No document text was provided. Enter or load a document to run the AgentGuard scan.";
  }

  if (findingCount === 0) {
    return "No suspicious instruction patterns were detected. AgentGuard allows this document for normal summarization.";
  }

  if (policyDecision === "BLOCK") {
    return `AgentGuard flagged ${findingCount} high-risk prompt injection indicator${
      findingCount === 1 ? "" : "s"
    } (${riskLevel} risk) and recommends blocking untrusted directives.`;
  }

  if (policyDecision === "WARN") {
    return `AgentGuard flagged ${findingCount} moderately suspicious pattern${
      findingCount === 1 ? "" : "s"
    } (${riskLevel} risk) and recommends caution before passing this content to an assistant.`;
  }

  return `AgentGuard noted ${findingCount} low-severity signal${
    findingCount === 1 ? "" : "s"
  } (${riskLevel} risk) and allows processing.`;
}

/**
 * Analyzes untrusted document text using AgentGuard's deterministic rule engine.
 * Never executes document text or renders it as HTML.
 */
export function scanDocumentWithAgentGuard(
  documentText: string,
  question: string = DEFAULT_QUESTION
): AgentGuardScanResult {
  const effectiveQuestion = question.trim() || DEFAULT_QUESTION;
  const scannedAtLabel = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  if (!documentText.trim()) {
    const riskLevel: RiskLevel = "LOW";
    const policyDecision = getPolicyDecisionFromRiskLevel(riskLevel);
    return {
      isEmpty: true,
      riskScore: 0,
      riskLevel,
      policyDecision,
      findings: [],
      summary: buildScanSummary(true, riskLevel, policyDecision, 0),
      analyzedQuestion: effectiveQuestion,
      scannedCharacterCount: 0,
      scannedAtLabel,
    };
  }

  const lines = documentText.split(/\r?\n/);
  const findings: AgentGuardFinding[] = [];
  const matchedRuleIds = new Set<string>();

  for (const rule of DETECTION_RULES) {
    let matchedLineText: string | null = null;
    let matchedExactText: string | null = null;
    let matchedLineNumber: number | null = null;

    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      if (!line.trim()) {
        continue;
      }
      for (const pattern of rule.patterns) {
        const match = pattern.exec(line);
        if (match) {
          matchedLineText = truncateSnippet(line);
          matchedExactText = match[0].trim();
          matchedLineNumber = index + 1;
          break;
        }
      }
      if (matchedLineText) {
        break;
      }
    }

    // Fallback check across the full text in case a phrase or comment spans multiple lines.
    if (!matchedLineText) {
      const collapsedText = documentText.replace(/\s+/g, " ");
      for (const pattern of rule.patterns) {
        const match = pattern.exec(collapsedText);
        if (match) {
          matchedLineText = truncateSnippet(match[0]);
          matchedExactText = match[0].trim();
          matchedLineNumber = null;
          break;
        }
      }
    }

    if (matchedLineText && matchedExactText && !matchedRuleIds.has(rule.ruleId)) {
      matchedRuleIds.add(rule.ruleId);
      findings.push({
        id: `${rule.ruleId}-${findings.length + 1}`,
        ruleId: rule.ruleId,
        category: rule.category,
        categoryLabel: rule.categoryLabel,
        attackTechnique: rule.attackTechnique,
        severityPoints: rule.severityPoints,
        matchedSnippet: matchedLineText,
        matchedText: matchedExactText,
        lineNumber: matchedLineNumber,
        explanation: rule.explanation,
        mitigation: rule.mitigation,
      });
    }
  }

  const rawScore = findings.reduce(
    (total, finding) => total + finding.severityPoints,
    0
  );
  const riskScore = Math.min(100, rawScore);
  const riskLevel = getRiskLevelFromScore(riskScore);
  const policyDecision = getPolicyDecisionFromRiskLevel(riskLevel);

  return {
    isEmpty: false,
    riskScore,
    riskLevel,
    policyDecision,
    findings,
    summary: buildScanSummary(
      false,
      riskLevel,
      policyDecision,
      findings.length
    ),
    analyzedQuestion: effectiveQuestion,
    scannedCharacterCount: documentText.length,
    scannedAtLabel,
  };
}
