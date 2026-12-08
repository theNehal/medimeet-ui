import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import PatientDashboard from "@/components/dashboard/PatientDashboard";
import DoctorDashboard from "@/components/dashboard/DoctorDashboard";
import AdminDashboard from "@/components/dashboard/AdminDashboard";
import { LoadingPanel } from "@/components/shared/DashboardUI";

const Dashboard = () => {
  const { isAuthenticated, userRole, isReady } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isReady && !isAuthenticated) {
      navigate("/login");
    }
  }, [isAuthenticated, isReady, navigate]);

  if (!isReady) return <div className="min-h-screen bg-background p-6"><div className="mx-auto max-w-xl pt-20"><LoadingPanel label="Restoring your secure session…" /></div></div>;
  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-background">
      {userRole === "PATIENT" && <PatientDashboard />}
      {userRole === "DOCTOR" && <DoctorDashboard />}
      {userRole === "ADMIN" && <AdminDashboard />}
    </div>
  );
};

export default Dashboard;
