import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-6 py-16">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Kirish</h1>
        <p className="mt-2 text-muted-foreground">
          Kiberone Market akkountingizga kiring
        </p>
      </div>
      <LoginForm />
    </div>
  );
}
