"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "kurticove-cart";
const CHANGE_EVENT = "kurticove-cart-change";

function getSnapshot() {
  return localStorage.getItem(STORAGE_KEY) ?? "[]";
}

function subscribe(callback) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function getCart() {
  return JSON.parse(getSnapshot());
}

export function saveCart(cart) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function addCartItem(item) {
  const cart = getCart();
  const existing = cart.find(
    (entry) => entry.slug === item.slug && entry.size === item.size
  );

  if (existing) existing.quantity += item.quantity;
  else cart.push(item);

  saveCart(cart);
}

export function useCart() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => "[]");
  return JSON.parse(snapshot);
}
