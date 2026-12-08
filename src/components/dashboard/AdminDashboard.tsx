import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarDays, ClipboardList, Mail, Phone, Plus, Search, ShieldCheck, Stethoscope, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { DashboardFrame, EmptyPanel, ErrorPanel, LoadingPanel, SectionHeading, StatCard, StatusBadge } from "@/components/shared/DashboardUI";

interface Patient { id: number; name: string; email: string; phone: string; gender: string; date_of_birth: string; }
interface Doctor { id: number; name: string; email: string; specialization: string; available_days: string; }
interface Appointment { id: number; patient: { id: number; name: string }; doctor: { id: number; name: string; specialization: string }; appointmentDate: string; reason: string; status: string; }

const specializations = ["Cardiology", "Dermatology", "Neurology", "Orthopedics", "Pediatrics", "General Medicine", "Psychiatry", "Ophthalmology"];
const initialDoctor = { name: "", email: "", specialization: "", available_days: "", password_hash: "" };

const AdminDashboard = () => {
  const { token } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [addDoctorOpen, setAddDoctorOpen] = useState(false);
  const [addingDoctor, setAddingDoctor] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [newDoctor, setNewDoctor] = useState(initialDoctor);

  const fetchAllData = useCallback(async (showLoading = true) => {
    if (!token) { setLoading(false); setError(true); return; }
    if (showLoading) setLoading(true);
    setError(false);
    try {
      const [patientsData, doctorsData, appointmentsData] = await Promise.all([api.patients.getAll(token), api.doctors.getAll(token), api.appointments.getAll(token)]);
      setPatients(patientsData); setDoctors(doctorsData); setAppointments(appointmentsData);
    } catch { setError(true); toast.error("Could not load admin data. Please try again."); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { void fetchAllData(); }, [fetchAllData]);

  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoctor.specialization) { toast.error("Select a doctor’s specialization."); return; }
    setAddingDoctor(true);
    try {
      await api.doctors.create(newDoctor, token!);
      toast.success("Doctor added successfully.");
      setAddDoctorOpen(false); setNewDoctor(initialDoctor);
      await fetchAllData(false);
    } catch { toast.error("Could not add the doctor. Please review the details and try again."); }
    finally { setAddingDoctor(false); }
  };

  const handleStatusChange = async (appointmentId: number, newStatus: string) => {
    setUpdatingId(appointmentId);
    try {
      await api.appointments.updateStatus(appointmentId, newStatus, token!);
      toast.success(`Appointment ${newStatus.toLowerCase()}.`);
      await fetchAllData(false);
    } catch { toast.error("Could not update the appointment status."); }
    finally { setUpdatingId(null); }
  };

  const query = search.trim().toLowerCase();
  const filteredPatients = useMemo(() => patients.filter((patient) => `${patient.name} ${patient.email} ${patient.phone}`.toLowerCase().includes(query)), [patients, query]);
  const filteredDoctors = useMemo(() => doctors.filter((doctor) => `${doctor.name} ${doctor.email} ${doctor.specialization}`.toLowerCase().includes(query)), [doctors, query]);
  const filteredAppointments = useMemo(() => appointments.filter((appointment) => `${appointment.patient?.name ?? ""} ${appointment.doctor?.name ?? ""} ${appointment.reason ?? ""} ${appointment.status}`.toLowerCase().includes(query)), [appointments, query]);

  const searchField = <div className="relative w-full sm:max-w-xs"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input aria-label="Search records" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search this workspace…" className="h-10 rounded-xl pl-9" /></div>;
  const dateLabel = (value: string) => { const date = new Date(value); return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }); };

  return (
    <DashboardFrame roleLabel="Admin" title="Operations overview" description="Manage appointments, providers, and patient records.">
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Patients" value={loading ? "—" : patients.length} detail="Registered patient accounts" icon={UsersRound} />
        <StatCard label="Doctors" value={loading ? "—" : doctors.length} detail="Available provider records" icon={Stethoscope} tone="green" />
        <StatCard label="Appointments" value={loading ? "—" : appointments.length} detail="Across all patients and doctors" icon={CalendarDays} tone="navy" />
      </div>

      <Tabs defaultValue="appointments" className="w-full">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <TabsList className="grid h-auto w-full grid-cols-3 rounded-2xl bg-slate-100 p-1 sm:w-fit">
            <TabsTrigger value="appointments" className="gap-2 rounded-xl px-3 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-soft"><ClipboardList className="hidden h-4 w-4 sm:block" />Appointments</TabsTrigger>
            <TabsTrigger value="doctors" className="gap-2 rounded-xl px-3 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-soft"><Stethoscope className="hidden h-4 w-4 sm:block" />Doctors</TabsTrigger>
            <TabsTrigger value="patients" className="gap-2 rounded-xl px-3 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-soft"><UsersRound className="hidden h-4 w-4 sm:block" />Patients</TabsTrigger>
          </TabsList>
          {searchField}
        </div>

        <TabsContent value="appointments" className="mt-0">
          <SectionHeading title="All appointments" description="Review requests and update appointment status." />
          {loading ? <LoadingPanel label="Loading appointments…" /> : error ? <ErrorPanel message="Admin data is temporarily unavailable." onRetry={() => void fetchAllData()} /> : filteredAppointments.length === 0 ? <EmptyPanel title={query ? "No matching appointments" : "No appointments yet"} description={query ? "Try another name, doctor, reason, or status." : "Appointments will appear here when patients request a visit."} icon={CalendarDays} /> : <div className="grid gap-3">{filteredAppointments.map((appointment) => <Card key={appointment.id} className="rounded-2xl border-white p-5 shadow-soft sm:p-6"><div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2.5"><h3 className="font-bold">{appointment.patient?.name || "Patient details unavailable"}</h3><StatusBadge status={appointment.status} /></div><p className="mt-1 text-sm text-muted-foreground">{appointment.reason || "General consultation"} {appointment.doctor?.name ? `with Dr. ${appointment.doctor.name}` : ""}{appointment.doctor?.specialization ? ` · ${appointment.doctor.specialization}` : ""}</p><p className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground"><CalendarDays className="h-4 w-4 text-primary" />{dateLabel(appointment.appointmentDate)}</p></div><Select value={appointment.status} onValueChange={(value) => void handleStatusChange(appointment.id, value)} disabled={updatingId === appointment.id}><SelectTrigger aria-label={`Update appointment ${appointment.id} status`} className="w-full rounded-xl sm:w-44"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Pending">Pending</SelectItem><SelectItem value="Confirmed">Confirmed</SelectItem><SelectItem value="Completed">Completed</SelectItem><SelectItem value="Cancelled">Cancelled</SelectItem></SelectContent></Select></div></Card>)}</div>}
        </TabsContent>

        <TabsContent value="doctors" className="mt-0">
          <SectionHeading title="Doctors" description="Provider accounts and listed availability." action={<Dialog open={addDoctorOpen} onOpenChange={setAddDoctorOpen}><DialogTrigger asChild><Button className="rounded-xl"><Plus className="mr-2 h-4 w-4" />Add doctor</Button></DialogTrigger><DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-lg"><DialogHeader><DialogTitle className="text-xl">Add a doctor</DialogTitle></DialogHeader><form onSubmit={handleAddDoctor} className="mt-3 space-y-4"><div className="space-y-2"><Label htmlFor="doctor-name">Full name</Label><Input id="doctor-name" autoComplete="name" value={newDoctor.name} onChange={(e) => setNewDoctor({ ...newDoctor, name: e.target.value })} className="rounded-xl" required /></div><div className="space-y-2"><Label htmlFor="doctor-email">Email address</Label><Input id="doctor-email" type="email" autoComplete="email" value={newDoctor.email} onChange={(e) => setNewDoctor({ ...newDoctor, email: e.target.value })} className="rounded-xl" required /></div><div className="space-y-2"><Label htmlFor="doctor-specialization">Specialization</Label><Select value={newDoctor.specialization} onValueChange={(value) => setNewDoctor({ ...newDoctor, specialization: value })}><SelectTrigger id="doctor-specialization" className="rounded-xl"><SelectValue placeholder="Select specialty" /></SelectTrigger><SelectContent>{specializations.map((specialization) => <SelectItem key={specialization} value={specialization}>{specialization}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label htmlFor="doctor-days">Available days</Label><Input id="doctor-days" placeholder="Mon, Wed, Fri" value={newDoctor.available_days} onChange={(e) => setNewDoctor({ ...newDoctor, available_days: e.target.value })} className="rounded-xl" required /></div><div className="space-y-2"><Label htmlFor="doctor-password">Temporary password</Label><Input id="doctor-password" type="password" autoComplete="new-password" value={newDoctor.password_hash} onChange={(e) => setNewDoctor({ ...newDoctor, password_hash: e.target.value })} className="rounded-xl" required /></div><Button type="submit" className="w-full rounded-xl" disabled={addingDoctor}>{addingDoctor ? "Adding doctor…" : "Add doctor"}</Button></form></DialogContent></Dialog>} />
          {loading ? <LoadingPanel label="Loading doctors…" /> : error ? <ErrorPanel message="Admin data is temporarily unavailable." onRetry={() => void fetchAllData()} /> : filteredDoctors.length === 0 ? <EmptyPanel title={query ? "No matching doctors" : "No doctors yet"} description={query ? "Try a different name, email, or specialty." : "Add a doctor to make the provider list available to patients."} icon={Stethoscope} /> : <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{filteredDoctors.map((doctor) => <Card key={doctor.id} className="rounded-2xl border-white p-5 shadow-soft"><div className="flex items-start gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-secondary text-primary"><Stethoscope className="h-5 w-5" /></span><div className="min-w-0"><h3 className="font-bold">Dr. {doctor.name}</h3><Badge variant="outline" className="mt-2 rounded-full border-teal-200 bg-teal-50 text-teal-800">{doctor.specialization}</Badge><div className="mt-4 space-y-2 text-sm text-muted-foreground"><a className="flex items-center gap-2 break-all hover:text-primary" href={`mailto:${doctor.email}`}><Mail className="h-4 w-4 shrink-0" />{doctor.email}</a><p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 shrink-0" />{doctor.available_days}</p></div></div></div></Card>)}</div>}
        </TabsContent>

        <TabsContent value="patients" className="mt-0">
          <SectionHeading title="Patients" description="Registered patient contact details." />
          {loading ? <LoadingPanel label="Loading patients…" /> : error ? <ErrorPanel message="Admin data is temporarily unavailable." onRetry={() => void fetchAllData()} /> : filteredPatients.length === 0 ? <EmptyPanel title={query ? "No matching patients" : "No patients yet"} description={query ? "Try another name, email address, or phone number." : "Patient accounts will appear here after registration."} icon={UsersRound} /> : <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{filteredPatients.map((patient) => <Card key={patient.id} className="rounded-2xl border-white p-5 shadow-soft"><div className="flex items-start gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-slate-100 text-slate-700"><UsersRound className="h-5 w-5" /></span><div className="min-w-0"><h3 className="font-bold">{patient.name}</h3><Badge variant="outline" className="mt-2 rounded-full">{patient.gender}</Badge><div className="mt-4 space-y-2 text-sm text-muted-foreground"><a className="flex items-center gap-2 break-all hover:text-primary" href={`mailto:${patient.email}`}><Mail className="h-4 w-4 shrink-0" />{patient.email}</a><a className="flex items-center gap-2 hover:text-primary" href={`tel:${patient.phone}`}><Phone className="h-4 w-4 shrink-0" />{patient.phone}</a><p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 shrink-0" />DOB {new Date(patient.date_of_birth).toLocaleDateString()}</p></div></div></div></Card>)}</div>}
        </TabsContent>
      </Tabs>
    </DashboardFrame>
  );
};

export default AdminDashboard;
