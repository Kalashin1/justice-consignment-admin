import Layout from "../../components/layout";
import EditShipmentForm from "./components/edit-shipment-form";

const EditShipment = () => {
  return (
    <Layout>
      <main className="mx-auto w-full max-w-screen-2xl px-4 py-8 sm:px-6 lg:px-8">
        <EditShipmentForm />
      </main>
    </Layout>
  );
};

export default EditShipment;
