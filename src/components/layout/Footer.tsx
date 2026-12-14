import { useNavigate } from "react-router-dom";
import { resetSeedData } from "@/lib/seed";

export function Footer() {
  const navigate = useNavigate();

  // Hidden facilitator convenience: wipes localStorage and reseeds demo data.
  const handleReset = () => {
    resetSeedData();
    navigate("/login");
    window.location.reload();
  };

  return (
    <div className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 text-xs text-slate-400">
        <span>© 2026 Eventer — a demo app for the accessibility workshop.</span>
        {/* G5 / C2: real button instead of icon-only span; descriptive label */}
        <button
          type="button"
          onClick={handleReset}
          className="cursor-pointer rounded px-2 py-1 text-slate-300 hover:text-slate-500 hover:bg-slate-100"
          aria-label="Reset demo data"
        >
          Reset demo data
        </button>
      </div>
    </div>
  );
}
