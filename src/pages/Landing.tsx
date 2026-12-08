import { ArrowRight, CalendarDays, Check, Clock3, HeartPulse, ShieldCheck, Stethoscope, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Brand } from "@/components/shared/DashboardUI";

const Landing = () => (
  <div className="min-h-screen overflow-hidden bg-white">
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link to="/" aria-label="MediMeet home"><Brand light /></Link>
        <nav className="flex items-center gap-2 sm:gap-3" aria-label="Main navigation">
          <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-semibold text-white/85 transition hover:bg-white/10 hover:text-white">Sign in</Link>
          <Button asChild size="sm" className="rounded-xl bg-white px-4 text-primary shadow-soft hover:bg-teal-50"><Link to="/register">Get started <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
        </nav>
      </div>
    </header>

    <main>
      <section className="gradient-hero relative isolate min-h-[690px] overflow-hidden px-5 pb-20 pt-32 text-white sm:px-8 sm:pt-40 lg:min-h-[730px]">
        <div className="absolute -right-36 top-24 -z-10 h-[560px] w-[560px] rounded-full border border-white/10 sm:right-[-10%] lg:right-[1%] lg:top-20" />
        <div className="absolute -right-20 top-40 -z-10 h-[410px] w-[410px] rounded-full border border-white/10 sm:right-[-4%] lg:right-[7%] lg:top-36" />
        <div className="absolute -left-36 bottom-[-250px] -z-10 h-[550px] w-[550px] rounded-full bg-teal-400/10 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.05fr_.95fr]">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold tracking-wide text-teal-50 backdrop-blur"><HeartPulse className="h-4 w-4 text-teal-200" /> HEALTHCARE THAT FITS YOUR LIFE</div>
            <h1 className="text-balance text-5xl font-bold leading-[1.06] tracking-[-0.05em] sm:text-6xl lg:text-[4.5rem]">A better way to <span className="text-teal-200">care for you.</span></h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/75 sm:text-lg sm:leading-8">Find the right care, book a visit, and keep your appointments in one calm, convenient place.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 rounded-xl bg-teal-300 px-6 font-bold text-slate-950 shadow-medium hover:bg-teal-200"><Link to="/register">Book your first visit <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-xl border-white/25 bg-white/5 px-6 text-white hover:bg-white/10 hover:text-white"><Link to="/login">I already have an account</Link></Button>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/75"><span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-teal-200" />Private and secure</span><span className="inline-flex items-center gap-2"><Clock3 className="h-4 w-4 text-teal-200" />Simple scheduling</span></div>
          </div>

          <div className="relative mx-auto w-full max-w-[500px] lg:ml-auto">
            <div className="absolute inset-8 rounded-[2.5rem] bg-teal-200/20 blur-3xl" />
            <div className="relative rounded-[2rem] border border-white/15 bg-white/10 p-3 shadow-large backdrop-blur-md sm:p-5">
              <div className="overflow-hidden rounded-[1.5rem] bg-[#f8fbfb] p-5 text-slate-900 sm:p-7">
                <div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[.14em] text-teal-800">Your care, connected</p><p className="mt-1 text-sm text-slate-500">A simpler health journey</p></div><div className="grid h-11 w-11 place-items-center rounded-2xl bg-teal-100 text-teal-800"><HeartPulse className="h-5 w-5" /></div></div>
                <div className="my-6 flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-soft"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e8f3f2] text-primary"><CalendarDays className="h-6 w-6" /></div><div className="flex-1"><p className="font-bold">Care on your schedule</p><p className="mt-1 text-sm text-slate-500">Choose a provider and a time that works</p></div><ArrowRight className="h-4 w-4 text-slate-400" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-[#edf5f4] p-4"><div className="mb-4 grid h-9 w-9 place-items-center rounded-xl bg-white text-teal-800"><Stethoscope className="h-4 w-4" /></div><p className="font-bold">Find your doctor</p><p className="mt-1 text-xs leading-5 text-slate-500">Explore care by specialty</p></div>
                  <div className="rounded-2xl bg-[#f0f2f7] p-4"><div className="mb-4 grid h-9 w-9 place-items-center rounded-xl bg-white text-slate-700"><UsersRound className="h-4 w-4" /></div><p className="font-bold">Stay in control</p><p className="mt-1 text-xs leading-5 text-slate-500">Keep your visits organized</p></div>
                </div>
                <div className="mt-5 flex items-center gap-3 border-t border-slate-200 pt-4 text-xs font-medium text-slate-500"><span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><Check className="h-3.5 w-3.5" /></span>Designed to make care feel more connected</div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-white/70 bg-white p-4 text-slate-800 shadow-medium sm:block"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-50 text-primary"><ShieldCheck className="h-5 w-5" /></span><div><p className="text-sm font-bold">Your information</p><p className="text-xs text-slate-500">Handled with care</p></div></div></div>
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center"><p className="text-xs font-bold uppercase tracking-[.18em] text-primary">Care, without the complexity</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Everything you need to get started</h2><p className="mt-4 leading-7 text-muted-foreground">A thoughtful experience for the moments that matter in your healthcare journey.</p></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: CalendarDays, title: "Easy scheduling", text: "Choose a provider, date, and time with a straightforward booking flow." },
              { icon: Stethoscope, title: "Care that fits", text: "Explore doctors by specialty and find the right place to begin." },
              { icon: ShieldCheck, title: "Privacy in mind", text: "Your account and appointment experience are built around secure access." },
              { icon: HeartPulse, title: "One clear view", text: "Keep upcoming visits and appointment updates together in your dashboard." },
            ].map(({ icon: Icon, title, text }) => <Card key={title} className="rounded-2xl border-slate-100 p-6 shadow-soft transition-smooth hover:-translate-y-1 hover:shadow-medium"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#eaf4f2] text-primary"><Icon className="h-5 w-5" /></span><h3 className="mt-5 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p></Card>)}
          </div>
        </div>
      </section>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24"><div className="gradient-hero mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 overflow-hidden rounded-[2rem] px-7 py-10 text-white shadow-large sm:px-12 sm:py-12 lg:flex-row lg:items-center"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-teal-200">Your next step starts here</p><h2 className="mt-3 max-w-2xl text-3xl font-bold sm:text-4xl">Make time for your health.</h2><p className="mt-3 max-w-xl text-white/75">Create your patient account to find a doctor and request an appointment.</p></div><Button asChild size="lg" className="h-12 shrink-0 rounded-xl bg-white px-6 font-bold text-primary hover:bg-teal-50"><Link to="/register">Create your account <ArrowRight className="ml-1 h-4 w-4" /></Link></Button></div></section>
    </main>

    <footer className="border-t border-slate-100 bg-[#fbfcfc] px-5 py-7 sm:px-8"><div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row"><Link to="/" aria-label="MediMeet home"><Brand /></Link><p className="text-xs text-muted-foreground">© {new Date().getFullYear()} MediMeet. Care, made easier.</p><Link to="/login" className="text-sm font-semibold text-primary hover:underline">Sign in to your account</Link></div></footer>
  </div>
);

export default Landing;
