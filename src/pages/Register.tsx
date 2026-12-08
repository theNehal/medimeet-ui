import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/shared/DashboardUI";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";

const Register = () => {
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", gender: "", date_of_birth: "", password: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const update = (field: keyof typeof formData, value: string) => setFormData((current) => ({ ...current, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.gender) { toast.error("Please select a gender option."); return; }
    setLoading(true);
    try {
      const response = await fetch("https://medimeet-backend-u3c0.onrender.com/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: formData.name, email: formData.email, phone: formData.phone, gender: formData.gender, date_of_birth: formData.date_of_birth, password_hash: formData.password }),
      });
      if (!response.ok) throw new Error("Registration failed");
      toast.success("Your patient account is ready. Please sign in.");
      navigate("/login");
    } catch {
      toast.error("We couldn’t create your account. Please check your details and try again.");
    } finally { setLoading(false); }
  };

  return (
    <AuthLayout eyebrow="Patient registration" title="Create your account" description="A few details to get your care journey started.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2"><Label htmlFor="name">Full name</Label><Input id="name" autoComplete="name" placeholder="Your full name" value={formData.name} onChange={(e) => update("name", e.target.value)} className="h-11 rounded-xl" required /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="email">Email address</Label><Input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={formData.email} onChange={(e) => update("email", e.target.value)} className="h-11 rounded-xl" required /></div>
          <div className="space-y-2"><Label htmlFor="phone">Phone number</Label><Input id="phone" type="tel" autoComplete="tel" placeholder="Your phone number" value={formData.phone} onChange={(e) => update("phone", e.target.value)} className="h-11 rounded-xl" required /></div>
          <div className="space-y-2"><Label htmlFor="gender">Gender</Label><Select value={formData.gender} onValueChange={(value) => update("gender", value)}><SelectTrigger id="gender" className="h-11 rounded-xl"><SelectValue placeholder="Select option" /></SelectTrigger><SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select></div>
          <div className="space-y-2"><Label htmlFor="dob">Date of birth</Label><Input id="dob" type="date" autoComplete="bday" value={formData.date_of_birth} onChange={(e) => update("date_of_birth", e.target.value)} className="h-11 rounded-xl" required /></div>
        </div>
        <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete="new-password" placeholder="Create a password" value={formData.password} onChange={(e) => update("password", e.target.value)} className="h-11 rounded-xl" required /></div>
        <Button type="submit" className="h-12 w-full rounded-xl font-bold" disabled={loading}>{loading ? <><span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />Creating account…</> : <>Create patient account <ArrowRight className="ml-1 h-4 w-4" /></>}</Button>
      </form>
      <div className="mt-6 border-t pt-5 text-center text-sm text-muted-foreground">Already registered? <Link to="/login" className="font-bold text-primary hover:underline">Sign in</Link></div>
    </AuthLayout>
  );
};

export default Register;
