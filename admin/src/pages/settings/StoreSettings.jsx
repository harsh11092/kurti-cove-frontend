import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Store, Save, Upload } from "lucide-react";
import Swal from "sweetalert2";
import api from "../../api/axios";

const StoreSettings = () => {
  const navigate = useNavigate();

  const [store, setStore] = useState({
    storeName: "Kurti Cover",
    email: "",
    phone: "",
    address: "",
    currency: "INR",
    logo: null,
  });

  const [logoPreview, setLogoPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchStoreSettings();
  }, []);

  const fetchStoreSettings = async () => {
    try {
      const response = await api.get("/store-settings");
      const data = response.data.settings;

      setStore({
        storeName: data.storeName || "Kurti Cover",
        email: data.email || "",
        phone: data.phone || "",
        address: data.address || "",
        currency: data.currency || "INR",
        logo: null,
      });

      if (data.logo) {
        setLogoPreview(`http://localhost:5000${data.logo}`);
      }
    } catch (error) {
      console.error("Store Settings Error:", error);

      Swal.fire(
        "Error",
        "Unable to load store settings.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setStore((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setStore((prev) => ({
        ...prev,
        logo: file,
      }));

      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    if (!store.storeName.trim()) {
      return Swal.fire(
        "Required",
        "Please enter store name.",
        "warning"
      );
    }

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append("storeName", store.storeName);
      formData.append("email", store.email);
      formData.append("phone", store.phone);
      formData.append("address", store.address);
      formData.append("currency", store.currency);

      if (store.logo) {
        formData.append("logo", store.logo);
      }

      const response = await api.put(
        "/store-settings",
        formData
      );

      const data = response.data.settings;

      setStore({
        storeName: data.storeName,
        email: data.email || "",
        phone: data.phone || "",
        address: data.address || "",
        currency: data.currency || "INR",
        logo: null,
      });

      if (data.logo) {
        setLogoPreview(`http://localhost:5000${data.logo}`);
      }

      Swal.fire({
        icon: "success",
        title: "Settings Saved",
        text: "Store settings saved successfully.",
        confirmButtonColor: "#4f46e5",
      });
    } catch (error) {
      console.error("Save Store Settings Error:", error);

      Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Unable to save store settings.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-500">
        Loading Store Settings...
      </div>
    );
  }

  return (
    <div className="p-6">
      <button
        type="button"
        onClick={() => navigate("/settings")}
        className="mb-6 flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
      >
        <ArrowLeft size={19} />
        Back to Settings
      </button>

      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
          <Store size={26} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Store Settings
          </h1>
          <p className="text-sm text-gray-500">
            Manage your store information
          </p>
        </div>
      </div>

      <div className="max-w-3xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Store Logo
          </label>

          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl border bg-gray-50">
              {logoPreview ? (
                <img
                  src={logoPreview}
                  alt="Store Logo"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Store size={30} className="text-gray-400" />
              )}
            </div>

            <label className="flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50">
              <Upload size={17} />
              Upload Logo

              <input
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Store Name
            </label>

            <input
              type="text"
              name="storeName"
              value={store.storeName}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="Enter store name"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Store Email
            </label>

            <input
              type="email"
              name="email"
              value={store.email}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="Enter store email"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Store Phone
            </label>

            <input
              type="tel"
              name="phone"
              value={store.phone}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="Enter store phone"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Currency
            </label>

            <select
              name="currency"
              value={store.currency}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Store Address
            </label>

            <textarea
              name="address"
              rows="3"
              value={store.address}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="Enter complete store address"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t pt-5">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={18} />
            {saving ? "Saving..." : "Save Store Settings"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StoreSettings;