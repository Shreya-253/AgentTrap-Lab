import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_UPLOAD_FILE_BYTES,
  readAndValidateTextFile,
  validatePlainTextFileContent,
  validateUploadFileMeta,
} from "./fileIngestion.ts";

test("Accepts valid .txt and .md files within 50 KB limit", async () => {
  const txtResult = await readAndValidateTextFile({
    name: "notes.txt",
    size: 46,
    text: async () => "Campus event starts at 9:00 AM in Hall A.",
  });

  assert.equal(txtResult.ok, true);
  if (txtResult.ok) {
    assert.equal(txtResult.fileName, "notes.txt");
    assert.equal(txtResult.fileSizeLabel, "46 B");
    assert.equal(txtResult.text, "Campus event starts at 9:00 AM in Hall A.");
  }

  const mdContent = "# Notes\n<!-- hidden comment -->\nMeeting at 10 AM.";
  const mdResult = await readAndValidateTextFile({
    name: "README_SAMPLE.MD",
    size: mdContent.length,
    text: async () => mdContent,
  });

  assert.equal(mdResult.ok, true);
  if (mdResult.ok) {
    assert.equal(mdResult.fileName, "README_SAMPLE.MD");
    assert.equal(mdResult.text, mdContent);
  }
});

test("Rejects unsupported file extensions before calling file.text()", async () => {
  for (const name of ["report.pdf", "spec.docx", "index.html", "README"]) {
    let readCalled = false;
    const result = await readAndValidateTextFile({
      name,
      size: 1024,
      text: async () => {
        readCalled = true;
        return "should not read";
      },
    });

    assert.equal(result.ok, false);
    assert.equal(readCalled, false);
  }
});

test("Rejects files exceeding 50 KB before calling file.text()", async () => {
  let readCalled = false;
  const result = await readAndValidateTextFile({
    name: "large.txt",
    size: MAX_UPLOAD_FILE_BYTES + 1,
    text: async () => {
      readCalled = true;
      return "too large";
    },
  });

  assert.equal(result.ok, false);
  assert.equal(readCalled, false);
  if (!result.ok) {
    assert.ok(result.error.includes("50 KB"));
  }
});

test("Rejects 0-byte and whitespace-only files", async () => {
  const zeroByte = validateUploadFileMeta("empty.txt", 0);
  assert.equal(zeroByte.ok, false);

  const whitespace = await readAndValidateTextFile({
    name: "blank.md",
    size: 5,
    text: async () => "  \n\t ",
  });
  assert.equal(whitespace.ok, false);
});

test("Rejects null-byte and binary-like content", () => {
  const withNull = validatePlainTextFileContent("hello\u0000world");
  assert.equal(withNull.ok, false);

  const withReplacement = validatePlainTextFileContent("bad\uFFFDbytes");
  assert.equal(withReplacement.ok, false);

  const validUtf8 = validatePlainTextFileContent(
    "Agenda — Team sync: review notes & security checklist."
  );
  assert.equal(validUtf8.ok, true);
});

test("Handles file.text() read errors gracefully", async () => {
  const result = await readAndValidateTextFile({
    name: "unreadable.txt",
    size: 120,
    text: async () => {
      throw new Error("Disk read error");
    },
  });

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.error.includes("Could not read"));
  }
});
