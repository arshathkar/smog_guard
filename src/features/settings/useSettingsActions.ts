"use client";

import { useState, useRef } from "react";
import { useStore } from "@/domain/store";
import { AppStateSchema, type AppState, STORAGE_KEY } from "@/domain/schema";

const GEMINI_KEY_STORAGE = "smogguard.gemini_key";

export function useSettingsActions() {
  const preferences = useStore((s) => s.preferences);
  const setPreferences = useStore((s) => s.setPreferences);
  const sampleMode = useStore((s) => s.sampleMode);
  const setSampleMode = useStore((s) => s.setSampleMode);
  const canUndo = useStore((s) => s.canUndo);
  const undo = useStore((s) => s.undo);

  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [geminiKeyInput, setGeminiKeyInput] = useState(() => {
    if (typeof window === "undefined") return "";
    try {
      return localStorage.getItem(GEMINI_KEY_STORAGE) || "";
    } catch {
      return "";
    }
  });
  const [isTestingKey, setIsTestingKey] = useState(false);
  const [keyTestStatus, setKeyTestStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveGeminiKey = () => {
    try {
      const trimmed = geminiKeyInput.trim();
      if (trimmed) {
        localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
        setMessage({ text: "Gemini API key saved to local storage.", type: "success" });
      } else {
        localStorage.removeItem(GEMINI_KEY_STORAGE);
        setMessage({ text: "Gemini API key removed. Running in Evidence Fallback mode.", type: "success" });
      }
    } catch {
      setMessage({ text: "Failed to access local storage.", type: "error" });
    }
  };

  const handleTestGeminiKey = async () => {
    const key = geminiKeyInput.trim();
    if (!key) {
      setKeyTestStatus({ ok: false, msg: "Please enter an API key first." });
      return;
    }
    setIsTestingKey(true);
    setKeyTestStatus(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: "ask@v1", input: "What is PM2.5?", apiKey: key }),
      });
      const data = await res.json();
      if (data.status === "ok") {
        setKeyTestStatus({ ok: true, msg: `Success! Connected to Gemini (${data.meta?.model ?? "model"}).` });
      } else if (data.status === "fallback") {
        setKeyTestStatus({ ok: false, msg: "API key was rejected or timed out. Falling back to local evidence engine." });
      } else {
        setKeyTestStatus({ ok: false, msg: data.error ?? "Failed to connect with provided key." });
      }
    } catch {
      setKeyTestStatus({ ok: false, msg: "Network error testing key. Verify your internet connection." });
    } finally {
      setIsTestingKey(false);
    }
  };

  const handleExport = () => {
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
      setMessage({ text: "Data exported successfully.", type: "success" });
    } catch {
      setMessage({ text: "Failed to export data.", type: "error" });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(String(event.target?.result ?? ""));
        const result = AppStateSchema.safeParse(parsed);
        if (!result.success) {
          setMessage({ text: `Invalid backup file: ${result.error.issues.map((i) => i.message).join(", ")}`, type: "error" });
          return;
        }
        useStore.setState({ ...result.data, _undoStack: [], canUndo: false });
        setMessage({ text: "Data imported and restored successfully.", type: "success" });
      } catch {
        setMessage({ text: "Could not parse JSON from the selected file.", type: "error" });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleConfirmDeleteAll = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(`${STORAGE_KEY}.backup`);
      localStorage.removeItem(GEMINI_KEY_STORAGE);
      setShowDeleteModal(false);
      window.location.reload();
    } catch {
      setShowDeleteModal(false);
      setMessage({ text: "Failed to clear storage from this device.", type: "error" });
    }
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
    handleSaveGeminiKey,
    handleTestGeminiKey,
    handleExport,
    handleImportClick: () => fileInputRef.current?.click(),
    handleFileChange,
    handleConfirmDeleteAll,
  };
}
