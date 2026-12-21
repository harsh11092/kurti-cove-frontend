
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";

// ======================================
// PROFILE IMAGE URL
// ======================================

const getProfileImageUrl = (user) => {
  if (!user?.profileImage) return "";

  if (
    user.profileImage.startsWith("http://") ||
    user.profileImage.startsWith("https://")
  ) {
    return user.profileImage;
  }

  const baseURL = api.defaults.baseURL || window.location.origin;

  const imagePath = user.profileImage.startsWith("/")
    ? user.profileImage
    : `/${user.profileImage}`;

  return new URL(imagePath, baseURL).href;
};

// ======================================
// PROFILE AVATAR
// ======================================

const ProfileAvatar = ({ user, size = "normal" }) => {
  const [imageError, setImageError] = useState(false);

  const imageUrl = getProfileImageUrl(user);

  const initials = (user?.name || "User")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const imageSize =
    size === "large"
      ? "h-24 w-24 text-xl"
      : "h-10 w-10 text-sm";

  return (
    <div className="flex items-center gap-3">
      {imageUrl && !imageError ? (
        <img
          src={imageUrl}
          alt={user.name || "User"}
          onError={() => setImageError(true)}
          className={`${imageSize} rounded-full border border-gray-200 object-cover`}
        />
      ) : (
        <div
          className={`${imageSize} flex items-center justify-center rounded-full bg-[#1D4933] font-bold text-white`}
        >
          {initials}
        </div>
      )}

      {size !== "large" && (
        <span className="font-semibold text-gray-800">
          {user.name}
        </span>
      )}
    </div>
  );
};

// ======================================
// MAIN COMPONENT
// ======================================

