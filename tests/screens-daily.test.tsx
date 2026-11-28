// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import LandingPage from "@/app/page";
import TodayPage from "@/app/(app)/today/page";
import HomePage from "@/app/(app)/home/page";
import SwitchPage from "@/app/(app)/switch/page";
import AboutPage from "@/app/(app)/about/page";
import { TopBar } from "@/ui/TopBar";
import { BottomNav } from "@/ui/BottomNav";
import { StrongGlass } from "@/ui/Glass";
import { PreferenceApplier } from "@/ui/PreferenceApplier";
import { DEFAULT_STATE } from "@/domain/slices/defaults";
import { useStore } from "@/domain/store";
import { applySetupOpsToState, extractHeuristicSetup } from "@/features/setup/setupExtract";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/today",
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

describe("Landing, Today, Home, Switch, and About screens", () => {
  beforeEach(() => {
    localStorage.clear();
    useStore.setState({ ...DEFAULT_STATE, sampleMode: true, _undoStack: [], canUndo: false });
  });

  afterEach(() => {
    cleanup();
  });

  it("renders Landing, Home, Switch, About pages and persistent navigation chrome", () => {
    render(<LandingPage />);
    expect(screen.getByRole("heading", { name: /SmogGuard/i })).toBeInTheDocument();
    cleanup();

    render(
      <>
        <PreferenceApplier />
        <TopBar />
        <HomePage />
        <SwitchPage />
        <AboutPage />
        <StrongGlass>Strong container</StrongGlass>
        <BottomNav />
      </>,
    );
    expect(screen.getByText(/Strong container/)).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: /Main navigation/i })).toBeInTheDocument();
  });

  it("renders TodayPage and handles calibration form and member selection", () => {
    render(<TodayPage />);
    expect(screen.getByText("417")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Calibrate with monitor/i }));
    fireEvent.change(screen.getByLabelText(/Enter PM2\.5/i), { target: { value: "310" } });
    fireEvent.submit(screen.getByLabelText(/Enter PM2\.5/i).closest("form") as HTMLFormElement);
    expect(screen.getByText("448")).toBeInTheDocument();
  });

  it("applies accessibility preferences even when theme is system", () => {
    useStore.setState({
      preferences: {
        ...DEFAULT_STATE.preferences,
        theme: "system",
        contrastHigh: true,
        glassReduced: true,
        motionReduced: true,
        textSize: "large",
      },
    });
    render(<PreferenceApplier />);
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(document.documentElement.getAttribute("data-contrast")).toBe("high");
    expect(document.documentElement.getAttribute("data-glass")).toBe("reduced");
    expect(document.documentElement.getAttribute("data-motion")).toBe("reduced");
    expect(document.documentElement.getAttribute("data-text-size")).toBe("large");
  });
});

describe("Setup extraction pure helpers", () => {
  it("applies ADD_MEMBER, SET_ROOM_TIGHTNESS, SET_PURIFIER and runs heuristics", () => {
    const out = applySetupOpsToState(
      [
        { op: "ADD_MEMBER", ageBand: "child_6_10", sensitive: true },
        { op: "SET_ROOM_TIGHTNESS", tightness: "tight" },
        { op: "SET_PURIFIER", cadrM3h: 360 },
      ],
      [],
      [
        {
          id: "r",
          name: "Main",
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
        },
      ],
    );
    expect(out.addedMembers).toBe(1);
    expect(out.rooms[0].tightness).toBe("tight");
    expect(out.rooms[0].purifierCadr).toBe(360);

    const h1 = extractHeuristicSetup("We live in Noida and have asthma", out.members);
    expect(h1.place?.name).toContain("Noida");
    expect(h1.members[0].sensitive.breathing).toBe(true);
    expect(extractHeuristicSetup("Lucknow family", out.members).place?.name).toContain("Lucknow");
  });
});
