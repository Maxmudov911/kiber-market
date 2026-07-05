import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { KiberonBadge } from "@/components/kiberon-badge";
import { cn } from "@/lib/utils";

const MEDALS = ["🥇", "🥈", "🥉"];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default async function RatingPage() {
  const session = await auth();

  const users = await prisma.user.findMany({
    orderBy: { balance: "desc" },
    take: 100,
    select: { id: true, name: true, balance: true },
  });

  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Reyting</h1>
        <p className="mt-2 text-muted-foreground">
          Eng ko&apos;p kiberon to&apos;plagan foydalanuvchilar
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border/60 bg-card/60">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-16">O&apos;rin</TableHead>
              <TableHead>Foydalanuvchi</TableHead>
              <TableHead className="text-right">Kiberon</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user, index) => {
              const isMe = user.id === session?.user?.id;
              return (
                <TableRow
                  key={user.id}
                  className={cn(isMe && "bg-primary/10 hover:bg-primary/15")}
                >
                  <TableCell className="font-medium">
                    {MEDALS[index] ?? index + 1}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-gradient-to-br from-primary/30 to-fuchsia-500/30 text-xs">
                          {initials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">
                        {user.name}
                        {isMe && (
                          <span className="ml-2 text-xs text-primary">(siz)</span>
                        )}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <KiberonBadge amount={user.balance} size="sm" />
                  </TableCell>
                </TableRow>
              );
            })}
            {users.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="py-10 text-center text-muted-foreground">
                  Hozircha foydalanuvchilar yo&apos;q.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
