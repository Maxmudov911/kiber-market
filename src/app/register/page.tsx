import { RegisterForm } from "@/components/register-form";

export default function RegisterPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-6 py-16">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Ro&apos;yxatdan o&apos;tish</h1>
        <p className="mt-2 text-muted-foreground">
          Ro&apos;yxatdan o&apos;ting va 50 kiberon sovg&apos;a oling
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}
