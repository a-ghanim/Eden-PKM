import { useEffect, useRef, useMemo, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, Globe, ZoomIn, ZoomOut, Maximize2, Filter, X, Tag, Globe2, Lightbulb, ChevronDown, Check, Minus, Search } from "lucide-react";
import * as d3 from "d3";
import { useLocation } from "wouter";
import { openReader } from "@/lib/nav";
import { useEden } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { ItemSummary } from "@shared/schema";

type FilterMode = "neutral" | "include" | "exclude";

interface FilterState {
  [key: string]: FilterMode;
}

interface GraphNode extends d3.SimulationNodeDatum {
  id: string;
  item: ItemSummary;
  color: string;
  size: number;
}

interface GraphLink extends d3.SimulationLinkDatum<GraphNode> {
  source: string | GraphNode;
  target: string | GraphNode;
  strength: number;
}

const LINES = { background: "var(--paper)", linkStroke: "var(--grey)", labelText: "var(--grey)", hoverStroke: "var(--ink1)" };

/** One ink for every dot: a colour here meant only "the first tag". */
const getTagColor = (_tag: string) => "var(--ink1)";

// Filter chip component - defined outside to prevent hook issues
function FilterChip({ label, mode, onClick, color }: { label: string; mode: FilterMode; onClick: () => void; color?: string }) {
  const getModeStyles = () => {
    if (mode === "include") {
      return "bg-foreground border-foreground text-background";
    }
    if (mode === "exclude") {
      return "border-field text-quiet line-through";
    }
    return "bg-shade/50 border-rule text-quiet hover:bg-shade hover:border-rule";
  };
  
  const getModeIcon = () => {
    if (mode === "include") return <Check className="w-3 h-3" />;
    if (mode === "exclude") return <X className="w-3 h-3" />;
    return null;
  };

  return (
    <button
      onClick={onClick}
      aria-label={mode === "neutral" ? label : `${label}, ${mode === "include" ? "included" : "excluded"}`}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[13px] font-medium border transition-all duration-200 ${getModeStyles()}`}
      data-testid={`filter-chip-${label}`}
    >
      {color && mode === "neutral" && (
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
      )}
      {getModeIcon()}
      <span className="truncate max-w-[120px]">{label}</span>
    </button>
  );
}

export function KnowledgeGraph() {
  const { items } = useEden();
  const [, setLocation] = useLocation();
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredNode, setHoveredNode] = useState<ItemSummary | null>(null);
  const [hoveredPosition, setHoveredPosition] = useState({ x: 0, y: 0 });
  const [transform, setTransform] = useState<d3.ZoomTransform>(d3.zoomIdentity);
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilterTab, setActiveFilterTab] = useState<"tags" | "domains" | "concepts">("tags");
  const [filterSearch, setFilterSearch] = useState("");
  
  // Filter states
  const [tagFilters, setTagFilters] = useState<FilterState>({});
  const [domainFilters, setDomainFilters] = useState<FilterState>({});
  const [conceptFilters, setConceptFilters] = useState<FilterState>({});
  
  const colors = LINES;

  // Extract unique values from items
  const allTags = useMemo(() => [...new Set(items.flatMap(item => item.tags))].sort(), [items]);
  const allDomains = useMemo(() => [...new Set(items.map(item => item.domain))].sort(), [items]);
  const allConcepts = useMemo(() => [...new Set(items.flatMap(item => item.concepts || []))].sort(), [items]);
  
  // Filtered lists based on search
  const searchLower = filterSearch.toLowerCase();
  const filteredTags = useMemo(() => 
    filterSearch ? allTags.filter(tag => tag.toLowerCase().includes(searchLower)) : allTags,
    [allTags, filterSearch, searchLower]
  );
  const filteredDomains = useMemo(() => 
    filterSearch ? allDomains.filter(domain => domain.toLowerCase().includes(searchLower)) : allDomains,
    [allDomains, filterSearch, searchLower]
  );
  const filteredConcepts = useMemo(() => 
    filterSearch ? allConcepts.filter(concept => concept.toLowerCase().includes(searchLower)) : allConcepts,
    [allConcepts, filterSearch, searchLower]
  );
  
  // Cycle filter mode: neutral -> include -> exclude -> neutral
  const cycleFilterMode = useCallback((
    key: string,
    filters: FilterState,
    setFilters: React.Dispatch<React.SetStateAction<FilterState>>
  ) => {
    const current = filters[key] || "neutral";
    const next: FilterMode = current === "neutral" ? "include" : current === "include" ? "exclude" : "neutral";
    setFilters(prev => {
      if (next === "neutral") {
        const { [key]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [key]: next };
    });
  }, []);
  
  // Clear all filters
  const clearAllFilters = useCallback(() => {
    setTagFilters({});
    setDomainFilters({});
    setConceptFilters({});
  }, []);
  
  // Count active filters
  const activeFilterCount = useMemo(() => {
    return Object.values(tagFilters).filter(v => v !== "neutral").length +
           Object.values(domainFilters).filter(v => v !== "neutral").length +
           Object.values(conceptFilters).filter(v => v !== "neutral").length;
  }, [tagFilters, domainFilters, conceptFilters]);
  
  // Filter items based on current filters
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      // Check tag filters
      const includedTags = Object.entries(tagFilters).filter(([_, mode]) => mode === "include").map(([tag]) => tag);
      const excludedTags = Object.entries(tagFilters).filter(([_, mode]) => mode === "exclude").map(([tag]) => tag);
      
      if (includedTags.length > 0 && !includedTags.some(tag => item.tags.includes(tag))) return false;
      if (excludedTags.some(tag => item.tags.includes(tag))) return false;
      
      // Check domain filters
      const includedDomains = Object.entries(domainFilters).filter(([_, mode]) => mode === "include").map(([d]) => d);
      const excludedDomains = Object.entries(domainFilters).filter(([_, mode]) => mode === "exclude").map(([d]) => d);
      
      if (includedDomains.length > 0 && !includedDomains.includes(item.domain)) return false;
      if (excludedDomains.includes(item.domain)) return false;
      
      // Check concept filters
      const itemConcepts = item.concepts || [];
      const includedConcepts = Object.entries(conceptFilters).filter(([_, mode]) => mode === "include").map(([c]) => c);
      const excludedConcepts = Object.entries(conceptFilters).filter(([_, mode]) => mode === "exclude").map(([c]) => c);
      
      if (includedConcepts.length > 0 && !includedConcepts.some(concept => itemConcepts.includes(concept))) return false;
      if (excludedConcepts.some(concept => itemConcepts.includes(concept))) return false;
      
      return true;
    });
  }, [items, tagFilters, domainFilters, conceptFilters]);

  const { nodes, links } = useMemo(() => {
    if (filteredItems.length === 0) return { nodes: [], links: [] };

    const graphNodes: GraphNode[] = filteredItems.map((item) => {
      const primaryTag = item.tags[0] || "default";
      const connectionCount = filteredItems.filter((other) =>
        other.id !== item.id && other.tags.some((t) => item.tags.includes(t))
      ).length;

      return {
        id: item.id,
        item,
        color: getTagColor(primaryTag),
        size: 6 + Math.min(connectionCount * 2, 12),
      };
    });

    const graphLinks: GraphLink[] = [];
    for (let i = 0; i < filteredItems.length; i++) {
      for (let j = i + 1; j < filteredItems.length; j++) {
        const sharedTags = filteredItems[i].tags.filter((tag) => filteredItems[j].tags.includes(tag));
        if (sharedTags.length > 0) {
          graphLinks.push({
            source: filteredItems[i].id,
            target: filteredItems[j].id,
            strength: sharedTags.length,
          });
        }
      }
    }

    return { nodes: graphNodes, links: graphLinks };
  }, [filteredItems]);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || nodes.length === 0) return;

    const svg = d3.select(svgRef.current);
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    svg.selectAll("*").remove();

    const g = svg.append("g");

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 4])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
        setTransform(event.transform);
      });

    svg.call(zoom);
    zoomRef.current = zoom;

    const simulation = d3.forceSimulation<GraphNode>(nodes)
      .force("link", d3.forceLink<GraphNode, GraphLink>(links)
        .id((d) => d.id)
        .distance(80)
        .strength((d) => 0.3 + (d.strength as number) * 0.2))
      .force("charge", d3.forceManyBody()
        .strength(-150)
        .distanceMax(300))
      .force("center", d3.forceCenter(width / 2, height / 2)
        .strength(0.1))
      .force("collide", d3.forceCollide<GraphNode>()
        .radius((d) => d.size + 20)
        .strength(0.8));

    const link = g.append("g")
      .attr("class", "links")
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke", colors.linkStroke)
      .attr("stroke-opacity", (d) => 0.3 + (d.strength as number) * 0.15)
      .attr("stroke-width", (d) => 0.5 + (d.strength as number) * 0.5);

    const drag = d3.drag<SVGGElement, GraphNode>()
      .on("start", (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on("drag", (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on("end", (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    const nodeGroup = g.append("g")
      .attr("class", "nodes")
      .selectAll<SVGGElement, GraphNode>("g")
      .data(nodes)
      .join("g")
      .attr("cursor", "pointer")
      .attr("tabindex", 0)
      .attr("role", "link")
      .attr("aria-label", (d) => d.item.title)
      .call(drag);

    nodeGroup.append("circle")
      .attr("r", (d) => d.size * 1.8)
      .attr("fill", (d) => d.color)
      .attr("opacity", 0.15);

    nodeGroup.append("circle")
      .attr("r", (d) => d.size)
      .attr("fill", (d) => d.color)
      .attr("stroke", (d) => d.color)
      .attr("stroke-width", 2)
      .attr("stroke-opacity", 0.5);

    nodeGroup.append("text")
      .text((d) => d.item.title.length > 20 ? d.item.title.substring(0, 18) + "..." : d.item.title)
      .attr("text-anchor", "middle")
      .attr("dy", (d) => d.size + 14)
      .attr("fill", colors.labelText)
      .attr("font-size", "13px")
      .attr("font-family", "var(--sans)")
      .attr("pointer-events", "none");

    nodeGroup
      .on("mouseenter", function (event, d) {
        d3.select(this).select("circle:nth-child(2)")
          .transition()
          .duration(150)
          .attr("r", d.size * 1.3)
          .attr("stroke", colors.hoverStroke)
          .attr("stroke-width", 2);

        link
          .attr("stroke-opacity", (l) => {
            const source = typeof l.source === "object" ? l.source.id : l.source;
            const target = typeof l.target === "object" ? l.target.id : l.target;
            return source === d.id || target === d.id ? 0.8 : 0.1;
          })
          .attr("stroke", (l) => {
            const source = typeof l.source === "object" ? l.source.id : l.source;
            const target = typeof l.target === "object" ? l.target.id : l.target;
            return source === d.id || target === d.id ? d.color : colors.linkStroke;
          });

        setHoveredNode(d.item);
        setHoveredPosition({ x: event.clientX, y: event.clientY });
      })
      .on("mouseleave", function (_, d) {
        d3.select(this).select("circle:nth-child(2)")
          .transition()
          .duration(150)
          .attr("r", d.size)
          .attr("stroke", d.color)
          .attr("stroke-width", 2);

        link
          .attr("stroke-opacity", (l) => 0.3 + (l.strength as number) * 0.15)
          .attr("stroke", colors.linkStroke);

        setHoveredNode(null);
      })
      .on("click", (_, d) => {
        openReader(setLocation, d.item.id);
      })
      .on("focus", function (_, d) {
        const box = this.getBoundingClientRect();
        setHoveredNode(d.item);
        setHoveredPosition({ x: box.right, y: box.top });
      })
      .on("blur", () => setHoveredNode(null))
      .on("keydown", (event: KeyboardEvent, d) => {
        if (event.key === "Enter") openReader(setLocation, d.item.id);
        if (event.key === "Escape") setHoveredNode(null);
      });

    simulation.on("tick", () => {
      link
        .attr("x1", (d) => (d.source as GraphNode).x!)
        .attr("y1", (d) => (d.source as GraphNode).y!)
        .attr("x2", (d) => (d.target as GraphNode).x!)
        .attr("y2", (d) => (d.target as GraphNode).y!);

      nodeGroup.attr("transform", (d) => `translate(${d.x},${d.y})`);
    });

    simulation.alpha(1).restart();

    return () => {
      simulation.stop();
    };
  }, [nodes, links, setLocation, colors.linkStroke, colors.labelText, colors.hoverStroke]);

  const handleZoom = (direction: "in" | "out" | "reset") => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    const zoom = zoomRef.current;
    if (!zoom) return;

    if (direction === "reset") {
      svg.transition().duration(300).call(zoom.transform, d3.zoomIdentity);
    } else {
      const scale = direction === "in" ? 1.3 : 0.7;
      svg.transition().duration(300).call(zoom.scaleBy, scale);
    }
  };

  if (items.length === 0) {
    return (
      <div>
        <h1 className="title">Graph</h1>
        <p className="mt-4 text-[17px] text-quiet">Save a few things and the lines between them show up here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="title mb-3">Graph</h1>
          <p className="text-[15px] text-quiet">
            {filteredItems.length} of {items.length} saves, {links.length} lines between them
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={showFilters ? "default" : "outline"}
            size="sm"
            aria-expanded={showFilters}
            onClick={() => setShowFilters(!showFilters)}
            className="gap-2"
            data-testid="button-toggle-filters"
          >
            <Filter className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span>({activeFilterCount})</span>
            )}
          </Button>
          <div className="flex items-center gap-1">
            <Button size="icon" variant="ghost" aria-label="Zoom out" onClick={() => handleZoom("out")} className="h-8 w-8" data-testid="button-zoom-out">
              <ZoomOut className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="ghost" aria-label="Zoom in" onClick={() => handleZoom("in")} className="h-8 w-8" data-testid="button-zoom-in">
              <ZoomIn className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="ghost" aria-label="Reset the view" onClick={() => handleZoom("reset")} className="h-8 w-8" data-testid="button-zoom-reset">
              <Maximize2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Filter Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="bg-sheet border border-rule p-4">
              {/* Filter tabs */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1 bg-shade/50 p-1">
                  <button
                    aria-pressed={activeFilterTab === "tags"}
                    onClick={() => setActiveFilterTab("tags")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-[15px] font-medium transition-all ${
                      activeFilterTab === "tags" ? "bg-background text-foreground" : "text-quiet hover:text-foreground"
                    }`}
                    data-testid="tab-tags"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    Tags
                    <span className="text-[13px]">({allTags.length})</span>
                  </button>
                  <button
                    aria-pressed={activeFilterTab === "domains"}
                    onClick={() => setActiveFilterTab("domains")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-[15px] font-medium transition-all ${
                      activeFilterTab === "domains" ? "bg-background text-foreground" : "text-quiet hover:text-foreground"
                    }`}
                    data-testid="tab-domains"
                  >
                    <Globe2 className="w-3.5 h-3.5" />
                    Domains
                    <span className="text-[13px]">({allDomains.length})</span>
                  </button>
                  <button
                    aria-pressed={activeFilterTab === "concepts"}
                    onClick={() => setActiveFilterTab("concepts")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-[15px] font-medium transition-all ${
                      activeFilterTab === "concepts" ? "bg-background text-foreground" : "text-quiet hover:text-foreground"
                    }`}
                    data-testid="tab-concepts"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    Concepts
                    <span className="text-[13px]">({allConcepts.length})</span>
                  </button>
                </div>
                {activeFilterCount > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearAllFilters} className="text-quiet" data-testid="button-clear-filters">
                    <X className="w-3.5 h-3.5 mr-1" />
                    Clear all
                  </Button>
                )}
              </div>
              
              {/* Search input */}
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-quiet" />
                <input
                  type="text"
                  placeholder={`Search ${activeFilterTab}...`}
                  aria-label={`Search ${activeFilterTab}`}
                  value={filterSearch}
                  onChange={(e) => setFilterSearch(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 bg-shade/50 border border-field text-[15px] placeholder:text-quiet transition-all"
                  data-testid="input-filter-search"
                />
                {filterSearch && (
                  <button
                    aria-label="Clear search"
                    onClick={() => setFilterSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-quiet hover:text-foreground transition-colors"
                    data-testid="button-clear-search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              <p className="mb-3 text-[14px] text-quiet">Press once to show only these, twice to leave them out.</p>

              {/* Filter chips */}
              <div className="max-h-[140px] overflow-y-auto">
                <div className="flex flex-wrap gap-2">
                  {activeFilterTab === "tags" && filteredTags.map(tag => (
                    <FilterChip
                      key={tag}
                      label={tag}
                      mode={tagFilters[tag] || "neutral"}
                      onClick={() => cycleFilterMode(tag, tagFilters, setTagFilters)}
                      color={getTagColor(tag)}
                    />
                  ))}
                  {activeFilterTab === "tags" && filteredTags.length === 0 && (
                    <span className="text-[15px] text-quiet py-2">No tags matching "{filterSearch}"</span>
                  )}
                  {activeFilterTab === "domains" && filteredDomains.map(domain => (
                    <FilterChip
                      key={domain}
                      label={domain}
                      mode={domainFilters[domain] || "neutral"}
                      onClick={() => cycleFilterMode(domain, domainFilters, setDomainFilters)}
                    />
                  ))}
                  {activeFilterTab === "domains" && filteredDomains.length === 0 && (
                    <span className="text-[15px] text-quiet py-2">No domains matching "{filterSearch}"</span>
                  )}
                  {activeFilterTab === "concepts" && filteredConcepts.map(concept => (
                    <FilterChip
                      key={concept}
                      label={concept}
                      mode={conceptFilters[concept] || "neutral"}
                      onClick={() => cycleFilterMode(concept, conceptFilters, setConceptFilters)}
                    />
                  ))}
                  {activeFilterTab === "concepts" && filteredConcepts.length === 0 && (
                    <span className="text-[15px] text-quiet py-2">No concepts matching "{filterSearch}"</span>
                  )}
                </div>
              </div>

              {/* Active filters summary */}
              {activeFilterCount > 0 && (
                <div className="mt-4 pt-3 border-t border-rule">
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(tagFilters).filter(([_, mode]) => mode !== "neutral").map(([tag, mode]) => (
                      <Badge
                        key={`active-tag-${tag}`}
                        className={`${mode === "include" ? "border-foreground text-foreground" : "border-field text-quiet line-through"}`}
                      >
                        <Tag className="w-3 h-3 mr-1" />
                        {mode === "include" ? "+" : "−"}{tag}
                        <button
                          aria-label={`Change the filter ${tag}`}
                          onClick={() => cycleFilterMode(tag, tagFilters, setTagFilters)}
                          className="ml-1 -my-1 -mr-1.5 grid h-6 w-6 place-items-center"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                    {Object.entries(domainFilters).filter(([_, mode]) => mode !== "neutral").map(([domain, mode]) => (
                      <Badge
                        key={`active-domain-${domain}`}
                        className={`${mode === "include" ? "border-foreground text-foreground" : "border-field text-quiet line-through"}`}
                      >
                        <Globe2 className="w-3 h-3 mr-1" />
                        {mode === "include" ? "+" : "−"}{domain}
                        <button
                          aria-label={`Change the filter ${domain}`}
                          onClick={() => cycleFilterMode(domain, domainFilters, setDomainFilters)}
                          className="ml-1 -my-1 -mr-1.5 grid h-6 w-6 place-items-center"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                    {Object.entries(conceptFilters).filter(([_, mode]) => mode !== "neutral").map(([concept, mode]) => (
                      <Badge
                        key={`active-concept-${concept}`}
                        className={`${mode === "include" ? "border-foreground text-foreground" : "border-field text-quiet line-through"}`}
                      >
                        <Lightbulb className="w-3 h-3 mr-1" />
                        {mode === "include" ? "+" : "−"}{concept}
                        <button
                          aria-label={`Change the filter ${concept}`}
                          onClick={() => cycleFilterMode(concept, conceptFilters, setConceptFilters)}
                          className="ml-1 -my-1 -mr-1.5 grid h-6 w-6 place-items-center"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        ref={containerRef}
        className="relative h-[600px] overflow-hidden border border-rule"
        style={{ backgroundColor: colors.background }}
      >
        <svg
          ref={svgRef}
          className="absolute inset-0 w-full h-full"
          style={{ cursor: "grab" }}
          role="group"
          aria-label="Saved articles. Lines join articles that share a tag."
        />

        {/* Zoom level indicator */}
        <div className="absolute bottom-4 right-4 bg-background border border-rule-strong px-3 py-1.5">
          <span className="text-[13px] text-quiet">
            {Math.round(transform.k * 100)}%
          </span>
        </div>
        
        {/* Filter status overlay */}
        {activeFilterCount > 0 && (
          <div className="absolute top-4 left-4 bg-background border border-rule-strong px-3 py-2">
            <span className="text-[13px] text-quiet">
              Showing {filteredItems.length} of {items.length} items
            </span>
          </div>
        )}
      </div>

      <AnimatePresence>
        {hoveredNode && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="fixed z-50 bg-background border border-rule-strong p-4 w-80"
            style={{
              left: Math.min(hoveredPosition.x + 20, window.innerWidth - 340),
              top: Math.min(hoveredPosition.y - 20, window.innerHeight - 250),
            }}
          >
            <div className="flex items-start gap-3 mb-3">
              {hoveredNode.favicon ? (
                <img src={hoveredNode.favicon} alt="" className="w-8 h-8 mt-0.5" />
              ) : (
                <div className="w-8 h-8 bg-shade flex items-center justify-center">
                  <Globe className="w-4 h-4 text-quiet" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-[15px] leading-snug line-clamp-2">{hoveredNode.title}</h3>
                <p className="text-[13px] text-quiet truncate mt-0.5">{hoveredNode.url}</p>
              </div>
            </div>

            {hoveredNode.summary && (
              <p className="text-[13px] text-quiet mb-3 line-clamp-2">
                {hoveredNode.summary}
              </p>
            )}

            <div className="flex flex-wrap gap-1.5 mb-3">
              {hoveredNode.tags.slice(0, 4).map((tag) => (
                <span
                  key={tag}
                  className="text-[13px] text-claude"
                >
                  {tag}
                </span>
              ))}
              {hoveredNode.tags.length > 4 && (
                <span className="text-[13px] text-quiet">
                  +{hoveredNode.tags.length - 4}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between text-[13px]">
              <span className="text-quiet">{hoveredNode.domain}</span>
              <div className="flex items-center gap-1 text-foreground">
                <ExternalLink className="w-3 h-3" />
                <span>Click to view</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
