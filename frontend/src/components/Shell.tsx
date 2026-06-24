import { BarChart3, Compass, Home, Landmark, Sprout, Users, UserRound } from "lucide-react";

type View = "home" | "onboarding" | "dashboard" | "path" | "lesson" | "culture" | "stats" | "social" | "profile";

interface ShellProps {
  view: View;
  setView: (view: View) => void;
  children: React.ReactNode;
}

const nav = [
  { id: "dashboard", label: "Tableau", icon: Home },
  { id: "path", label: "Parcours", icon: Compass },
  { id: "culture", label: "Culture", icon: Landmark },
  { id: "stats", label: "Stats", icon: BarChart3 },
  { id: "social", label: "Social", icon: Users },
  { id: "profile", label: "Profil", icon: UserRound }
] as const;

export function Shell({ view, setView, children }: ShellProps) {
  const showNav = view !== "home" && view !== "onboarding" && view !== "lesson";

  return (
    <div className="min-h-screen bg-cloud text-ink">
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-cloud/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <button className="flex items-center gap-3" onClick={() => setView(showNav ? "dashboard" : "home")}>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-butter">
              <Sprout size={20} />
            </span>
            <span className="text-left">
              <span className="block text-lg font-black">Langues d'ici</span>
              <span className="hidden text-xs text-ink/60 sm:block">Apprendre local, progresser vraiment</span>
            </span>
          </button>
          {showNav && (
            <nav className="hidden items-center gap-1 md:flex">
              {nav.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setView(item.id)}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                      view === item.id ? "bg-ink text-white" : "hover:bg-white"
                    }`}
                  >
                    <Icon size={17} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </header>
      <main>{children}</main>
      {showNav && (
        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-ink/10 bg-cloud/95 px-2 py-2 backdrop-blur md:hidden">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`grid justify-items-center gap-1 rounded-md py-2 text-[11px] font-semibold ${
                  view === item.id ? "bg-ink text-white" : "text-ink/70"
                }`}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
