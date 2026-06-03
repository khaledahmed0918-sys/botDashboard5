import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Ban as BanIcon, User, Shield, MessageSquare, Calendar } from "lucide-react";
import { useGuildQuery, Ban } from "@/lib/guild-api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

function formatDate(ts: string | null) {
  if (!ts) return "—";
  try {
    return new Date(ts).toLocaleString("ar-SA", { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return ts;
  }
}

export default function Bans({ guildId }: { guildId: string }) {
  const { data: bans, isLoading } = useGuildQuery<Ban[]>(guildId, "bans");

  if (isLoading) {
    return (
      <div className="p-6 space-y-6 page-enter">
        <div className="flex items-center gap-4 animate-fade-in-up">
          <Skeleton className="w-12 h-12 rounded-xl bg-white/[0.04] shimmer" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48 rounded-lg bg-white/[0.04] shimmer" />
            <Skeleton className="h-4 w-32 rounded-lg bg-white/[0.04] shimmer" />
          </div>
        </div>
        <Skeleton className="h-[400px] w-full rounded-2xl bg-white/[0.04] border border-white/[0.06] shimmer" />
      </div>
    );
  }

  const list = bans ?? [];

  return (
    <div className="p-6 space-y-6 page-enter" dir="rtl">
      <div className="flex items-center gap-4 animate-fade-in-up">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-600 to-rose-700 flex items-center justify-center shadow-[0_0_20px_rgba(239,68,68,0.3)] glow-red">
          <BanIcon className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-black gradient-text">قائمة المحظورين</h1>
          <p className="text-white/60">هناك {list.length} عضو محظور من السيرفر</p>
        </div>
      </div>

      <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl overflow-hidden animate-fade-in-up delay-75 shadow-xl">
        <Table className="data-table">
          <TableHeader className="bg-white/[0.03]">
            <TableRow className="border-white/[0.06] hover:bg-transparent">
              <TableHead className="text-right text-white/50 h-12 font-bold">
                <div className="flex items-center gap-2"><User className="w-4 h-4 text-white/30" /> العضو المحظور</div>
              </TableHead>
              <TableHead className="text-right text-white/50 h-12 font-bold">
                <div className="flex items-center gap-2"><Shield className="w-4 h-4 text-white/30" /> المشرف</div>
              </TableHead>
              <TableHead className="text-right text-white/50 h-12 font-bold">
                <div className="flex items-center gap-2"><MessageSquare className="w-4 h-4 text-white/30" /> السبب</div>
              </TableHead>
              <TableHead className="text-right text-white/50 h-12 font-bold">
                <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-white/30" /> التاريخ</div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={4} className="text-center py-20">
                  <div className="flex flex-col items-center opacity-20 animate-pulse">
                    <BanIcon className="w-16 h-16 mb-4" />
                    <p className="text-xl font-bold">لا يوجد أعضاء محظورون</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              list.map((ban, idx) => (
                <TableRow key={ban.userId} className="border-white/[0.06] hover:bg-white/[0.04] transition-colors group animate-fade-in-up" style={{ animationDelay: `${100 + idx * 30}ms` }}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 border border-white/10 glow-red/10">
                        <AvatarImage src={`https://cdn.discordapp.com/embed/avatars/${parseInt(ban.userId) % 5}.png`} />
                        <AvatarFallback><User className="text-white/20" /></AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-bold text-white/90">{ban.username || "غير معروف"}</div>
                        <div className="text-xs text-white/30 font-mono">{ban.userId}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-white/80">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                      {ban.moderatorName || "غير معروف"}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-xs">
                    <div className="text-white/60 bg-white/[0.03] px-3 py-1.5 rounded-xl border border-white/[0.05] truncate">
                      {ban.reason || "بدون سبب"}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <div className="text-white/40 text-sm font-medium">{formatDate(ban.timestamp)}</div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
