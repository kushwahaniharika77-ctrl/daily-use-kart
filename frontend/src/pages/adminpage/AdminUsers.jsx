
import { useEffect, useState, useRef, useCallback } from "react";
import api from "../../api/api";

import {
  Search,
  RefreshCw,
  LoaderCircle,
  Trash2,
  Users,
} from "lucide-react";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  // Fetch all users
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/admin/users");

      if (res.data?.success) {
        setUsers(res.data.data || []);
      } else {
        setError("Failed to fetch users");
      }
    } catch (err) {
      console.error("Fetch Users Error:", err);

      setError(
        err.response?.data?.message || "Failed to load users"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Store latest fetch function
  const fetchUsersRef = useRef(fetchUsers);

  useEffect(() => {
    fetchUsersRef.current = fetchUsers;
  }, [fetchUsers]);

  // Fetch users when component loads
  useEffect(() => {
    fetchUsersRef.current();
  }, []);

  // Search users
  const filtered = users.filter((u) => {
    const searchValue = search.toLowerCase();

    return (
      (u.name || "").toLowerCase().includes(searchValue) ||
      (u.email || "").toLowerCase().includes(searchValue) ||
      (u.role || "").toLowerCase().includes(searchValue)
    );
  });

  // Delete user
  const handleDeleteUser = async (user) => {
    if (user.role === "admin") {
      alert("Admin accounts cannot be deleted");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.name}?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(user.id);

      const res = await api.delete(`/admin/users/${user.id}`);

      if (res.data?.success) {
        alert("User deleted successfully");

        setUsers((prevUsers) =>
          prevUsers.filter((u) => u.id !== user.id)
        );
      }
    } catch (err) {
      console.error("Delete User Error:", err);

      alert(
        err.response?.data?.message || "Failed to delete user"
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5 p-4 sm:p-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            Users Management
          </h1>

          <p className="mt-1 text-xs text-slate-500">
            View and manage registered platform users
          </p>
        </div>

        <button
          onClick={() => fetchUsersRef.current()}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#164b3b] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#123b30] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Total Users */}
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
          <Users size={22} />
        </div>

        <div>
          <p className="text-xs text-slate-500">
            Total Users
          </p>

          <h2 className="text-xl font-bold text-slate-900">
            {users.length}
          </h2>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          className="absolute left-3 top-3 text-slate-400"
          size={18}
        />

        <input
          type="text"
          placeholder="Search by name, email or role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500"
        />
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-10 text-slate-500">
            <LoaderCircle
              className="animate-spin text-[#164b3b]"
              size={22}
            />
            Loading users...
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-red-600">
              {error}
            </p>

            <button
              onClick={() => fetchUsersRef.current()}
              className="mt-3 rounded-lg bg-[#164b3b] px-4 py-2 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : (
          <table className="w-full text-left text-sm text-slate-700">

            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="whitespace-nowrap px-5 py-3">
                  ID
                </th>

                <th className="whitespace-nowrap px-5 py-3">
                  Name
                </th>

                <th className="whitespace-nowrap px-5 py-3">
                  Email
                </th>

                <th className="whitespace-nowrap px-5 py-3">
                  Role
                </th>

                <th className="whitespace-nowrap px-5 py-3">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filtered.length > 0 ? (
                filtered.map((u) => (
                  <tr
                    key={u.id}
                    className="transition hover:bg-emerald-50/40"
                  >
                    <td className="whitespace-nowrap px-5 py-3 font-semibold text-slate-900">
                      #{u.id}
                    </td>

                    <td className="whitespace-nowrap px-5 py-3 font-medium">
                      {u.name || "N/A"}
                    </td>

                    <td className="whitespace-nowrap px-5 py-3 text-slate-500">
                      {u.email || "N/A"}
                    </td>

                    <td className="whitespace-nowrap px-5 py-3">
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold capitalize text-[#164b3b]">
                        {u.role || "user"}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-3">
                      <button
                        onClick={() => handleDeleteUser(u)}
                        disabled={
                          u.role === "admin" ||
                          deletingId === u.id
                        }
                        title={
                          u.role === "admin"
                            ? "Admin accounts cannot be deleted"
                            : "Delete user"
                        }
                        className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {deletingId === u.id ? (
                          <LoaderCircle
                            size={17}
                            className="animate-spin"
                          />
                        ) : (
                          <Trash2 size={17} />
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer */}
      {!loading && !error && (
        <p className="text-xs text-slate-400">
          Showing {filtered.length} of {users.length} users
        </p>
      )}
    </div>
  );
};

export default AdminUsers;
