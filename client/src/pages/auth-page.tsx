import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useLogin, useSignup } from "../hooks/use-auth";
import { Button } from "../components/ui/button";
import { FormField } from "../components/ui/form-field";
import { Input } from "../components/ui/input";
import { AuthLayout } from "../layouts/auth-layout";
import { googleAuthUrl } from "../services/auth.service";

export const AuthPage = ({ mode }: { mode: "login" | "signup" }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const login = useLogin();
  const signup = useSignup();
  const error = login.error ?? signup.error;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mode === "login") {
      login.mutate(
        { email, password },
        { onSuccess: () => navigate(params.get("next") ?? "/dashboard") },
      );
    } else {
      signup.mutate(
        { organizationName, email, phone: phone || undefined, password },
        { onSuccess: () => navigate("/verify-email", { state: { email } }) },
      );
    }
  };
  return (
    <AuthLayout>
      <p className="text-sm font-semibold text-blue-600">
        {mode === "login" ? "Welcome back" : "Start organizing"}
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-navy-950">
        {mode === "login"
          ? "Sign in to your workspace"
          : "Create your organization account"}
      </h1>
      <p className="mt-3 text-sm leading-6 text-slate-500">
        {mode === "login"
          ? "Continue where you left off."
          : "Set up your event workspace in a few minutes."}
      </p>
      <a
        href={googleAuthUrl()}
        className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
      >
        Continue with Google
      </a>
      <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        OR
        <span className="h-px flex-1 bg-slate-200" />
      </div>
      <form className="space-y-5" onSubmit={submit}>
        {mode === "signup" ? (
          <FormField label="Organization name" required>
            <Input
              value={organizationName}
              onChange={(event) => setOrganizationName(event.target.value)}
              placeholder="Acme Events"
              required
            />
          </FormField>
        ) : null}
        <FormField label="Email address" required>
          <Input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@organization.com"
            required
          />
        </FormField>
        {mode === "signup" ? (
          <FormField label="Phone">
            <Input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+1 555 0100"
            />
          </FormField>
        ) : null}
        <FormField label="Password" required>
          <Input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 8 characters"
            required
          />
        </FormField>
        <Button
          className="w-full"
          type="submit"
          disabled={login.isPending || signup.isPending}
        >
          {mode === "login" ? "Sign in" : "Create account"}
        </Button>
      </form>
      {error ? (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error instanceof Error ? error.message : "Authentication failed."}
        </p>
      ) : null}
      <p className="mt-6 text-center text-sm text-slate-500">
        {mode === "login"
          ? "New to Event Platform? "
          : "Already have an account? "}
        <Link
          className="font-semibold text-blue-600 hover:text-blue-700"
          to={mode === "login" ? "/signup" : "/login"}
        >
          {mode === "login" ? "Create an account" : "Sign in"}
        </Link>
      </p>
    </AuthLayout>
  );
};
