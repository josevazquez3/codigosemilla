"use client";

import { useEffect, useRef, useState } from "react";

function sortByDate<T extends { id: number; occurredAt: string }>(items: T[]) {
  return [...items].sort((a, b) => b.occurredAt.localeCompare(a.occurredAt) || b.id - a.id);
}

function sameItems<T extends { id: number; title?: string; enabled?: boolean; occurredAt?: string }>(
  current: T[],
  next: T[],
) {
  if (current === next) return true;
  if (current.length !== next.length) return false;
  return current.every((item, index) => {
    const other = next[index];
    return (
      item.id === other.id &&
      item.title === other.title &&
      item.enabled === other.enabled &&
      item.occurredAt === other.occurredAt
    );
  });
}

export function useVideoLibrary<T extends { id: number; occurredAt: string; title?: string; enabled?: boolean }>(
  serverItems: T[],
) {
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
      const next = sortByDate([...byId.values()]);
      return sameItems(current, next) ? current : next;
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
      const next = sortByDate([...byId.values()]);
      return sameItems(current, next) ? current : next;
    });
  }

  function applyDeleted(id: number) {
    deletedIds.current.add(id);
    keepLocalOnEmpty.current = false;
    setItems((current) => current.filter((item) => item.id !== id));
  }

  function restoreDeleted(entry: T) {
    deletedIds.current.delete(entry.id);
    setItems((current) => {
      if (current.some((item) => item.id === entry.id)) return current;
      return sortByDate([entry, ...current]);
    });
  }

  return { items, setItems, applySaved, applyDeleted, restoreDeleted };
}
