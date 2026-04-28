import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/erp/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authHeaders } from "@/lib/auth";
import { Printer, Save, Plus, Minus, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/erp/ConfirmDialog";

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://127.0.0.1:4000";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
type Day = (typeof days)[number];

const defaultPeriods = [
  "8:00-8:45",
  "8:45-9:30",
  "9:30-10:15",
  "10:15-10:30",
  "10:30-11:15",
  "11:15-12:00",
  "12:00-12:45",
  "12:45-1:15",
  "1:15-2:00",
];

const subjectColors: Record<string, string> = {
  Math: "bg-blue-50 border-blue-200 text-blue-700",
  English: "bg-green-50 border-green-200 text-green-700",
  Science: "bg-purple-50 border-purple-200 text-purple-700",
  Hindi: "bg-amber-50 border-amber-200 text-amber-700",
  SST: "bg-rose-50 border-rose-200 text-rose-700",
  CS: "bg-cyan-50 border-cyan-200 text-cyan-700",
  PE: "bg-orange-50 border-orange-200 text-orange-700",
  Art: "bg-pink-50 border-pink-200 text-pink-700",
  Break: "bg-muted text-muted-foreground",
  Lunch: "bg-muted text-muted-foreground",
};

type ClassSectionItem = {
  id: string;
  class: string;
  sections: string; // "A,B,C"
};

type SubjectItem = {
  id: string;
  name: string;
  code: string;
  classes: string; // e.g. "1–12"
  status: "Active" | "Inactive";
};

type TimetableItem = {
  id: string;
  classSectionId: string | null;
  classLabel: string;
  periods: string[];
  schedule: { day: Day; subjects: string[] }[];
};

type ScheduleMap = Record<Day, string[]>;

function emptySchedule(periodCount: number): ScheduleMap {
  const map = {} as ScheduleMap;
  for (const day of days) map[day] = Array(periodCount).fill("");
  return map;
}

function scheduleArrayToMap(schedule: TimetableItem["schedule"], periodCount: number): ScheduleMap {
  const map = {} as ScheduleMap;
  for (const day of days) {
    const row = schedule.find((d) => d.day === day);
    map[day] = (row?.subjects || []).concat(Array(periodCount).fill("")).slice(0, periodCount);
  }
  return map;
}

function scheduleMapToArray(map: ScheduleMap, periodCount: number): TimetableItem["schedule"] {
  return days.map((day) => ({
    day,
    subjects: (map[day] || []).concat(Array(periodCount).fill("")).slice(0, periodCount),
  }));
}

function parseClassNumbers(spec: string): { min: number; max: number } | null {
  const s = String(spec || "").replace(/[–—]/g, "-");
  const m = s.match(/(\d{1,2})\s*-\s*(\d{1,2})/);
  if (m) return { min: Number(m[1]), max: Number(m[2]) };
  const single = s.match(/\b(\d{1,2})\b/);
  if (single) {
    const n = Number(single[1]);
    return { min: n, max: n };
  }
  return null;
}

export default function TimetablePage() {
  const [classSections, setClassSections] = useState<ClassSectionItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [timetables, setTimetables] = useState<TimetableItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string>("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<TimetableItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [editorVisible, setEditorVisible] = useState(false);
  const [openedTimetableId, setOpenedTimetableId] = useState<string>("");

  const [classSectionId, setClassSectionId] = useState<string>("");
  const [periods, setPeriods] = useState<string[]>(defaultPeriods);
  const [schedule, setSchedule] = useState<ScheduleMap>(() => emptySchedule(defaultPeriods.length));

  const allClassOptions = useMemo(() => {
    const options: { value: string; label: string }[] = [];
    for (const row of classSections) {
      const cls = String(row.class || "").trim();
      const secs = String(row.sections || "")
        .split(",")
        .map((s) => s.replace(/\s/g, "").trim().toUpperCase())
        .filter(Boolean);
      if (!row.id || !cls) continue;

      // If sections exist, show combined label (10-A) but keep value as classSectionId
      // because timetable is saved per classSection record.
      if (secs.length > 0) {
        for (const sec of secs) options.push({ value: row.id, label: `${cls}-${sec}` });
      } else {
        options.push({ value: row.id, label: cls });
      }
    }
    const uniqueByLabel = new Map(options.map((o) => [o.label, o]));
    return Array.from(uniqueByLabel.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [classSections]);

  const usedClassSectionIds = useMemo(() => new Set(timetables.map((t) => t.classSectionId).filter(Boolean)), [timetables]);

  const creatableClassOptions = useMemo(
    () => allClassOptions.filter((o) => !usedClassSectionIds.has(o.value)),
    [allClassOptions, usedClassSectionIds]
  );

  const classLabel = useMemo(() => {
    return allClassOptions.find((o) => o.value === classSectionId)?.label || "";
  }, [allClassOptions, classSectionId]);

  const savedTimetableLabel = (t: TimetableItem) => {
    const row = classSections.find((c) => c.id === t.classSectionId);
    if (!row) return t.classLabel || "Class";
    const cls = String(row.class || "").trim();
    const secs = String(row.sections || "")
      .split(",")
      .map((s) => s.replace(/\s/g, "").trim().toUpperCase())
      .filter(Boolean)
      .join(",");
    return secs ? `${cls}-${secs}` : cls;
  };

  const selectedClassNumber = useMemo(() => {
    const raw = classLabel || "";
    const n = Number(String(raw).replace(/[^\d]/g, ""));
    return Number.isFinite(n) ? n : null;
  }, [classLabel]);

  const subjectOptions = useMemo(() => {
    const active = subjects.filter((s) => s.status === "Active");
    if (!selectedClassNumber) return active.map((s) => s.name);
    const filtered = active.filter((s) => {
      const range = parseClassNumbers(s.classes);
      if (!range) return true;
      return selectedClassNumber >= range.min && selectedClassNumber <= range.max;
    });
    return filtered.map((s) => s.name);
  }, [subjects, selectedClassNumber]);

  const cellOptions = useMemo(() => {
    return ["__empty__", ...subjectOptions, "Break", "Lunch"];
  }, [subjectOptions]);

  const loadInitial = async () => {
    setLoading(true);
    try {
      const [classRes, subjectRes, timetableRes] = await Promise.all([
        fetch(`${API_BASE_URL}/class-sections`, { headers: { ...authHeaders() }, credentials: "include" }),
        fetch(`${API_BASE_URL}/subjects`, { headers: { ...authHeaders() }, credentials: "include" }),
        fetch(`${API_BASE_URL}/timetables`, { headers: { ...authHeaders() }, credentials: "include" }),
      ]);

      const classPayload = await classRes.json();
      if (!classRes.ok) throw new Error(classPayload?.message || "Failed to load classes");
      setClassSections((classPayload.items || []) as ClassSectionItem[]);

      const subjectPayload = await subjectRes.json();
      if (!subjectRes.ok) throw new Error(subjectPayload?.message || "Failed to load subjects");
      setSubjects((subjectPayload.items || []) as SubjectItem[]);

      const timetablePayload = await timetableRes.json();
      if (!timetableRes.ok) throw new Error(timetablePayload?.message || "Failed to load timetables");
      const items = (timetablePayload.items || []) as TimetableItem[];
      items.sort((a, b) => (a.classLabel || "").localeCompare(b.classLabel || ""));
      setTimetables(items);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load timetable setup data");
      setClassSections([]);
      setSubjects([]);
      setTimetables([]);
    } finally {
      setLoading(false);
    }
  };

  const loadTimetableForClass = async (nextClassSectionId: string) => {
    if (!nextClassSectionId) return;
    try {
      const res = await fetch(`${API_BASE_URL}/timetables?classSectionId=${encodeURIComponent(nextClassSectionId)}`, {
        headers: { ...authHeaders() },
        credentials: "include",
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.message || "Failed to load timetable");
      const existing = (payload.items || []) as TimetableItem[];
      if (existing.length > 0) {
        const t = existing[0];
        setPeriods(t.periods?.length ? t.periods : defaultPeriods);
        setSchedule(scheduleArrayToMap(t.schedule || [], (t.periods?.length || defaultPeriods.length) as number));
      } else {
        setPeriods(defaultPeriods);
        setSchedule(emptySchedule(defaultPeriods.length));
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load timetable");
      setPeriods(defaultPeriods);
      setSchedule(emptySchedule(defaultPeriods.length));
    }
  };

  useEffect(() => {
    loadInitial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updatePeriod = (idx: number, value: string) => {
    setPeriods((prev) => {
      const next = prev.slice();
      next[idx] = value;
      return next;
    });
  };

  const updateCell = (day: Day, idx: number, value: string) => {
    setSchedule((prev) => {
      const row = (prev[day] || []).slice();
      row[idx] = value;
      return { ...prev, [day]: row };
    });
  };

  const createNewTimetable = () => {
    setIsCreating(true);
    setEditorVisible(false);
    setClassSectionId("");
    setPeriods(defaultPeriods);
    setSchedule(emptySchedule(defaultPeriods.length));
  };

  const openEditorForClass = (id: string) => {
    if (!id) return;
    setClassSectionId(id);
    setIsCreating(true);
    setEditorVisible(true);
    setPeriods(defaultPeriods);
    setSchedule(emptySchedule(defaultPeriods.length));
  };

  const addSlot = () => {
    setPeriods((prev) => [...prev, `Slot ${prev.length + 1}`]);
    setSchedule((prev) => {
      const next = { ...prev } as ScheduleMap;
      for (const day of days) next[day] = [...(next[day] || []), ""];
      return next;
    });
  };

  const removeLastSlot = () => {
    setPeriods((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    setSchedule((prev) => {
      const next = { ...prev } as ScheduleMap;
      for (const day of days) next[day] = (next[day] || []).length > 1 ? (next[day] || []).slice(0, -1) : next[day];
      return next;
    });
  };

  const saveTimetable = async () => {
    if (!classSectionId.trim()) {
      toast.error("Select class");
      return;
    }
    if (periods.some((p) => !String(p || "").trim())) {
      toast.error("Period timings cannot be empty");
      return;
    }
    setSaving(true);
    try {
      const body = {
        classSectionId: classSectionId.trim(),
        periods: periods.map((p) => String(p || "").trim()),
        schedule: scheduleMapToArray(schedule, periods.length),
      };

      const res = await fetch(`${API_BASE_URL}/timetables`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.message || "Failed to save timetable");
      if (payload?.item?.id) {
        setTimetables((prev) => {
          const next = prev.filter((t) => t.id !== payload.item.id && t.classLabel !== payload.item.classLabel);
          next.push(payload.item as TimetableItem);
          next.sort((a, b) => (a.classLabel || "").localeCompare(b.classLabel || ""));
          return next;
        });
      }
      setEditorVisible(false);
      setIsCreating(false);
      setClassSectionId("");
      setOpenedTimetableId("");
      toast.success("Timetable saved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save timetable");
    } finally {
      setSaving(false);
    }
  };

  const deleteTimetable = async (item: TimetableItem) => {
    setDeletingId(item.id);
    try {
      const res = await fetch(`${API_BASE_URL}/timetables/${encodeURIComponent(item.id)}`, {
        method: "DELETE",
        headers: { ...authHeaders() },
        credentials: "include",
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload?.message || "Failed to delete timetable");
      setTimetables((prev) => prev.filter((t) => t.id !== item.id));
      if (classSectionId && item.classSectionId === classSectionId) {
        setEditorVisible(false);
        setIsCreating(false);
        setClassSectionId("");
        setOpenedTimetableId("");
      }
      setDeleteOpen(false);
      setPendingDelete(null);
      toast.success("Timetable deleted");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete timetable");
    } finally {
      setDeletingId("");
    }
  };

  const openSavedTimetable = async (t: TimetableItem) => {
    if (!t.classSectionId) return;
    if (editorVisible && !isCreating && openedTimetableId === t.id) {
      setEditorVisible(false);
      setOpenedTimetableId("");
      setClassSectionId("");
      return;
    }
    setIsCreating(false);
    setEditorVisible(true);
    setOpenedTimetableId(t.id);
    setClassSectionId(t.classSectionId);
    await loadTimetableForClass(t.classSectionId);
  };

  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader
        title="Timetable"
        subtitle="View and manage class timetables"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Academics" }, { label: "Timetable" }]}
        actions={
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" onClick={createNewTimetable} disabled={loading}>
              <Plus className="h-4 w-4 mr-2" />
              Create
            </Button>
            <Button variant="outline" onClick={() => window.print()} disabled={loading}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
          </div>
        }
      />

      {isCreating && (
        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="flex gap-2 flex-wrap items-center">
              <Select
                value={classSectionId}
                onValueChange={(value) => {
                  openEditorForClass(value);
                }}
                disabled={loading}
              >
                <SelectTrigger className="w-[220px]">
                  <SelectValue placeholder="Select class to create timetable" />
                </SelectTrigger>
                <SelectContent>
                  {creatableClassOptions.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => { setIsCreating(false); setEditorVisible(false); setClassSectionId(""); }}>
                Cancel
              </Button>
            </div>

            {editorVisible && (
              <>
                <div className="flex gap-2 flex-wrap">
                  <Button variant="outline" onClick={addSlot} disabled={loading || !classSectionId}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Slot
                  </Button>
                  <Button
                    variant="outline"
                    onClick={removeLastSlot}
                    disabled={loading || !classSectionId || periods.length <= 1}
                  >
                    <Minus className="h-4 w-4 mr-2" />
                    Remove Slot
                  </Button>
                  <Button onClick={saveTimetable} disabled={loading || saving || !classSectionId}>
                    <Save className="h-4 w-4 mr-2" />
                    {saving ? "Saving..." : "Save"}
                  </Button>
                </div>

                <div className="overflow-x-auto rounded-md border">
                  <table className="w-full table-fixed text-xs md:text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="w-[88px] md:w-[110px] p-2 text-left font-medium">Day / Period</th>
                        {periods.map((p, i) => (
                          <th key={i} className="p-1.5 md:p-2 text-center font-medium text-[10px] md:text-xs">
                            <Input
                              value={p}
                              onChange={(e) => updatePeriod(i, e.target.value)}
                              className="h-7 md:h-8 text-[10px] md:text-xs text-center px-1"
                            />
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {days.map((day) => (
                        <tr key={day} className="border-b">
                          <td className="p-2 md:p-3 font-medium">{day}</td>
                          {Array.from({ length: periods.length }).map((_, i) => {
                            const value = schedule[day]?.[i] || "";
                            const color = value ? subjectColors[value] || "bg-muted" : "bg-transparent";
                            return (
                              <td key={i} className="p-1.5 md:p-2 text-center">
                                <Select
                                  value={value || "__empty__"}
                                  onValueChange={(v) => updateCell(day, i, v === "__empty__" ? "" : v)}
                                >
                                  <SelectTrigger className={`h-7 md:h-8 text-[10px] md:text-xs px-1 md:px-2 ${color}`}>
                                    <SelectValue placeholder="-" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {cellOptions.map((opt) => (
                                      <SelectItem key={opt} value={opt}>
                                        {opt === "__empty__" ? "—" : opt}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-4">
          <div className="text-sm font-semibold mb-3">Saved timetables</div>
          {loading ? (
            <div className="text-sm text-muted-foreground">Loading…</div>
          ) : timetables.length === 0 ? (
            <div className="text-sm text-muted-foreground">No timetables saved yet.</div>
          ) : (
            <>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {timetables.map((t) => (
                  <div key={t.id}>
                    <button
                      type="button"
                      onClick={() => openSavedTimetable(t)}
                      className="rounded-md border px-3 py-2 text-sm w-full text-left hover:bg-muted transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-left">
                          <div className="font-medium">{savedTimetableLabel(t)}</div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPendingDelete(t);
                            setDeleteOpen(true);
                          }}
                          disabled={deletingId === t.id}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </button>
                  </div>
                ))}
              </div>

              {editorVisible && !isCreating && openedTimetableId && (
                <div className="mt-4 rounded-md border p-3 bg-card">
                <div className="flex gap-2 flex-wrap mb-3">
                  <Button variant="outline" onClick={addSlot} disabled={loading || !classSectionId}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Slot
                  </Button>
                  <Button
                    variant="outline"
                    onClick={removeLastSlot}
                    disabled={loading || !classSectionId || periods.length <= 1}
                  >
                    <Minus className="h-4 w-4 mr-2" />
                    Remove Slot
                  </Button>
                  <Button onClick={saveTimetable} disabled={loading || saving || !classSectionId}>
                    <Save className="h-4 w-4 mr-2" />
                    {saving ? "Saving..." : "Save"}
                  </Button>
                </div>

                <div className="overflow-x-auto rounded-md border">
                  <table className="w-full table-fixed text-xs md:text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="w-[88px] md:w-[110px] p-2 text-left font-medium">Day / Period</th>
                        {periods.map((p, i) => (
                          <th key={i} className="p-1.5 md:p-2 text-center font-medium text-[10px] md:text-xs">
                            <Input
                              value={p}
                              onChange={(e) => updatePeriod(i, e.target.value)}
                              className="h-7 md:h-8 text-[10px] md:text-xs text-center px-1"
                            />
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {days.map((day) => (
                        <tr key={day} className="border-b">
                          <td className="p-2 md:p-3 font-medium">{day}</td>
                          {Array.from({ length: periods.length }).map((_, i) => {
                            const value = schedule[day]?.[i] || "";
                            const color = value ? subjectColors[value] || "bg-muted" : "bg-transparent";
                            return (
                              <td key={i} className="p-1.5 md:p-2 text-center">
                                <Select
                                  value={value || "__empty__"}
                                  onValueChange={(v) => updateCell(day, i, v === "__empty__" ? "" : v)}
                                >
                                  <SelectTrigger className={`h-7 md:h-8 text-[10px] md:text-xs px-1 md:px-2 ${color}`}>
                                    <SelectValue placeholder="-" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {cellOptions.map((opt) => (
                                      <SelectItem key={opt} value={opt}>
                                        {opt === "__empty__" ? "—" : opt}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={(open) => {
          setDeleteOpen(open);
          if (!open) setPendingDelete(null);
        }}
        title="Delete timetable?"
        description={
          pendingDelete
            ? `Are you sure you want to delete timetable for ${pendingDelete.classLabel}?`
            : ""
        }
        confirmLabel={deletingId ? "Deleting..." : "Delete"}
        onConfirm={() => (pendingDelete ? deleteTimetable(pendingDelete) : Promise.resolve())}
      />
    </div>
  );
}
