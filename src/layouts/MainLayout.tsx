import { Outlet } from "react-router-dom";
import { Sidebar } from "@/components/Sidebar";

export function MainLayout() {
  return (
    <div className="flex h-full w-full overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
