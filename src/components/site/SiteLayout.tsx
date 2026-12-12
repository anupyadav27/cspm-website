import { type ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-white text-body overflow-x-hidden">
      <Navbar />
      {/* Target of the skip link in __root.tsx (C-3). tabIndex -1 lets it take focus without joining the tab order. */}
      <main id="main" tabIndex={-1} className="pt-16 outline-none">
        {children}
      </main>
      <Footer />
    </div>
  );
}
