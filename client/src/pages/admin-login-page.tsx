import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { FormField } from "../components/ui/form-field";
import { Input } from "../components/ui/input";
import {
  useAdminLogin,
  useResendAdminOtp,
  useVerifyAdminOtp,
} from "../hooks/use-admin";

export const AdminLoginPage = () => {
  const navigate = useNavigate();
  const login = useAdminLogin();
  const verifyOtp = useVerifyAdminOtp();
  const resendOtp = useResendAdminOtp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const error = login.error ?? verifyOtp.error ?? resendOtp.error;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step === "credentials") {
      login.mutate(
        { email, password },
        { onSuccess: () => setStep("otp") },
      );
      return;
    }
    verifyOtp.mutate(
      { otp },
      { onSuccess: () => navigate("/admin", { replace: true }) },
    );
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-5 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-white p-8 shadow-2xl sm:p-10">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-950 text-sm font-bold text-white">
          EP
        </div>
        <p className="mt-8 text-sm font-semibold text-blue-700">
          Platform administration
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy-950">
          Sign in to the control center
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          This sign-in is reserved for platform administrators and is separate
          from organization workspaces.
        </p>
        <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-600">
          Only the address configured in <code>PLATFORM_ADMIN_EMAIL</code> can
          sign in. Email codes require Gmail SMTP configuration; JSON preview
          mode does not deliver OTPs.
        </p>
        <form className="mt-8 space-y-5" onSubmit={submit}>
          {step === "credentials" ? (
            <>
              <FormField label="Administrator email" required>
                <Input
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </FormField>
              <FormField label="Password" required>
                <Input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </FormField>
            </>
          ) : (
            <>
              <p className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm leading-6 text-blue-900">
                A six-digit sign-in code was sent to <strong>{email}</strong>.
                It expires in 10 minutes.
              </p>
              <FormField label="Email verification code" required>
                <Input
                  value={otp}
                  onChange={(event) =>
                    setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="123456"
                  required
                />
              </FormField>
              <button
                type="button"
                className="text-sm font-semibold text-blue-700 hover:text-blue-800"
                onClick={() => setStep("credentials")}
              >
                Use a different sign-in
              </button>
            </>
          )}
          {error ? (
            <p role="alert" className="text-sm text-red-700">
              {error.message}
            </p>
          ) : null}
          <Button
            className="w-full"
            type="submit"
            disabled={
              login.isPending ||
              verifyOtp.isPending ||
              (step === "otp" && otp.length !== 6)
            }
          >
            {login.isPending
              ? "Checking credentials..."
              : verifyOtp.isPending
                ? "Verifying code..."
                : step === "credentials"
                  ? "Continue to email verification"
                  : "Verify and sign in"}
          </Button>
        </form>
        {step === "otp" ? (
          <>
            <Button
              className="mt-4 w-full"
              variant="secondary"
              type="button"
              disabled={resendOtp.isPending}
              onClick={() => resendOtp.mutate({ email, password })}
            >
              {resendOtp.isPending ? "Sending..." : "Send a new code"}
            </Button>
            {resendOtp.isSuccess ? (
              <p className="mt-2 text-sm text-emerald-700">
                A new sign-in code was sent.
              </p>
            ) : null}
          </>
        ) : null}
        <p className="mt-6 text-center text-sm text-slate-500">
          Organization account?{" "}
          <Link className="font-semibold text-blue-700" to="/login">
            Go to workspace sign in
          </Link>
        </p>
      </div>
    </main>
  );
};
