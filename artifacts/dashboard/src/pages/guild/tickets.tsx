import { useState, useRef, useEffect } from "react";
import { useParams } from "wouter";
import { useFullGuildData, useGuildMutate, apiFetch } from "@/lib/guild-api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { ChannelSelect, RoleSelect } from "@/components/selects";
import {
  Ticket, Plus, Trash2, Trophy, Hash, Folder, Image, Users, Lock,
  Settings2, Save, ChevronRight, MessageSquare, MousePointerClick,
  Send, Inbox, ToggleLeft, ToggleRight, RefreshCw, Upload, X,
  FileText, AlertCircle, CheckCircle2,
} from "lucide-react";

const uid = () => Math.random().toString(36).slice(2, 10);

interface TicketCategory { id: string; name: string; emoji?: string }

const BTN_COLOR_OPTIONS = [
  { value: "Primary",   label: "Blue",    bg: "bg-[#5865f2]",   ring: "ring-[#5865f2]" },
  { value: "Secondary", label: "Grey",   bg: "bg-[#4e5058]",   ring: "ring-[#4e5058]" },
  { value: "Success",   label: "Green",    bg: "bg-[#248046]",   ring: "ring-[#248046]" },
  { value: "Danger",    label: "Red",    bg: "bg-[#da373c]",   ring: "ring-[#da373c]" },
];

interface FormState {
  staffRoleId: string;
  logChannelId: string;
  categoryId: string;
  receptionChannelId: string;
  messageStyle: "embed" | "plain";
  openStyle: "buttons" | "select_menu";
  ticketImage: string;
  receptionEmbedTitle: string;
  receptionEmbedDescription: string;
  openedEmbedTitle: string;
  openedEmbedDescription: string;
  claimButtonLabel: string;
  claimButtonColor: string;
  closeButtonLabel: string;
  closeButtonColor: string;
  categories: TicketCategory[];
  categoryTopics: Record<string, string>;
  blockedUsers: string[];
}

const TABS = [
  { id: "settings",    label: "Settings",    icon: Settings2 },
  { id: "reception",   label: "Reception",    icon: Inbox },
  { id: "messages",    label: "Ticket Message", icon: MessageSquare },
  { id: "buttons",     label: "Buttons",       icon: MousePointerClick },
  { id: "categories",  label: "Categories",        icon: Folder },
  { id: "blocked",     label: "Blocked",     icon: Lock },
  { id: "points",      label: "Points",        icon: Trophy },
] as const;

type TabId = typeof TABS[number]["id"];

/* ─── Inline field with floating label ──────────────────────────── */
function FloatField({ label, value, onChange, placeholder, dir = "rtl" }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; dir?: "ltr" | "rtl";
}) {
  return (
    <div className="relative pt-2">
      <div className="absolute right-3 -top-1 px-1 bg-[#0d0d0f] text-[9px] text-white/40 font-semibold uppercase tracking-wider">{label}</div>
      <Input
        dir={dir}
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="bg-white/[0.03] border-white/[0.08] rounded-xl text-white/90 h-10 text-sm focus:border-violet-500/40"
      />
    </div>
  );
}

/* ─── Button Color Picker ─────────────────────────────────────────── */
function BtnColorPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-2 flex-wrap">
      {BTN_COLOR_OPTIONS.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`w-8 h-8 rounded-full ${opt.bg} transition-all shadow-md ${value === opt.value ? `ring-2 ring-offset-2 ring-offset-[#0d0d0f] ${opt.ring} scale-110` : "opacity-60 hover:opacity-100"}`}
          title={opt.label}
          type="button"
        />
      ))}
    </div>
  );
}