const PendingRequests = () => {
  const [activeTab, setActiveTab] = useState("pending");

  const [requests, setRequests] = useState([]);
  const [approvedUsers, setApprovedUsers] = useState([]);
  const [deactivatedUsers, setDeactivatedUsers] = useState([]);

  const [roles, setRoles] = useState({});
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  // ======================================
  // FETCH PENDING REQUESTS
  // ======================================

  const fetchRequests = async () => {
    try {
      const response = await api.get("/registration/pending");
      const data = response.data.requests || [];

      setRequests(data);

      setRoles((prev) => {
        const updated = { ...prev };

        data.forEach((request) => {
          if (!updated[request._id]) {
            updated[request._id] = "admin";
          }
        });

        return updated;
      });
    } catch (error) {
      console.error("Pending Requests Error:", error);

      Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Unable to load pending requests.",
        "error"
      );
    }
  };

  // ======================================
  // FETCH APPROVED USERS
  // ======================================

  const fetchApprovedUsers = async () => {
    try {
      const response = await api.get("/users/approved");
      setApprovedUsers(response.data.users || []);
    } catch (error) {
      console.error("Approved Users Error:", error);

      Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Unable to load approved users.",
        "error"
      );
    }
  };

  // ======================================
  // FETCH DEACTIVATED USERS
  // ======================================

  const fetchDeactivatedUsers = async () => {
    try {
      const response = await api.get("/users/deactivated");
      setDeactivatedUsers(response.data.users || []);
    } catch (error) {
      console.error("Deactivated Users Error:", error);

      Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Unable to load deactivated users.",
        "error"
      );
    }
  };

  // ======================================
  // FETCH ALL DATA
  // ======================================

  const fetchAllData = async () => {
    try {
      setLoading(true);

      await Promise.all([
        fetchRequests(),
        fetchApprovedUsers(),
        fetchDeactivatedUsers(),
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // ======================================
  // VIEW USER DETAILS WITH PROFILE PHOTO
  // ======================================

  const handleView = (user, type = "user") => {
    const details = document.createElement("div");

    details.style.textAlign = "left";
    details.style.lineHeight = "2";

    // Profile image section
    const imageWrapper = document.createElement("div");

    imageWrapper.style.textAlign = "center";
    imageWrapper.style.marginBottom = "20px";

    const imageUrl = getProfileImageUrl(user);

    if (imageUrl) {
      const profileImage = document.createElement("img");

      profileImage.src = imageUrl;
      profileImage.alt = user.name || "User";

      profileImage.style.width = "110px";
      profileImage.style.height = "110px";
      profileImage.style.objectFit = "cover";
      profileImage.style.borderRadius = "50%";
      profileImage.style.border = "3px solid #1D4933";
      profileImage.style.display = "block";
      profileImage.style.margin = "0 auto";

      profileImage.onerror = () => {
        imageWrapper.innerHTML = "";

        const initials = document.createElement("div");

        initials.textContent = (user.name || "User")
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((word) => word[0])
          .join("")
          .toUpperCase();

        initials.style.width = "110px";
        initials.style.height = "110px";
        initials.style.borderRadius = "50%";
        initials.style.background = "#1D4933";
        initials.style.color = "#fff";
        initials.style.fontSize = "25px";
        initials.style.fontWeight = "bold";
        initials.style.display = "flex";
        initials.style.alignItems = "center";
        initials.style.justifyContent = "center";
        initials.style.margin = "0 auto";

        imageWrapper.appendChild(initials);
      };

      imageWrapper.appendChild(profileImage);
    } else {
      const initials = document.createElement("div");

      initials.textContent = (user.name || "User")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase();

      initials.style.width = "110px";
      initials.style.height = "110px";
      initials.style.borderRadius = "50%";
      initials.style.background = "#1D4933";
      initials.style.color = "#fff";
      initials.style.fontSize = "25px";
      initials.style.fontWeight = "bold";
      initials.style.display = "flex";
      initials.style.alignItems = "center";
      initials.style.justifyContent = "center";
      initials.style.margin = "0 auto";

      imageWrapper.appendChild(initials);
    }

    details.appendChild(imageWrapper);

    // User information
    const fields = [
      ["Name", user.name],
      ["Email", user.email],
      ["Phone", user.phone],
      ["Role", user.role || user.assignedRole || "user"],
      ["Status", user.status || type],
      [
        "Email Verification",
        user.emailVerified === undefined
          ? "-"
          : user.emailVerified
          ? "Verified"
          : "Not Verified",
      ],
      [
        "Registration Date",
        user.createdAt
          ? new Date(user.createdAt).toLocaleString()
          : "-",
      ],
      [
        "Deactivated At",
        user.deactivatedAt
          ? new Date(user.deactivatedAt).toLocaleString()
          : "-",
      ],
    ];

    fields.forEach(([label, value]) => {
      const p = document.createElement("p");
      const strong = document.createElement("strong");

      strong.textContent = `${label}: `;

      p.appendChild(strong);
      p.appendChild(
        document.createTextNode(String(value || "-"))
      );

      details.appendChild(p);
    });

    Swal.fire({
      title: "User Details",
      html: details,
      confirmButtonText: "Close",
      confirmButtonColor: "#1D4933",
      width: "550px",
    });
  };

  // ======================================
  // APPROVE REGISTRATION
  // ======================================

  const handleApprove = async (request) => {
    const selectedRole = roles[request._id];

    if (!["admin", "manager"].includes(selectedRole)) {
      Swal.fire(
        "Select Role",
        "Please select Admin or Manager.",
        "warning"
      );
      return;
    }

    const result = await Swal.fire({
      title: "Approve Registration?",
      text: `Approve ${request.name} as ${selectedRole.toUpperCase()}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Approve",
      confirmButtonColor: "#198754",
    });

    if (!result.isConfirmed) return;

    try {
      setProcessingId(request._id);

      const response = await api.put(
        `/registration/approve/${request._id}`,
        { role: selectedRole }
      );

      await Swal.fire(
        "Approved!",
        response.data.message ||
          "Registration approved successfully.",
        "success"
      );

      await fetchAllData();
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Approval failed.",
        "error"
      );
    } finally {
      setProcessingId(null);
    }
  };

  // ======================================
  // REJECT REGISTRATION
  // ======================================

  const handleReject = async (request) => {
    const result = await Swal.fire({
      title: "Reject Registration?",
      text: `Reject registration request from ${request.name}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Reject",
      confirmButtonColor: "#dc2626",
    });

    if (!result.isConfirmed) return;

    try {
      setProcessingId(request._id);

      await api.put(
        `/registration/reject/${request._id}`
      );

      await Swal.fire(
        "Rejected",
        "Registration request rejected successfully.",
        "success"
      );

      await fetchAllData();
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Rejection failed.",
        "error"
      );
    } finally {
      setProcessingId(null);
    }
  };

  // ======================================
  // CHANGE USER ROLE
  // ======================================

  const handleChangeRole = async (user, newRole) => {
    if (!["admin", "manager"].includes(newRole)) return;
    if (user.role === newRole) return;

    const result = await Swal.fire({
      title: "Change User Role?",
      text: `Change ${user.name}'s role to ${newRole.toUpperCase()}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Change",
      confirmButtonColor: "#1D4933",
    });

    if (!result.isConfirmed) return;

    try {
      setProcessingId(user._id);

      const response = await api.put(
        `/users/${user._id}/role`,
        { role: newRole }
      );

      await Swal.fire(
        "Updated!",
        response.data.message ||
          "User role updated successfully.",
        "success"
      );

      await fetchApprovedUsers();
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Unable to change user role.",
        "error"
      );

      await fetchApprovedUsers();
    } finally {
      setProcessingId(null);
    }
  };

  // ======================================
  // DEACTIVATE USER
  // ======================================

  const handleDeactivate = async (user) => {
    const result = await Swal.fire({
      title: "Deactivate Account?",
      text: `Are you sure you want to deactivate ${user.name}? They will no longer be able to access their account.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Deactivate",
      confirmButtonColor: "#dc2626",
    });

    if (!result.isConfirmed) return;

    try {
      setProcessingId(user._id);

      const response = await api.put(
        `/users/${user._id}/deactivate`
      );

      await Swal.fire(
        "Deactivated!",
        response.data.message ||
          "User account deactivated successfully.",
        "success"
      );

      await fetchAllData();
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Unable to deactivate user.",
        "error"
      );
    } finally {
      setProcessingId(null);
    }
  };

  // ======================================
  // REACTIVATE USER
  // ======================================

  const handleReactivate = async (user) => {
    const result = await Swal.fire({
      title: "Reactivate Account?",
      text: `Reactivate ${user.name}'s account?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Reactivate",
      confirmButtonColor: "#198754",
    });

    if (!result.isConfirmed) return;

    try {
      setProcessingId(user._id);

      const response = await api.put(
        `/users/${user._id}/reactivate`
      );

      await Swal.fire(
        "Reactivated!",
        response.data.message ||
          "User account reactivated successfully.",
        "success"
      );

      await fetchAllData();
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Unable to reactivate user.",
        "error"
      );
    } finally {
      setProcessingId(null);
    }
  };

  // ======================================
  // PERMANENTLY DELETE USER
  // ======================================

  const handleDelete = async (user) => {
    const result = await Swal.fire({
      title: "Permanently Delete?",
      text: `Permanently delete ${user.name}'s account? This action cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete Permanently",
      confirmButtonColor: "#dc2626",
    });

    if (!result.isConfirmed) return;

    try {
      setProcessingId(user._id);

      const response = await api.delete(
        `/users/${user._id}`
      );

      await Swal.fire(
        "Deleted!",
        response.data.message ||
          "User account permanently deleted.",
        "success"
      );

      await fetchAllData();
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Unable to delete user.",
        "error"
      );
    } finally {
      setProcessingId(null);
    }
  };

  // ======================================
  // SEARCH FILTER
  // ======================================

  const getFilteredData = (data) => {
    const value = search.toLowerCase().trim();

    if (!value) return data;

    return data.filter((item) =>
      [
        item.name,
        item.email,
        item.phone,
        item.role,
        item.assignedRole,
      ]
        .filter(Boolean)
        .some((field) =>
          String(field).toLowerCase().includes(value)
        )
    );
  };

  const filteredRequests = getFilteredData(requests);
  const filteredApproved = getFilteredData(approvedUsers);
  const filteredDeactivated = getFilteredData(deactivatedUsers);

  // ======================================
  // TAB STYLE
  // ======================================

  const tabClass = (tab) =>
    `rounded-lg px-4 py-3 text-sm font-semibold transition ${
      activeTab === tab
        ? "bg-[#1D4933] text-white shadow"
        : "bg-white text-gray-600 hover:bg-gray-100"
    }`;

  // ======================================
  // LOADING
  // ======================================

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#1D4933]" />

          <p className="text-gray-500">
            Loading User Management...
          </p>
        </div>
      </div>
    );
  }

  // ======================================
  // MAIN UI
  // ======================================

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">

      {/* HEADER */}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            User Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage registration requests, approved accounts and deactivated users.
          </p>
        </div>

        <button
          onClick={fetchAllData}
          className="rounded-lg bg-[#1D4933] px-5 py-2.5 font-medium text-white transition hover:bg-[#315D40]"
        >
          Refresh Data
        </button>
      </div>

      {/* SUMMARY CARDS */}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Pending Requests
          </p>

          <h2 className="mt-2 text-3xl font-bold text-yellow-600">
            {requests.length}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Approved Users
          </p>

          <h2 className="mt-2 text-3xl font-bold text-green-700">
            {approvedUsers.length}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Deactivated Users
          </p>

          <h2 className="mt-2 text-3xl font-bold text-red-600">
            {deactivatedUsers.length}
          </h2>
        </div>

      </div>

      {/* TABS */}

      <div className="mb-5 flex flex-wrap gap-2">

        <button
          onClick={() => {
            setActiveTab("pending");
            setSearch("");
          }}
          className={tabClass("pending")}
        >
          Pending Requests ({requests.length})
        </button>

        <button
          onClick={() => {
            setActiveTab("approved");
            setSearch("");
          }}
          className={tabClass("approved")}
        >
          Approved Users ({approvedUsers.length})
        </button>

        <button
          onClick={() => {
            setActiveTab("deactivated");
            setSearch("");
          }}
          className={tabClass("deactivated")}
        >
          Deactivated Users ({deactivatedUsers.length})
        </button>

      </div>

      {/* SEARCH */}

      <div className="mb-5">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, phone or role..."
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#1D4933] sm:max-w-md"
        />
      </div>

      {/* ================================== */}
      {/* PENDING REQUESTS */}
      {/* ================================== */}

      {activeTab === "pending" && (
        <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">

          {filteredRequests.length === 0 ? (
            <div className="p-12 text-center">
              <h2 className="text-xl font-semibold text-gray-700">
                No Pending Requests
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                No verified registration requests found.
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">

              <thead className="bg-[#1D4933] text-white">
                <tr>
                  <th className="whitespace-nowrap p-4">#</th>
                  <th className="whitespace-nowrap p-4">Name</th>
                  <th className="whitespace-nowrap p-4">Email</th>
                  <th className="whitespace-nowrap p-4">Phone</th>
                  <th className="whitespace-nowrap p-4">Status</th>
                  <th className="whitespace-nowrap p-4">Assign Role</th>
                  <th className="whitespace-nowrap p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredRequests.map((request, index) => (
                  <tr
                    key={request._id}
                    className="border-t hover:bg-gray-50"
                  >
                    <td className="p-4">{index + 1}</td>

                    <td className="whitespace-nowrap p-4 font-semibold">
                      {request.name}
                    </td>

                    <td className="whitespace-nowrap p-4">
                      {request.email}
                    </td>

                    <td className="whitespace-nowrap p-4">
                      {request.phone || "-"}
                    </td>

                    <td className="p-4">
                      <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
                        Pending
                      </span>
                    </td>

                    <td className="p-4">
                      <select
                        value={roles[request._id] || "admin"}
                        onChange={(e) =>
                          setRoles((prev) => ({
                            ...prev,
                            [request._id]: e.target.value,
                          }))
                        }
                        disabled={processingId === request._id}
                        className="rounded-lg border bg-white px-3 py-2 outline-none focus:border-green-600"
                      >
                        <option value="admin">Admin</option>
                        <option value="manager">Manager</option>
                      </select>
                    </td>

                    <td className="p-4">
                      <div className="flex flex-wrap gap-2">

                        <button
                          onClick={() =>
                            handleView(request, "pending")
                          }
                          className="rounded-lg bg-blue-600 px-3 py-2 text-white hover:bg-blue-700"
                        >
                          View
                        </button>

                        <button
                          onClick={() => handleApprove(request)}
                          disabled={processingId === request._id}
                          className="rounded-lg bg-green-600 px-3 py-2 text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          {processingId === request._id
                            ? "Processing..."
                            : "Approve"}
                        </button>

                        <button
                          onClick={() => handleReject(request)}
                          disabled={processingId === request._id}
                          className="rounded-lg bg-red-600 px-3 py-2 text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          Reject
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          )}

        </div>
      )}

      {/* ================================== */}
      {/* APPROVED USERS */}
      {/* ================================== */}

      {activeTab === "approved" && (
        <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">

          {filteredApproved.length === 0 ? (
            <div className="p-12 text-center">
              <h2 className="text-xl font-semibold text-gray-700">
                No Approved Users
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                No active Admin or Manager accounts found.
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">

              <thead className="bg-[#1D4933] text-white">
                <tr>
                  <th className="whitespace-nowrap p-4">#</th>
                  <th className="whitespace-nowrap p-4">Profile</th>
                  <th className="whitespace-nowrap p-4">Email</th>
                  <th className="whitespace-nowrap p-4">Phone</th>
                  <th className="whitespace-nowrap p-4">Role</th>
                  <th className="whitespace-nowrap p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredApproved.map((user, index) => (
                  <tr
                    key={user._id}
                    className="border-t hover:bg-gray-50"
                  >
                    <td className="p-4">{index + 1}</td>

                    <td className="whitespace-nowrap p-4">
                      <ProfileAvatar user={user} />
                    </td>

                    <td className="whitespace-nowrap p-4">
                      {user.email}
                    </td>

                    <td className="whitespace-nowrap p-4">
                      {user.phone || "-"}
                    </td>

                    <td className="p-4">
                      <select
                        value={user.role}
                        disabled={processingId === user._id}
                        onChange={(e) =>
                          handleChangeRole(user, e.target.value)
                        }
                        className="rounded-lg border bg-white px-3 py-2 outline-none focus:border-green-600 disabled:opacity-50"
                      >
                        <option value="admin">Admin</option>
                        <option value="manager">Manager</option>
                      </select>
                    </td>

                    <td className="p-4">
                      <div className="flex flex-wrap gap-2">

                        <button
                          onClick={() =>
                            handleView(user, "approved")
                          }
                          className="rounded-lg bg-blue-600 px-3 py-2 text-white hover:bg-blue-700"
                        >
                          View
                        </button>

                        <button
                          onClick={() => handleDeactivate(user)}
                          disabled={processingId === user._id}
                          className="rounded-lg bg-red-600 px-3 py-2 text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          {processingId === user._id
                            ? "Processing..."
                            : "Deactivate"}
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          )}

        </div>
      )}

      {/* ================================== */}
      {/* DEACTIVATED USERS */}
      {/* ================================== */}

      {activeTab === "deactivated" && (
        <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">

          {filteredDeactivated.length === 0 ? (
            <div className="p-12 text-center">
              <h2 className="text-xl font-semibold text-gray-700">
                No Deactivated Users
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                There are currently no deactivated accounts.
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">

              <thead className="bg-[#1D4933] text-white">
                <tr>
                  <th className="whitespace-nowrap p-4">#</th>
                  <th className="whitespace-nowrap p-4">Profile</th>
                  <th className="whitespace-nowrap p-4">Email</th>
                  <th className="whitespace-nowrap p-4">Phone</th>
                  <th className="whitespace-nowrap p-4">Role</th>
                  <th className="whitespace-nowrap p-4">Deactivated At</th>
                  <th className="whitespace-nowrap p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredDeactivated.map((user, index) => (
                  <tr
                    key={user._id}
                    className="border-t hover:bg-gray-50"
                  >
                    <td className="p-4">{index + 1}</td>

                    <td className="whitespace-nowrap p-4">
                      <ProfileAvatar user={user} />
                    </td>

                    <td className="whitespace-nowrap p-4">
                      {user.email}
                    </td>

                    <td className="whitespace-nowrap p-4">
                      {user.phone || "-"}
                    </td>

                    <td className="p-4">
                      <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                        {user.role}
                      </span>
                    </td>

                    <td className="whitespace-nowrap p-4">
                      {user.deactivatedAt
                        ? new Date(
                            user.deactivatedAt
                          ).toLocaleString()
                        : "-"}
                    </td>

                    <td className="p-4">
                      <div className="flex flex-wrap gap-2">

                        <button
                          onClick={() =>
                            handleView(user, "deactivated")
                          }
                          className="rounded-lg bg-blue-600 px-3 py-2 text-white hover:bg-blue-700"
                        >
                          View
                        </button>

                        <button
                          onClick={() => handleReactivate(user)}
                          disabled={processingId === user._id}
                          className="rounded-lg bg-green-600 px-3 py-2 text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          Reactivate
                        </button>

                        <button
                          onClick={() => handleDelete(user)}
                          disabled={processingId === user._id}
                          className="rounded-lg bg-red-600 px-3 py-2 text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          Delete Permanently
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          )}

        </div>
      )}

    </div>
  );
};

export default PendingRequests;
