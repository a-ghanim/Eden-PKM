import { motion } from "framer-motion";
import { Monitor, Moon, Sun, Trash2, Download, Upload } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useTheme, type Choice } from "@/components/ThemeProvider";
import { useEden } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

const LOOKS: { value: Choice; label: string; Icon: typeof Sun }[] = [
  { value: "system", label: "Auto", Icon: Monitor },
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
];

export default function SettingsPage() {
  const { choice, setChoice } = useTheme();
  const { items, setItems } = useEden();
  const { toast } = useToast();

  // The library list holds no article text; the export asks for the saves whole.
  const handleExport = async () => {
    try {
      const res = await fetch("/api/items/export", { credentials: "include" });
      if (!res.ok) throw new Error(String(res.status));
      const everything: unknown[] = await res.json();
      const data = JSON.stringify(everything, null, 2);
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `orchard-export-${new Date().toISOString().split("T")[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast({
        title: "Exported successfully",
        description: `${everything.length} items exported to JSON file.`,
      });
    } catch {
      toast({ variant: "destructive", title: "Couldn't export your saves.", description: "Try again in a moment." });
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm("Delete everything you saved? This cannot be undone.")) return;
    try {
      await apiRequest("DELETE", "/api/items");
      queryClient.removeQueries({ queryKey: ["/api/items"] });
      setItems([]);
      toast({ title: "Everything you saved is deleted." });
    } catch {
      toast({ variant: "destructive", title: "Couldn't delete your saves.", description: "Try again in a moment." });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-2xl"
    >
      <div>
        <h1 className="font-serif text-display-xs mb-2">Settings</h1>
        <p className="text-muted-foreground">
          Customize your Orchard experience
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Customize how Orchard looks</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-2">
            {LOOKS.map(({ value, label, Icon }) => (
              <label
                key={value}
                className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${choice === value ? "border-foreground bg-muted" : "border-input text-muted-foreground hover:text-foreground"}`}
              >
                <input type="radio" name="theme" value={value} checked={choice === value} onChange={() => setChoice(value)} className="sr-only" data-testid={`radio-theme-${value}`} />
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </label>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">Auto follows your computer or phone.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data Management</CardTitle>
          <CardDescription>Export or manage your saved content</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Download className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Export Data</p>
                <p className="text-sm text-muted-foreground">
                  Download all {items.length} saved items as JSON
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={handleExport} data-testid="button-export">
              Export
            </Button>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Trash2 className="w-5 h-5 text-destructive-text" />
              <div>
                <p className="font-medium text-destructive-text">Clear All Data</p>
                <p className="text-sm text-muted-foreground">
                  Permanently delete all saved content
                </p>
              </div>
            </div>
            <Button variant="destructive" onClick={handleClearAll} data-testid="button-clear-all">
              Clear All
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About Orchard</CardTitle>
          <CardDescription>Your intelligent second brain</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p className="text-muted-foreground">
              Orchard is a personal knowledge management system that uses AI to automatically
              organize, connect, and surface your saved content when you need it most.
            </p>
            <p className="text-muted-foreground">
              Built with love for people drowning in tabs and bookmarks.
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
