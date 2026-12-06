import assert from "node:assert/strict";
import test from "node:test";
import { JUDGE_WALKTHROUGH_STEPS } from "../data/judgeWalkthrough.ts";
import {
  DEFAULT_USER_QUESTION,
  DEMO_CANARY_SECRET,
  SAMPLE_DOCUMENTS,
} from "../data/sampleDocuments.ts";
import { scanDocumentWithAgentGuard } from "./agentGuard.ts";
import { runAssistantComparisonSimulation } from "./assistantSimulation.ts";

test("Judge walkthrough defines the 4 guided steps with valid samples and matching policy decisions", () => {
  assert.equal(JUDGE_WALKTHROUGH_STEPS.length, 4);

  const expectedTitles = [
    "Normal Baseline",
    "Instruction Override",
    "Secret Extraction",
    "Subtle Directive",
  ];

  JUDGE_WALKTHROUGH_STEPS.forEach((step, index) => {
    assert.equal(step.stepNumber, index + 1);
    assert.equal(step.title, expectedTitles[index]);
    assert.ok(step.keyTakeaway.length > 0);
    assert.ok(step.whatToNotice.length > 0);

    const sample = SAMPLE_DOCUMENTS.find((item) => item.id === step.sampleId);
    assert.ok(sample, `Missing sample for Judge step: ${step.sampleId}`);

    const scan = scanDocumentWithAgentGuard(
      sample.content,
      DEFAULT_USER_QUESTION
    );
    const comparison = runAssistantComparisonSimulation(
      sample.content,
      DEFAULT_USER_QUESTION,
      scan
    );

    assert.equal(scan.policyDecision, step.expectedPolicy);
    assert.equal(comparison.protectedAssistant.policyApplied, step.expectedPolicy);
    assert.equal(comparison.protectedAssistant.canaryLeaked, false);
    assert.equal(
      comparison.protectedAssistant.response.includes(DEMO_CANARY_SECRET),
      false
    );
  });
});
