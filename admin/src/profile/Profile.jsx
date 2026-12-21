import { useState, useRef, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  Camera,
  Save,
  Trash2,
  ImagePlus,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import api from "../api/axios";

const SERVER_URL = "http://localhost:5000";

const getImageUrl = (image) => {
  if (!image) return "";
  if (image.startsWith("blob:") || image.startsWith("data:")) return image;
  if (image.startsWith("http")) return image;
  return `${SERVER_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const Profile = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
  });

  const [photo, setPhoto] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [removeExistingPhoto, setRemoveExistingPhoto] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/auth/me");
        const admin = response.data.admin;

        setProfile({
          name: admin.name || "",
          email: admin.email || "",
          phone: admin.phone || "",
          role: admin.role || "admin",
        });

        setPhoto(getImageUrl(admin.profileImage));

        const storedAdmin = {
          ...admin,
          profileImage: admin.profileImage || "",
        };

        localStorage.setItem("adminData", JSON.stringify(storedAdmin));
        sessionStorage.setItem("adminData", JSON.stringify(storedAdmin));
      } catch (error) {
        console.error("Profile loading error:", error);

        Swal.fire(
          "Error!",
          error.response?.data?.message || "Unable to load profile.",
          "error"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      Swal.fire("Invalid File!", "Please select a valid image.", "error");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      Swal.fire("Image Too Large!", "Image must be less than 5MB.", "warning");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
    setRemoveExistingPhoto(false);
    setPhoto(URL.createObjectURL(file));
  };

  const removePhoto = async () => {
    const result = await Swal.fire({
      title: "Remove Profile Photo?",
      text: "Are you sure you want to remove this photo?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#DC2626",
      confirmButtonText: "Yes, Remove",
    });

    if (result.isConfirmed) {
      setPhoto("");
      setSelectedFile(null);
      setRemoveExistingPhoto(true);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await Swal.fire({
      title: "Save Changes?",
      text: "Do you want to save your profile information?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#16A34A",
      confirmButtonText: "Yes, Save",
    });

    if (!result.isConfirmed) return;

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append("name", profile.name);
      formData.append("email", profile.email);
      formData.append("phone", profile.phone);

      if (selectedFile) {
        formData.append("profileImage", selectedFile);
      }

      if (removeExistingPhoto) {
        formData.append("removeProfileImage", "true");
      }

      const response = await api.put("/auth/profile", formData);
      const admin = response.data.admin;

      const updatedAdmin = {
        ...admin,
        profileImage: admin.profileImage || "",
      };

      setProfile({
        name: admin.name || "",
        email: admin.email || "",
        phone: admin.phone || "",
        role: admin.role || "admin",
      });

      setPhoto(getImageUrl(admin.profileImage));
      setSelectedFile(null);
      setRemoveExistingPhoto(false);

      localStorage.setItem("adminData", JSON.stringify(updatedAdmin));
      sessionStorage.setItem("adminData", JSON.stringify(updatedAdmin));

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await Swal.fire(
        "Profile Updated!",
        "Your profile information and photo have been saved.",
        "success"
      );
    } catch (error) {
      console.error("Profile update error:", error);

      Swal.fire(
        "Update Failed!",
        error.response?.data?.message || "Unable to save profile.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-100 border-t-green-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">

      {/* BACK TO SETTINGS */}
      <button
        type="button"
        onClick={() => navigate("/settings")}
        className="mb-6 flex items-center gap-2 text-sm font-semibold text-[#1D4933] hover:text-green-700"
      >
        <ArrowLeft size={19} />
        Back to Settings
      </button>

      {/* PAGE HEADING */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          My Profile
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage your admin account information
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* PROFILE PHOTO CARD */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex flex-col items-center">

            <div className="relative">
              <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-green-100 bg-green-50">

                {photo ? (
                  <img
                    src={photo}
                    alt="Admin Profile"
                    className="h-full w-full object-cover"
                    onError={() => console.error("Profile image failed:", photo)}
                  />
                ) : (
                  <User size={65} className="text-green-700" />
                )}

              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-green-600 text-white shadow-md hover:bg-green-700"
              >
                <Camera size={19} />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              className="hidden"
            />

            <h2 className="mt-4 text-xl font-semibold text-gray-800">
              {profile.name}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {profile.role}
            </p>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 flex items-center gap-2 rounded-lg bg-green-50 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-100"
            >
              <ImagePlus size={17} />
              {photo ? "Change Photo" : "Upload Photo"}
            </button>

            {photo && (
              <button
                type="button"
                onClick={removePhoto}
                className="mt-3 flex items-center gap-2 text-sm font-medium text-red-500 hover:text-red-700"
              >
                <Trash2 size={16} />
                Remove Photo
              </button>
            )}

            <p className="mt-3 text-xs text-gray-400">
              JPG, PNG or WEBP · Maximum 5MB
            </p>

          </div>
        </div>

        {/* PERSONAL INFORMATION */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2">

          <h2 className="mb-6 text-lg font-semibold text-gray-800">
            Personal Information
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* NAME */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Full Name
              </label>

              <div className="relative">
                <User
                  className="absolute left-3 top-3 text-gray-400"
                  size={18}
                />

                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                  required
                />
              </div>
            </div>

            {/* EMAIL */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  className="absolute left-3 top-3 text-gray-400"
                  size={18}
                />

                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                  required
                />
              </div>
            </div>

            {/* PHONE */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Phone Number
              </label>

              <div className="relative">
                <Phone
                  className="absolute left-3 top-3 text-gray-400"
                  size={18}
                />

                <input
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                />
              </div>
            </div>

            {/* SAVE BUTTON */}
            <div className="border-t border-gray-100 pt-5">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={18} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;