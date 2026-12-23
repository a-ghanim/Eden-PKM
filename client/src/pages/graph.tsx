import { KnowledgeGraph } from "@/components/KnowledgeGraph";

export default function GraphPage() {
  return (
    <div className="mx-auto w-full max-w-[1720px] px-5 pb-16 pt-10 md:px-[clamp(32px,4vw,88px)] md:pt-14">
      <KnowledgeGraph />
    </div>
  );
}
