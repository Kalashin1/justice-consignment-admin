import { useCallback, useContext, useEffect, useState } from "react";
import { Activity, ArrowRight, PackageCheck, PackagePlus, PackageSearch } from "lucide-react";
import { Link } from "react-router-dom";
import { LoaderContext } from "../../../App.tsx";
import { Button } from "../../../components/ui/button";
import Layout from "../components/layout";
import { Shipment } from "../../../types";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../../../firebase-setting";
import ShipmentTable from "../shipment/components/shipments-table";
import { SCREENS } from "../../../navigation/constant";

const Home = () => {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loadError, setLoadError] = useState("");
  const { setIsLoading } = useContext(LoaderContext);

  const fetchShipments = useCallback(async () => {
    setIsLoading?.(true);
    try {
      const shipmentsQuery = query(
        collection(db, "packages"),
        orderBy("created_at", "desc")
      );
      const snapshot = await getDocs(shipmentsQuery);
      setShipments(
        snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        })) as unknown as Shipment[]
      );
      setLoadError("");
    } catch (error) {
      console.error("Unable to load dashboard shipments.", error);
      setLoadError("Shipments could not be loaded. Please refresh and try again.");
    } finally {
      setIsLoading?.(false);
    }
  }, [setIsLoading]);

  useEffect(() => {
    void fetchShipments();
  }, [fetchShipments]);

  const inTransitCount = shipments.filter((shipment) =>
    shipment.status?.toLowerCase().includes("transit")
  ).length;
  const deliveredCount = shipments.filter(
    (shipment) => shipment.status?.toLowerCase() === "delivered"
  ).length;

  return (
    <Layout>
      <main className="mx-auto w-full max-w-screen-2xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
        <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-cyan-700">
              YOUR OPERATIONS AT A GLANCE
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Operations overview
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
              Monitor consignments and keep every delivery moving.
            </p>
          </div>
          <Button asChild className="h-11 w-fit gap-2 rounded-xl bg-cyan-700 px-5 text-white hover:bg-cyan-800">
            <Link to={SCREENS.CREATE_SHIPMENT}>
              <PackagePlus size={17} />
              Create shipment
            </Link>
          </Button>
        </section>

        {loadError && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {loadError}
          </p>
        )}

        <section aria-label="Shipment summary" className="grid gap-4 sm:grid-cols-3">
          {[
            {
              label: "Total shipments",
              value: shipments.length,
              icon: PackageSearch,
              tone: "bg-cyan-50 text-cyan-800",
            },
            {
              label: "In transit",
              value: inTransitCount,
              icon: Activity,
              tone: "bg-blue-50 text-blue-800",
            },
            {
              label: "Delivered",
              value: deliveredCount,
              icon: PackageCheck,
              tone: "bg-emerald-50 text-emerald-800",
            },
          ].map(({ label, value, icon: Icon, tone }) => (
            <article
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600">{label}</p>
                <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}>
                  <Icon size={19} />
                </span>
              </div>
              <p className="mt-4 text-3xl font-bold tracking-tight text-slate-950">
                {value}
              </p>
            </article>
          ))}
        </section>

        <section className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-950">
                Recent shipments
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                The latest consignments in your workspace.
              </p>
            </div>
            <Link
              to={SCREENS.SHIPMENTS}
              className="inline-flex items-center gap-1 text-sm font-semibold text-cyan-800 hover:text-cyan-950"
            >
              View all shipments <ArrowRight size={16} />
            </Link>
          </div>
          <ShipmentTable shipments={shipments} getShipments={fetchShipments} />
        </section>
      </main>
    </Layout>
  );
};

export default Home;
