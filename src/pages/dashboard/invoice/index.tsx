import { useContext, useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardCheck,
  FileText,
  Mail,
  MailCheck,
  MapPin,
  Package,
  Pencil,
  Phone,
  Truck,
  UserRound,
} from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { Link, useNavigate, useParams } from "react-router-dom";
import { LoaderContext } from "../../../App.tsx";
import Layout from "../components/layout";
import { db } from "../../../firebase-setting";
import { SCREENS } from "../../../navigation/constant";
import {
  generateShipmentConfirmationPdf,
  generateShipmentReceiptPdf,
  generateShipmentRegistrationPdf,
} from "../../../lib/shipment-pdf";
import type { ShipmentPrice } from "../../../lib/shipment-pdf";
import { Shipment } from "../../../types";

const statusClasses: Record<string, string> = {
  processing: "bg-amber-100 text-amber-900",
  "in-transit": "bg-cyan-100 text-cyan-900",
  delivered: "bg-emerald-100 text-emerald-900",
  canceled: "bg-rose-100 text-rose-900",
  dispensed: "bg-violet-100 text-violet-900",
  held: "bg-orange-100 text-orange-900",
};

const displayValue = (value: unknown) => {
  if (value === undefined || value === null) return "Not provided";
  const text = String(value).trim();
  return text || "Not provided";
};

const formatShipmentDate = (timestamp: number) => {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime())
    ? "Not provided"
    : new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
};

const documentOptions = [
  {
    title: "Registration record",
    description:
      "A formal record with sender, recipient, package, and registration details.",
    icon: ClipboardCheck,
    generate: generateShipmentRegistrationPdf,
  },
  {
    title: "Shipment receipt",
    description:
      "A receipt-style summary with shipment details, route, and contact information.",
    icon: FileText,
    generate: generateShipmentReceiptPdf,
  },
  {
    title: "Shipment confirmation",
    description:
      "A customer-facing confirmation featuring the tracking number and parcel details.",
    icon: MailCheck,
    generate: generateShipmentConfirmationPdf,
  },
];

