import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BookAppointmentDialog } from "@/components/appointments/BookAppointmentDialog";
import { DashboardFrame, EmptyPanel, ErrorPanel, SectionHeading, StatCard, StatusBadge } from "@/components/shared/DashboardUI";
import { CalendarDays, CalendarPlus, Clock3, UserRound } from "lucide-react";
import { toast } from "sonner";

interface Appointment {
  id: number;
  doctor?: { id: number; name: string; specialization?: string };
  appointmentDate: string;
  reason?: string;
  status: string;
}

const formatDate = (value: string, options: Intl.DateTimeFormatOptions) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : new Intl.DateTimeFormat(undefined, options).format(date);
};

const PatientDashboard = () => {
  const { token, userId } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchAppointments = useCallback(async () => {
    if (!token || !userId) { setLoading(false); setError(true); return; }
    setLoading(true);
    setError(false);
    try {
      const data = await api.appointments.getByPatient(userId, token);
      setAppointments(data);
    } catch {
      setError(true);
      toast.error("Could not load your appointments. Please try again.");
    } finally { setLoading(false); }
  }, [token, userId]);

  useEffect(() => { void fetchAppointments(); }, [fetchAppointments]);

  const upcomingAppointments = appointments.filter((appointment) => appointment.status !== "Cancelled" && new Date(appointment.appointmentDate).getTime() >= Date.now());
  const nextAppointment = [...upcomingAppointments].sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime())[0];

  return (
    <DashboardFrame roleLabel="Patient" title="Your care, at a glance" description="Keep track of upcoming visits and manage your appointment requests.">
      <div className="mb-8 flex flex-col gap-4 rounded-3xl bg-gradient-to-r from-[#eaf4f2] via-white to-[#f3f6fa] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div><p className="text-xs font-bold uppercase tracking-[.15em] text-primary">Your next step</p><h2 className="mt-2 text-xl font-bold sm:text-2xl">Ready to find care?</h2><p className="mt-1 max-w-lg text-sm text-muted-foreground">Browse available doctors and request a time that works for you.</p></div>
        <BookAppointmentDialog onSuccess={fetchAppointments}><Button className="h-11 shrink-0 rounded-xl px-5 font-bold"><CalendarPlus className="mr-2 h-4 w-4" />Book an appointment</Button></BookAppointmentDialog>
      </div>

      <div className="mb-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="All appointments" value={loading ? "—" : appointments.length} detail="Across your care history" icon={CalendarDays} />
        <StatCard label="Upcoming visits" value={loading ? "—" : upcomingAppointments.length} detail="Requested or confirmed" icon={Clock3} tone="green" />
        <Card className="flex items-center gap-4 rounded-2xl border-white p-5 shadow-soft sm:p-6"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-slate-100 text-slate-700"><UserRound className="h-5 w-5" /></span><div><p className="text-sm font-semibold">Patient account</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Your MediMeet account is ready to manage appointments.</p></div></Card>
      </div>

      <section>
        <SectionHeading title="Your appointments" description="Review appointment times and the latest status." />
        {loading ? <Card role="status" className="rounded-2xl border-slate-100 p-5 shadow-soft"><div className="animate-pulse space-y-4"><div className="h-4 w-40 rounded bg-muted" /><div className="h-3 w-64 rounded bg-muted" /><div className="h-3 w-44 rounded bg-muted" /></div><p className="sr-only">Loading your appointments…</p></Card> : error ? <ErrorPanel message="Your appointment list is temporarily unavailable." onRetry={() => void fetchAppointments()} /> : appointments.length === 0 ? <EmptyPanel title="No appointments yet" description="When you book a visit, its details and status will appear here." icon={CalendarDays} action={<BookAppointmentDialog onSuccess={fetchAppointments}><Button className="rounded-xl"><CalendarPlus className="mr-2 h-4 w-4" />Find a doctor</Button></BookAppointmentDialog>} /> : (
          <div className="grid gap-3">
            {[...appointments].sort((a, b) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime()).map((appointment) => (
              <Card key={appointment.id} className="rounded-2xl border-white p-5 shadow-soft transition-smooth hover:shadow-medium sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-secondary text-primary"><CalendarDays className="h-5 w-5" /></span><div><h3 className="font-bold">{appointment.reason || "General consultation"}</h3><p className="mt-1 text-sm text-muted-foreground">{appointment.doctor?.name ? `Dr. ${appointment.doctor.name}` : "Doctor details unavailable"}{appointment.doctor?.specialization ? ` · ${appointment.doctor.specialization}` : ""}</p><div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground"><span>{formatDate(appointment.appointmentDate, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</span><span>{formatDate(appointment.appointmentDate, { hour: "numeric", minute: "2-digit" })}</span></div></div></div>
                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end"><StatusBadge status={appointment.status} />{nextAppointment?.id === appointment.id && <span className="text-xs font-semibold text-primary">Next visit</span>}</div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </DashboardFrame>
  );
};

export default PatientDashboard;
