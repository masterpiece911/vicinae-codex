import { runInTerminal, showHUD } from "@vicinae/api";
import { spawn } from "node:child_process";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { getPreferences } from "./preferences";

export interface StartOptions {
  prompt?: string;
  workingDirectory?: string;
}

export interface EphemeralPromptOptions {
  prompt: string;
}

export async function startCodexSession(options: StartOptions = {}) {
  const preferences = getPreferences();
  const args = [preferences.codexPath];
  const workingDirectory = options.workingDirectory?.trim() || preferences.defaultWorkingDirectory;
  const prompt = options.prompt?.trim();

  if (workingDirectory) {
    args.push("--cd", workingDirectory);
  }

  if (prompt) {
    args.push(prompt);
  }

  await runInTerminal(args, { hold: true });
  await showHUD("Started Codex session");
}

export async function resumeCodexSession(sessionId?: string, prompt?: string) {
  const preferences = getPreferences();
  const args = [preferences.codexPath, "resume"];

  if (sessionId) {
    args.push(sessionId);
  } else {
    args.push("--last");
  }

  const trimmedPrompt = prompt?.trim();
  if (trimmedPrompt) {
    args.push(trimmedPrompt);
  }

  await runInTerminal(args, { hold: true });
  await showHUD(sessionId ? "Resuming Codex session" : "Resuming latest Codex session");
}

export async function forkCodexSession(sessionId: string) {
  const preferences = getPreferences();

  await runInTerminal([preferences.codexPath, "fork", sessionId], { hold: true });
  await showHUD("Forking Codex session");
}

export async function runEphemeralCodexPrompt(options: EphemeralPromptOptions): Promise<string> {
  const preferences = getPreferences();
  const prompt = options.prompt.trim();
  const outputPath = path.join(
    os.tmpdir(),
    `vicinae-codex-${Date.now()}-${Math.random().toString(36).slice(2)}.md`,
  );

  if (!prompt) {
    throw new Error("Prompt is required");
  }

  const webSearchPrompt = [
    "Answer this as a one-off web search task.",
    "Use web search when current or source-backed information is needed.",
    "Do not inspect or modify local files.",
    "",
    prompt,
  ].join("\n");

  const args = [
    "--search",
    "exec",
    "--ephemeral",
    "--ignore-rules",
    "--skip-git-repo-check",
    "--sandbox",
    "read-only",
    "--color",
    "never",
    "--output-last-message",
    outputPath,
    "-",
  ];

  let stdout = "";
  let stderr = "";

  try {
    ({ stdout, stderr } = await execCodex(preferences.codexPath, args, webSearchPrompt, {
      cwd: "/tmp",
      timeoutMs: 45 * 1000,
    }));

    const output = await readIfExists(outputPath);
    const answer = output.trim() || stdout.trim();
    const diagnostics = stderr.trim();

    if (answer) {
      return answer;
    }

    if (diagnostics) {
      return `No answer was printed. Diagnostics:\n\n\`\`\`\n${diagnostics}\n\`\`\``;
    }

    return "Codex finished without printing a response.";
  } finally {
    await fs.rm(outputPath, { force: true });
  }
}

async function readIfExists(filePath: string): Promise<string> {
  try {
    return await fs.readFile(filePath, "utf8");
  } catch {
    return "";
  }
}

async function execCodex(
  command: string,
  args: string[],
  input: string,
  options: { cwd: string; timeoutMs: number },
): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    let settled = false;

    function finish(result: { stdout: string; stderr: string } | Error) {
      if (settled) {
        return;
      }

      settled = true;
      clearTimeout(timeout);

      if (result instanceof Error) {
        reject(result);
      } else {
        resolve(result);
      }
    }

    const timeout = setTimeout(() => {
      finish(new Error(`Codex did not finish within ${Math.round(options.timeoutMs / 1000)} seconds.`));
      child.kill("SIGTERM");
      setTimeout(() => child.kill("SIGKILL"), 2000);
    }, options.timeoutMs);

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });

    child.on("error", (error) => {
      finish(error);
    });

    child.on("close", (code, signal) => {
      if (code && code !== 0) {
        const details = stderr.trim() || stdout.trim() || `Process exited with code ${code}`;
        finish(new Error(details));
        return;
      }

      if (signal) {
        finish(new Error(`Process exited after receiving ${signal}`));
        return;
      }

      finish({ stdout, stderr });
    });

    child.stdin.end(input);
  });
}
