"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "kc_wishlist";
const CHANGE_EVENT = "kc-wishlist-changed";

function getSnapshot() {
  return localStorage.getItem(STORAGE_KEY) ?? "[]";
}

function getServerSnapshot() {
  return "[]";
}

function subscribe(callback) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function readWishlist(snapshot = getSnapshot()) {
  const savedIds = JSON.parse(snapshot);
  if (!Array.isArray(savedIds) || !savedIds.every((id) => typeof id === "string")) {
    throw new Error("Saved wishlist data is invalid.");
  }
  return savedIds;
}

export function toggleWishlist(productId) {
  const currentIds = readWishlist();
  const isSaved = currentIds.includes(productId);
  const nextIds = isSaved
    ? currentIds.filter((id) => id !== productId)
    : [...currentIds, productId];

  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextIds));
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return !isSaved;
}

export function useWishlist() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  return readWishlist(snapshot);
}
