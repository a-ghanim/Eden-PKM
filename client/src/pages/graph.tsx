import { ItemsReady } from "@/components/ItemsReady";
import { Page } from "@/components/Page";
import { Graph } from "@/components/graph/Graph";

export default function GraphPage() {
  return (
    <Page title="Graph" note="Each dot is something you saved. Press one to see it. What belongs together gathers into a world.">
      <ItemsReady>
        <Graph />
      </ItemsReady>
    </Page>
  );
}
