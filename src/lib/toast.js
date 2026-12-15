"use client";

import Swal from "sweetalert2";

const toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  iconColor: "#78125b",
  customClass: {
    popup: "kurti-cove-toast",
  },
  didOpen: (element) => {
    element.addEventListener("mouseenter", Swal.stopTimer);
    element.addEventListener("mouseleave", Swal.resumeTimer);
  },
});

export function showToast(icon, title) {
  return toast.fire({ icon, title });
}
