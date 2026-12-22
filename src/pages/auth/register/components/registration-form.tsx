import { FormEvent, useContext, useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { ArrowRight, LoaderCircle, LockKeyhole, Mail, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { LoaderContext } from "../../../../App.tsx";
import { auth, db } from "../../../../firebase-setting";
import { SCREENS } from "../../../../navigation/constant";

const RegistrationForm = () => {
  const navigate = useNavigate();
  const { isLoading, setIsLoading } = useContext(LoaderContext);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setIsLoading?.(true);

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("full_name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "");

    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(user, { displayName: name });
      localStorage.setItem("user_id", user.uid);
      await setDoc(doc(db, "users", user.uid), {
        name,
        isAdmin: email.includes("@admin"),
        email,
        createdAt: new Date().getTime().toString(),
      });
      navigate(SCREENS.DASHBOARD);
    } catch (error) {
      console.error("Unable to create account.", error);
      setErrorMessage("We couldn't create your account. Check your details and try again.");
    } finally {
      setIsLoading?.(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-slate-800">
          Full name
        </span>
        <span className="flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-3.5 transition focus-within:border-cyan-600 focus-within:ring-4 focus-within:ring-cyan-600/10">
          <UserRound size={18} className="shrink-0 text-slate-400" aria-hidden="true" />
          <input
            required
            autoComplete="name"
            className="h-11 min-w-0 flex-1 bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
            type="text"
            name="full_name"
            placeholder="Your name"
          />
        </span>
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-slate-800">
          Work email
        </span>
        <span className="flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-3.5 transition focus-within:border-cyan-600 focus-within:ring-4 focus-within:ring-cyan-600/10">
          <Mail size={18} className="shrink-0 text-slate-400" aria-hidden="true" />
          <input
            required
            autoComplete="email"
            className="h-11 min-w-0 flex-1 bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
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
            minLength={6}
            autoComplete="new-password"
            className="h-11 min-w-0 flex-1 bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
            type="password"
            name="password"
            placeholder="At least 6 characters"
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
        disabled={Boolean(isLoading)}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-600/25 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isLoading ? (
          <>
            <LoaderCircle size={18} className="animate-spin" />
            Creating account...
          </>
        ) : (
          <>
            Create account
            <ArrowRight size={18} />
          </>
        )}
      </button>
      <p className="text-center text-xs leading-5 text-slate-500">
        Account access is intended for authorized operations staff.
      </p>
    </form>
  );
};

export default RegistrationForm;
