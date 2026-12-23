import { ItemsReady } from "@/components/ItemsReady";
import { Page } from "@/components/Page";
import { CollectionsView } from "@/components/CollectionsView";

export default function CollectionsPage() {
  return (
    <Page title="Collections" note="Claude sorts what you save by what it is about.">
      <ItemsReady>
        <CollectionsView />
      </ItemsReady>
    </Page>
  );
}
