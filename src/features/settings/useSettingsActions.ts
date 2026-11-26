"use client";

import { useState, useRef } from "react";
import { useStore } from "@/domain/store";
import { AppStateSchema, type AppState, STORAGE_KEY } from "@/domain/schema";

const GEMINI_KEY_STORAGE = "smogguard.gemini_key";

type StatusBanner = { text: string; type: "success" | "error" };

function readStoredGeminiKey(): string {
  if (typeof window === "undefined") return "";
  try {
    return localStorage.getItem(GEMINI_KEY_STORAGE) || "";
  } catch {
    return "";
  }
}

function persistGeminiKey(rawKey: string): StatusBanner {
  try {
    const trimmed = rawKey.trim();
    if (trimmed) {
      localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
      return { text: "Gemini API key saved to local storage.", type: "success" };
    }
    localStorage.removeItem(GEMINI_KEY_STORAGE);
    return { text: "Gemini API key removed. Running in Evidence Fallback mode.", type: "success" };
  } catch {
    return { text: "Failed to access local storage.", type: "error" };
  }
}

async function probeGeminiKey(key: string): Promise<{ ok: boolean; msg: string }> {
  try {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task: "ask@v1", input: "What is PM2.5?", apiKey: key }),
    });
    const data = await res.json();
    if (data.status === "ok") {
      return { ok: true, msg: `Success! Connected to Gemini (${data.meta?.model ?? "model"}).` };
    }
    if (data.status === "fallback") {
      return {
        ok: false,
        msg: "API key was rejected or timed out. Falling back to local evidence engine.",
      };
    }
    return { ok: false, msg: data.error ?? "Failed to connect with provided key." };
  } catch {
    return { ok: false, msg: "Network error testing key. Verify your internet connection." };
  }
}

function downloadStoreBackup(): StatusBanner {
  try {
    const state = useStore.getState();
    const exportData: Partial<AppState> = {
      version: state.version,
      members: state.members,
      rooms: state.rooms,
      lifestyle: state.lifestyle,
      place: state.place,
      air: state.air,
      calibration: state.calibration,
      community: state.community,
      preferences: state.preferences,
      setupComplete: state.setupComplete,
      sampleMode: state.sampleMode,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `smogguard-export-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return { text: "Data exported successfully.", type: "success" };
  } catch {
    return { text: "Failed to export data.", type: "error" };
  }
}

function importBackupFile(file: File, onComplete: (banner: StatusBanner) => void): void {
  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const parsed = JSON.parse(String(event.target?.result ?? ""));
      const result = AppStateSchema.safeParse(parsed);
      if (!result.success) {
        onComplete({
          text: `Invalid backup file: ${result.error.issues.map((i) => i.message).join(", ")}`,
          type: "error",
        });
        return;
      }
      useStore.setState({ ...result.data, _undoStack: [], canUndo: false });
      onComplete({ text: "Data imported and restored successfully.", type: "success" });
    } catch {
      onComplete({ text: "Could not parse JSON from the selected file.", type: "error" });
    }
  };
  reader.readAsText(file);
}

function clearAllDeviceStorage(): StatusBanner | null {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(`${STORAGE_KEY}.backup`);
    localStorage.removeItem(GEMINI_KEY_STORAGE);
    window.location.reload();
    return null;
  } catch {
    return { text: "Failed to clear storage from this device.", type: "error" };
  }
}

/** Manage settings actions: preferences, AI key management, backup export/import, and local data reset. */
export function useSettingsActions() {
  const preferences = useStore((s) => s.preferences);
  const setPreferences = useStore((s) => s.setPreferences);
  const sampleMode = useStore((s) => s.sampleMode);
  const setSampleMode = useStore((s) => s.setSampleMode);
  const canUndo = useStore((s) => s.canUndo);
  const undo = useStore((s) => s.undo);

  const [message, setMessage] = useState<StatusBanner | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [geminiKeyInput, setGeminiKeyInput] = useState(readStoredGeminiKey);
  const [isTestingKey, setIsTestingKey] = useState(false);
  const [keyTestStatus, setKeyTestStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTestGeminiKey = async () => {
    const key = geminiKeyInput.trim();
    if (!key) return setKeyTestStatus({ ok: false, msg: "Please enter an API key first." });
    setIsTestingKey(true);
    setKeyTestStatus(null);
    setKeyTestStatus(await probeGeminiKey(key));
    setIsTestingKey(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    importBackupFile(file, setMessage);
    e.target.value = "";
  };

  const handleConfirmDeleteAll = () => {
    setShowDeleteModal(false);
    const err = clearAllDeviceStorage();
    if (err) setMessage(err);
  };

  return {
    preferences,
    setPreferences,
    sampleMode,
    setSampleMode,
    canUndo,
    undo,
    message,
    setMessage,
    showDeleteModal,
    setShowDeleteModal,
    geminiKeyInput,
    setGeminiKeyInput,
    isTestingKey,
    keyTestStatus,
    setKeyTestStatus,
    fileInputRef,
    handleSaveGeminiKey: () => setMessage(persistGeminiKey(geminiKeyInput)),
    handleTestGeminiKey,
    handleExport: () => setMessage(downloadStoreBackup()),
    handleImportClick: () => fileInputRef.current?.click(),
    handleFileChange,
    handleConfirmDeleteAll,
  };
}
