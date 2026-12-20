
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";

const PendingRequests = () => {
  const [requests, setRequests] = useState([]);
  const [roles, setRoles] = useState({});
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);

      const response = await api.get("/registration/pending");
      const data = response.data.requests || [];

      setRequests(data);

      const initialRoles = {};
      data.forEach((request) => {
        initialRoles[request._id] = request.assignedRole || "admin";
      });

      setRoles(initialRoles);
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "Unable to load requests.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleView = (request) => {
    Swal.fire({
      title: "Registration Details",
      html: `
        <div style="text-align:left;line-height:2">
          <p><b>Name:</b> ${request.name || "-"}</p>
          <p><b>Email:</b> ${request.email || "-"}</p>
          <p><b>Phone:</b> ${request.phone || "-"}</p>
          <p><b>Requested Role:</b> ${request.requestedRole || "-"}</p>
          <p><b>Assigned Role:</b> ${request.assignedRole || "-"}</p>
          <p><b>Email Verification:</b> ${
            request.emailVerified ? "Verified" : "Not Verified"
          }</p>
          <p><b>Status:</b> ${request.status || "Pending"}</p>
          <p><b>Registration Date:</b> ${
            request.createdAt
              ? new Date(request.createdAt).toLocaleString()
              : "-"
          }</p>
        </div>
      `,
      confirmButtonText: "Close",
      confirmButtonColor: "#194C35",
      width: "550px",
    });
  };

  const handleApprove = async (request) => {
    const selectedRole = roles[request._id];

    if (!selectedRole) {
      Swal.fire("Select Role", "Please select an account role.", "warning");
      return;
    }

    const result = await Swal.fire({
      title: "Approve Registration?",
      html: `
        <p>Approve <b>${request.name}</b> as</p>
        <h3 style="color:#198754;margin-top:10px">
          ${selectedRole.toUpperCase()}
        </h3>
      `,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Approve",
      confirmButtonColor: "#198754",
    });

    if (!result.isConfirmed) return;

    try {
      setProcessingId(request._id);

      await api.put(`/registration/approve/${request._id}`, {
        role: selectedRole,
      });

      await Swal.fire(
        "Approved!",
        `Account approved successfully as ${selectedRole}.`,
        "success"
      );

      await fetchRequests();
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "Approval failed.",
        "error"
      );
    } finally {
      setProcessingId(null);
    }
  };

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

      await api.put(`/registration/reject/${request._id}`);

      await Swal.fire(
        "Rejected",
        "Registration request rejected successfully.",
        "success"
      );

      await fetchRequests();
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "Rejection failed.",
        "error"
      );
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-gray-500">
        Loading registration requests...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Registration Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Review requests, assign roles and approve registrations.
          </p>
        </div>

        <button
          onClick={fetchRequests}
          className="rounded-lg bg-[#1D4933] px-5 py-2.5 text-white hover:bg-[#315D40]"
        >
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Pending Requests</p>
          <h2 className="mt-2 text-3xl font-bold text-[#1D4933]">
            {requests.length}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Verified Requests</p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {requests.filter((r) => r.emailVerified).length}
          </h2>
        </div>
      </div>

      {/* Table */}
      {requests.length === 0 ? (
        <div className="rounded-xl border bg-white p-12 text-center">
          <h2 className="text-xl font-semibold text-gray-700">
            No Pending Requests
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            There are currently no verified registration requests.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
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
              {requests.map((request, index) => (
                <tr key={request._id} className="border-t hover:bg-gray-50">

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

                  {/* Status */}
                  <td className="p-4">
                    <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
                      {request.status || "Pending"}
                    </span>
                  </td>

                  {/* Assign Role */}
                  <td className="p-4">
                    <select
                      value={roles[request._id] || "admin"}
                      onChange={(e) =>
                        setRoles((prev) => ({
                          ...prev,
                          [request._id]: e.target.value,
                        }))
                      }
                      className="rounded-lg border border-gray-300 bg-white px-3 py-2 outline-none focus:border-green-600"
                    >
                      <option value="admin">Admin</option>
                      <option value="staff">Staff</option>
                    </select>
                  </td>

                  {/* Actions */}
                  <td className="p-4">
                    <div className="flex flex-wrap gap-2">

                      <button
                        onClick={() => handleView(request)}
                        className="rounded-lg bg-blue-600 px-3 py-2 text-white hover:bg-blue-700"
                      >
                        View
                      </button>

                      <button
                        onClick={() => handleApprove(request)}
                        disabled={processingId === request._id}
                        className="rounded-lg bg-green-600 px-3 py-2 text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        Approve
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
        </div>
      )}

    </div>
  );
};

export default PendingRequests;
