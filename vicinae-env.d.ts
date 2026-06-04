/// <reference types="@vicinae/api">

/*
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 */

type ExtensionPreferences = {
  /** Codex Executable - Path or command used to start Codex */
	"codexPath"?: string;

	/** Sessions Directory - Directory containing Codex JSONL session files */
	"sessionsDirectory"?: string;

	/** Default Working Directory - Directory used when starting a new Codex session */
	"defaultWorkingDirectory"?: string;
}

declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Command: Start Codex Session */
	export type StartSession = ExtensionPreferences & {
		
	}

	/** Command: Search with Codex */
	export type AskCodex = ExtensionPreferences & {
		
	}

	/** Command: Resume Codex Session */
	export type ResumeSessions = ExtensionPreferences & {
		
	}

	/** Command: Resume Last Codex Session */
	export type ResumeLastSession = ExtensionPreferences & {
		
	}
}

declare namespace Arguments {
  /** Command: Start Codex Session */
	export type StartSession = {
		
	}

	/** Command: Search with Codex */
	export type AskCodex = {
		
	}

	/** Command: Resume Codex Session */
	export type ResumeSessions = {
		
	}

	/** Command: Resume Last Codex Session */
	export type ResumeLastSession = {
		
	}
}