// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AskDock } from "@/ui/AskDock";
import { PlacePickerModal } from "@/ui/PlacePickerModal";
import { DEFAULT_STATE } from "@/domain/slices/defaults";
import { useStore } from "@/domain/store";

describe("AskDock component interactions and apply/undo flow", () => {
  beforeEach(() => {
    localStorage.clear();
    useStore.setState({ ...DEFAULT_STATE, _undoStack: [], canUndo: false });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("opens assistant dialog, submits a question, renders citations, and applies/undoes op", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          status: "fallback",
          output: {
            answer: "Run a HEPA purifier rated 240 m3/h [B-01].",
            citations: ["B-01"],
            ops: [{ op: "SET_PURIFIER", roomId: "main", cadrM3h: 240 }],
          },
        }),
      }),
    );

    render(<AskDock />);
    fireEvent.click(screen.getByRole("button", { name: /Open SmogGuard Assistant/i }));
    expect(screen.getByRole("dialog", { name: /SmogGuard AI Assistant/i })).toBeInTheDocument();

    const input = screen.getByPlaceholderText(/Ask about air, purifiers/i);
    fireEvent.change(input, { target: { value: "What purifier CADR?" } });
    fireEvent.submit(input.closest("form") as HTMLFormElement);

    await waitFor(() => {
      expect(screen.getByText(/Run a HEPA purifier/i)).toBeInTheDocument();
    });

    useStore.getState().addRoom({
      id: "main",
      name: "Living Room",
      kind: "living",
      length: 4,
      width: 4,
      height: 3,
      tightness: "average",
      purifierWatts: 40,
      purifierOnHours: [],
      windowsOpenHours: [],
      isMain: true,
      indoorSources: [],
    });

    fireEvent.click(screen.getByRole("button", { name: /^Apply$/i }));
    expect(useStore.getState().rooms[0].purifierCadr).toBe(240);
    expect(screen.getByText(/Updated purifier CADR/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Undo$/i }));
    expect(useStore.getState().rooms[0].purifierCadr).toBeUndefined();
  });
});

describe("PlacePickerModal search, common cities, and error handling", () => {
  beforeEach(() => {
    localStorage.clear();
    useStore.setState({ ...DEFAULT_STATE, _undoStack: [], canUndo: false });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("renders when open, selects a common city, and closes cleanly", () => {
    const onClose = vi.fn();
    render(<PlacePickerModal isOpen={true} onClose={onClose} />);
    expect(screen.getByRole("dialog", { name: /Select location/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Noida" }));
    expect(useStore.getState().place?.name).toContain("Noida");
    expect(onClose).toHaveBeenCalled();
  });

  it("queries search results cleanly and shows device geolocation errors in-page", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: [
            {
              name: "Jaipur",
              latitude: 26.91,
              longitude: 75.79,
              timezone: "Asia/Kolkata",
              country: "India",
              admin1: "Rajasthan",
            },
          ],
        }),
      }),
    );

    const onClose = vi.fn();
    render(<PlacePickerModal isOpen={true} onClose={onClose} />);

    fireEvent.change(screen.getByLabelText(/Search city or locality/i), {
      target: { value: "Jaipur" },
    });
    await waitFor(() => {
      expect(screen.getByText(/Jaipur, Rajasthan/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Use device location/i }));
    expect(screen.getByText(/Geolocation is not supported/i)).toBeInTheDocument();
  });
});
