import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Button } from "../components/ui/button";
import { FormField } from "../components/ui/form-field";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { AuthLayout } from "../layouts/auth-layout";
import { completeProfile } from "../services/auth.service";

export const CompleteProfilePage = () => {
  const navigate = useNavigate();
  const [organizationName, setOrganizationName] = useState("");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");
  const mutation = useMutation({
    mutationFn: completeProfile,
    onSuccess: () => navigate("/dashboard"),
  });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutation.mutate({
      organizationName,
      phone: phone || undefined,
      description: description || undefined,
    });
  };
  return (
    <AuthLayout>
      <p className="text-sm font-semibold text-blue-600">One last step</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-navy-950">
        Complete your organization profile
      </h1>
      <p className="mt-3 text-sm leading-6 text-slate-500">
        Add the details your attendees will see when you publish an event.
      </p>
      <form className="mt-8 space-y-5" onSubmit={submit}>
        <FormField label="Organization name" required>
          <Input
            value={organizationName}
            onChange={(event) => setOrganizationName(event.target.value)}
            required
          />
        </FormField>
        <FormField label="Phone">
          <Input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </FormField>
        <FormField label="Description">
          <Textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </FormField>
        <Button className="w-full" type="submit" disabled={mutation.isPending}>
          Continue to workspace
        </Button>
        {mutation.error ? (
          <p role="alert" className="text-sm text-red-600">
            {mutation.error instanceof Error
              ? mutation.error.message
              : "Profile could not be saved."}
          </p>
        ) : null}
      </form>
    </AuthLayout>
  );
};
