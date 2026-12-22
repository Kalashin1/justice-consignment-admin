import { useCallback, useContext, useEffect, useState } from "react";
import { PackagePlus } from "lucide-react";
import { Link } from "react-router-dom";
import { LoaderContext } from "../../../App.tsx";
import { Button } from "../../../components/ui/button";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../../../firebase-setting";
import { SCREENS } from "../../../navigation/constant";
import { Shipment } from "../../../types";
import Layout from "../components/layout";
import ShipmentTable from "./components/shipments-table";

const Shipments = () => {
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
      console.error("Unable to load shipments.", error);
      setLoadError("Shipments could not be loaded. Please refresh and try again.");
    } finally {
      setIsLoading?.(false);
    }
  }, [setIsLoading]);

  useEffect(() => {
    void fetchShipments();
  }, [fetchShipments]);

  return (
    <Layout>
      <main className="mx-auto w-full max-w-screen-2xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-cyan-700">
              CONSIGNMENT REGISTER
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Shipments
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Search, update, and create shipment records.
            </p>
          </div>
          <Button
            asChild
            className="h-11 w-fit gap-2 rounded-xl bg-cyan-700 px-5 text-white hover:bg-cyan-800"
          >
            <Link to={SCREENS.CREATE_SHIPMENT}>
              <PackagePlus size={17} />
              Create shipment
            </Link>
          </Button>
        </header>

        {loadError && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            {loadError}
          </p>
        )}

        <ShipmentTable shipments={shipments} getShipments={fetchShipments} />
      </main>
    </Layout>
  );
};

export default Shipments;
