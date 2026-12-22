import Layout from "../../components/layout";
import CreateShipmentForm from "./components/create-shipment-form";

const CreateShipment = () => {
  return (
    <Layout>
      <main className="mx-auto w-full max-w-screen-2xl px-4 py-8 sm:px-6 lg:px-8">
        <CreateShipmentForm />
      </main>
    </Layout>
  );
};

export default CreateShipment;
