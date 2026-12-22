import { FormEvent, useState } from "react";
import { FirebaseError } from "firebase/app";
import { signInWithEmailAndPassword } from "firebase/auth";
import { ArrowRight, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { auth } from "../../../../firebase-setting";
import { SCREENS } from "../../../../navigation/constant";

const LoginForm = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "");

    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate(SCREENS.DASHBOARD);
    } catch (error) {
      console.error("Unable to sign in.", error);
      if (error instanceof FirebaseError && error.code === "auth/invalid-credential") {
        setErrorMessage("That email and password combination was not recognized.");
      } else {
        setErrorMessage("We couldn't sign you in. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="space-y-5">
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-slate-800">
          Work email
        </span>
        <span className="flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-3.5 transition focus-within:border-cyan-600 focus-within:ring-4 focus-within:ring-cyan-600/10">
          <Mail size={18} className="shrink-0 text-slate-400" aria-hidden="true" />
          <input
            required
            autoComplete="username"
            className="h-12 min-w-0 flex-1 bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
            type="email"
            name="email"
            placeholder="you@company.com"
          />
        </span>
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-slate-800">
          Password
        </span>
        <span className="flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-3.5 transition focus-within:border-cyan-600 focus-within:ring-4 focus-within:ring-cyan-600/10">
          <LockKeyhole
            size={18}
            className="shrink-0 text-slate-400"
            aria-hidden="true"
          />
          <input
            required
            autoComplete="current-password"
            className="h-12 min-w-0 flex-1 bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
            type="password"
            name="password"
            placeholder="Enter your password"
          />
        </span>
      </label>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-600/25 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle size={18} className="animate-spin" />
            Signing in...
          </>
        ) : (
          <>
            Sign in to workspace
            <ArrowRight size={18} />
          </>
        )}
      </button>

      <p className="text-center text-xs leading-5 text-slate-500">
        Authorized team members only. Your shipment data stays in your workspace.
      </p>
    </form>
  );
};

export default LoginForm;
