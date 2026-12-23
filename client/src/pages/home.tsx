import { useState } from "react";
import { ItemsReady } from "@/components/ItemsReady";
import { Page, Pick } from "@/components/Page";
import { Button } from "@/components/ui/button";
import { SavedGrid } from "@/components/SavedItemCard";
import { KINDS, kindOf } from "@/lib/kinds";
import { useEden } from "@/lib/store";

const SHOWN = 24;

export default function HomePage() {
  const { items, itemsLoaded, selectedKind, setSelectedKind, setIsCapturing } = useEden();
  const [all, setAll] = useState(false);

  if (!itemsLoaded) return <Page title="Library"><ItemsReady>{null}</ItemsReady></Page>;
  if (items.length === 0) {
    return (
      <Page title="Nothing saved yet." note="Paste a link to anything, or drop a screenshot here. It waits until you have time.">
        <Button size="lg" onClick={() => setIsCapturing(true)} data-testid="button-empty-capture">
          Save something
        </Button>
      </Page>
    );
  }

  const unread = items.filter((item) => !item.isRead).length;
  const kinds = KINDS.filter(({ kind }) => items.some((item) => kindOf(item) === kind));
  const picked = kinds.some(({ kind }) => kind === selectedKind) ? selectedKind : null;
  const some = picked ? items.filter((item) => kindOf(item) === picked) : items;
  const shown = all ? some : some.slice(0, SHOWN);

  return (
    <Page
      title="Library"
      note={`${items.length} saved${unread === items.length ? "" : `, ${unread} to read`}`}
      actions={
        kinds.length > 1 && (
          <Pick
            label="Show"
            options={[{ value: null, label: "All" }, ...kinds.map(({ kind, label }) => ({ value: kind, label }))]}
            picked={(kind) => picked === kind}
            onPick={setSelectedKind}
          />
        )
      }
    >
      <SavedGrid items={shown} />
      {shown.length < some.length && (
        <Button variant="outline" className="mt-10" onClick={() => setAll(true)}>
          Show all {some.length}
        </Button>
      )}
    </Page>
  );
}
