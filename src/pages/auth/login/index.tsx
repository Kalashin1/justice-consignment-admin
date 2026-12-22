import { Link } from "react-router-dom";
import AuthShell from "../../../components/auth-shell";
import { SCREENS } from "../../../navigation/constant";
import LoginForm from "./components/loginForm";

const Login = () => (
  <AuthShell
    eyebrow="Operations portal"
    title="Welcome back"
    description="Sign in to manage shipments, follow routes, and keep deliveries on schedule."
    footer={
      <>
        New to the operations portal?{" "}
        <Link
          to={SCREENS.REGISTER}
          className="font-semibold text-cyan-700 hover:text-cyan-800"
        >
          Create an account
        </Link>
      </>
    }
  >
    <LoginForm />
  </AuthShell>
);

export default Login;
