import { useState } from "react";
import { Action, ActionPanel, Detail, Icon, List, Toast, showToast } from "@vicinae/api";
import { runEphemeralCodexPrompt } from "./codex";

type ResultState =
  | { status: "idle" }
  | { status: "loading"; prompt: string }
  | { status: "complete"; prompt: string; answer: string }
  | { status: "failed"; prompt: string; error: string };

export default function AskCodex() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<ResultState>({ status: "idle" });

  async function runQuery(prompt: string) {
    const trimmedPrompt = prompt.trim();

    if (!trimmedPrompt) {
      await showToast({ title: "Prompt is required", style: Toast.Style.Failure });
      return;
    }

    setQuery("");
    setResult({ status: "loading", prompt: trimmedPrompt });

    try {
      const answer = await runEphemeralCodexPrompt({ prompt: trimmedPrompt });
      setResult({ status: "complete", prompt: trimmedPrompt, answer });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setResult({ status: "failed", prompt: trimmedPrompt, error: message });
      await showToast({ title: "Codex prompt failed", message, style: Toast.Style.Failure });
    }
  }

  if (result.status === "loading") {
    return (
      <List
        navigationTitle="Search with Codex"
        isLoading
        filtering={false}
        searchText=""
        searchBarPlaceholder="Ask a question..."
      >
        <List.Item title="Searching..." subtitle="Codex is preparing an answer." icon={Icon.Hourglass} />
      </List>
    );
  }

  if (result.status === "complete") {
    return (
      <Detail
        navigationTitle="Search with Codex"
        markdown={answerMarkdown(result.prompt, result.answer)}
        actions={<ResultActions answer={result.answer} reset={() => setResult({ status: "idle" })} />}
      />
    );
  }

  if (result.status === "failed") {
    return (
      <Detail
        navigationTitle="Search with Codex"
        markdown={errorMarkdown(result.prompt, result.error)}
        actions={<ErrorActions error={result.error} reset={() => setResult({ status: "idle" })} />}
      />
    );
  }

  return (
    <List
      navigationTitle="Search with Codex"
      searchText={query}
      onSearchTextChange={setQuery}
      searchBarPlaceholder="Ask a question..."
    >
      {query.trim() ? (
        <List.Item
          title="Press Enter to search"
          subtitle="The answer will open in this window."
          icon={Icon.MagnifyingGlass}
          actions={
            <ActionPanel>
              <Action title="Search" icon={Icon.MagnifyingGlass} autoFocus onAction={() => runQuery(query)} />
            </ActionPanel>
          }
        />
      ) : (
        <List.EmptyView title="Ask a question" description="Type in the search field to begin." icon={Icon.MagnifyingGlass} />
      )}
    </List>
  );
}

function ResultActions({ answer, reset }: { answer: string; reset: () => void }) {
  return (
    <ActionPanel>
      <Action title="New Query" icon={Icon.ArrowClockwise} autoFocus onAction={reset} />
      <Action.CopyToClipboard title="Copy Answer" content={answer} />
    </ActionPanel>
  );
}

function ErrorActions({ error, reset }: { error: string; reset: () => void }) {
  return (
    <ActionPanel>
      <Action title="Try Again" icon={Icon.ArrowClockwise} autoFocus onAction={reset} />
      <Action.CopyToClipboard title="Copy Error" content={error} />
    </ActionPanel>
  );
}

function answerMarkdown(prompt: string, answer: string): string {
  const body = answer.trim() || "_Codex did not return any text._";

  return `${blockquote(prompt)}\n\n${body}`;
}

function errorMarkdown(prompt: string, error: string): string {
  return `${blockquote(prompt)}\n\n**Codex prompt failed**\n\n\`\`\`text\n${error.trim()}\n\`\`\``;
}

function blockquote(value: string): string {
  return value
    .trim()
    .split("\n")
    .map((line) => `> ${line}`)
    .join("\n");
}
