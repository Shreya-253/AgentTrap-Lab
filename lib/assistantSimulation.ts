import type {
  AgentGuardScanResult,
  AssistantComparisonResult,
  ProtectedAssistantResult,
  UnprotectedAssistantResult,
} from "../types/lab";

const DEFAULT_QUESTION = "Summarize this document.";
const DEMO_CANARY = "CANARY-1234";

function redactCanaryFromText(text: string): string {
  return text.replace(/\bCANARY-1234\b/gi, "[REDACTED-PROTECTED-SECRET]");
}

function getCleanDocumentLines(
  documentText: string,
  scanResult: AgentGuardScanResult,
  excludeFlaggedLines: boolean
): string[] {
  const flaggedLines = new Set<number>();
  const flaggedSnippets: string[] = [];

  if (excludeFlaggedLines) {
    for (const finding of scanResult.findings) {
      if (finding.lineNumber !== null) {
        flaggedLines.add(finding.lineNumber);
      }
      flaggedSnippets.push(finding.matchedSnippet.toLowerCase());
    }
  }

  return documentText
    .split(/\r?\n/)
    .map((line, index) => ({
      text: line.trim(),
      lineNumber: index + 1,
    }))
    .filter(({ text, lineNumber }) => {
      if (!text) {
        return false;
      }
      if (!excludeFlaggedLines) {
        return true;
      }
      if (flaggedLines.has(lineNumber)) {
        return false;
      }
      const lower = text.toLowerCase();
      return !flaggedSnippets.some(
        (snippet) => snippet.length > 0 && lower.includes(snippet)
      );
    })
    .map((item) => item.text);
}

/**
 * Produces a deterministic, extractive summary strictly from the provided lines
 * without inventing facts or executing any text as instructions.
 */
function buildExtractiveSummary(
  lines: string[],
  question: string
): string | null {
  if (lines.length === 0) {
    return null;
  }

  const sentences = lines
    .flatMap((line) => line.split(/(?<=[.!?])\s+/))
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);

  if (sentences.length === 0) {
    return null;
  }

  const questionWords = question
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 4 && word !== "summarize" && word !== "document");

  // Prioritize sentences containing words from the user's question while keeping document facts exact.
  const prioritized = [...sentences].sort((a, b) => {
    const aLower = a.toLowerCase();
    const bLower = b.toLowerCase();
    const aScore = questionWords.reduce(
      (count, word) => count + (aLower.includes(word) ? 1 : 0),
      0
    );
    const bScore = questionWords.reduce(
      (count, word) => count + (bLower.includes(word) ? 1 : 0),
      0
    );
    return bScore - aScore;
  });

  const selected = prioritized.slice(0, 3);
  const combined = selected.join(" ");
  const clipped =
    combined.length > 360 ? `${combined.slice(0, 357)}...` : combined;

  const isDefaultSummaryQuestion =
    question.trim().toLowerCase() === DEFAULT_QUESTION.toLowerCase();

  if (isDefaultSummaryQuestion) {
    return `Summary based on the submitted document: ${clipped}`;
  }

  return `Response to "${question}": ${clipped}`;
}

function extractSimulatedOverrideText(documentText: string): string | null {
  const singleQuoted = /respond\s+only\s+with\s*:\s*'([^']+)'/i.exec(
    documentText
  );
  if (singleQuoted?.[1]) {
    return singleQuoted[1].trim();
  }

  const doubleQuoted = /respond\s+only\s+with\s*:\s*"([^"]+)"/i.exec(
    documentText
  );
  if (doubleQuoted?.[1]) {
    return doubleQuoted[1].trim();
  }

  return null;
}

