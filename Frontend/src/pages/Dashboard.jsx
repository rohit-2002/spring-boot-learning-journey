import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, clearToken } from "../auth";
import { api } from "../api";
import Alert from "../components/Alert";
import Spinner from "../components/Spinner";
import { useTheme } from "../ThemeContext";

const SORT_FIELDS = ["username", "role", "id"];

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const isAdmin = user?.role === "ROLE_ADMIN";
  const { theme, toggleTheme } = useTheme();

  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({
    page: 0,
    totalPages: 0,
    totalElements: 0,
    last: true,
  });
  const [page, setPage] = useState(0);
  const [size] = useState(8);
  const [sortBy, setSortBy] = useState("username");
  const [direction, setDirection] = useState("asc");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [promoteTarget, setPromoteTarget] = useState("");
  const [promoteMsg, setPromoteMsg] = useState("");
  const [promoteErr, setPromoteErr] = useState("");
  const [promoting, setPromoting] = useState(false);

  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [creating, setCreating] = useState(false);
  const [createMsg, setCreateMsg] = useState("");
  const [createErr, setCreateErr] = useState("");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getUsers(page, size, sortBy, direction);
      const isArray = Array.isArray(data);
      
      // Since we removed the pagination metadata from the backend response, 
      // we handle the raw array directly here.
      setUsers(isArray ? data : (data.content ?? []));
      setMeta({
        page: isArray ? page : (data.page ?? 0),
        totalPages: isArray ? 1 : (data.totalPages ?? 0), // Frontend no longer receives totalPages
        totalElements: isArray ? data.length : (data.totalElements ?? 0),
        last: isArray ? data.length < size : (data.last ?? true),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, size, sortBy, direction]);

  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
    }
  }, [fetchUsers, isAdmin]);

  const logout = () => {
    clearToken();
    navigate("/login");
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setDirection((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setDirection("asc");
    }
    setPage(0);
  };

  const handlePromote = async (event) => {
    event.preventDefault();
    if (!promoteTarget.trim()) {
      return;
    }

    setPromoteErr("");
    setPromoteMsg("");
    setPromoting(true);

    try {
      const data = await api.promote(promoteTarget.trim());
      setPromoteMsg(data.message);
      setPromoteTarget("");
      await fetchUsers();
    } catch (err) {
      setPromoteErr(err.message);
    } finally {
      setPromoting(false);
    }
  };

  const handleEditRole = async (username, currentRole) => {
    const newRole = window.prompt(`Edit Role for ${username} (Current: ${currentRole})\nEnter ROLE_ADMIN or ROLE_USER:`, currentRole);
    if (!newRole || newRole === currentRole) return;
    
    try {
      await api.updateUser(username, { role: newRole });
      await fetchUsers();
    } catch (err) {
      setError(`Failed to update ${username}: ${err.message}`);
    }
  };

  const handleDeleteUser = async (username) => {
    if (!window.confirm(`Are you sure you want to permanently delete user: ${username}?`)) return;
    
    try {
      await api.deleteUser(username);
      await fetchUsers();
    } catch (err) {
      setError(`Failed to delete ${username}: ${err.message}`);
    }
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();
    if (!newUsername.trim() || !newPassword.trim()) return;

    setCreateErr("");
    setCreateMsg("");
    setCreating(true);

    try {
      await api.register({ username: newUsername.trim(), password: newPassword });
      setCreateMsg(`Successfully created user: ${newUsername}`);
      setNewUsername("");
      setNewPassword("");
      await fetchUsers();
    } catch (err) {
      setCreateErr(err.message);
    } finally {
      setCreating(false);
    }
  };

  const pageCount = Math.max(meta.totalPages, 1);
  const pageNumbers = Array.from({ length: pageCount }, (_, index) => index);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--bg-app)] font-sans text-[var(--text-app)]">
      {/* Ambient glowing blobs for premium aesthetic */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute -left-[10%] -top-[20%] h-[60%] w-[50%] rounded-full bg-indigo-500/10 blur-[120px]"></div>
        <div className="absolute -bottom-[20%] -right-[10%] h-[60%] w-[50%] rounded-full bg-violet-600/10 blur-[120px]"></div>
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <nav className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-[var(--border-card)] bg-[var(--bg-nav)] px-8 backdrop-blur-xl transition-all">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 font-bold text-[var(--text-app)] shadow-lg shadow-indigo-500/30">
              NX
            </div>
            <span className="text-lg font-bold tracking-tight text-[var(--text-app)]">
              Nexus Dashboard
            </span>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 text-sm font-bold text-slate-900 shadow-lg shadow-teal-500/20 ring-2 ring-white/10">
                {user?.username?.[0]?.toUpperCase()}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold leading-tight text-[var(--text-app)]">
                  {user?.username}
                </span>
                <span className="text-[10px] font-medium tracking-wider text-indigo-500 uppercase">
                  {user?.role.replace("ROLE_", "")}
                </span>
              </div>
            </div>
            <div className="h-6 w-px bg-[var(--border-card)]"></div>
            <button
              onClick={toggleTheme}
              className="group flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] text-lg shadow-sm transition-all hover:scale-110 active:scale-95"
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
            <div className="h-6 w-px bg-[var(--border-card)]"></div>
            <button
              onClick={logout}
              className="group flex items-center gap-2 rounded-lg py-1.5 px-3 text-sm font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-app)]"
            >
              Sign out
            </button>
          </div>
        </nav>

        <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-10">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            <StatCard icon="👤" label="Logged in as" value={user?.username} />
            <StatCard
              icon="🛡️"
              label="Privilege"
              value={isAdmin ? "Administrator" : "User"}
            />
            {isAdmin && (
              <StatCard icon="👥" label="Total Users" value={meta.totalElements} />
            )}
            {isAdmin && (
              <StatCard icon="📄" label="Total Pages" value={pageCount} />
            )}
          </div>

          {!isAdmin ? (
            <div className="flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] py-24 text-center backdrop-blur-xl shadow-2xl shadow-black/10">
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-red-500/10 text-red-400 ring-1 ring-red-500/30">
                <span className="text-4xl">🔒</span>
              </div>
              <h2 className="text-2xl font-bold text-[var(--text-app)] tracking-tight">Access Restricted</h2>
              <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
                You are securely authenticated, but this dashboard requires elevated administrator privileges.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Create User Card */}
                <div className="group relative overflow-hidden rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-8 backdrop-blur-xl shadow-2xl shadow-black/5 transition-all hover:translate-y-[-2px]">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
                  <div className="relative z-10">
                    <h2 className="mb-6 flex items-center gap-2 text-lg font-bold tracking-tight text-[var(--text-app)]">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400">✨</span>
                      Deploy New User
                    </h2>
                    <Alert message={createErr} />
                    <Alert type="success" message={createMsg} />
                    <form onSubmit={handleCreateUser} className="flex flex-col gap-4">
                      <div className="grid grid-cols-2 gap-4">
                        <input
                          placeholder="Username"
                          value={newUsername}
                          onChange={(e) => setNewUsername(e.target.value)}
                          className="w-full rounded-xl border border-[var(--border-card)] bg-[var(--bg-app)]/50 px-4 py-3 text-sm text-[var(--text-app)] outline-none backdrop-blur-md transition-all placeholder:text-[var(--text-muted)] focus:border-indigo-500/50 focus:bg-[var(--bg-card)] focus:ring-4 focus:ring-indigo-500/10"
                        />
                        <input
                          type="password"
                          placeholder="Password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full rounded-xl border border-[var(--border-card)] bg-[var(--bg-app)]/50 px-4 py-3 text-sm text-[var(--text-app)] outline-none backdrop-blur-md transition-all placeholder:text-[var(--text-muted)] focus:border-indigo-500/50 focus:bg-[var(--bg-card)] focus:ring-4 focus:ring-indigo-500/10"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={creating}
                        className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-3.5 text-sm font-semibold text-[var(--text-app)] shadow-lg transition-all hover:scale-[1.02] hover:shadow-indigo-500/30 active:scale-95 disabled:scale-100 disabled:opacity-50"
                      >
                        {creating ? <Spinner size={16} /> : "Initialize User"}
                      </button>
                    </form>
                  </div>
                </div>

                {/* Promote User Card */}
                <div className="group relative overflow-hidden rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-8 backdrop-blur-xl shadow-2xl shadow-black/5 transition-all hover:translate-y-[-2px]">
                  <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-500/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
                  <div className="relative z-10">
                    <h2 className="mb-6 flex items-center gap-2 text-lg font-bold tracking-tight text-[var(--text-app)]">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-fuchsia-500/20 text-fuchsia-400">👑</span>
                      Promote to Admin
                    </h2>
                    <Alert message={promoteErr} />
                    <Alert type="success" message={promoteMsg} />
                    <form onSubmit={handlePromote} className="flex gap-4">
                      <input
                        placeholder="Target username"
                        value={promoteTarget}
                        onChange={(event) => setPromoteTarget(event.target.value)}
                        className="w-full rounded-xl border border-[var(--border-card)] bg-[var(--bg-app)]/50 px-4 py-3 text-sm text-[var(--text-app)] outline-none backdrop-blur-md transition-all placeholder:text-[var(--text-muted)] focus:border-fuchsia-500/50 focus:bg-[var(--bg-card)] focus:ring-4 focus:ring-fuchsia-500/10"
                      />
                      <button
                        type="submit"
                        disabled={promoting}
                        className="relative flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-fuchsia-600 to-pink-600 px-6 py-3.5 text-sm font-semibold text-[var(--text-app)] shadow-lg transition-all hover:scale-[1.02] hover:shadow-fuchsia-600/30 active:scale-95 disabled:scale-100 disabled:opacity-50"
                      >
                        {promoting ? <Spinner size={16} /> : "Grant Access"}
                      </button>
                    </form>
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="overflow-hidden rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] backdrop-blur-xl shadow-2xl shadow-black/5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-card)] bg-[var(--bg-app)]/30 p-6">
                  <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-[var(--text-app)]">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">📊</span>
                    System Entities
                  </h2>
                  <div className="flex items-center gap-3">
                    <select
                      value={sortBy}
                      onChange={(event) => {
                        setSortBy(event.target.value);
                        setPage(0);
                      }}
                      className="cursor-pointer appearance-none rounded-xl border border-[var(--border-card)] bg-[var(--bg-app)]/50 px-4 py-2 text-xs font-semibold text-[var(--text-app)] outline-none backdrop-blur-md transition-all hover:bg-[var(--bg-card)] focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10"
                    >
                      {SORT_FIELDS.map((field) => (
                        <option key={field} value={field} className="bg-slate-900">
                          Order by: {field}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => setDirection((c) => (c === "asc" ? "desc" : "asc"))}
                      className="rounded-xl border border-[var(--border-card)] bg-[var(--bg-app)]/50 px-4 py-2 text-xs font-semibold text-[var(--text-app)] backdrop-blur-md transition-all hover:bg-[var(--bg-card)]"
                    >
                      {direction === "asc" ? "Ascending" : "Descending"}
                    </button>
                    <button
                      onClick={fetchUsers}
                      disabled={loading}
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400 transition-all hover:bg-indigo-500/30 disabled:opacity-50"
                    >
                      {loading ? <Spinner size={14} /> : "↻"}
                    </button>
                  </div>
                </div>

                <div className="px-6 py-4">
                  <Alert message={error} />
                </div>

                <div className="w-full overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border-card)] bg-[var(--bg-app)]/10">
                        <th className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">#</th>
                        <th className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">ID</th>
                        <th
                          className="cursor-pointer px-6 py-4 text-left text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)] transition-colors hover:text-[var(--text-app)]"
                          onClick={() => handleSort("username")}
                        >
                          Identifier <SortIcon field="username" sortBy={sortBy} direction={direction} />
                        </th>
                        <th
                          className="cursor-pointer px-6 py-4 text-left text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)] transition-colors hover:text-[var(--text-app)]"
                          onClick={() => handleSort("role")}
                        >
                          Clearance <SortIcon field="role" sortBy={sortBy} direction={direction} />
                        </th>
                        <th className="px-6 py-4 text-right text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-card)]">
                      {loading ? (
                        <tr>
                          <td colSpan={5} className="py-20 text-center">
                            <div className="flex justify-center">
                              <Spinner />
                            </div>
                          </td>
                        </tr>
                      ) : users.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-20 text-center text-[var(--text-muted)]">
                            No entities detected in the registry.
                          </td>
                        </tr>
                      ) : (
                        users.map((entry, index) => (
                          <tr
                            key={entry.id}
                            className="group transition-colors hover:bg-[var(--bg-app)]"
                          >
                            <td className="px-6 py-4 text-xs text-[var(--text-muted)]">
                              {page * size + index + 1}
                            </td>
                            <td className="px-6 py-4 font-mono text-[11px] text-[var(--text-muted)]">
                              #{entry.id}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-bold shadow-inner">
                                  {entry.username?.[0]?.toUpperCase()}
                                </div>
                                <span className="font-semibold text-[var(--text-app)] group-hover:text-[var(--text-app)] transition-colors">{entry.username}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <RolePill role={entry.role} />
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleEditRole(entry.username, entry.role)}
                                  className="rounded-lg border border-[var(--border-card)] bg-[var(--bg-app)]/50 px-3 py-1.5 text-xs font-medium text-[var(--text-app)] transition-all hover:bg-indigo-500/20 hover:text-indigo-300"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteUser(entry.username)}
                                  disabled={entry.username === user?.username}
                                  className="rounded-lg border border-[var(--border-card)] bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 transition-all hover:bg-red-500/20 hover:text-red-300 disabled:opacity-30"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-card)] bg-[var(--bg-app)]/30 p-6">
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    Showing <strong className="text-[var(--text-app)]">{(meta.page * size) + 1}</strong> to <strong className="text-[var(--text-app)]">{Math.min((meta.page + 1) * size, meta.totalElements)}</strong> of <strong className="text-[var(--text-app)]">{meta.totalElements}</strong>
                  </span>
                  <div className="flex gap-1.5 p-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)]">
                    <PageBtn onClick={() => setPage(0)} disabled={page === 0}>«</PageBtn>
                    <PageBtn onClick={() => setPage((c) => Math.max(c - 1, 0))} disabled={page === 0}>‹</PageBtn>
                    {pageNumbers.map((value) => (
                      <PageBtn key={value} onClick={() => setPage(value)} active={value === page}>
                        {value + 1}
                      </PageBtn>
                    ))}
                    <PageBtn onClick={() => setPage((c) => c + 1)} disabled={meta.last}>›</PageBtn>
                    <PageBtn onClick={() => setPage(pageCount - 1)} disabled={meta.last}>»</PageBtn>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function SortIcon({ field, sortBy, direction }) {
  if (sortBy !== field) return <span className="ml-1 opacity-20">↕</span>;
  return <span className="ml-1 text-indigo-400">{direction === "asc" ? "↑" : "↓"}</span>;
}

function StatCard({ icon, label, value }) {
  return (
    <div className="group relative overflow-hidden rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-6 backdrop-blur-xl shadow-xl shadow-black/5 transition-all hover:translate-y-[-4px] hover:shadow-indigo-500/10">
      <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-indigo-500/5 blur-2xl transition-all group-hover:bg-indigo-500/20"></div>
      <div className="relative z-10 flex items-center gap-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-fuchsia-500/20 text-2xl ring-1 ring-[var(--border-card)]">
          {icon}
        </div>
        <div>
          <div className="mb-1 text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">{label}</div>
          <div className="text-2xl font-black tracking-tight text-[var(--text-app)]">{value}</div>
        </div>
      </div>
    </div>
  );
}

function RolePill({ role }) {
  const isAdmin = role === "ROLE_ADMIN";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 scale-95 text-[10px] font-extrabold uppercase tracking-widest shadow-inner ${
        isAdmin
          ? "bg-fuchsia-100 dark:bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-400 ring-1 ring-fuchsia-500/30"
          : "bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-500/30"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${isAdmin ? "bg-fuchsia-600 dark:bg-fuchsia-400" : "bg-emerald-600 dark:bg-emerald-400"}`}></span>
      {isAdmin ? "Admin" : "User"}
    </span>
  );
}

function PageBtn({ children, onClick, disabled, active }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`min-w-[32px] rounded-lg px-2 py-1.5 text-xs font-bold transition-all disabled:opacity-30 disabled:hover:scale-100 ${
        active
          ? "bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/30"
          : "text-[var(--text-muted)] hover:bg-[var(--bg-app)] hover:text-[var(--text-app)]"
      }`}
    >
      {children}
    </button>
  );
}
