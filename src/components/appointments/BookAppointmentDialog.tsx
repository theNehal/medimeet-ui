import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarDays, Check, ChevronRight, Clock3, Stethoscope } from "lucide-react";
import { format, startOfDay } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";

interface Doctor { id: number; name: string; specialization: string; }
interface BookAppointmentDialogProps { children: React.ReactNode; onSuccess?: () => void | Promise<void>; }

const timeSlots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30"];

export function BookAppointmentDialog({ children, onSuccess }: BookAppointmentDialogProps) {
  const { token, userId } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [doctorsLoading, setDoctorsLoading] = useState(false);
  const [doctorsError, setDoctorsError] = useState(false);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialization, setSpecialization] = useState("all");
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [date, setDate] = useState<Date>();
  const [timeSlot, setTimeSlot] = useState("");
  const [reason, setReason] = useState("");

  const specializations = useMemo(() => Array.from(new Set(doctors.map((doctor) => doctor.specialization).filter(Boolean))).sort(), [doctors]);
  const filteredDoctors = useMemo(() => specialization === "all" ? doctors : doctors.filter((doctor) => doctor.specialization === specialization), [doctors, specialization]);

  const fetchDoctors = useCallback(async () => {
    if (!token) { setDoctorsError(true); return; }
    setDoctorsLoading(true); setDoctorsError(false);
    try { setDoctors(await api.doctors.getAll(token)); }
    catch { setDoctorsError(true); toast.error("Could not load doctors. Please try again."); }
    finally { setDoctorsLoading(false); }
  }, [token]);

  useEffect(() => { if (open && token && doctors.length === 0 && !doctorsLoading && !doctorsError) void fetchDoctors(); }, [open, token, doctors.length, doctorsLoading, doctorsError, fetchDoctors]);

  const resetForm = () => { setSpecialization("all"); setSelectedDoctor(""); setDate(undefined); setTimeSlot(""); setReason(""); };
  const handleOpenChange = (nextOpen: boolean) => { setOpen(nextOpen); if (!nextOpen) resetForm(); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !userId) { toast.error("Your session needs to be refreshed. Please sign in again."); return; }
    if (!date || !timeSlot || !selectedDoctor) { toast.error("Choose a doctor, date, and time to continue."); return; }
    setLoading(true);
    try {
      const appointmentDateTime = new Date(date);
      const [hours, minutes] = timeSlot.split(":");
      appointmentDateTime.setHours(parseInt(hours, 10), parseInt(minutes, 10));
      await api.appointments.create({ patient: { id: userId }, doctor: { id: parseInt(selectedDoctor, 10) }, appointmentDate: appointmentDateTime.toISOString(), reason: reason || "General Consultation", status: "Pending" }, token);
      toast.success("Appointment requested successfully.");
      handleOpenChange(false);
      await onSuccess?.();
    } catch { toast.error("We couldn’t book this appointment. Please try again."); }
    finally { setLoading(false); }
  };

  const selectedDoctorData = doctors.find((doctor) => doctor.id.toString() === selectedDoctor);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-3xl border-white p-0 shadow-large sm:max-w-2xl">
        <div className="gradient-hero px-6 py-6 text-white sm:px-8"><DialogHeader><div className="mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-white/15"><CalendarDays className="h-5 w-5" /></div><DialogTitle className="text-2xl text-white">Book an appointment</DialogTitle><DialogDescription className="text-white/70">Choose a doctor and request a convenient time.</DialogDescription></DialogHeader></div>
        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6 sm:px-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="specialization">Specialty</Label><Select value={specialization} onValueChange={(value) => { setSpecialization(value); setSelectedDoctor(""); }}><SelectTrigger id="specialization" className="h-11 rounded-xl"><SelectValue placeholder="All specialties" /></SelectTrigger><SelectContent><SelectItem value="all">All specialties</SelectItem>{specializations.map((spec) => <SelectItem key={spec} value={spec}>{spec}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label htmlFor="doctor">Doctor</Label><Select value={selectedDoctor} onValueChange={setSelectedDoctor} disabled={doctorsLoading || filteredDoctors.length === 0}><SelectTrigger id="doctor" className="h-11 rounded-xl"><SelectValue placeholder={doctorsLoading ? "Loading doctors…" : "Choose a doctor"} /></SelectTrigger><SelectContent>{filteredDoctors.map((doctor) => <SelectItem key={doctor.id} value={doctor.id.toString()}>Dr. {doctor.name} · {doctor.specialization}</SelectItem>)}</SelectContent></Select></div>
          </div>

          {doctorsError && <Card role="alert" className="flex flex-col gap-3 rounded-xl border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-rose-800">Doctor list is unavailable right now.</p><Button type="button" variant="outline" size="sm" onClick={() => void fetchDoctors()} className="rounded-lg bg-white">Retry</Button></Card>}
          {!doctorsLoading && !doctorsError && doctors.length === 0 && <p className="text-sm text-muted-foreground">No doctors are currently available to book.</p>}
          {specialization !== "all" && filteredDoctors.length === 0 && doctors.length > 0 && <p className="text-sm text-muted-foreground">No doctors found for this specialty.</p>}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="appointment-date">Appointment date</Label><Popover><PopoverTrigger asChild><Button id="appointment-date" type="button" variant="outline" className={cn("h-11 w-full justify-start rounded-xl text-left font-medium", !date && "text-muted-foreground")}><CalendarDays className="mr-2 h-4 w-4 text-primary" />{date ? format(date, "PPP") : "Choose a date"}</Button></PopoverTrigger><PopoverContent className="w-auto rounded-2xl p-0" align="start"><Calendar mode="single" selected={date} onSelect={setDate} disabled={(day) => day < startOfDay(new Date())} initialFocus className="pointer-events-auto p-3" /></PopoverContent></Popover></div>
            <div className="space-y-2"><Label htmlFor="time-slot">Time slot</Label><Select value={timeSlot} onValueChange={setTimeSlot}><SelectTrigger id="time-slot" className="h-11 rounded-xl"><SelectValue placeholder="Select a time" /></SelectTrigger><SelectContent>{timeSlots.map((time) => <SelectItem key={time} value={time}><span className="inline-flex items-center gap-2"><Clock3 className="h-4 w-4" />{time}</span></SelectItem>)}</SelectContent></Select></div>
          </div>

          <div className="space-y-2"><Label htmlFor="reason">Reason for visit <span className="font-normal text-muted-foreground">(optional)</span></Label><Textarea id="reason" placeholder="Share a brief note for the doctor…" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} className="resize-none rounded-xl" /></div>

          {selectedDoctorData && <div className="flex items-center gap-3 rounded-2xl bg-secondary/70 p-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-primary"><Stethoscope className="h-5 w-5" /></span><div className="min-w-0 flex-1"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Booking with</p><p className="truncate font-bold">Dr. {selectedDoctorData.name}</p><p className="text-xs text-muted-foreground">{selectedDoctorData.specialization}</p></div><Check className="h-5 w-5 text-primary" /></div>}

          <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end"><Button type="button" variant="outline" onClick={() => handleOpenChange(false)} className="rounded-xl">Cancel</Button><Button type="submit" disabled={loading || doctorsLoading} className="rounded-xl px-5">{loading ? <><span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />Submitting…</> : <>Request appointment <ChevronRight className="ml-1 h-4 w-4" /></>}</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
