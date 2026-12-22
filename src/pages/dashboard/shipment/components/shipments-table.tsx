import { useContext, useState } from "react";
import { PackageOpen, Pencil, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { deleteDoc, doc } from "firebase/firestore";
import { LoaderContext } from "../../../../App.tsx";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../components/ui/table";
import { db } from "../../../../firebase-setting";
import { SCREENS } from "../../../../navigation/constant";
import { Shipment } from "../../../../types";

const statusClasses: Record<string, string> = {
  processing: "bg-amber-50 text-amber-800 ring-amber-600/15",
  "in-transit": "bg-cyan-50 text-cyan-800 ring-cyan-600/15",
  delivered: "bg-emerald-50 text-emerald-800 ring-emerald-600/15",
  canceled: "bg-rose-50 text-rose-800 ring-rose-600/15",
  held: "bg-orange-50 text-orange-800 ring-orange-600/15",
};

const ShipmentTable = ({
  shipments,
  getShipments,
}: {
  shipments: Shipment[];
  getShipments: () => Promise<void>;
}) => {
  const { setIsLoading } = useContext(LoaderContext);
  const [deleteError, setDeleteError] = useState("");
  const navigate = useNavigate();

  const deleteShipment = async (id: string) => {
    if (!window.confirm("Delete this shipment? This action cannot be undone.")) {
      return;
    }

    setIsLoading?.(true);
    try {
      await deleteDoc(doc(db, "packages", id));
      await getShipments();
      setDeleteError("");
    } catch (error) {
      console.error("Unable to delete shipment.", error);
      setDeleteError("The shipment could not be deleted. Please try again.");
    } finally {
      setIsLoading?.(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50">
      {deleteError && (
        <p
          role="alert"
          className="border-b border-red-200 bg-red-50 px-5 py-3 text-sm text-red-800"
        >
          {deleteError}
        </p>
      )}
      <Table className="min-w-[940px] text-left text-sm">
        <TableHeader className="bg-slate-50">
          <TableRow className="border-slate-200 hover:bg-slate-50">
            <TableHead className="w-16 px-5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              #
            </TableHead>
            <TableHead className="px-5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Shipment
            </TableHead>
            <TableHead className="px-5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Weight
            </TableHead>
            <TableHead className="px-5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Status
            </TableHead>
            <TableHead className="px-5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Sender
            </TableHead>
            <TableHead className="px-5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Recipient
            </TableHead>
            <TableHead className="px-5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Tracking ID
            </TableHead>
            <TableHead className="px-5 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shipments.length === 0 ? (
            <TableRow className="hover:bg-white">
              <TableCell colSpan={8} className="px-6 py-16 text-center">
                <PackageOpen className="mx-auto h-9 w-9 text-slate-300" />
                <p className="mt-3 font-semibold text-slate-800">
                  No shipments yet
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  New consignments will appear here once created.
                </p>
              </TableCell>
            </TableRow>
          ) : (
            shipments.map((shipment, index) => {
              const status = shipment.status?.toLowerCase() || "processing";
              const badgeClass =
                statusClasses[status] || "bg-slate-100 text-slate-700 ring-slate-500/10";

              return (
                <TableRow
                  key={shipment.id || shipment.trackingNumber || index}
                  className="border-slate-100 bg-white text-slate-700 hover:bg-slate-50/80"
                >
                  <TableCell className="px-5 py-4 text-slate-400">
                    {String(index + 1).padStart(2, "0")}
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <Link
                      to={SCREENS.INVOICE(shipment.id)}
                      className="font-semibold text-slate-900 underline-offset-4 hover:text-cyan-800 hover:underline"
                    >
                      {shipment.package_name || "Unnamed shipment"}
                    </Link>
                    <p className="mt-1 max-w-56 truncate text-xs text-slate-500">
                      {shipment.package_description || "No package notes"}
                    </p>
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    {shipment.package_weight || "—"}
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${badgeClass}`}
                    >
                      {status.replace("-", " ")}
                    </span>
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    {shipment.sender_name || "—"}
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    {shipment.receiver_name || "—"}
                  </TableCell>
                  <TableCell className="px-5 py-4 font-mono text-xs text-slate-600">
                    {shipment.trackingNumber || "—"}
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        aria-label={`Edit ${shipment.package_name || "shipment"}`}
                        onClick={() =>
                          navigate(SCREENS.EDIT_SHIPMENT(shipment.id))
                        }
                        className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-800"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${shipment.package_name || "shipment"}`}
                        onClick={() => void deleteShipment(shipment.id)}
                        className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </section>
  );
};

export default ShipmentTable;
