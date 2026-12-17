import type { ReactNode } from "react";
import { FieldDescription } from "@/components/ui/field";

type Props = {
  titre: string;
  children: ReactNode;
};

export function EnteteAuth({ titre, children }: Props) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <h1 className="text-xl font-bold">{titre}</h1>
      <FieldDescription className="text-center">{children}</FieldDescription>
    </div>
  );
}
