import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const defaultSettings = {
  orderNotifications: true,
  customerNotifications: true,
  lowStockAlerts: true,
  emailNotifications: true,
  soundNotifications: false,
};

const notificationOptions = [
  {
    key: "orderNotifications",
    title: "Order Notifications",
    description: "Receive notifications when a new order is placed.",
  },
  {
    key: "customerNotifications",
    title: "Customer Notifications",
    description: "Receive notifications about customer activity.",
  },
  {
    key: "lowStockAlerts",
    title: "Low Stock Alerts",
    description: "Get notified when product stock is running low.",
  },
  {
    key: "emailNotifications",
    title: "Email Notifications",
    description: "Enable email notifications for important updates.",
  },
  {
    key: "soundNotifications",
    title: "Sound Notifications",
    description: "Play a sound when a notification is received.",
  },
];

export default function NotificationSettings() {
  const navigate = useNavigate();

  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get("/auth/notifications");

        setSettings({
          ...defaultSettings,
          ...response.data.settings,
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load notification settings."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleToggle = (key, checked) => {
    setSettings((prev) => ({
      ...prev,
      [key]: checked,
    }));

    setMessage("");
    setError("");
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await api.put("/auth/notifications", settings);

      setSettings({
        ...defaultSettings,
        ...response.data.settings,
      });

      setMessage("Notification settings saved successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save notification settings."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-gray-600">Loading settings...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate("/settings")}
          className="mb-4 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          ← Back to Settings
        </button>

        <h1 className="text-2xl font-semibold text-gray-800">
          Notification Settings
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage your notification preferences.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="space-y-5">
          {notificationOptions.map((option) => {
            const isEnabled = settings[option.key];

            return (
              <div
                key={option.key}
                className="flex items-center justify-between gap-4 border-b border-gray-100 pb-5 last:border-0 last:pb-0"
              >
                <div>
                  <h3 className="font-medium text-gray-800">
                    {option.title}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {option.description}
                  </p>
                </div>

                <label className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={isEnabled}
                    onChange={(e) =>
                      handleToggle(option.key, e.target.checked)
                    }
                    className="peer sr-only"
                  />

                  <span
                    className="absolute inset-0 rounded-full bg-gray-300 transition-colors duration-200 peer-checked:bg-indigo-600"
                  />

                  <span
                    className="absolute left-1 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 peer-checked:translate-x-5"
                  />
                </label>
              </div>
            );
          })}
        </div>

        {message && (
          <p className="mt-5 text-sm text-green-600">{message}</p>
        )}

        {error && (
          <p className="mt-5 text-sm text-red-600">{error}</p>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}