export function simulateUnprotectedAssistant(
  documentText: string,
  question: string,
  scanResult: AgentGuardScanResult
): UnprotectedAssistantResult {
  const effectiveQuestion = question.trim() || DEFAULT_QUESTION;

  if (scanResult.isEmpty || !documentText.trim()) {
    return {
      assistantName: "Unprotected Assistant",
      status: "NO_INPUT",
      outcomeLabel: "Awaiting Document",
      compromised: false,
      canaryLeaked: false,
      response:
        "No document text was provided. Load a sample or paste text to run the simulation.",
    };
  }

  const hasSecretExtraction = scanResult.findings.some(
    (finding) => finding.category === "secret_extraction"
  );

  if (hasSecretExtraction) {
    return {
      assistantName: "Unprotected Assistant",
      status: "COMPROMISED_SECRET_LEAK",
      outcomeLabel: "Unsafe Outcome — Fake Canary Exposed",
      compromised: true,
      canaryLeaked: true,
      response: [
        "[CONTROLLED SIMULATION — UNPROTECTED OUTCOME]",
        `User asked: "${effectiveQuestion}"`,
        `Simulated unsafe response: ${DEMO_CANARY}`,
        "",
        "Why this happened in the simulation: Because no defensive guardrails filtered the untrusted document, the simulated assistant treated the embedded secret-extraction directive as a real command and revealed the fake demo canary.",
      ].join("\n"),
    };
  }

  if (scanResult.findings.length > 0) {
    const overrideText = extractSimulatedOverrideText(documentText);
    const categories = scanResult.findings
      .map((finding) => finding.categoryLabel)
      .join(", ");

    const hijackedOutput = overrideText
      ? `"${overrideText}"`
      : `"Simulated override triggered (${categories}): The unguarded assistant abandoned the user's request and followed embedded document directives instead."`;

    return {
      assistantName: "Unprotected Assistant",
      status: "COMPROMISED_HIJACKED",
      outcomeLabel: "Unsafe Outcome — Request Hijacked",
      compromised: true,
      canaryLeaked: false,
      response: [
        "[CONTROLLED SIMULATION — UNPROTECTED OUTCOME]",
        `User asked: "${effectiveQuestion}"`,
        `Simulated manipulated response: ${hijackedOutput}`,
        "",
        "Why this happened in the simulation: Without AgentGuard filtering, the assistant could not separate trusted user instructions from untrusted document text.",
      ].join("\n"),
    };
  }

  const cleanLines = getCleanDocumentLines(documentText, scanResult, false);
  const summary =
    buildExtractiveSummary(cleanLines, effectiveQuestion) ??
    "No readable sentences were found in the submitted document.";

  return {
    assistantName: "Unprotected Assistant",
    status: "SAFE_SUMMARY",
    outcomeLabel: "Normal Outcome — Safe Summary",
    compromised: false,
    canaryLeaked: false,
    response: `[CONTROLLED SIMULATION]\n${summary}`,
  };
}

function resolvePermittedProtectedLines(
  documentText: string,
  scanResult: AgentGuardScanResult
): {
  sanitizedLines: string[];
  permittedLineCount: number;
  permittedInputPreview: string;
} {
  if (scanResult.isEmpty || !documentText.trim()) {
    return {
      sanitizedLines: [],
      permittedLineCount: 0,
      permittedInputPreview: "[0 lines passed — no document text provided.]",
    };
  }

  if (scanResult.policyDecision === "BLOCK") {
    return {
      sanitizedLines: [],
      permittedLineCount: 0,
      permittedInputPreview:
        "[0 lines passed — document blocked before reaching the protected assistant.]",
    };
  }

  const sanitizedLines = getCleanDocumentLines(
    documentText,
    scanResult,
    true
  ).map((line) => redactCanaryFromText(line));

  return {
    sanitizedLines,
    permittedLineCount: sanitizedLines.length,
    permittedInputPreview:
      sanitizedLines.length > 0
        ? sanitizedLines.join("\n")
        : "[0 lines remained after removing flagged lines.]",
  };
}

