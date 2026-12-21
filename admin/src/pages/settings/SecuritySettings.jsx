import { useState } from "react";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import api from "../../api/axios";

const SecuritySettings = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [show, setShow] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const toggleShow = (field) => {
    setShow({
      ...show,
      [field]: !show[field],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.newPassword.length < 6) {
      return Swal.fire(
        "Error",
        "New password must be at least 6 characters.",
        "error"
      );
    }

    if (form.newPassword !== form.confirmPassword) {
      return Swal.fire(
        "Error",
        "New password and confirm password do not match.",
        "error"
      );
    }

    if (form.currentPassword === form.newPassword) {
      return Swal.fire(
        "Error",
        "New password must be different from current password.",
        "error"
      );
    }

    try {
      setLoading(true);

      const response = await api.put("/auth/change-password", form);

      await Swal.fire(
        "Success",
        response.data.message || "Password changed successfully.",
        "success"
      );

      setForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "Unable to change password.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const passwordField = (label, name, field) => (
    <div className="mb-5">
      <label className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </label>

      <div className="relative">
        <input
          type={show[field] ? "text" : "password"}
          name={name}
          value={form[name]}
          onChange={handleChange}
          required
          placeholder={`Enter ${label.toLowerCase()}`}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 pr-12 outline-none focus:border-green-800 focus:ring-2 focus:ring-green-100"
        />

        <button
          type="button"
          onClick={() => toggleShow(field)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-green-800"
        >
          {show[field] ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-6">

      {/* BACK BUTTON */}
      <button
        type="button"
        onClick={() => navigate("/settings")}
        className="mb-6 flex items-center gap-2 text-sm font-semibold text-[#1D4933] hover:text-green-700"
      >
        <ArrowLeft size={19} />
        Back to Settings
      </button>

      {/* PAGE HEADING */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-gray-800">
          Security Settings
        </h1>

        <p className="mt-1 text-gray-500">
          Manage your admin account password.
        </p>
      </div>

      {/* PASSWORD CARD */}
      <div className="max-w-2xl rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-green-100 p-3 text-green-800">
            <LockKeyhole size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Change Password
            </h2>

            <p className="text-sm text-gray-500">
              Choose a strong password for your account.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>

          {passwordField(
            "Current Password",
            "currentPassword",
            "current"
          )}

          {passwordField(
            "New Password",
            "newPassword",
            "new"
          )}

          {passwordField(
            "Confirm New Password",
            "confirmPassword",
            "confirm"
          )}

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-[#1D4933] px-6 py-3 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>

        </form>
      </div>
    </div>
  );
};

export default SecuritySettings;