const Invoice = () => {
  const navigate = useNavigate();
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [priceAmount, setPriceAmount] = useState("");
  const [priceCurrency, setPriceCurrency] = useState("");
  const { id } = useParams();
  const { setIsLoading } = useContext(LoaderContext);

  useEffect(() => {
    let active = true;

    const loadShipment = async () => {
      if (!id) {
        setLoadError("A shipment ID is required to create documents.");
        return;
      }

      setIsLoading?.(true);
      try {
        const snapshot = await getDoc(doc(db, "packages", id));
        if (!active) return;

        if (snapshot.exists()) {
          setShipment({
            id: snapshot.id,
            ...snapshot.data(),
          } as unknown as Shipment);
        } else {
          setLoadError("Shipment not found.");
          navigate(SCREENS.SHIPMENTS, { replace: true });
        }
      } catch (error) {
        console.error("Unable to load shipment for document generation.", error);
        if (active) {
          setLoadError("Unable to load this shipment. Please try again.");
        }
      } finally {
        setIsLoading?.(false);
      }
    };

    void loadShipment();
    return () => {
      active = false;
    };
  }, [id, navigate, setIsLoading]);

  const status = shipment?.status?.toLowerCase() || "processing";
  const statusClass =
    statusClasses[status] || "bg-slate-100 text-slate-700";
  const parsedPrice = Number(priceAmount);
  const currencyCode = priceCurrency.trim().toUpperCase();
  const isPriceValid =
    /^\d+(?:\.\d{1,2})?$/.test(priceAmount.trim()) &&
    Number.isFinite(parsedPrice) &&
    parsedPrice >= 0 &&
    /^[A-Z]{3}$/.test(currencyCode);
  const shipmentPrice: ShipmentPrice | null = isPriceValid
    ? { amount: parsedPrice, currency: currencyCode }
    : null;

  return (
    <Layout>
      <main className="mx-auto w-full max-w-screen-2xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to={SCREENS.SHIPMENTS}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-950"
        >
          <ArrowLeft size={16} /> Back to shipments
        </Link>

        <header>
          <p className="text-sm font-semibold text-cyan-700">
            CONSIGNMENT RECORD
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Shipment details
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Review the receipt and shipment information, or download a PDF record.
          </p>
        </header>

        {loadError && (
          <p role="alert" className="rounded-md bg-red-50 p-4 text-red-700">
            {loadError}
          </p>
        )}

        {shipment && (
          <>
            <section
              aria-label="Shipment receipt"
              className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm shadow-slate-300/50"
            >
              <div className="bg-slate-950 px-5 py-6 text-white sm:px-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-400 text-slate-950">
                      <Truck size={22} />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-300">
                        Consignment Operations
                      </p>
                      <h2 className="mt-1 text-xl font-bold">Shipment receipt</h2>
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Date issued
                    </p>
                    <p className="mt-1 inline-flex items-center gap-2 text-sm font-medium text-white">
                      <CalendarDays size={15} className="text-cyan-300" />
                      {formatShipmentDate(shipment.created_at)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-b border-dashed border-slate-300 bg-slate-50 px-5 py-5 sm:px-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Tracking number
                    </p>
                    <p className="mt-1 break-all font-mono text-xl font-bold tracking-wide text-slate-950 sm:text-2xl">
                      {displayValue(shipment.trackingNumber)}
                    </p>
                  </div>
                  <span
                    className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-bold capitalize ${statusClass}`}
                  >
                    {status.replace("-", " ")}
                  </span>
                </div>
              </div>

              <div className="space-y-7 px-5 py-6 sm:px-8 sm:py-8">
                <section aria-labelledby="receipt-package-title">
                  <div className="mb-4 flex items-center gap-2">
                    <Package size={18} className="text-cyan-700" />
                    <h3
                      id="receipt-package-title"
                      className="text-sm font-bold uppercase tracking-wide text-slate-900"
                    >
                      Package information
                    </h3>
                  </div>
                  <dl className="grid gap-x-8 gap-y-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2 sm:p-5">
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Package
                      </dt>
                      <dd className="mt-1 break-words text-sm font-semibold text-slate-900">
                        {displayValue(shipment.package_name)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Weight
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-slate-900">
                        {displayValue(shipment.package_weight)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Description / notes
                      </dt>
                      <dd className="mt-1 whitespace-pre-wrap break-words text-sm font-medium text-slate-800">
                        {displayValue(shipment.package_description)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Current location
                      </dt>
                      <dd className="mt-1 flex items-start gap-1.5 text-sm font-medium text-slate-800">
                        <MapPin
                          size={15}
                          className="mt-0.5 shrink-0 text-cyan-700"
                        />
                        <span className="break-words">
                          {displayValue(shipment.current_location)}
                        </span>
                      </dd>
                    </div>
                  </dl>
                </section>

                <section aria-labelledby="receipt-route-title">
                  <div className="mb-4 flex items-center gap-2">
                    <Truck size={18} className="text-cyan-700" />
                    <h3
                      id="receipt-route-title"
                      className="text-sm font-bold uppercase tracking-wide text-slate-900"
                    >
                      Route & contacts
                    </h3>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      {
                        title: "Sender · Origin",
                        name: shipment.sender_name,
                        address: shipment.sender_address,
                        phone: shipment.sender_phone,
                        email: shipment.sender_email,
                      },
                      {
                        title: "Recipient · Destination",
                        name: shipment.receiver_name,
                        address: shipment.receiver_address,
                        phone: shipment.receiver_phone,
                        email: shipment.receiver_email,
                      },
                    ].map((contact) => (
                      <article
                        key={contact.title}
                        className="rounded-2xl border border-slate-200 p-4 sm:p-5"
                      >
                        <p className="text-xs font-semibold uppercase tracking-wide text-cyan-800">
                          {contact.title}
                        </p>
                        <p className="mt-2 flex items-start gap-2 text-sm font-bold text-slate-950">
                          <UserRound
                            size={16}
                            className="mt-0.5 shrink-0 text-slate-400"
                          />
                          <span className="break-words">
                            {displayValue(contact.name)}
                          </span>
                        </p>
                        <p className="mt-2 break-words text-sm leading-5 text-slate-600">
                          {displayValue(contact.address)}
                        </p>
                        <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                          <p className="flex items-start gap-2 break-all text-xs text-slate-600">
                            <Phone
                              size={14}
                              className="mt-0.5 shrink-0 text-slate-400"
                            />
                            {displayValue(contact.phone)}
                          </p>
                          <p className="flex items-start gap-2 break-all text-xs text-slate-600">
                            <Mail
                              size={14}
                              className="mt-0.5 shrink-0 text-slate-400"
                            />
                            {displayValue(contact.email)}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                <div className="flex flex-col gap-3 border-t border-dashed border-slate-300 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs leading-5 text-slate-500">
                    Keep this receipt with your shipment records.
                  </p>
                  <Link
                    to={SCREENS.EDIT_SHIPMENT(shipment.id)}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-900"
                  >
                    <Pencil size={15} />
                    Edit shipment
                  </Link>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-700">
                  Shipment records
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-950">
                  Add price & download
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Enter the charge and currency to include on the downloaded PDF.
                </p>
              </div>
              <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50 sm:grid-cols-[minmax(0,1fr)_10rem]">
                <div>
                  <label
                    htmlFor="shipment-price"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Shipment price
                  </label>
                  <input
                    id="shipment-price"
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    value={priceAmount}
                    onChange={(event) => setPriceAmount(event.target.value)}
                    placeholder="0.00"
                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-600 focus:ring-4 focus:ring-cyan-600/10"
                  />
                </div>
                <div>
                  <label
                    htmlFor="shipment-currency"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Currency code
                  </label>
                  <input
                    id="shipment-currency"
                    type="text"
                    maxLength={3}
                    value={priceCurrency}
                    onChange={(event) =>
                      setPriceCurrency(event.target.value.toUpperCase())
                    }
                    placeholder="USD"
                    autoCapitalize="characters"
                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm uppercase text-slate-950 outline-none transition placeholder:normal-case placeholder:text-slate-400 focus:border-cyan-600 focus:ring-4 focus:ring-cyan-600/10"
                  />
                </div>
                <p className="text-xs text-slate-500 sm:col-span-2">
                  Use a three-letter currency code, such as USD, CAD, or GHS.
                  {shipmentPrice && (
                    <span className="ml-1 font-semibold text-slate-700">
                      PDF price: {shipmentPrice.currency}{" "}
                      {shipmentPrice.amount.toFixed(2)}
                    </span>
                  )}
                </p>
              </div>
              <div
                aria-label="PDF document formats"
                className="grid gap-4 lg:grid-cols-3"
              >
                {documentOptions.map(
                  ({ title, description, icon: Icon, generate }) => (
                    <article
                      key={title}
                      className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50"
                    >
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-50 text-cyan-800">
                        <Icon size={20} />
                      </span>
                      <h3 className="mt-4 text-base font-semibold text-slate-950">
                        {title}
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                        {description}
                      </p>
                      <button
                        type="button"
                        disabled={!shipmentPrice}
                        onClick={() => {
                          if (shipmentPrice) generate(shipment, shipmentPrice);
                        }}
                        className="mt-5 h-11 rounded-xl bg-cyan-700 px-4 text-sm font-semibold text-white transition hover:bg-cyan-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-600/25 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
                      >
                        Download PDF
                      </button>
                    </article>
                  ),
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </Layout>
  );
};

export default Invoice;
