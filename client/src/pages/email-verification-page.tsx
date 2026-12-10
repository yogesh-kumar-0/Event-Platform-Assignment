import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { FormField } from "../components/ui/form-field";
import { Input } from "../components/ui/input";
import { AuthLayout } from "../layouts/auth-layout";
import { useResendVerification, useVerifyEmail } from "../hooks/use-auth";

export const EmailVerificationPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const stateEmail =
    typeof location.state === "object" && location.state !== null
      ? (location.state as { email?: unknown }).email
      : undefined;
  const [email, setEmail] = useState(
    typeof stateEmail === "string" ? stateEmail : "",
  );
  const [otp, setOtp] = useState("");
  const verify = useVerifyEmail();
  const resend = useResendVerification();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    verify.mutate(
      { email, otp },
      { onSuccess: (result) => navigate(result.redirect, { replace: true }) },
    );
  };

  return (
    <AuthLayout>
      <p className="text-sm font-semibold text-blue-600">Email verification</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-navy-950">
        Check your inbox
      </h1>
      <p className="mt-3 text-sm leading-6 text-slate-500">
        Enter the six-digit code sent to your organization email. New Google
        sign-ups must verify their email before completing the organization
        profile.
      </p>
      <form className="mt-8 space-y-5" onSubmit={submit}>
        <FormField label="Email address" required>
          <Input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </FormField>
        <FormField label="Six-digit code" required>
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
        {verify.isError ? (
          <p role="alert" className="text-sm text-red-700">
            {verify.error.message}
          </p>
        ) : null}
        <Button
          className="w-full"
          type="submit"
          disabled={verify.isPending || otp.length !== 6}
        >
          {verify.isPending ? "Verifying..." : "Verify email"}
        </Button>
      </form>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
        <Button
          type="button"
          variant="ghost"
          disabled={resend.isPending || !email}
          onClick={() => resend.mutate({ email })}
        >
          {resend.isPending ? "Sending..." : "Resend code"}
        </Button>
        <Link className="font-semibold text-blue-700" to="/login">
          Return to sign in
        </Link>
      </div>
      {resend.isSuccess ? (
        <p className="mt-2 text-sm text-emerald-700">
          If this account is eligible, a new code has been sent.
        </p>
      ) : null}
      {resend.isError ? (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {resend.error.message}
        </p>
      ) : null}
    </AuthLayout>
  );
};
