import { FormEvent, useContext, useEffect, useState } from "react";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import {
  ArrowLeft,
  CalendarDays,
  MapPinned,
  Package,
  UserRound,
} from "lucide-react";
import Select from "react-select";
import { Link, useNavigate, useParams } from "react-router-dom";
import { LoaderContext } from "../../../../../App.tsx";
import Input from "../../../../../components/ui/input";
import Textarea from "../../../../../components/ui/text-area";
import { db } from "../../../../../firebase-setting";
import {
  formatShipmentDateInput,
  parseShipmentDateInput,
} from "../../../../../lib/shipment-date";
import { SCREENS } from "../../../../../navigation/constant";
import { Shipment } from "../../../../../types";

const shipmentStatuses = [
  { value: "processing", label: "Processing" },
  { value: "in-transit", label: "In transit" },
  { value: "delivered", label: "Delivered" },
  { value: "canceled", label: "Canceled" },
  { value: "dispensed", label: "Dispensed" },
  { value: "arrived", label: "Arrived" },
  { value: "kept", label: "Kept" },
  { value: "held", label: "Held" },
];

type ShipmentStatus = (typeof shipmentStatuses)[number];

const EditShipmentForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { setIsLoading } = useContext(LoaderContext);
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [status, setStatus] = useState<ShipmentStatus>(shipmentStatuses[0]);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    const loadShipment = async () => {
      if (!id) {
        setErrorMessage("A shipment ID is required.");
        return;
      }

      setIsLoading?.(true);
      try {
        const snapshot = await getDoc(doc(db, "packages", id));
        if (!active) return;
        if (!snapshot.exists()) {
          navigate(SCREENS.SHIPMENTS, { replace: true });
          return;
        }

        const data = {
          id: snapshot.id,
          ...snapshot.data(),
        } as unknown as Shipment;
        setShipment(data);
        setStatus(
          shipmentStatuses.find((option) => option.value === data.status) ||
            shipmentStatuses[0]
        );
      } catch (error) {
        console.error("Unable to load shipment for editing.", error);
        if (active) {
          setErrorMessage("Shipment details could not be loaded. Please try again.");
        }
      } finally {
        if (active) setIsLoading?.(false);
      }
    };

    void loadShipment();
    return () => {
      active = false;
    };
  }, [id, navigate, setIsLoading]);

  const updateShipment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!id) return;

    setErrorMessage("");
    setIsLoading?.(true);
    const formData = new FormData(event.currentTarget);
    const field = (name: string) => String(formData.get(name) ?? "").trim();
    const shipmentDate = parseShipmentDateInput(field("shipment_date"));
    if (shipmentDate === null) {
      setErrorMessage("Please enter a valid shipment date.");
      setIsLoading?.(false);
      return;
    }

    try {
      await updateDoc(doc(db, "packages", id), {
        sender_name: field("sender_name"),
        sender_email: field("sender_email"),
        sender_phone: field("sender_phone"),
        sender_address: field("sender_address"),
        receiver_name: field("receiver_name"),
        receiver_email: field("receiver_email"),
        receiver_phone: field("receiver_phone"),
        receiver_address: field("receiver_address"),
        package_name: field("package_name"),
        package_description: field("package_description"),
        package_weight: field("package_weight"),
        current_location: field("current_location"),
        status: status.value,
        created_at: shipmentDate,
      });
      navigate(SCREENS.SHIPMENTS);
    } catch (error) {
      console.error("Unable to update shipment.", error);
      setErrorMessage("Shipment could not be updated. Please review the form and try again.");
    } finally {
      setIsLoading?.(false);
    }
  };

  return (
    <form onSubmit={updateShipment} className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-cyan-700">
            CONSIGNMENT DETAILS
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Update shipment
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Keep contact, route, and package information current.
          </p>
        </div>
        <Link
          to={SCREENS.SHIPMENTS}
          className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-950"
        >
          <ArrowLeft size={16} /> Back to shipments
        </Link>
      </header>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorMessage}
        </p>
      )}

      {shipment && (
        <>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50 sm:p-6">
            <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-50 text-cyan-800">
                <UserRound size={19} />
              </span>
              <div>
                <h2 className="font-semibold text-slate-950">People & route</h2>
                <p className="text-sm text-slate-500">
                  Sender and recipient contact information.
                </p>
              </div>
            </div>
            <div className="grid gap-x-5 gap-y-4 md:grid-cols-2">
              <Input id="sender_name" name="sender_name" label="Sender name" hasLabel required defaultValue={shipment.sender_name} placeholder="Full name" />
              <Input id="sender_phone" name="sender_phone" label="Sender phone" hasLabel type="tel" defaultValue={shipment.sender_phone} placeholder="Phone number" />
              <Input id="sender_email" name="sender_email" label="Sender email" hasLabel type="email" defaultValue={shipment.sender_email} placeholder="name@example.com" />
              <Input id="sender_address" name="sender_address" label="Origin address" hasLabel required defaultValue={shipment.sender_address} placeholder="Street, city, country" />
              <Input id="receiver_name" name="receiver_name" label="Recipient name" hasLabel required defaultValue={shipment.receiver_name} placeholder="Full name" />
              <Input id="receiver_phone" name="receiver_phone" label="Recipient phone" hasLabel type="tel" defaultValue={shipment.receiver_phone} placeholder="Phone number" />
              <Input id="receiver_email" name="receiver_email" label="Recipient email" hasLabel type="email" defaultValue={shipment.receiver_email} placeholder="name@example.com" />
              <Input id="receiver_address" name="receiver_address" label="Destination address" hasLabel required defaultValue={shipment.receiver_address} placeholder="Street, city, country" />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50 sm:p-6">
            <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-800">
                <Package size={19} />
              </span>
              <div>
                <h2 className="font-semibold text-slate-950">Package details</h2>
                <p className="text-sm text-slate-500">
                  Parcel description, status, and current location.
                </p>
              </div>
            </div>
            <div className="grid gap-x-5 gap-y-4 md:grid-cols-2">
              <Input id="package_name" name="package_name" label="Package name" hasLabel required defaultValue={shipment.package_name} placeholder="e.g. Documents" />
              <Input id="package_weight" name="package_weight" label="Weight" hasLabel defaultValue={shipment.package_weight} placeholder="e.g. 2 kg" />
              <div className="space-y-1.5">
                <label
                  htmlFor="shipment_date"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Shipment date
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 focus-within:border-cyan-600 focus-within:ring-4 focus-within:ring-cyan-600/10">
                  <CalendarDays size={17} className="shrink-0 text-slate-400" />
                  <input
                    id="shipment_date"
                    name="shipment_date"
                    type="date"
                    required
                    max={formatShipmentDateInput()}
                    defaultValue={formatShipmentDateInput(shipment.created_at)}
                    className="h-11 min-w-0 flex-1 bg-transparent text-sm text-slate-950 outline-none"
                  />
                </div>
                <p className="text-xs text-slate-500">
                  Choose a past date if this shipment was registered earlier.
                </p>
              </div>
              <Textarea id="package_description" name="package_description" label="Description / notes" hasLabel rows={4} defaultValue={shipment.package_description} placeholder="Package contents or handling notes" />
              <div className="space-y-1.5">
                <label htmlFor="shipment-status" className="block text-sm font-semibold text-slate-800">
                  Shipment status
                </label>
                <Select<ShipmentStatus, false>
                  inputId="shipment-status"
                  classNamePrefix="shipment-select"
                  options={shipmentStatuses}
                  value={status}
                  onChange={(option) => {
                    if (option) setStatus(option);
                  }}
                  isSearchable={false}
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="current_location" className="block text-sm font-semibold text-slate-800">
                  Current location
                </label>
                <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 focus-within:border-cyan-600 focus-within:ring-4 focus-within:ring-cyan-600/10">
                  <MapPinned size={17} className="shrink-0 text-slate-400" />
                  <input
                    id="current_location"
                    name="current_location"
                    defaultValue={shipment.current_location}
                    className="h-11 min-w-0 flex-1 bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
                    placeholder="Current depot or city"
                  />
                </div>
              </div>
            </div>
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              className="h-11 rounded-xl bg-cyan-700 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-600/25"
            >
              Save changes
            </button>
          </div>
        </>
      )}
    </form>
  );
};

export default EditShipmentForm;