/* ─── Discord Reception Preview ─────────────────────────────────── */
function ReceptionPreview({ ts, channels, roles, botName, botAvatarUrl }: {
  ts: FormState;
  channels: Array<{ id: string; name: string; type: number }>;
  roles: Array<{ id: string; name: string }>;
  botName: string;
  botAvatarUrl: string | null;
}) {
  const btns = ts.categories.slice(0, 10);
  const btnBg: Record<string, string> = {
    Primary: "#5865f2", Secondary: "#4e5058", Success: "#248046", Danger: "#da373c",
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-[#0f0f11] rounded-2xl p-4 border border-white/[0.07] shadow-2xl">
        {/* Bot header */}
        <div className="flex items-center gap-2 mb-3">
          {botAvatarUrl ? (
            <img src={botAvatarUrl} className="w-7 h-7 rounded-full" alt={botName} />
          ) : (
            <div className="w-7 h-7 rounded-full bg-[#5865f2] flex items-center justify-center text-white text-xs font-bold">{botName[0]?.toUpperCase()}</div>
          )}
          <span className="text-white/90 text-[13px] font-bold">{botName}</span>
          <span className="bg-[#5865f2] text-white text-[9px] px-1.5 py-0.5 rounded font-bold">BOT</span>
        </div>

        {ts.messageStyle === "plain" ? (
          <div className="text-white/80 text-[13px] leading-relaxed whitespace-pre-wrap">
            <strong>{ts.receptionEmbedTitle || "🎫 Open Support Ticket"}</strong>
            {"\n"}{ts.receptionEmbedDescription || "اختر نوع التذكرة من الأسفل وسيتواصل معك فريق الدعم قريباً."}
          </div>
        ) : (
          <div className="bg-[#2b2d31] border-l-4 border-[#5865f2] rounded-r-xl overflow-hidden">
            {ts.ticketImage && (
              <img src={ts.ticketImage} alt="" className="w-full h-28 object-cover opacity-90" onError={() => {}} />
            )}
            <div className="px-4 py-3">
              <div className="font-bold text-white text-[14px] mb-1">{ts.receptionEmbedTitle || "🎫 Open Support Ticket"}</div>
              <div className="text-white/60 text-[12px] leading-relaxed">{ts.receptionEmbedDescription || "اختر نوع التذكرة من الأسفل وسيتواصل معك فريق الدعم قريباً."}</div>
            </div>
          </div>
        )}

        {/* Open style preview */}
        {ts.openStyle === "buttons" ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {btns.length > 0 ? btns.map(cat => (
              <div key={cat.id} className="bg-[#4e5058] text-white text-[11px] py-1.5 px-3 rounded-md flex items-center gap-1.5 font-medium shadow-sm cursor-default">
                <span>{cat.emoji || "🎫"}</span>
                <span className="truncate max-w-[80px]">{cat.name}</span>
              </div>
            )) : (
              <div className="text-white/20 text-[11px] py-2">Add categories to show as buttons here</div>
            )}
          </div>
        ) : (
          <div className="mt-3">
            <div className="bg-[#2b2d31] border border-white/[0.08] rounded-lg px-3 py-2 text-white/40 text-[12px] flex items-center justify-between">
              <span>{btns.length > 0 ? "🎫 اختر نوع التذكرة..." : "Add categories to show in the list"}</span>
              <span>▼</span>
            </div>
          </div>
        )}
      </div>

      {/* Ticket channel preview */}
      <div className="bg-[#0f0f11] rounded-2xl p-4 border border-white/[0.07] shadow-2xl">
        <div className="text-[10px] text-white/30 uppercase tracking-widest mb-3 font-bold">Preview — Ticket Open Message</div>
        <div className="flex items-center gap-2 mb-3">
          {botAvatarUrl ? (
            <img src={botAvatarUrl} className="w-7 h-7 rounded-full" alt={botName} />
          ) : (
            <div className="w-7 h-7 rounded-full bg-[#5865f2] flex items-center justify-center text-white text-xs font-bold">{botName[0]?.toUpperCase()}</div>
          )}
          <span className="text-white/90 text-[13px] font-bold">{botName}</span>
          <span className="bg-[#5865f2] text-white text-[9px] px-1.5 py-0.5 rounded font-bold">BOT</span>
        </div>
        {ts.messageStyle === "embed" && (
          <div className="bg-[#2b2d31] border-l-4 border-[#5865f2] rounded-r-xl px-4 py-3 text-[13px] mb-3">
            <div className="font-bold text-white mb-1">{ts.openedEmbedTitle || "🎫 Ticket — Category"}</div>
            <div className="text-white/60 text-[12px]">{ts.openedEmbedDescription || "مرحباً! اشرح مشكلتك وسيتواصل معك فريق الدعم قريباً."}</div>
          </div>
        )}
        <div className="flex gap-2">
          <div
            className="text-white text-[11px] py-1.5 px-4 rounded-md font-medium shadow-sm"
            style={{ background: btnBg[ts.claimButtonColor || "Primary"] ?? btnBg.Primary }}
          >
            {ts.claimButtonLabel || "✋ Claim"}
          </div>
          <div
            className="text-white text-[11px] py-1.5 px-4 rounded-md font-medium shadow-sm"
            style={{ background: btnBg[ts.closeButtonColor || "Danger"] ?? btnBg.Danger }}
          >
            {ts.closeButtonLabel || "🔒 Close"}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════════════════════════ */
export default function TicketsPage() {
  const { guildId } = useParams<{ guildId: string }>();
  const { data, isLoading, error } = useFullGuildData(guildId);
  const mutate = useGuildMutate(guildId, "tickets");
  const [activeTab, setActiveTab] = useState<TabId>("settings");
  const [newBlocked, setNewBlocked] = useState("");
  const [newCat, setNewCat] = useState({ name: "", emoji: "🎫" });
  const [sendStatus, setSendStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [sendError, setSendError] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<FormState>({
    staffRoleId: "", logChannelId: "", categoryId: "", receptionChannelId: "",
    messageStyle: "embed", openStyle: "select_menu",
    ticketImage: "", receptionEmbedTitle: "", receptionEmbedDescription: "",
    openedEmbedTitle: "", openedEmbedDescription: "",
    claimButtonLabel: "", claimButtonColor: "Primary",
    closeButtonLabel: "", closeButtonColor: "Danger",
    categories: [], categoryTopics: {}, blockedUsers: [],
  });

  // Populate form when data loads
  useEffect(() => {
    if (!data) return;
    const ts = data.ticketSettings ?? {};
    setForm({
      staffRoleId: ts.staffRoleId ?? "",
      logChannelId: ts.logChannelId ?? "",
      categoryId: ts.categoryId ?? "",
      receptionChannelId: ts.receptionChannelId ?? "",
      messageStyle: ts.messageStyle ?? "embed",
      openStyle: ts.openStyle ?? "select_menu",
      ticketImage: ts.ticketImage ?? "",
      receptionEmbedTitle: ts.receptionEmbedTitle ?? "",
      receptionEmbedDescription: ts.receptionEmbedDescription ?? "",
      openedEmbedTitle: ts.openedEmbedTitle ?? "",
      openedEmbedDescription: ts.openedEmbedDescription ?? "",
      claimButtonLabel: ts.claimButtonLabel ?? "",
      claimButtonColor: ts.claimButtonColor ?? "Primary",
      closeButtonLabel: ts.closeButtonLabel ?? "",
      closeButtonColor: ts.closeButtonColor ?? "Danger",
      categories: ts.categories ?? [],
      categoryTopics: ts.categoryTopics ?? {},
      blockedUsers: ts.blockedUsers ?? [],
    });
  }, [data]);

  if (isLoading) return (
    <div className="max-w-4xl mx-auto p-8 space-y-4">
      {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-2xl bg-white/[0.04]" />)}
    </div>
  );
  if (error || !data) return (
    <div className="max-w-4xl mx-auto p-8 text-center">
      <div className="text-red-400 font-bold">Failed to load ticket settings</div>
    </div>
  );

  const channels = data._guild?.channels ?? [];
  const roles = data._guild?.roles ?? [];
  const claimPoints = data.ticketSettings?.claimPoints ?? {};
  const sortedPoints = Object.entries(claimPoints).sort(([, a], [, b]) => b - a);
  const botName = data._botInfo?.username ?? data.botUsername ?? "البوت";
  const botAvatarUrl = data._botInfo?.avatar
    ? `https://cdn.discordapp.com/avatars/${data._botInfo.id}/${data._botInfo.avatar}.png`
    : data.botAvatarPath ?? null;

  const handleSave = () => {
    mutate.mutate({
      ticketSettings: {
        staffRoleId: form.staffRoleId || null,
        logChannelId: form.logChannelId || null,
        categoryId: form.categoryId || null,
        receptionChannelId: form.receptionChannelId || null,
        messageStyle: form.messageStyle,
        openStyle: form.openStyle,
        ticketImage: form.ticketImage || null,
        receptionEmbedTitle: form.receptionEmbedTitle || null,
        receptionEmbedDescription: form.receptionEmbedDescription || null,
        openedEmbedTitle: form.openedEmbedTitle || null,
        openedEmbedDescription: form.openedEmbedDescription || null,
        claimButtonLabel: form.claimButtonLabel || null,
        claimButtonColor: form.claimButtonColor || null,
        closeButtonLabel: form.closeButtonLabel || null,
        closeButtonColor: form.closeButtonColor || null,
        categories: form.categories,
        categoryTopics: form.categoryTopics,
        blockedUsers: form.blockedUsers,
      },
    });
  };

  const handleSendReception = async () => {
    setSendStatus("loading");
    setSendError("");
    try {
      await apiFetch(`/api/guilds/${guildId}/send-reception-message`, { method: "POST" });
      setSendStatus("ok");
      setTimeout(() => setSendStatus("idle"), 3000);
    } catch (e: any) {
      setSendStatus("error");
      setSendError(e?.message ?? "حدث خطأ");
    }
  };

  const handleImageUpload = async (file: File) => {
    setUploadingImg(true);
    try {
      const buf = await file.arrayBuffer();
      const csrfToken = document.cookie.match(/csrf_token=([^;]+)/)?.[1] ?? "";
      const authHeader = `Bearer ${localStorage.getItem("auth_token") ?? ""}`;
      const res = await fetch(`/api/guilds/${guildId}/ticket-image-upload`, {
        method: "POST",
        headers: {
          "Content-Type": "application/octet-stream",
          "X-CSRF-Token": csrfToken,
          Authorization: authHeader,
        },
        body: buf,
      });
      const json = await res.json();
      if (json.url) setForm(f => ({ ...f, ticketImage: json.url }));
    } catch { /* ignore */ }
    setUploadingImg(false);
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between animate-fade-in-up">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <Ticket className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight">Ticket System</h1>
              <p className="text-white/40 text-xs">إدارة شاملة لنظام دعم التذاكر</p>
            </div>
          </div>
        </div>
        <Button
          onClick={handleSave}
          disabled={mutate.isPending}
          className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl h-10 px-5 font-bold shadow-lg shadow-indigo-500/20 transition-all gap-2"
        >
          <Save className="w-4 h-4" />
          {mutate.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      {mutate.isSuccess && (
        <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-sm flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4" /> Saved successfully
        </div>
      )}
      {mutate.isError && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> Save failed. Try again.
        </div>
      )}

      {/* Tab nav */}
      <div className="flex gap-1 flex-wrap bg-white/[0.02] border border-white/[0.06] rounded-2xl p-1.5 animate-fade-in-up">
        {TABS.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[12px] font-bold transition-all flex-1 justify-center min-w-0 ${
                activeTab === tab.id
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                  : "text-white/40 hover:text-white/70 hover:bg-white/[0.04]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="xl:grid xl:grid-cols-3 xl:gap-6">
        <div className="xl:col-span-2 space-y-6">

          {/* ── Settings ─────────────────────────────────────────────── */}
          {activeTab === "settings" && (
            <div className="space-y-5 animate-fade-in-up">
              <Card className="bg-white/[0.02] border-white/[0.06] rounded-2xl overflow-hidden">
                <CardHeader className="pt-6 px-6 pb-4 border-b border-white/[0.05]">
                  <CardTitle className="text-lg text-white flex items-center gap-2">
                    <Settings2 className="w-5 h-5 text-indigo-400" />
                    General Settings
                  </CardTitle>
                  <CardDescription className="text-white/40">Settings الأساسية لTicket System</CardDescription>
                </CardHeader>
                <CardContent className="px-6 py-6 space-y-5">

                  <div className="space-y-2">
                    <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Support Role</div>
                    <RoleSelect
                      roles={roles}
                      value={form.staffRoleId}
                      onChange={v => setForm(f => ({ ...f, staffRoleId: v }))}
                      placeholder="Select staff role..."
                    />
                    <p className="text-[11px] text-white/25">الرتبة التي تستطيع Claim وClose التذاكر</p>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Log Channel</div>
                    <ChannelSelect
                      channels={channels.filter((c: { type: number }) => c.type === 0)}
                      value={form.logChannelId}
                      onChange={v => setForm(f => ({ ...f, logChannelId: v }))}
                      placeholder="Select log channel..."
                    />
                    <p className="text-[11px] text-white/25">تُرسل هنا سجلات التذاكر والنسخ الاحتياطية (transcript)</p>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Ticket Category (Folder)</div>
                    <ChannelSelect
                      channels={channels.filter((c: { type: number }) => c.type === 4)}
                      value={form.categoryId}
                      onChange={v => setForm(f => ({ ...f, categoryId: v }))}
                      placeholder="Select category..."
                    />
                    <p className="text-[11px] text-white/25">الفئة (Folder) التي تُنشأ فيها قنوات التذاكر</p>
                  </div>

                  {/* Message Style Toggle */}
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-3">
                    <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Message Style</div>
                    <div className="grid grid-cols-2 gap-2">
                      {(["embed", "plain"] as const).map(v => (
                        <button
                          key={v}
                          onClick={() => setForm(f => ({ ...f, messageStyle: v }))}
                          className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${
                            form.messageStyle === v
                              ? "bg-indigo-500/10 border-indigo-500/40 text-indigo-400"
                              : "bg-white/[0.02] border-white/[0.06] text-white/40 hover:border-white/20"
                          }`}
                        >
                          {v === "embed" ? <Hash className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                          <span className="text-[11px] font-bold">{v === "embed" ? "Embed" : "Plain Text"}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ── Reception ──────────────────────────────────────────────── */}
          {activeTab === "reception" && (
            <div className="space-y-5 animate-fade-in-up">
              <Card className="bg-white/[0.02] border-white/[0.06] rounded-2xl overflow-hidden">
                <CardHeader className="pt-6 px-6 pb-4 border-b border-white/[0.05]">
                  <CardTitle className="text-lg text-white flex items-center gap-2">
                    <Inbox className="w-5 h-5 text-violet-400" />
                    Reception Channel
                  </CardTitle>
                  <CardDescription className="text-white/40">تحكم في رسالة Reception التي يضغط عليها الأعضاء لفتح تذكرة</CardDescription>
                </CardHeader>
                <CardContent className="px-6 py-6 space-y-5">

                  <div className="space-y-2">
                    <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Reception Channel</div>
                    <ChannelSelect
                      channels={channels.filter((c: { type: number }) => c.type === 0)}
                      value={form.receptionChannelId}
                      onChange={v => setForm(f => ({ ...f, receptionChannelId: v }))}
                      placeholder="Select Reception Channel..."
                    />
                  </div>

                  {/* Open Style */}
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-3">
                    <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest">أسلوب الفتح</div>
                    <div className="grid grid-cols-2 gap-2">
                      {([
                        { v: "select_menu", label: "قائمة منسدلة", icon: "☰" },
                        { v: "buttons",     label: "أزرار",         icon: "⬜" },
                      ] as const).map(opt => (
                        <button
                          key={opt.v}
                          onClick={() => setForm(f => ({ ...f, openStyle: opt.v }))}
                          className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${
                            form.openStyle === opt.v
                              ? "bg-violet-500/10 border-violet-500/40 text-violet-400"
                              : "bg-white/[0.02] border-white/[0.06] text-white/40 hover:border-white/20"
                          }`}
                        >
                          <span className="text-2xl">{opt.icon}</span>
                          <span className="text-[11px] font-bold">{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Reception Embed Title/Desc */}
                  <div className="space-y-3">
                    <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest">محتوى رسالة Reception</div>
                    <FloatField
                      label="عنوان رسالة Reception"
                      value={form.receptionEmbedTitle}
                      onChange={v => setForm(f => ({ ...f, receptionEmbedTitle: v }))}
                      placeholder="e.g., 🎫 Open Support Ticket"
                    />
                    <div className="relative pt-2">
                      <div className="absolute right-3 -top-1 px-1 bg-[#0d0d0f] text-[9px] text-white/40 font-semibold uppercase tracking-wider">وصف رسالة Reception</div>
                      <Textarea
                        placeholder="e.g., Choose a ticket type below and our team will reach out shortly."
                        value={form.receptionEmbedDescription}
                        onChange={e => setForm(f => ({ ...f, receptionEmbedDescription: e.target.value }))}
                        className="bg-white/[0.03] border-white/[0.08] rounded-xl text-white/90 text-sm focus:border-violet-500/40 resize-none min-h-[80px]"
                      />
                    </div>
                  </div>

                  {/* Ticket Image */}
                  <div className="space-y-3">
                    <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest">صورة التذكرة (اختياري)</div>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Image className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                        <Input
                          placeholder="Image URL..."
                          value={form.ticketImage}
                          onChange={e => setForm(f => ({ ...f, ticketImage: e.target.value }))}
                          className="bg-white/[0.03] border-white/[0.08] rounded-xl text-white/90 h-10 pr-10 text-xs focus:border-violet-500/40"
                          dir="ltr"
                        />
                      </div>
                      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => { if (e.target.files?.[0]) handleImageUpload(e.target.files[0]); }} />
                      <Button
                        variant="outline"
                        size="icon"
                        disabled={uploadingImg}
                        onClick={() => fileRef.current?.click()}
                        className="border-white/[0.08] bg-white/[0.03] rounded-xl hover:bg-white/[0.08] h-10 w-10"
                        title="Upload Image"
                      >
                        {uploadingImg ? <RefreshCw className="w-4 h-4 animate-spin text-white/50" /> : <Upload className="w-4 h-4 text-white/50" />}
                      </Button>
                      {form.ticketImage && (
                        <Button
                          variant="ghost" size="icon"
                          onClick={() => setForm(f => ({ ...f, ticketImage: "" }))}
                          className="text-red-400/60 hover:text-red-400 hover:bg-red-400/10 rounded-xl h-10 w-10"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    {form.ticketImage && (
                      <div className="mt-2 rounded-xl overflow-hidden border border-white/[0.06] max-w-xs">
                        <img src={form.ticketImage} alt="ticket" className="w-full h-28 object-cover" onError={() => {}} />
                      </div>
                    )}
                  </div>

                  {/* Send Reception Button */}
                  <div className="pt-2 border-t border-white/[0.05]">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-bold text-white">Send Reception Message</div>
                        <div className="text-xs text-white/30 mt-0.5">ترسل رسالة في Reception Channel المحددة بشكل فوري</div>
                      </div>
                      <Button
                        onClick={handleSendReception}
                        disabled={sendStatus === "loading" || !form.receptionChannelId}
                        className={`rounded-xl h-10 px-5 font-bold transition-all gap-2 ${
                          sendStatus === "ok" ? "bg-green-600 hover:bg-green-500" :
                          sendStatus === "error" ? "bg-red-600 hover:bg-red-500" :
                          "bg-violet-600 hover:bg-violet-500"
                        }`}
                      >
                        {sendStatus === "loading" ? <RefreshCw className="w-4 h-4 animate-spin" /> :
                         sendStatus === "ok" ? <CheckCircle2 className="w-4 h-4" /> :
                         sendStatus === "error" ? <AlertCircle className="w-4 h-4" /> :
                         <Send className="w-4 h-4" />}
                        {sendStatus === "loading" ? "جاري الإرسال..." :
                         sendStatus === "ok" ? "تم الإرسال!" :
                         sendStatus === "error" ? "فشل الإرسال" :
                         "Send Reception Message"}
                      </Button>
                    </div>
                    {sendStatus === "error" && sendError && (
                      <div className="mt-2 text-xs text-red-400 bg-red-400/10 rounded-lg px-3 py-2">{sendError}</div>
                    )}
                    {!form.receptionChannelId && (
                      <p className="mt-2 text-[11px] text-yellow-400/70">حدد Reception Channel أولاً ثم اSave Changes</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ── Ticket Message ─────────────────────────────────────────── */}
          {activeTab === "messages" && (
            <div className="space-y-5 animate-fade-in-up">
              <Card className="bg-white/[0.02] border-white/[0.06] rounded-2xl overflow-hidden">
                <CardHeader className="pt-6 px-6 pb-4 border-b border-white/[0.05]">
                  <CardTitle className="text-lg text-white flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-blue-400" />
                    رسالة فتح التذكرة
                  </CardTitle>
                  <CardDescription className="text-white/40">الرسالة التي ترسلها البوت داخل قناة التذكرة عند إنشائها</CardDescription>
                </CardHeader>
                <CardContent className="px-6 py-6 space-y-4">
                  <FloatField
                    label="عنوان Ticket Message"
                    value={form.openedEmbedTitle}
                    onChange={v => setForm(f => ({ ...f, openedEmbedTitle: v }))}
                    placeholder="e.g., 🎫 Ticket — Tech Support"
                  />
                  <div className="relative pt-2">
                    <div className="absolute right-3 -top-1 px-1 bg-[#0d0d0f] text-[9px] text-white/40 font-semibold uppercase tracking-wider">وصف Ticket Message</div>
                    <Textarea
                      placeholder="e.g., Hello! Describe your issue and our team will reach out shortly."
                      value={form.openedEmbedDescription}
                      onChange={e => setForm(f => ({ ...f, openedEmbedDescription: e.target.value }))}
                      className="bg-white/[0.03] border-white/[0.08] rounded-xl text-white/90 text-sm focus:border-blue-500/40 resize-none min-h-[100px]"
                    />
                  </div>
                  <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10 text-xs text-white/50">
                    <strong className="text-blue-400">ملاحظة:</strong> تظهر هذه الرسالة تلقائياً عند فتح أي تذكرة سواء من أزرار Reception أو أمر <code className="bg-black/30 px-1 rounded">!admin</code>. يُضاف اسم الفئة والعضو تلقائياً كحقول.
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ── Buttons ───────────────────────────────────────────────── */}
          {activeTab === "buttons" && (
            <div className="space-y-5 animate-fade-in-up">
              <Card className="bg-white/[0.02] border-white/[0.06] rounded-2xl overflow-hidden">
                <CardHeader className="pt-6 px-6 pb-4 border-b border-white/[0.05]">
                  <CardTitle className="text-lg text-white flex items-center gap-2">
                    <MousePointerClick className="w-5 h-5 text-amber-400" />
                    تخصيص Buttons
                  </CardTitle>
                  <CardDescription className="text-white/40">أزرار الClaim والClose تظهر داخل قناة التذكرة — متاحة فقط للستاف وأصحاب الصلاحيات</CardDescription>
                </CardHeader>
                <CardContent className="px-6 py-6 space-y-6">

                  {/* Claim Button */}
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-400" />
                      <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">زر الClaim (Claim)</span>
                    </div>
                    <FloatField
                      label="نص الزر"
                      value={form.claimButtonLabel}
                      onChange={v => setForm(f => ({ ...f, claimButtonLabel: v }))}
                      placeholder="e.g., ✋ Claim"
                    />
                    <div className="space-y-2">
                      <div className="text-[10px] text-white/30 font-semibold uppercase tracking-wider">لون الزر</div>
                      <BtnColorPicker value={form.claimButtonColor} onChange={v => setForm(f => ({ ...f, claimButtonColor: v }))} />
                    </div>
                    <div
                      className="inline-flex items-center gap-2 text-white text-[12px] py-1.5 px-4 rounded-md font-medium shadow-sm"
                      style={{ background: ({ Primary: "#5865f2", Secondary: "#4e5058", Success: "#248046", Danger: "#da373c" } as any)[form.claimButtonColor] ?? "#5865f2" }}
                    >
                      {form.claimButtonLabel || "✋ Claim"}
                    </div>
                  </div>

                  {/* Close Button */}
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-400" />
                      <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">زر الClose (Close)</span>
                    </div>
                    <FloatField
                      label="نص الزر"
                      value={form.closeButtonLabel}
                      onChange={v => setForm(f => ({ ...f, closeButtonLabel: v }))}
                      placeholder="e.g., 🔒 Close"
                    />
                    <div className="space-y-2">
                      <div className="text-[10px] text-white/30 font-semibold uppercase tracking-wider">لون الزر</div>
                      <BtnColorPicker value={form.closeButtonColor} onChange={v => setForm(f => ({ ...f, closeButtonColor: v }))} />
                    </div>
                    <div
                      className="inline-flex items-center gap-2 text-white text-[12px] py-1.5 px-4 rounded-md font-medium shadow-sm"
                      style={{ background: ({ Primary: "#5865f2", Secondary: "#4e5058", Success: "#248046", Danger: "#da373c" } as any)[form.closeButtonColor] ?? "#da373c" }}
                    >
                      {form.closeButtonLabel || "🔒 Close"}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 text-[12px] text-white/50">
                    <strong className="text-amber-400">صلاحيات Buttons:</strong> فقط الأعضاء الذين لديهم رتبة الستاف المحددة، أو صلاحية <code className="bg-black/30 px-1 rounded">Administrator</code>، أو المضافون في قائمة Owners البوت يستطيعون استخدام هذه Buttons.
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ── Categories ───────────────────────────────────────────────── */}
          {activeTab === "categories" && (
            <div className="space-y-5 animate-fade-in-up">
              <Card className="bg-white/[0.02] border-white/[0.06] rounded-2xl overflow-hidden">
                <CardHeader className="pt-6 px-6 pb-4 border-b border-white/[0.05]">
                  <CardTitle className="text-lg text-white flex items-center gap-2">
                    <Folder className="w-5 h-5 text-indigo-400" />
                    فئات التذاكر ({form.categories.length})
                  </CardTitle>
                  <CardDescription className="text-white/40">Categories التي يختار منها الأعضاء نوع التذكرة</CardDescription>
                </CardHeader>
                <CardContent className="px-6 py-6 space-y-5">
                  {/* Add new category */}
                  <div className="flex gap-2">
                    <div className="relative w-20">
                      <Input
                        placeholder="🎫"
                        value={newCat.emoji}
                        onChange={e => setNewCat(n => ({ ...n, emoji: e.target.value }))}
                        className="bg-white/[0.03] border-white/[0.08] rounded-xl text-white/90 h-10 text-center text-lg focus:border-indigo-500/40"
                        maxLength={2}
                      />
                    </div>
                    <div className="flex-1 relative">
                      <Input
                        placeholder="Category name... (e.g., Tech Support)"
                        value={newCat.name}
                        onChange={e => setNewCat(n => ({ ...n, name: e.target.value }))}
                        className="bg-white/[0.03] border-white/[0.08] rounded-xl text-white/90 h-10 text-sm focus:border-indigo-500/40"
                        onKeyDown={e => {
                          if (e.key === "Enter" && newCat.name.trim()) {
                            if (!form.categories.find(c => c.name === newCat.name.trim())) {
                              setForm(f => ({ ...f, categories: [...f.categories, { id: uid(), name: newCat.name.trim(), emoji: newCat.emoji || "🎫" }] }));
                              setNewCat({ name: "", emoji: "🎫" });
                            }
                          }
                        }}
                      />
                    </div>
                    <Button
                      onClick={() => {
                        if (newCat.name.trim() && !form.categories.find(c => c.name === newCat.name.trim())) {
                          setForm(f => ({ ...f, categories: [...f.categories, { id: uid(), name: newCat.name.trim(), emoji: newCat.emoji || "🎫" }] }));
                          setNewCat({ name: "", emoji: "🎫" });
                        }
                      }}
                      className="bg-indigo-600 hover:bg-indigo-500 rounded-xl h-10 w-10 p-0 shadow-lg"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Categories list */}
                  <div className="space-y-3">
                    {form.categories.map((cat, idx) => (
                      <div key={cat.id} className="group p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.04] transition-all space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{cat.emoji || "🎫"}</span>
                            <div>
                              <span className="font-bold text-white text-sm">{cat.name}</span>
                              <div className="text-[10px] text-white/25 uppercase tracking-wider">Category #{idx + 1}</div>
                            </div>
                          </div>
                          <Button
                            variant="ghost" size="icon"
                            className="opacity-0 group-hover:opacity-100 text-white/20 hover:text-red-400 hover:bg-red-400/10 rounded-xl h-8 w-8 transition-all"
                            onClick={() => setForm(f => ({ ...f, categories: f.categories.filter(c => c.id !== cat.id) }))}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                        <div className="relative pt-2">
                          <div className="absolute right-3 -top-1 px-1 bg-[#0d0d0f] text-[9px] text-white/40 font-semibold uppercase tracking-wider">موضوع القناة (Topic)</div>
                          <Input
                            placeholder={`Ticket channel topic for "${cat.name}"...`}
                            value={form.categoryTopics[cat.name] ?? ""}
                            onChange={e => setForm(f => ({ ...f, categoryTopics: { ...f.categoryTopics, [cat.name]: e.target.value } }))}
                            className="bg-white/[0.03] border-white/[0.08] rounded-xl text-white/90 h-9 text-xs focus:border-indigo-500/40"
                          />
                        </div>
                      </div>
                    ))}
                    {!form.categories.length && (
                      <div className="text-center py-14 bg-white/[0.01] rounded-2xl border border-dashed border-white/[0.08]">
                        <Folder className="w-12 h-12 mx-auto mb-4 opacity-10 text-indigo-400" />
                        <p className="text-white/40 text-sm font-medium">لا توجد فئات بعد</p>
                        <p className="text-white/20 text-xs mt-1">أضف فئات ليتمكن الأعضاء من اختيار نوع التذكرة</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ── Blocked ────────────────────────────────────────────── */}
          {activeTab === "blocked" && (
            <div className="space-y-5 animate-fade-in-up">
              <Card className="bg-white/[0.02] border-white/[0.06] rounded-2xl overflow-hidden">
                <CardHeader className="pt-6 px-6 pb-4 border-b border-white/[0.05]">
                  <CardTitle className="text-lg text-white flex items-center gap-2">
                    <Lock className="w-5 h-5 text-red-400" />
                    Blocked من النظام
                  </CardTitle>
                  <CardDescription className="text-white/40">لن يتمكن هؤلاء المستخدمون من فتح أي تذاكر</CardDescription>
                </CardHeader>
                <CardContent className="px-6 py-6 space-y-5">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Users className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                      <Input
                        placeholder="User ID (e.g., 123456789012345678)..."
                        value={newBlocked}
                        onChange={e => setNewBlocked(e.target.value)}
                        className="bg-white/[0.03] border-white/[0.08] rounded-xl text-white/90 h-11 pr-10 focus:border-red-500/40"
                        dir="ltr"
                        onKeyDown={e => {
                          if (e.key === "Enter" && newBlocked.trim()) {
                            setForm(f => ({ ...f, blockedUsers: [...new Set([...f.blockedUsers, newBlocked.trim()])] }));
                            setNewBlocked("");
                          }
                        }}
                      />
                    </div>
                    <Button
                      onClick={() => { if (newBlocked.trim()) { setForm(f => ({ ...f, blockedUsers: [...new Set([...f.blockedUsers, newBlocked.trim()])] })); setNewBlocked(""); } }}
                      className="bg-red-600/80 hover:bg-red-600 rounded-xl h-11 px-4"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {form.blockedUsers.map(uid => (
                      <div key={uid} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.04] transition-all group">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20">
                            <Lock className="w-4 h-4 text-red-400/70" />
                          </div>
                          <span className="text-sm font-mono text-white/70">{uid}</span>
                        </div>
                        <Button
                          variant="ghost" size="icon"
                          className="h-8 w-8 text-white/20 hover:text-red-400 hover:bg-red-400/10 opacity-0 group-hover:opacity-100 rounded-lg"
                          onClick={() => setForm(f => ({ ...f, blockedUsers: f.blockedUsers.filter(u => u !== uid) }))}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    ))}
                    {!form.blockedUsers.length && (
                      <div className="col-span-full py-12 text-center bg-white/[0.01] rounded-2xl border border-dashed border-white/[0.08]">
                        <Users className="w-10 h-10 mx-auto mb-3 opacity-10 text-white/40" />
                        <p className="text-white/30 text-sm">لا يوجد مستخدمون محظورون</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ── Points ──────────────────────────────────────────────── */}
          {activeTab === "points" && (
            <div className="space-y-5 animate-fade-in-up">
              <Card className="bg-white/[0.02] border-white/[0.06] rounded-2xl overflow-hidden">
                <CardHeader className="pt-6 px-6 pb-4 border-b border-white/[0.05]">
                  <CardTitle className="text-lg text-white flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    لوحة شرف الستاف
                  </CardTitle>
                  <CardDescription className="text-white/40">نقاط الستاف المكتسبة من Claim التذاكر</CardDescription>
                </CardHeader>
                <CardContent className="px-6 py-6">
                  {sortedPoints.length > 0 ? (
                    <div className="space-y-2">
                      {sortedPoints.map(([uid2, pts], idx) => (
                        <div key={uid2} className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.04] transition-all">
                          <div className="flex items-center gap-4">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border ${
                              idx === 0 ? "bg-yellow-500/20 border-yellow-500/40 text-yellow-400" :
                              idx === 1 ? "bg-gray-400/20 border-gray-400/40 text-gray-300" :
                              idx === 2 ? "bg-amber-600/20 border-amber-600/40 text-amber-500" :
                              "bg-white/[0.05] border-white/[0.1] text-white/40"
                            }`}>{idx + 1}</div>
                            <div>
                              <span className="text-sm font-mono text-white/80">{uid2}</span>
                              <p className="text-[10px] text-white/20 uppercase tracking-widest">User ID</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-xl font-black text-white">{pts}</span>
                            <span className="text-[10px] text-white/30 mr-1 font-bold uppercase">PT</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-14 bg-white/[0.01] rounded-2xl border border-dashed border-white/[0.08]">
                      <Trophy className="w-12 h-12 mx-auto mb-4 opacity-10 text-yellow-400" />
                      <p className="text-white/30 text-sm">لا توجد نقاط بعد</p>
                      <p className="text-[10px] text-white/20 mt-1">يحصل الستاف على نقطة عند Claim كل تذكرة</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* ── Preview ─────────────────────────────────────────────────── */}
        <div className="xl:col-span-1 mt-6 xl:mt-0 animate-fade-in-up">
          <div className="sticky top-6">
            <div className="flex items-center justify-between mb-4 px-1">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
                <h3 className="text-sm font-bold text-white/90">Discord Preview</h3>
              </div>
              <Badge variant="outline" className="text-[9px] border-indigo-500/20 text-indigo-400 bg-indigo-500/5 uppercase tracking-wider px-2">Live</Badge>
            </div>
            <ReceptionPreview
              ts={form}
              channels={channels}
              roles={roles}
              botName={botName}
              botAvatarUrl={botAvatarUrl}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
