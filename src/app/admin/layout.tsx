import "./admin.css";
import { Reservations } from "./Reservations";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="apex-admin" dir="ltr">{children}<Reservations /></div>;
}
