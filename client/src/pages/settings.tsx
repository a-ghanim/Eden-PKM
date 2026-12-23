import { useState, type ReactNode } from "react";
import { Link } from "wouter";
import { Page, Pick } from "@/components/Page";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useTheme, type Choice } from "@/components/ThemeProvider";
import { useEden } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

const LOOKS: { value: Choice; label: string }[] = [
  { value: "system", label: "Auto" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export default function SettingsPage() {
  const { choice, setChoice } = useTheme();
  const { items, setItems, itemsLoaded } = useEden();
  const { toast } = useToast();
  const [asking, setAsking] = useState(false);
  const [deleting, setDeleting] = useState<"no" | "now" | "failed">("no");
  const all = items.length === 1 ? "your one save" : `all ${items.length} saves`;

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
    setDeleting("now");
    try {
      await apiRequest("DELETE", "/api/items");
      queryClient.removeQueries({ queryKey: ["/api/items"] });
      setItems([]);
      setDeleting("no");
      setAsking(false);
      toast({ title: "Everything you saved is deleted." });
    } catch {
      setDeleting("failed");
    }
  };

  return (
    <Page title="Settings">
      <div className="border-t border-rule-strong">
        <Part title="Look" note="Auto follows your computer or phone.">
          <Pick label="Look" options={LOOKS} picked={(look) => choice === look} onPick={setChoice} />
        </Part>
        <Part title="Take it with you" note={`One file with everything you saved${itemsLoaded ? `, ${items.length} so far` : ""}, apart from pictures.`}>
          <Button variant="outline" onClick={handleExport} data-testid="button-export">
            Download everything
          </Button>
        </Part>
        <Part title="Start over" note="Deletes everything you saved, and what Claude wrote about it. It can’t be undone.">
          <Button variant="destructive" onClick={() => setAsking(true)} disabled={!items.length} data-testid="button-clear-all">
            Delete everything
          </Button>
        </Part>
        <Part title="Privacy" note="What Orchard keeps, and who sees it.">
          <Link href="/privacy" className="link inline-flex min-h-11 items-center">
            Read it
          </Link>
        </Part>
      </div>
      <Dialog
        open={asking}
        onOpenChange={(open) => {
          if (deleting === "now") return;
          setAsking(open);
          setDeleting("no");
        }}
      >
        <DialogContent className="gap-6">
          <DialogHeader>
            <DialogTitle>Delete {all}?</DialogTitle>
            <DialogDescription>What you kept and what Claude wrote go too. It can’t be undone.</DialogDescription>
          </DialogHeader>
          {deleting === "failed" && (
            <p role="alert" className="text-[15px] text-danger">
              Nothing was deleted: Orchard couldn’t be reached. Try again in a moment.
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => {
                setAsking(false);
                setDeleting("no");
              }} disabled={deleting === "now"}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleClearAll} disabled={deleting === "now"} data-testid="button-clear-all-confirm">
              {deleting === "now" ? "Deleting…" : `Delete ${all}`}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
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
