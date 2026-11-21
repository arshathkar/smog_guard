import { TopBar } from "@/ui/TopBar";
import { BottomNav } from "@/ui/BottomNav";
import { AskDock } from "@/ui/AskDock";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TopBar />
      <main
        id="main-content"
        className="flex-1 relative z-10 px-[var(--sp-4)] pb-24 pt-[var(--sp-4)] max-w-5xl mx-auto w-full"
        role="main"
      >
        {children}
      </main>
      <AskDock />
      <BottomNav />
    </>
  );
}
