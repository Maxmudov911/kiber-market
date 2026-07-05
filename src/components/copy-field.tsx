"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function CopyField({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    toast.success("Nusxalandi!");
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="flex gap-2">
      <Input readOnly value={value} className="font-mono" />
      <Button type="button" variant="secondary" onClick={handleCopy}>
        {copied ? "Nusxalandi" : "Nusxalash"}
      </Button>
    </div>
  );
}
