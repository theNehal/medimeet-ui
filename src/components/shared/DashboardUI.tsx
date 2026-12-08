import type { ReactNode } from "react";
import { Activity, LogOut, ShieldCheck, Stethoscope } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-bold tracking-tight ${light ? "text-white" : "text-foreground"}`}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-soft">
        <Activity className="h-5 w-5" strokeWidth={2.4} />
      </span>
      <span className="text-xl">Medi<span className={light ? "text-teal-200" : "text-primary"}>Meet</span></span>
    </span>
  );
}

export function AuthLayout({ children, eyebrow, title, description }: { children: ReactNode; eyebrow: string; title: string; description: string }) {
  return (
    <div className="min-h-screen bg-[#f6f9f9] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(420px,.85fr)]">
      <aside className="relative hidden overflow-hidden gradient-hero p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="absolute -right-24 top-1/3 h-96 w-96 rounded-full border border-white/10" /><div className="absolute -right-4 top-[38%] h-72 w-72 rounded-full border border-white/10" />
        <Link to="/" className="relative z-10 w-fit"><Brand light /></Link>
        <div className="relative z-10 max-w-xl pb-12"><span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.15em] text-teal-100">{eyebrow}</span><h1 className="mt-6 text-5xl font-bold leading-tight">Care feels better when it feels simple.</h1><p className="mt-5 max-w-lg text-lg leading-8 text-white/70">Manage appointments and connect with your care team in one secure place.</p><div className="mt-8 flex items-center gap-3 text-sm font-medium text-white/75"><ShieldCheck className="h-5 w-5 text-teal-200" /> Secure access for your healthcare journey</div></div>
        <p className="relative z-10 text-xs text-white/50">© {new Date().getFullYear()} MediMeet</p>
      </aside>
      <main className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-8 lg:px-12">
        <div className="w-full max-w-[460px]">
          <div className="mb-8 flex items-center justify-between lg:hidden"><Link to="/" aria-label="MediMeet home"><Brand /></Link><Link to="/" className="text-sm font-semibold text-muted-foreground hover:text-primary">Home</Link></div>
          <Card className="rounded-3xl border-white p-6 shadow-medium sm:p-9">
            <div className="mb-7"><p className="text-xs font-bold uppercase tracking-[.16em] text-primary">{eyebrow}</p><h2 className="mt-2 text-3xl font-bold">{title}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p></div>
            {children}
          </Card>
          <p className="mt-6 text-center text-xs text-muted-foreground">Your health information is for your care experience only.</p>
        </div>
      </main>
    </div>
  );
}

export function DashboardFrame({ title, description, children, roleLabel }: { title: string; description: string; children: ReactNode; roleLabel: string }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate("/"); };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
          <Brand />
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground sm:inline-flex">{roleLabel} workspace</span>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground hover:text-foreground">
              <LogOut className="h-4 w-4 sm:mr-2" /><span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <div className="mb-8 flex flex-col gap-2">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">{roleLabel} workspace</p>
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">{title}</h1>
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">{description}</p>
        </div>
        {children}
      </main>
      <footer className="border-t bg-white/70">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-5 text-xs text-muted-foreground sm:px-6 lg:px-10">
          <span>© {new Date().getFullYear()} MediMeet</span><span>Care, made easier.</span>
        </div>
      </footer>
    </div>
  );
}

export function SectionHeading({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-bold sm:text-2xl">{title}</h2>{description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}</div>{action}</div>;
}

export function StatCard({ label, value, detail, icon: Icon, tone = "teal" }: { label: string; value: string | number; detail?: string; icon: typeof Activity; tone?: "teal" | "navy" | "green" | "amber" }) {
  const tones = { teal: "bg-teal-50 text-primary", navy: "bg-slate-100 text-slate-700", green: "bg-emerald-50 text-emerald-700", amber: "bg-amber-50 text-amber-700" };
  return (
    <Card className="rounded-2xl border-white p-5 shadow-soft transition-smooth hover:-translate-y-0.5 hover:shadow-medium sm:p-6">
      <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-muted-foreground">{label}</p><p className="mt-3 text-3xl font-bold tracking-tight">{value}</p>{detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}</div><span className={`grid h-11 w-11 place-items-center rounded-2xl ${tones[tone]}`}><Icon className="h-5 w-5" /></span></div>
    </Card>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Confirmed: "border-emerald-200 bg-emerald-50 text-emerald-800",
    Pending: "border-amber-200 bg-amber-50 text-amber-800",
    Cancelled: "border-rose-200 bg-rose-50 text-rose-800",
    Completed: "border-slate-200 bg-slate-100 text-slate-700",
  };
  return <Badge variant="outline" className={`rounded-full px-2.5 py-1 font-semibold ${styles[status] ?? "border-border bg-muted text-muted-foreground"}`}>{status}</Badge>;
}

export function LoadingPanel({ label }: { label: string }) {
  return <Card role="status" className="rounded-2xl border-dashed p-10 text-center shadow-none"><div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-primary/20 border-t-primary" /><p className="font-medium">{label}</p><p className="mt-1 text-sm text-muted-foreground">This should only take a moment.</p></Card>;
}

export function EmptyPanel({ title, description, icon: Icon = Stethoscope, action }: { title: string; description: string; icon?: typeof Activity; action?: ReactNode }) {
  return <Card className="rounded-2xl border-dashed p-8 text-center shadow-none sm:p-12"><span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-secondary text-primary"><Icon className="h-6 w-6" /></span><h3 className="text-lg font-bold">{title}</h3><p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{description}</p>{action && <div className="mt-5">{action}</div>}</Card>;
}

export function ErrorPanel({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <Card role="alert" className="rounded-2xl border-rose-200 bg-rose-50/60 p-6"><p className="font-semibold text-rose-900">We couldn’t load this information</p><p className="mt-1 text-sm text-rose-800">{message}</p>{onRetry && <Button variant="outline" size="sm" className="mt-4 border-rose-200 bg-white" onClick={onRetry}>Try again</Button>}</Card>;
}
