import { createContext, useContext } from "react";
import type { ItemSummary, SavedItem, Collection, Concept, ChatMessage, Kind, UpdateSavedItem } from "@shared/schema";

export interface EdenStore {
  /** The library list: every save without its text (see `ItemSummary`). */
  items: ItemSummary[];
  /** The list has arrived, so an empty one means nothing is saved. */
  itemsLoaded: boolean;
  /** The list was asked for and never came. */
  itemsFailed: boolean;
  reloadItems: () => void;
  collections: Collection[];
  concepts: Concept[];
  chatMessages: ChatMessage[];
  searchQuery: string;
  selectedKind: Kind | null;
  selectedTags: string[];
  isCapturing: boolean;
  isChatOpen: boolean;
  setItems: (items: ItemSummary[]) => void;
  setCollections: (collections: Collection[]) => void;
  setConcepts: (concepts: Concept[]) => void;
  setChatMessages: (messages: ChatMessage[]) => void;
  setSearchQuery: (query: string) => void;
  setSelectedKind: (kind: Kind | null) => void;
  setSelectedTags: (tags: string[]) => void;
  setIsCapturing: (capturing: boolean) => void;
  setIsChatOpen: (open: boolean) => void;
  addItem: (item: SavedItem) => void;
  updateItem: (id: string, updates: UpdateSavedItem) => void;
}

export const EdenContext = createContext<EdenStore | null>(null);

export function useEden() {
  const context = useContext(EdenContext);
  if (!context) {
    throw new Error("useEden must be used within an EdenProvider");
  }
  return context;
}
