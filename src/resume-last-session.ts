import { Toast, showToast } from "@vicinae/api";
import { resumeCodexSession } from "./codex";

export default async function ResumeLastSession() {
  try {
    await resumeCodexSession();
  } catch (error) {
    await showToast({
      title: "Could not resume Codex",
      message: error instanceof Error ? error.message : String(error),
      style: Toast.Style.Failure,
    });
  }
}
