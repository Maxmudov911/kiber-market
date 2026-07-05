"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { registerAction, type RegisterState } from "@/app/register/actions";

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState<RegisterState, FormData>(
    registerAction,
    undefined,
  );

  return (
    <Card>
      <CardContent className="pt-6">
        <form action={formAction} className="space-y-4">
          {state?.error && (
            <Alert variant="destructive">
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Ismingiz</Label>
            <Input id="name" name="name" placeholder="Aziz Karimov" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="siz@misol.uz"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Parol</Label>
            <Input id="password" name="password" type="password" required minLength={6} />
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className="w-full bg-gradient-to-r from-primary to-fuchsia-500 text-primary-foreground hover:opacity-90"
          >
            {isPending ? "Yuborilmoqda..." : "Ro'yxatdan o'tish"}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Akkountingiz bormi?{" "}
            <Link href="/login" className="font-medium text-primary hover:underline">
              Kirish
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