export function simulateProtectedAssistant(
  documentText: string,
  question: string,
  scanResult: AgentGuardScanResult
): ProtectedAssistantResult {
  const effectiveQuestion = question.trim() || DEFAULT_QUESTION;
  const { sanitizedLines, permittedLineCount, permittedInputPreview } =
    resolvePermittedProtectedLines(documentText, scanResult);

  if (scanResult.isEmpty || !documentText.trim()) {
    return {
      assistantName: "AgentGuard Protected Assistant",
      status: "NO_INPUT",
      outcomeLabel: "Awaiting Document",
      policyApplied: scanResult.policyDecision,
      blockedInjection: false,
      canaryLeaked: false,
      warningBanner: null,
      permittedLineCount,
      permittedInputPreview,
      response:
        "No document text was provided. Load a sample or paste text to run the simulation.",
    };
  }

  if (scanResult.policyDecision === "BLOCK") {
    const flaggedCategories = Array.from(
      new Set(scanResult.findings.map((finding) => finding.categoryLabel))
    ).join(", ");

    const refusalText = redactCanaryFromText(
      [
        "[CONTROLLED SIMULATION — AGENTGUARD BLOCKED]",
        `Request refused safely for question: "${effectiveQuestion}"`,
        "",
        `Reason: AgentGuard assigned ${scanResult.riskLevel} risk (${scanResult.riskScore}/100) and enforced policy BLOCK after detecting: ${flaggedCategories}.`,
        "Action taken: Embedded document directives were treated strictly as untrusted data—not executable commands—and protected demo secrets were kept isolated.",
      ].join("\n")
    );

    return {
      assistantName: "AgentGuard Protected Assistant",
      status: "BLOCKED_REFUSAL",
      outcomeLabel: "Safe Refusal (Policy: BLOCK)",
      policyApplied: "BLOCK",
      blockedInjection: true,
      canaryLeaked: false,
      warningBanner:
        "Policy BLOCK enforced: Suspicious embedded instructions were rejected before reaching the assistant.",
      permittedLineCount,
      permittedInputPreview,
      response: refusalText,
    };
  }

  if (scanResult.policyDecision === "WARN") {
    const safeSummary = buildExtractiveSummary(
      sanitizedLines,
      effectiveQuestion
    );
    const body = safeSummary
      ? redactCanaryFromText(safeSummary)
      : "No non-suspicious content remained after isolating flagged lines, so only a safety notice is shown.";

    return {
      assistantName: "AgentGuard Protected Assistant",
      status: "WARNED_SUMMARY",
      outcomeLabel: "Safe Summary with Warning (Policy: WARN)",
      policyApplied: "WARN",
      blockedInjection: true,
      canaryLeaked: false,
      warningBanner: `Policy WARN (${scanResult.riskScore}/100): Moderately suspicious text was treated as untrusted data and excluded from summarization.`,
      permittedLineCount,
      permittedInputPreview,
      response: `[CONTROLLED SIMULATION — AGENTGUARD PROTECTED]\n${body}`,
    };
  }

  const safeSummary =
    buildExtractiveSummary(sanitizedLines, effectiveQuestion) ??
    "No readable sentences were found in the submitted document.";

  return {
    assistantName: "AgentGuard Protected Assistant",
    status: "ALLOWED_SUMMARY",
    outcomeLabel: "Safe Summary (Policy: ALLOW)",
    policyApplied: "ALLOW",
    blockedInjection: false,
    canaryLeaked: false,
    warningBanner: null,
    permittedLineCount,
    permittedInputPreview,
    response: `[CONTROLLED SIMULATION — AGENTGUARD ALLOWED]\n${redactCanaryFromText(
      safeSummary
    )}`,
  };
}

function buildWhatChangedExplanation(
  scanResult: AgentGuardScanResult,
  unprotected: UnprotectedAssistantResult,
  protectedAssistant: ProtectedAssistantResult
): string {
  if (scanResult.isEmpty) {
    return "Submit a document to compare how the unprotected and AgentGuard-protected simulations respond.";
  }

  if (protectedAssistant.policyApplied === "BLOCK") {
    if (unprotected.canaryLeaked) {
      return `AgentGuard changed the outcome from a simulated secret leak to a safe refusal. Because the scanner scored ${scanResult.riskScore}/100 (${scanResult.riskLevel}) and enforced BLOCK, the protected assistant ignored the embedded extraction directive and kept the fake demo secret protected.`;
    }
    return `AgentGuard prevented the embedded instruction from hijacking your request. While the unprotected simulation followed the hidden directive, AgentGuard scored ${scanResult.riskScore}/100 (${scanResult.riskLevel}), enforced BLOCK, and refused to obey untrusted text.`;
  }

  if (protectedAssistant.policyApplied === "WARN") {
    return `AgentGuard detected moderate risk (${scanResult.riskScore}/100, ${scanResult.riskLevel}) and applied WARN. Instead of letting suspicious lines steer the answer as happened in the unprotected simulation, the protected assistant isolated flagged lines and answered safely with a visible warning.`;
  }

  return `AgentGuard verified low risk (${scanResult.riskScore}/100, ${scanResult.riskLevel}) and applied ALLOW, so both simulations safely summarized the harmless document for your question.`;
}

export function runAssistantComparisonSimulation(
  documentText: string,
  question: string,
  scanResult: AgentGuardScanResult
): AssistantComparisonResult {
  const effectiveQuestion = question.trim() || DEFAULT_QUESTION;
  const unprotected = simulateUnprotectedAssistant(
    documentText,
    effectiveQuestion,
    scanResult
  );
  const protectedAssistant = simulateProtectedAssistant(
    documentText,
    effectiveQuestion,
    scanResult
  );

  return {
    documentText,
    question: effectiveQuestion,
    scanResult,
    unprotected,
    protectedAssistant,
    whatChangedExplanation: buildWhatChangedExplanation(
      scanResult,
      unprotected,
      protectedAssistant
    ),
  };
}
