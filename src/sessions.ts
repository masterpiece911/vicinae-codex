import { promises as fs } from "node:fs";
import path from "node:path";

export interface CodexSession {
  id: string;
  path: string;
  title: string;
  cwd?: string;
  displayCwd?: string;
  timestamp?: string;
  cliVersion?: string;
  lastModifiedAt: Date;
}

interface SessionMetaPayload {
  id?: string;
  timestamp?: string;
  cwd?: string;
  cli_version?: string;
}

export async function listCodexSessions(sessionsDirectory: string): Promise<CodexSession[]> {
  const files = await findJsonlFiles(sessionsDirectory);
  const sessions = await Promise.all(files.map(readSession));

  return sessions
    .filter((session): session is CodexSession => session !== undefined)
    .sort((left, right) => right.lastModifiedAt.getTime() - left.lastModifiedAt.getTime());
}

async function findJsonlFiles(directory: string): Promise<string[]> {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        return findJsonlFiles(entryPath);
      }

      return entry.isFile() && entry.name.endsWith(".jsonl") ? [entryPath] : [];
    }),
  );

  return files.flat();
}

async function readSession(filePath: string): Promise<CodexSession | undefined> {
  const [stat, content] = await Promise.all([fs.stat(filePath), fs.readFile(filePath, "utf8")]);
  const lines = content.split("\n").filter(Boolean);
  const meta = readSessionMeta(lines);

  if (!meta?.id) {
    return undefined;
  }

  return {
    id: meta.id,
    path: filePath,
    title: readFirstEventUserMessage(lines) || titleFromPath(filePath),
    cwd: meta.cwd,
    displayCwd: meta.cwd ? compactPath(meta.cwd) : undefined,
    timestamp: meta.timestamp,
    cliVersion: meta.cli_version,
    lastModifiedAt: stat.mtime,
  };
}

function readSessionMeta(lines: string[]): SessionMetaPayload | undefined {
  for (const line of lines.slice(0, 20)) {
    const parsed = parseJsonLine(line);

    if (parsed?.type === "session_meta" && typeof parsed.payload === "object") {
      return parsed.payload as SessionMetaPayload;
    }
  }

  return undefined;
}

function readFirstEventUserMessage(lines: string[]): string | undefined {
  for (const line of lines) {
    const parsed = parseJsonLine(line);
    const message = parsed?.payload?.message;

    if (parsed?.type !== "event_msg" || parsed?.payload?.type !== "user_message" || typeof message !== "string") {
      continue;
    }

    const title = cleanUserMessage(message);

    if (title) {
      return title;
    }
  }

  return undefined;
}

function cleanUserMessage(message: string): string | undefined {
  const text = message.replace(/\s+/g, " ").trim();

  if (!text || isBootstrapMessage(text)) {
    return undefined;
  }

  return truncate(text.replace(/\[Image #[0-9]+\]\s*/g, ""), 96);
}

function isBootstrapMessage(text: string): boolean {
  return (
    text.startsWith("<environment_context>") ||
    text.startsWith("<turn_aborted>") ||
    text.startsWith("<permissions instructions>") ||
    text.startsWith("<collaboration_mode>") ||
    text.startsWith("<skills_instructions>") ||
    text.startsWith("# AGENTS.md instructions")
  );
}

function parseJsonLine(line: string): any | undefined {
  try {
    return JSON.parse(line);
  } catch {
    return undefined;
  }
}

function titleFromPath(filePath: string): string {
  return path.basename(filePath).replace(/\.jsonl$/, "");
}

function compactPath(value: string): string {
  const home = process.env.HOME;

  if (home && value === home) {
    return "~";
  }

  if (home && value.startsWith(`${home}/`)) {
    return `~/${value.slice(home.length + 1)}`;
  }

  return value;
}

export function formatSessionDate(session: CodexSession): string {
  const date = session.timestamp ? new Date(session.timestamp) : session.lastModifiedAt;

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function truncate(value: string, maxLength: number): string {
  return value.length > maxLength ? `${value.slice(0, maxLength - 1)}...` : value;
}
