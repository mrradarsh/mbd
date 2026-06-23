import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { LayoutDashboard, Users } from "lucide-react";
import { appConfig } from "@/config/app";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-saffron to-gold grid place-items-center text-primary-foreground font-display font-bold shadow-lg">
              M
            </div>
            <div className="leading-tight">
              <div className="font-display text-lg text-gradient-gold">{appConfig.mission.org}</div>
              <div className="text-xs text-muted-foreground tracking-wide uppercase">
                {appConfig.mission.name}
              </div>
            </div>
          </Link>
          <nav className="flex items-center gap-1">
            <NavLink to="/" label="Dashboard" icon={<LayoutDashboard className="h-4 w-4" />} />
            <NavLink to="/members" label="Members" icon={<Users className="h-4 w-4" />} />
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-border/60 mt-16">
        <div className="mx-auto max-w-7xl px-6 py-6 text-xs text-muted-foreground flex justify-between">
          <span>
            © {new Date().getFullYear()} {appConfig.mission.org}
          </span>
          <span className="tracking-widest uppercase">{appConfig.mission.tagline}</span>
        </div>
      </footer>
    </div>
  );
}

function NavLink({ to, label, icon }: { to: string; label: string; icon: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors [&.active]:text-primary [&.active]:bg-secondary"
      activeOptions={{ exact: to === "/" }}
    >
      {icon}
      {label}
    </Link>
  );
}
