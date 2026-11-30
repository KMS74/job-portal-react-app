import { useState, useEffect } from "react";
import { ArrowDownUp, ArrowDownWideNarrow, ArrowUpNarrowWide, Users } from "lucide-react";
import { fetchAdminUsers } from "../../services/userService";
import PageHeader from "../../components/ui/PageHeader";
import AlertBanner from "../../components/ui/AlertBanner";
import EmptyState from "../../components/ui/EmptyState";
import Pagination from "../../components/ui/Pagination";
import { TableSkeleton } from "../../components/ui/Skeletons";

const ROLE_STYLES = {
  ROLE_ADMIN: "chip-danger",
  ROLE_EMPLOYER: "chip-warning",
  ROLE_JOB_SEEKER: "chip-primary",
};

const ROLE_LABELS = {
  ROLE_ADMIN: "Admin",
  ROLE_EMPLOYER: "Employer",
  ROLE_JOB_SEEKER: "Job Seeker",
};

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDir, setSortDir] = useState("asc");
  const [pageNumber, setPageNumber] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  useEffect(() => {
    loadUsers();
  }, [sortBy, sortDir, pageNumber, pageSize]);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      setError("");
      const pageData = await fetchAdminUsers(pageNumber, pageSize, sortBy, sortDir);
      const usersList = Array.isArray(pageData?.content) ? pageData.content : [];
      setUsers(usersList);
      setTotalPages(pageData?.totalPages ?? 0);
      setTotalElements(pageData?.totalElements ?? 0);
    } catch (err) {
      console.error("Error fetching users:", err);
      setError(
        err.response?.data?.message || "Failed to fetch users. Please try again."
      );
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="page-shell">
      <div className="container-page">
        <PageHeader
          eyebrow="Admin Workspace"
          backTo="/admin"
          backLabel="Back to Dashboard"
          title="User Management"
          description="Browse all registered users with sorting and pagination."
        />

        <AlertBanner variant="error" message={error} onDismiss={() => setError("")} className="mb-6" />

        {/* Sorting Toolbar */}
        <div className="card mb-6 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="users-sort-by"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                >
                  <ArrowDownUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Sort
                </label>
                <select
                  id="users-sort-by"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPageNumber(0);
                  }}
                  className="field w-auto py-2 text-sm"
                >
                  <option value="createdAt">Date Joined</option>
                  <option value="name">Name</option>
                  <option value="email">Email</option>
                  <option value="mobileNumber">Mobile Number</option>
                  <option value="role.name">Role</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
                  setPageNumber(0);
                }}
                className="btn-secondary py-2"
                aria-label={`Sort direction: ${sortDir === "desc" ? "Descending" : "Ascending"}`}
              >
                {sortDir === "desc" ? (
                  <>
                    <ArrowDownWideNarrow className="h-4 w-4 text-primary-600 dark:text-primary-400" aria-hidden="true" />
                    <span>Desc</span>
                  </>
                ) : (
                  <>
                    <ArrowUpNarrowWide className="h-4 w-4 text-primary-600 dark:text-primary-400" aria-hidden="true" />
                    <span>Asc</span>
                  </>
                )}
              </button>
            </div>

            <div className="tabular text-sm font-medium text-slate-500 dark:text-slate-400">
              Total users:{" "}
              <span className="font-bold text-slate-900 dark:text-white">{totalElements}</span>
            </div>
          </div>
        </div>

        {/* Users Table */}
        {isLoading ? (
          <TableSkeleton rows={6} columns={6} />
        ) : users.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No users found"
            description="There are no registered users matching the current query."
          />
        ) : (
          <>
            <div className="table-shell">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="table-head">
                    <tr>
                      <th className="px-6 py-3.5">User</th>
                      <th className="px-6 py-3.5">Email</th>
                      <th className="px-6 py-3.5">Mobile Number</th>
                      <th className="px-6 py-3.5">Role</th>
                      <th className="px-6 py-3.5">Company</th>
                      <th className="px-6 py-3.5">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.userId} className="table-row">
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-bold text-primary-700 dark:bg-primary-950/60 dark:text-primary-300">
                              {u.name ? u.name.charAt(0).toUpperCase() : "?"}
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                                {u.name}
                              </div>
                              <div className="tabular text-xs text-slate-500 dark:text-slate-400">
                                ID: {u.userId}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                          {u.email}
                        </td>
                        <td className="tabular whitespace-nowrap px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                          {u.mobileNumber || "N/A"}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <span className={ROLE_STYLES[u.role] || "chip-neutral"}>
                            {ROLE_LABELS[u.role] || u.role}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                          {u.companyName || "—"}
                        </td>
                        <td className="tabular whitespace-nowrap px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
                          {formatDate(u.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <Pagination
              page={pageNumber}
              totalPages={totalPages}
              totalElements={totalElements}
              pageSize={pageSize}
              onPageChange={setPageNumber}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize);
                setPageNumber(0);
              }}
              pageSizeOptions={[5, 10, 25, 50]}
              itemLabel="users"
            />
          </>
        )}
      </div>
    </div>
  );
};

export default UserManagement;
