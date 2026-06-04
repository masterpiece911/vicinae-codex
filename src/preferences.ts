import { getPreferenceValues } from "@vicinae/api";
import os from "node:os";
import path from "node:path";

export interface Preferences {
  codexPath: string;
  sessionsDirectory: string;
  defaultWorkingDirectory: string;
}

export function getPreferences(): Preferences {
  const preferences = getPreferenceValues<Preferences>();

  return {
    codexPath: expandHomePath(preferences.codexPath),
    sessionsDirectory: expandHomePath(preferences.sessionsDirectory),
    defaultWorkingDirectory: expandHomePath(preferences.defaultWorkingDirectory),
  };
}

function expandHomePath(value: string): string {
  if (value === "~") {
    return os.homedir();
  }

  if (value.startsWith("~/")) {
    return path.join(os.homedir(), value.slice(2));
  }

  return value;
}
