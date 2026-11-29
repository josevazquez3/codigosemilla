"use client";

import { useEffect, useRef, useState } from "react";

function sortByDate<T extends { id: number; occurredAt: string }>(items: T[]) {
  return [...items].sort((a, b) => b.occurredAt.localeCompare(a.occurredAt) || b.id - a.id);
}

export function useVideoLibrary<T extends { id: number; occurredAt: string }>(serverItems: T[]) {
  const [items, setItems] = useState(serverItems);
  const keepLocalOnEmpty = useRef(false);
  const deletedIds = useRef(new Set<number>());

  useEffect(() => {
    setItems((current) => {
      const incoming = serverItems.filter((item) => !deletedIds.current.has(item.id));
      if (incoming.length === 0) {
        return keepLocalOnEmpty.current ? current : incoming;
      }
      keepLocalOnEmpty.current = false;
      const byId = new Map(incoming.map((item) => [item.id, item]));
      for (const item of current) {
        if (!deletedIds.current.has(item.id) && item.id && !byId.has(item.id)) {
          byId.set(item.id, item);
        }
      }
      return sortByDate([...byId.values()]);
    });
  }, [serverItems]);

  function applySaved(entries: T | T[] | undefined | null) {
    const list = (Array.isArray(entries) ? entries : entries ? [entries] : []).filter(
      (item) => item && Number.isFinite(item.id) && item.id > 0,
    );
    if (!list.length) return;
    keepLocalOnEmpty.current = true;
    setItems((current) => {
      const byId = new Map(current.map((item) => [item.id, item]));
      for (const entry of list) byId.set(entry.id, entry);
      return sortByDate([...byId.values()]);
    });
  }

  function applyDeleted(id: number) {
    deletedIds.current.add(id);
    keepLocalOnEmpty.current = false;
    setItems((current) => current.filter((item) => item.id !== id));
  }

  return { items, setItems, applySaved, applyDeleted };
}
