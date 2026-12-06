export const MAX_UPLOAD_FILE_BYTES = 50 * 1024; // 50 KB
export const ALLOWED_FILE_EXTENSIONS = [".txt", ".md"] as const;

export interface ReadableTextFile {
  name: string;
  size: number;
  text: () => Promise<string>;
}

export type FileValidationMetaResult =
  | { ok: true; extension: ".txt" | ".md" }
  | { ok: false; error: string };

export type FileContentValidationResult =
  | { ok: true; text: string }
  | { ok: false; error: string };

export type FileIngestionResult =
  | {
      ok: true;
      fileName: string;
      fileSizeLabel: string;
      text: string;
    }
  | {
      ok: false;
      error: string;
    };

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  return `${kb >= 10 ? kb.toFixed(0) : kb.toFixed(1)} KB`;
}

export function validateUploadFileMeta(
  fileName: string,
  fileSizeBytes: number
): FileValidationMetaResult {
  const normalizedName = fileName.trim().toLowerCase();
  const matchedExtension = ALLOWED_FILE_EXTENSIONS.find((ext) =>
    normalizedName.endsWith(ext)
  );

  if (!matchedExtension) {
    return {
      ok: false,
      error:
        "Unsupported file type. Only plain-text .txt and .md files are accepted.",
    };
  }

  if (fileSizeBytes <= 0) {
    return {
      ok: false,
      error:
        "The selected file is empty. Please choose a .txt or .md file containing text.",
    };
  }

  if (fileSizeBytes > MAX_UPLOAD_FILE_BYTES) {
    return {
      ok: false,
      error: `File size (${formatFileSize(
        fileSizeBytes
      )}) exceeds the 50 KB limit.`,
    };
  }

  return { ok: true, extension: matchedExtension };
}

export function validatePlainTextFileContent(
  content: string
): FileContentValidationResult {
  if (!content.trim()) {
    return {
      ok: false,
      error: "The selected file contains only whitespace and no readable text.",
    };
  }

  // Reject null bytes, replacement chars from invalid binary UTF-8 decoding, and non-text ASCII control bytes.
  const hasBinaryMarkers = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFD]/.test(
    content
  );
  if (hasBinaryMarkers) {
    return {
      ok: false,
      error:
        "Binary or non-text content was detected. Please upload a valid UTF-8 .txt or .md file.",
    };
  }

  return { ok: true, text: content };
}

/**
 * Validates file extension and 50 KB limit before reading via `file.text()`,
 * rejects binary/null-byte payloads, and never stores or transmits data to a server.
 */
export async function readAndValidateTextFile(
  file: ReadableTextFile
): Promise<FileIngestionResult> {
  const metaCheck = validateUploadFileMeta(file.name, file.size);
  if (!metaCheck.ok) {
    return metaCheck;
  }

  let rawText: string;
  try {
    rawText = await file.text();
  } catch {
    return {
      ok: false,
      error:
        "Could not read the selected file. Please verify file permissions and try again.",
    };
  }

  const contentCheck = validatePlainTextFileContent(rawText);
  if (!contentCheck.ok) {
    return contentCheck;
  }

  return {
    ok: true,
    fileName: file.name,
    fileSizeLabel: formatFileSize(file.size),
    text: contentCheck.text,
  };
}
