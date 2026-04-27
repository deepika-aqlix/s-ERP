import { useEffect, useState } from "react";
import { PageHeader } from "@/components/erp/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { authHeaders } from "@/lib/auth";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://127.0.0.1:4000";

const masterTypes = [
  "Fee Types",
  "Classes",
  "Departments",
  "Designations",
  "Categories",
  "Document Types",
  "Payment Modes",
  "Holiday Types",
] as const;

type MasterType = (typeof masterTypes)[number];

type MasterItem = {
  id: string;
  type: MasterType;
  name: string;
  isActive: boolean;
};

type MastersResponse = {
  masters: Record<MasterType, MasterItem[]>;
};

export default function MasterSetup() {
  const [tab, setTab] = useState<MasterType>("Fee Types");
  const [newName, setNewName] = useState("");
  const [masters, setMasters] = useState<Record<MasterType, MasterItem[]>>({
    "Fee Types": [],
    Classes: [],
    Departments: [],
    Designations: [],
    Categories: [],
    "Document Types": [],
    "Payment Modes": [],
    "Holiday Types": [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editItem, setEditItem] = useState<MasterItem | null>(null);
  const [editName, setEditName] = useState("");
  const [deleteItemState, setDeleteItemState] = useState<MasterItem | null>(null);

  const fetchMasters = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/masters`, {
        headers: {
          ...authHeaders(),
        },
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to load masters");

      const payload = (await response.json()) as MastersResponse;
      setMasters(payload.masters);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load masters");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMasters();
  }, []);

  const addItem = async () => {
    const name = newName.trim();
    if (!name) return;
    setSaving(true);

    try {
      const response = await fetch(`${API_BASE_URL}/masters/${encodeURIComponent(tab)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        credentials: "include",
        body: JSON.stringify({ name }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message || "Failed to add master");

      setMasters((prev) => ({
        ...prev,
        [tab]: [...(prev[tab] || []), payload.item].sort((a, b) =>
          a.name.localeCompare(b.name)
        ),
      }));
      setNewName("");
      toast.success(`${tab.slice(0, -1)} added`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to add master");
    } finally {
      setSaving(false);
    }
  };

  const renameItem = async (item: MasterItem) => {
    const nextName = editName.trim();
    if (!nextName || nextName === item.name) return;
    setSaving(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/masters/${encodeURIComponent(tab)}/${encodeURIComponent(item.id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
          },
          credentials: "include",
          body: JSON.stringify({ name: nextName }),
        }
      );
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message || "Failed to update master");

      setMasters((prev) => ({
        ...prev,
        [tab]: (prev[tab] || [])
          .map((entry) => (entry.id === item.id ? payload.item : entry))
          .sort((a, b) => a.name.localeCompare(b.name)),
      }));
      toast.success(`${tab.slice(0, -1)} updated`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update master");
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (item: MasterItem) => {
    setSaving(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/masters/${encodeURIComponent(tab)}/${encodeURIComponent(item.id)}`,
        {
          method: "DELETE",
          headers: {
            ...authHeaders(),
          },
          credentials: "include",
        }
      );
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message || "Failed to delete master");

      setMasters((prev) => ({
        ...prev,
        [tab]: (prev[tab] || []).filter((entry) => entry.id !== item.id),
      }));
      toast.success(`${tab.slice(0, -1)} deleted`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete master");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Master Setup" subtitle="Configure system masters and lookups"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Settings" }, { label: "Masters" }]}
      />
      <Tabs value={tab} onValueChange={(value) => setTab(value as MasterType)}>
        <TabsList className="flex-wrap h-auto gap-1">
          {masterTypes.map((key) => (
            <TabsTrigger key={key} value={key} className="text-xs">
              {key}
            </TabsTrigger>
          ))}
        </TabsList>
        {masterTypes.map((key) => {
          const tabItems = masters[key] || [];
          return (
          <TabsContent key={key} value={key}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">{key}</CardTitle>
                <div className="flex items-center gap-2">
                  <Input
                    value={key === tab ? newName : ""}
                    onChange={(event) => {
                      if (key === tab) setNewName(event.target.value);
                    }}
                    placeholder={`Add ${key.slice(0, -1)}`}
                    className="h-9 w-56"
                    disabled={loading || saving || key !== tab}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && key === tab) addItem();
                    }}
                  />
                  <Button size="sm" onClick={addItem} disabled={loading || saving || key !== tab}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <p className="text-sm text-muted-foreground py-4">Loading master data...</p>
                ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>#</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tabItems.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center text-muted-foreground py-6">
                          No records found for {key}
                        </TableCell>
                      </TableRow>
                    ) : (
                    tabItems.map((item, i) => (
                      <TableRow key={item.id}>
                        <TableCell>{i + 1}</TableCell>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => {
                              setEditItem(item);
                              setEditName(item.name);
                            }}
                            disabled={saving}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => setDeleteItemState(item)}
                            disabled={saving}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                    )}
                  </TableBody>
                </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          );
        })}
      </Tabs>

      <Dialog
        open={!!editItem}
        onOpenChange={(open) => {
          if (!open) {
            setEditItem(null);
            setEditName("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename {tab.slice(0, -1)}</DialogTitle>
            <DialogDescription>Update the name and save changes.</DialogDescription>
          </DialogHeader>
          <Input
            value={editName}
            onChange={(event) => setEditName(event.target.value)}
            placeholder={`Enter ${tab.slice(0, -1)} name`}
            onKeyDown={(event) => {
              if (event.key === "Enter" && editItem && !saving) {
                renameItem(editItem).then(() => {
                  setEditItem(null);
                  setEditName("");
                });
              }
            }}
            disabled={saving}
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setEditItem(null);
                setEditName("");
              }}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!editItem) return;
                renameItem(editItem).then(() => {
                  setEditItem(null);
                  setEditName("");
                });
              }}
              disabled={saving || !editName.trim()}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!deleteItemState}
        onOpenChange={(open) => {
          if (!open) setDeleteItemState(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {tab.slice(0, -1)}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{deleteItemState?.name}" from {tab}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(event) => {
                event.preventDefault();
                if (!deleteItemState) return;
                deleteItem(deleteItemState).then(() => setDeleteItemState(null));
              }}
              disabled={saving}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
