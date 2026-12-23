import { ItemsReady } from "@/components/ItemsReady";
import { Page } from "@/components/Page";
import { SearchInterface } from "@/components/SearchInterface";

export default function SearchPage() {
  return (
    <Page title="Search">
      <ItemsReady>
        <SearchInterface />
      </ItemsReady>
    </Page>
  );
}
