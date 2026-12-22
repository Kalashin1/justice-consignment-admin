import { Activity, PackageCheck, Truck } from "lucide-react";
import { useLocation } from "react-router-dom";
import Sidebar from "./sidebar";

const getPageTitle = (pathname: string) => {
  if (pathname.startsWith("/invoice/")) return "Shipment details";
  if (pathname.startsWith("/shipment/")) return "Update shipment";
  if (pathname === "/creat-shipment") return "Create shipment";
  if (pathname === "/shipments") return "Shipments";
  return "Operations overview";
};

const Appbar = () => {
  const { pathname } = useLocation();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-screen-2xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Sidebar />
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-950 text-cyan-300">
          <Truck size={20} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold tracking-wide text-slate-950">
            CONSIGNMENT OPERATIONS
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-500">
            {getPageTitle(pathname)}
          </p>
        </div>
        <div className="ml-auto hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 sm:flex">
          <Activity size={14} />
          <span>Workspace active</span>
        </div>
        <div
          aria-label="Shipment operations"
          className="grid h-9 w-9 place-items-center rounded-full bg-cyan-50 text-cyan-800 sm:hidden"
        >
          <PackageCheck size={18} />
        </div>
      </div>
    </header>
  );
};

export default Appbar;
