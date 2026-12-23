import type { ReactNode } from "react";
import { Link } from "wouter";
import { Monitor, Moon, Sun } from "lucide-react";
import { Page } from "@/components/Page";
import { Button } from "@/components/ui/button";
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
        title: `Downloaded ${everything.length} saves.`,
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
    <Page title="Settings">
      <div className="border-t border-rule-strong">
        <Part title="Look" note="Auto follows your computer or phone.">
          <div role="radiogroup" aria-label="Look" className="flex flex-wrap gap-3">
            {LOOKS.map(({ value, label, Icon }) => (
              <label
                key={value}
                className="flex min-h-11 cursor-pointer items-center gap-2 border border-field px-4 text-[15px] font-medium transition-colors hover:border-foreground has-[:checked]:border-foreground has-[:checked]:bg-foreground has-[:checked]:text-background has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[3px] has-[:focus-visible]:outline-foreground"
              >
                <input type="radio" name="theme" value={value} checked={choice === value} onChange={() => setChoice(value)} className="sr-only" data-testid={`radio-theme-${value}`} />
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </label>
            ))}
          </div>
        </Part>
        <Part title="Take it with you" note={`One file with everything you saved, ${items.length} so far, apart from pictures.`}>
          <Button variant="outline" onClick={handleExport} data-testid="button-export">
            Download everything
          </Button>
        </Part>
        <Part title="Start over" note="Deletes everything you saved, and what Claude wrote about it. It can’t be undone.">
          <Button variant="destructive" onClick={handleClearAll} disabled={!items.length} data-testid="button-clear-all">
            Delete everything
          </Button>
        </Part>
        <Part title="Privacy" note="What Orchard keeps, and who sees it.">
          <Link href="/privacy" className="link inline-flex min-h-11 items-center">
            Read it
          </Link>
        </Part>
      </div>
    </Page>
  );
}

function Part({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="grid items-start gap-x-12 gap-y-4 border-b border-rule py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <div>
        <h2 className="subtitle">{title}</h2>
        <p className="mt-1.5 max-w-[30em] text-[16px] text-quiet">{note}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}
