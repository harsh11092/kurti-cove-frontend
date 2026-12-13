"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "kurticove-demo-session";
const CHANGE_EVENT = "kurticove-demo-auth-change";
const SERVER_SNAPSHOT = "__demo-auth-pending__";

function getSnapshot() {
  return localStorage.getItem(STORAGE_KEY);
}

function getServerSnapshot() {
  return SERVER_SNAPSHOT;
}

function subscribe(callback) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function startDemoSession(email) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ email, startedAt: new Date().toISOString() })
  );
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function endDemoSession() {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useDemoSession() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  if (snapshot === SERVER_SNAPSHOT) return undefined;
  if (!snapshot) return null;

  const session = JSON.parse(snapshot);
  if (!session || typeof session.email !== "string") {
    throw new Error("The demo login session is invalid.");
  }

  return session;
}
