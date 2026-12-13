"use client";

import { showToast } from "@/lib/toast";

export default function ToastButton({
  toastIcon = "info",
  toastTitle,
  ...buttonProps
}) {
  return (
    <button
      {...buttonProps}
      onClick={() => showToast(toastIcon, toastTitle)}
    />
  );
}
