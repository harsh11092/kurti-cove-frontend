
import Swal from "sweetalert2";

const popup = Swal.mixin({
  background: "#FFFEF8",
  color: "#263B2D",
  confirmButtonColor: "#315A40",
  cancelButtonColor: "#899087",
  buttonsStyling: true,
  customClass: {
    popup: "kurti-swal-popup",
    title: "kurti-swal-title",
    confirmButton: "kurti-swal-confirm",
    cancelButton: "kurti-swal-cancel",
  },
});

export const alerts = {
  success: (title, text = "") =>
    popup.fire({
      icon: "success",
      title,
      text,
      confirmButtonText: "Great!",
    }),

  error: (title, text = "") =>
    popup.fire({
      icon: "error",
      title,
      text,
      confirmButtonText: "OK",
    }),

  warning: (title, text = "") =>
    popup.fire({
      icon: "warning",
      title,
      text,
      confirmButtonText: "OK",
    }),

  info: (title, text = "") =>
    popup.fire({
      icon: "info",
      title,
      text,
      confirmButtonText: "OK",
    }),

  confirm: (title, text = "") =>
    popup.fire({
      icon: "warning",
      title,
      text,
      showCancelButton: true,
      confirmButtonText: "Yes, continue",
      cancelButtonText: "Cancel",
      reverseButtons: true,
    }),
};
