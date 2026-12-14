import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { ChatbotWidget } from "@/components/ui/ChatbotWidget";
import { SessionTimeoutManager } from "@/features/session/SessionTimeoutManager";

// Page titles for document title & 2.4.2
const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard — Eventer",
  "/events": "Events — Eventer",
  "/admin/users": "Admin — Users — Eventer",
  "/admin/events": "Admin — Events — Eventer",
};

function UpdateDocumentTitle() {
  const location = useLocation();
  useEffect(() => {
    window.document.title =
      PAGE_TITLES[location.pathname] ?? "Eventer";
  }, [location.pathname]);
  return null;
}

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <UpdateDocumentTitle />

      {/* Skip link for keyboard users (WCAG 2.4.1) */}
      <a
        href="#main-content"
        className="sr-only left-4 top-4 z-[10000] rounded-md bg-brand-500 px-4 py-2 text-white hover:bg-brand-600 focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[10000]"
      >
        Skip to main content
      </a>

      <header>
        <Header />
      </header>

      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer>
        <Footer />
      </footer>

      <ChatbotWidget />
      <SessionTimeoutManager />
    </div>
  );
}
