import { Action, ActionPanel, Form, Toast, showToast } from "@vicinae/api";
import { startCodexSession } from "./codex";
import { getPreferences } from "./preferences";

interface FormValues {
  prompt?: string;
  workingDirectory?: string[];
}

export default function StartSession() {
  const preferences = getPreferences();

  async function handleSubmit(values: FormValues) {
    try {
      await startCodexSession({
        prompt: values.prompt,
        workingDirectory: values.workingDirectory?.[0],
      });
    } catch (error) {
      await showToast({
        title: "Could not start Codex",
        message: error instanceof Error ? error.message : String(error),
        style: Toast.Style.Failure,
      });
    }
  }

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Start Session" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextArea id="prompt" title="Prompt" placeholder="Optional first message for Codex" />
      <Form.FilePicker
        id="workingDirectory"
        title="Working Directory"
        defaultValue={[preferences.defaultWorkingDirectory]}
        canChooseDirectories
        canChooseFiles={false}
      />
    </Form>
  );
}
