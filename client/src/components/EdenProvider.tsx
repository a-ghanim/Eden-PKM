import { useEffect, useState, useCallback, useMemo, useSyncExternalStore } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { EdenContext, type EdenStore } from "@/lib/store";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { deletesVersion, isDeletePending, subscribeDeletes } from "@/components/reader/pendingDelete";
import type { ItemSummary, SavedItem, Collection, Concept, ChatMessage, UpdateSavedItem } from "@shared/schema";

const EMPTY: ItemSummary[] = [];

function withoutPendingDeletes(list: ItemSummary[]): ItemSummary[] {
  return list.some((item) => isDeletePending(item.id)) ? list.filter((item) => !isDeletePending(item.id)) : list;
}

export function EdenProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  // Nothing is asked for on the front page.
  const enabled = !!user;
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  useEffect(() => setChatMessages([]), [user?.id]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIntent, setSelectedIntent] = useState<string | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isBatchImporting, setIsBatchImporting] = useState(false);
  const [isFileUploading, setIsFileUploading] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const { data: cached = EMPTY } = useQuery<ItemSummary[]>({
    queryKey: ["/api/items"],
    staleTime: 0,
    enabled,
  });
  // A save whose delete is waiting on its Undo toast stays out of the list, whatever refetches it; and it
  // comes back the moment Undo (or a failed delete) lets go, even if the cached list did not change.
  const pendingVersion = useSyncExternalStore(subscribeDeletes, deletesVersion);
  const items = useMemo(() => withoutPendingDeletes(cached), [cached, pendingVersion]); // eslint-disable-line react-hooks/exhaustive-deps

  const { data: collections = [] } = useQuery<Collection[]>({
    queryKey: ["/api/collections"],
    enabled,
  });

  const { data: concepts = [] } = useQuery<Concept[]>({
    queryKey: ["/api/concepts"],
    enabled,
  });

  const updateItemMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: UpdateSavedItem }) => {
      const response = await apiRequest("PATCH", `/api/items/${id}`, updates);
      return (await response.json()) as ItemSummary;
    },
    // The server answers with the saved item; the list and the open copy of it are updated in place.
    onSuccess: (saved: ItemSummary, { id, updates }) => {
      queryClient.setQueryData<ItemSummary[]>(["/api/items"], (old) => old?.map((item) => (item.id === id ? saved : item)));
      queryClient.setQueryData<SavedItem>(["/api/items", id], (old) => (old ? { ...old, ...updates } : old));
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/items/${id}`);
      return id;
    },
    onSuccess: (id) => {
      queryClient.removeQueries({ queryKey: ["/api/items", id], exact: true });
      queryClient.invalidateQueries({ queryKey: ["/api/items"], exact: true });
    },
  });

  const addItem = useCallback((item: SavedItem) => {
    queryClient.invalidateQueries({ queryKey: ["/api/items"], exact: true });
  }, [queryClient]);

  const updateItem = useCallback((id: string, updates: Partial<SavedItem>) => {
    updateItemMutation.mutate({ id, updates });
  }, [updateItemMutation]);

  const deleteItem = useCallback((id: string) => {
    deleteItemMutation.mutate(id);
  }, [deleteItemMutation]);

  const setItems = useCallback((newItems: ItemSummary[]) => {
    queryClient.setQueryData(["/api/items"], newItems);
  }, [queryClient]);

  const setCollections = useCallback((newCollections: Collection[]) => {
    queryClient.setQueryData(["/api/collections"], newCollections);
  }, [queryClient]);

  const setConcepts = useCallback((newConcepts: Concept[]) => {
    queryClient.setQueryData(["/api/concepts"], newConcepts);
  }, [queryClient]);

  const store: EdenStore = useMemo(
    () => ({
      items,
      collections,
      concepts,
      chatMessages,
      searchQuery,
      selectedIntent,
      selectedTags,
      isCapturing,
      isBatchImporting,
      isFileUploading,
      isChatOpen,
      setItems,
      setCollections,
      setConcepts,
      setChatMessages,
      setSearchQuery,
      setSelectedIntent,
      setSelectedTags,
      setIsCapturing,
      setIsBatchImporting,
      setIsFileUploading,
      setIsChatOpen,
      addItem,
      updateItem,
      deleteItem,
    }),
    [
      items,
      collections,
      concepts,
      chatMessages,
      searchQuery,
      selectedIntent,
      selectedTags,
      isCapturing,
      isBatchImporting,
      isFileUploading,
      isChatOpen,
      setItems,
      setCollections,
      setConcepts,
      addItem,
      updateItem,
      deleteItem,
    ]
  );

  return <EdenContext.Provider value={store}>{children}</EdenContext.Provider>;
}
