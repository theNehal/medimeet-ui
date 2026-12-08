import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarDays, CheckCircle2, Clock3, Mail, Phone, UsersRound, XCircle } from "lucide-react";
import { toast } from "sonner";
import { DashboardFrame, EmptyPanel, ErrorPanel, LoadingPanel, SectionHeading, StatCard, StatusBadge } from "@/components/shared/DashboardUI";

interface Appointment {
  id: number;
  patient: { id: number; name: string; email: string; phone: string };
  doctor: { id: number; name: string };
  appointmentDate: string;
  reason: string;
  status: string;
}

const DoctorDashboard = () => {
  const { token, userId } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetchAppointments = useCallback(async () => {
    if (!token || !userId) { setLoading(false); setError(true); return; }
    setLoading(true); setError(false);
    try { setAppointments(await api.appointments.getByDoctor(userId, token)); }
    catch { setError(true); toast.error("Could not load your appointments. Please try again."); }
    finally { setLoading(false); }
  }, [token, userId]);

  useEffect(() => { void fetchAppointments(); }, [fetchAppointments]);

  const handleStatusChange = async (appointmentId: number, newStatus: string) => {
    setUpdatingId(appointmentId);
    try {
      await api.appointments.updateStatus(appointmentId, newStatus, token!);
      toast.success(`Appointment ${newStatus.toLowerCase()}.`);
      await fetchAppointments();
    } catch { toast.error("Could not update this appointment. Please try again."); }
    finally { setUpdatingId(null); }
  };

  const today = new Date().toDateString();
  const todayAppointments = appointments.filter((appointment) => new Date(appointment.appointmentDate).toDateString() === today);
  const pendingAppointments = appointments.filter((appointment) => appointment.status === "Pending");
  const confirmedAppointments = appointments.filter((appointment) => appointment.status === "Confirmed");
  const uniquePatients = new Set(appointments.map((appointment) => appointment.patient?.id).filter(Boolean)).size;
  const sortedAppointments = [...appointments].sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime());
  const dateLabel = (value: string) => { const date = new Date(value); return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); };

  return (
    <DashboardFrame roleLabel="Doctor" title="Your practice, organized" description="Review your schedule and respond to appointment requests.">
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Today’s visits" value={loading ? "—" : todayAppointments.length} icon={CalendarDays} />
        <StatCard label="Pending requests" value={loading ? "—" : pendingAppointments.length} icon={Clock3} tone="amber" />
        <StatCard label="Confirmed visits" value={loading ? "—" : confirmedAppointments.length} icon={CheckCircle2} tone="green" />
        <StatCard label="Patients seen" value={loading ? "—" : uniquePatients} detail="Across your appointments" icon={UsersRound} tone="navy" />
      </div>

      <section>
        <SectionHeading title="Appointment schedule" description="Appointment status and patient contact details." action={!loading && !error && appointments.length > 0 ? <Badge variant="outline" className="rounded-full bg-white px-3 py-1 text-muted-foreground">{appointments.length} total</Badge> : undefined} />
        {loading ? <LoadingPanel label="Loading your schedule…" /> : error ? <ErrorPanel message="Your schedule is temporarily unavailable." onRetry={() => void fetchAppointments()} /> : appointments.length === 0 ? <EmptyPanel title="No appointments scheduled" description="New patient appointment requests will appear here when they’re booked." icon={CalendarDays} /> : (
          <div className="grid gap-3">
            {sortedAppointments.map((appointment) => (
              <Card key={appointment.id} className="rounded-2xl border-white p-5 shadow-soft transition-smooth hover:shadow-medium sm:p-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5"><h3 className="text-lg font-bold">{appointment.patient?.name || "Patient details unavailable"}</h3><StatusBadge status={appointment.status} /></div>
                    <p className="mt-1 text-sm text-muted-foreground">{appointment.reason || "General consultation"}</p>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground"><span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" />{dateLabel(appointment.appointmentDate)}</span>{appointment.patient?.email && <a className="inline-flex items-center gap-2 hover:text-primary" href={`mailto:${appointment.patient.email}`}><Mail className="h-4 w-4" />{appointment.patient.email}</a>}{appointment.patient?.phone && <a className="inline-flex items-center gap-2 hover:text-primary" href={`tel:${appointment.patient.phone}`}><Phone className="h-4 w-4" />{appointment.patient.phone}</a>}</div>
                  </div>
                  {appointment.status === "Pending" && <div className="flex flex-wrap gap-2"><Button size="sm" disabled={updatingId === appointment.id} onClick={() => void handleStatusChange(appointment.id, "Confirmed")} className="rounded-lg"><CheckCircle2 className="mr-1.5 h-4 w-4" />Confirm</Button><Button size="sm" variant="outline" disabled={updatingId === appointment.id} onClick={() => void handleStatusChange(appointment.id, "Cancelled")} className="rounded-lg border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800"><XCircle className="mr-1.5 h-4 w-4" />Cancel</Button></div>}
                  {appointment.status === "Confirmed" && <Select value={appointment.status} onValueChange={(value) => void handleStatusChange(appointment.id, value)} disabled={updatingId === appointment.id}><SelectTrigger aria-label={`Update appointment ${appointment.id} status`} className="w-full rounded-xl sm:w-44"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Confirmed">Confirmed</SelectItem><SelectItem value="Completed">Completed</SelectItem><SelectItem value="Cancelled">Cancelled</SelectItem></SelectContent></Select>}
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </DashboardFrame>
  );
};

export default DoctorDashboard;
