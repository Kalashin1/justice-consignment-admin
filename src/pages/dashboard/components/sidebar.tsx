import {
  LayoutDashboard,
  LogOut,
  Menu,
  PackagePlus,
  PackageSearch,
  Truck,
} from "lucide-react";
import { signOut } from "firebase/auth";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "../../../components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../../../components/ui/sheet";
import { auth } from "../../../firebase-setting";
import { SCREENS } from "../../../navigation/constant";

const navigationItems = [
  {
    label: "Overview",
    path: SCREENS.DASHBOARD,
    icon: LayoutDashboard,
  },
  {
    label: "All shipments",
    path: SCREENS.SHIPMENTS,
    icon: PackageSearch,
  },
  {
    label: "Create shipment",
    path: SCREENS.CREATE_SHIPMENT,
    icon: PackagePlus,
  },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const logout = async () => {
    setIsLoggingOut(true);
    setLogoutError("");
    try {
      await signOut(auth);
      navigate(SCREENS.LOGIN, { replace: true });
    } catch (error) {
      console.error("Unable to sign out.", error);
      setLogoutError("Unable to sign out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Open navigation menu"
          className="h-10 w-10 border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
        >
          <Menu size={19} />
        </Button>
      </SheetTrigger>
      <SheetContent
        className="w-[300px] max-w-[calc(100vw-2rem)] border-slate-200 bg-white p-0 text-slate-900"
        side="left"
      >
        <SheetHeader className="border-b border-slate-200 px-6 py-5 text-left">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-950 text-cyan-300">
              <Truck size={19} />
            </span>
            <span>
              <SheetTitle className="text-sm font-bold tracking-wide text-slate-950">
                CONSIGNMENT
              </SheetTitle>
              <span className="mt-0.5 block text-xs text-slate-500">
                Operations workspace
              </span>
            </span>
          </div>
        </SheetHeader>

        <nav aria-label="Main navigation" className="space-y-1 px-3 py-5">
          <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Workspace
          </p>
          {navigationItems.map(({ label, path, icon: Icon }) => {
            const isActive =
              pathname === path ||
              (path === SCREENS.SHIPMENTS &&
                (pathname.startsWith("/invoice/") ||
                  pathname.startsWith("/shipment/")));

            return (
              <SheetClose asChild key={path}>
                <button
                  type="button"
                  onClick={() => navigate(path)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                    isActive
                      ? "bg-cyan-50 text-cyan-900"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                  }`}
                >
                  <Icon
                    size={18}
                    className={isActive ? "text-cyan-700" : "text-slate-400"}
                  />
                  {label}
                </button>
              </SheetClose>
            );
          })}
        </nav>

        <div className="absolute inset-x-0 bottom-0 border-t border-slate-200 p-5">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-800">
              Need a shipment document?
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Open a shipment to download its PDF records.
            </p>
          </div>
          {logoutError && (
            <p role="alert" className="mt-3 text-xs font-medium text-rose-700">
              {logoutError}
            </p>
          )}
          <button
            type="button"
            onClick={() => void logout()}
            disabled={isLoggingOut}
            className="mt-3 flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:cursor-wait disabled:opacity-60"
          >
            <LogOut size={17} />
            {isLoggingOut ? "Signing out..." : "Log out"}
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default Sidebar;
