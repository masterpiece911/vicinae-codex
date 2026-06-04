import { useEffect, useMemo, useState } from "react";
import {
  Action,
  ActionPanel,
  Color,
  Icon,
  List,
  Toast,
  showToast,
} from "@vicinae/api";
import { forkCodexSession, resumeCodexSession } from "./codex";
import { getPreferences } from "./preferences";
import { CodexSession, formatSessionDate, listCodexSessions } from "./sessions";

export default function ResumeSessions() {
  const preferences = getPreferences();
  const [sessions, setSessions] = useState<CodexSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadSessions() {
      setIsLoading(true);

      try {
        const loadedSessions = await listCodexSessions(preferences.sessionsDirectory);
        if (isMounted) {
          setSessions(loadedSessions);
        }
      } catch (error) {
        await showToast({
          title: "Could not load Codex sessions",
          message: error instanceof Error ? error.message : String(error),
          style: Toast.Style.Failure,
        });
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadSessions();

    return () => {
      isMounted = false;
    };
  }, [preferences.sessionsDirectory]);

  const filteredSessions = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    if (!query) {
      return sessions;
    }

    return sessions.filter((session) =>
      [session.title, session.id, session.cwd ?? ""].some((value) => value.toLowerCase().includes(query)),
    );
  }, [searchText, sessions]);

  return (
    <List
      isLoading={isLoading}
      searchText={searchText}
      onSearchTextChange={setSearchText}
      searchBarPlaceholder="Search Codex sessions..."
    >
      <List.EmptyView title="No Codex Sessions" description="Start a Codex session first." icon={Icon.Terminal} />
      {filteredSessions.map((session) => (
        <SessionItem key={session.id} session={session} />
      ))}
    </List>
  );
}

function SessionItem({ session }: { session: CodexSession }) {
  return (
    <List.Item
      title={session.title}
      subtitle={formatSessionDate(session)}
      icon={Icon.Terminal}
      accessories={[
        ...(session.displayCwd ? [{ tag: { value: session.displayCwd, color: Color.SecondaryText } }] : []),
      ]}
      actions={
        <ActionPanel>
          <Action title="Resume Session" icon={Icon.Play} onAction={() => resumeCodexSession(session.id)} />
          <Action title="Fork Session" icon={Icon.Git} onAction={() => forkCodexSession(session.id)} />
          <Action.CopyToClipboard title="Copy Session ID" content={session.id} />
          <Action.CopyToClipboard title="Copy Session File Path" content={session.path} />
        </ActionPanel>
      }
    />
  );
}
