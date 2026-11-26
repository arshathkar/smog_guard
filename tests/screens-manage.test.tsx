// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import CommunityPage from "@/app/(app)/community/page";
import ImpactPage from "@/app/(app)/impact/page";
import SetupPage from "@/app/(app)/setup/page";
import SettingsPage from "@/app/(app)/settings/page";
import { DEFAULT_STATE } from "@/domain/slices/defaults";
import { useStore } from "@/domain/store";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/community",
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

describe("Community and Impact routes", () => {
  beforeEach(() => {
    localStorage.clear();
    useStore.setState({ ...DEFAULT_STATE, _undoStack: [], canUndo: false });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("renders CommunityPage and drafts a community notice", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          output: { title: "Society Notice", body: "Close windows", whatsapp: "Stay indoors" },
        }),
      }),
    );

    render(<CommunityPage />);
    fireEvent.click(screen.getByRole("button", { name: /Draft/i }));
    await waitFor(() => {
      expect(screen.getByText("Society Notice")).toBeInTheDocument();
    });
  });

  it("renders ImpactPage and switches between Your Air and City Air tabs", () => {
    render(<ImpactPage />);
    expect(screen.getByRole("tab", { name: /Your air/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /City/i }));
    expect(screen.getAllByText(/metro/i).length).toBeGreaterThan(0);
  });
});

describe("Setup wizard and Settings configuration routes", () => {
  beforeEach(() => {
    localStorage.clear();
    useStore.setState({ ...DEFAULT_STATE, _undoStack: [], canUndo: false });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("walks through SetupPage steps 1 through 4 and updates member, room, and lifestyle", () => {
    render(<SetupPage />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(4);

    fireEvent.click(tabs[1]);
    fireEvent.click(screen.getByRole("button", { name: /\+ Add/i }));
    const nameInputs = screen.getAllByRole("textbox");
    fireEvent.change(nameInputs[nameInputs.length - 1], { target: { value: "Nani" } });
    expect(nameInputs[nameInputs.length - 1]).toHaveValue("Nani");

    fireEvent.click(tabs[2]);
    const cadrInput = screen.getByLabelText(/CADR/i);
    fireEvent.change(cadrInput, { target: { value: "360" } });
    expect(cadrInput).toHaveValue(360);

    fireEvent.click(tabs[3]);
    const kmInput = screen.getByLabelText(/Distance|km/i);
    fireEvent.change(kmInput, { target: { value: "22" } });
    expect(kmInput).toHaveValue(22);
    fireEvent.click(screen.getByRole("button", { name: /Save|Finish|See today/i }));
  });

  it("renders SettingsPage controls, saves API key in-page, and opens/cancels reset modal", () => {
    render(<SettingsPage />);
    fireEvent.click(screen.getByRole("button", { name: /^dark$/i }));
    expect(useStore.getState().preferences.theme).toBe("dark");

    fireEvent.change(screen.getByPlaceholderText(/AIza/i), { target: { value: "AIzaFakeKey123" } });
    fireEvent.click(screen.getByRole("button", { name: /^Save$/i }));
    expect(screen.getByRole("status")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Delete|Clear|Erase/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Cancel/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
