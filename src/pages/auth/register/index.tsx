import { Link } from "react-router-dom";
import AuthShell from "../../../components/auth-shell";
import { SCREENS } from "../../../navigation/constant";
import RegistrationForm from "./components/registration-form";

const Register = () => (
  <AuthShell
    eyebrow="New workspace access"
    title="Create your account"
    description="Set up your operations access and start managing consignments in one place."
    footer={
      <>
        Already have an account?{" "}
        <Link
          to={SCREENS.LOGIN}
          className="font-semibold text-cyan-700 hover:text-cyan-800"
        >
          Sign in
        </Link>
      </>
    }
  >
    <RegistrationForm />
  </AuthShell>
);

export default Register;
