import "./admin.css";
import AdminConsole from "@/components/admin/AdminConsole";

export const metadata = {
  title: "Admin Panel | Desire Educational Consultancy",
  robots: { index: false, follow: false },
};

export default function DesireAdminPage() {
  return <AdminConsole />;
}

