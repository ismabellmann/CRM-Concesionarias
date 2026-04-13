import { getCurrentUser } from "@/utils/storage";
import { redirect } from "next/navigation";
import DashboardContent from "./_components/dashboard-content";

export default function Home() {
  const user = getCurrentUser();
  
  if (!user) {
    redirect("/login");
  }
  
  return <DashboardContent />;
}