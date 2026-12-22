import { ReactNode } from "react";
import { ArrowRight, MapPin, Package, Truck } from "lucide-react";
import { Link } from "react-router-dom";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  footer: ReactNode;
  children: ReactNode;
};

const AuthShell = ({
  eyebrow,
  title,
  description,
  footer,
  children,
}: AuthShellProps) => (
  <main className="min-h-screen bg-slate-50 md:grid md:grid-cols-[1.05fr_0.95fr]">
    <section className="relative hidden min-h-screen overflow-hidden bg-slate-950 px-12 py-10 text-white md:flex md:flex-col md:justify-between xl:px-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-48 top-24 h-[34rem] w-[34rem] rounded-full bg-cyan-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-56 right-0 h-[38rem] w-[38rem] rounded-full bg-blue-600/20 blur-3xl"
      />

      <Link to="/" className="relative flex w-fit items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-950/30">
          <Truck size={22} strokeWidth={2.4} />
        </span>
        <span>
          <span className="block text-sm font-bold tracking-wide text-white">
            CONSIGNMENT
          </span>
          <span className="block text-xs text-slate-400">OPERATIONS</span>
        </span>
      </Link>

      <div className="relative my-12 max-w-xl">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-cyan-200">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          LOGISTICS CONTROL CENTER
        </div>
        <h2 className="max-w-lg text-4xl font-bold leading-tight tracking-tight text-white xl:text-5xl">
          Every shipment.
          <br />
          <span className="text-cyan-300">Moving with purpose.</span>
        </h2>
        <p className="mt-5 max-w-md text-base leading-7 text-slate-300">
          Keep consignments, delivery routes, and customer updates moving from
          one clear operations workspace.
        </p>

        <div className="mt-10 max-w-lg rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-2xl shadow-slate-950/40 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Shipment journey
              </p>
              <p className="mt-1 text-sm font-semibold text-white">
                One connected route
              </p>
            </div>
            <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs font-semibold text-emerald-200">
              IN MOTION
            </span>
          </div>
          <div className="mt-7 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-cyan-200">
                <Package size={19} />
              </span>
              <span className="min-w-0">
                <span className="block text-xs text-slate-400">ORIGIN</span>
                <span className="block truncate text-sm font-semibold text-white">
                  Dispatch
                </span>
              </span>
            </div>
            <div className="flex items-center text-cyan-300">
              <span className="h-px w-5 bg-cyan-300/50 sm:w-10" />
              <ArrowRight size={17} />
              <span className="h-px w-5 bg-cyan-300/50 sm:w-10" />
            </div>
            <div className="flex items-center justify-end gap-3">
              <span className="min-w-0 text-right">
                <span className="block text-xs text-slate-400">DESTINATION</span>
                <span className="block truncate text-sm font-semibold text-white">
                  Delivery
                </span>
              </span>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-300 text-slate-950">
                <MapPin size={19} />
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className="relative text-xs text-slate-500">
        A clearer view of every consignment, from dispatch to delivery.
      </p>
    </section>

    <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 md:px-8 lg:px-12">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-10 flex w-fit items-center gap-3 md:hidden">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-900 text-cyan-300">
            <Truck size={20} />
          </span>
          <span className="text-sm font-bold tracking-wide text-slate-900">
            CONSIGNMENT OPERATIONS
          </span>
        </Link>

        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-700">
            {eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
        </div>

        {children}

        <div className="mt-7 border-t border-slate-200 pt-5 text-center text-sm text-slate-600">
          {footer}
        </div>
      </div>
    </section>
  </main>
);

export default AuthShell;
