import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import type { User } from "./types";
import { UserForm } from "./components/UserForm";
import { DeleteDialog } from "./components/DeleteDialog";
export default function App() {
  const users = useQuery({
    queryKey: ["users"],
    queryFn: ({ signal }) => api.list(signal),
  });
  const [form, setForm] = useState<User | "new" | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const rows = (users.data ?? []).filter((user) =>
    `${user.first_name} ${user.last_name} ${user.email}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  return (
    <>
      <header className="topbar">
        <a className="brand" href="/">
          people<span>.</span>
        </a>
        <span className="workspace-label">WORKSPACE / DIRECTORY</span>
        <div className="profile" aria-label="Muhammad Ali">
          MA
        </div>
      </header>
      <main>
        <div className="eyebrow">PEOPLE MANAGEMENT</div>
        <div className="page-heading">
          <div>
            <h1>A place for everyone.</h1>
            <p className="subtitle">
              Your people, their details. All in one place.
            </p>
          </div>
          <button
            className="primary"
            aria-label="Add user"
            onClick={() => {
              setNotice("");
              setForm("new");
            }}
          >
            ＋ Add user
          </button>
        </div>
        <div className="summary">
          <div>
            <span>Total people</span>
            <strong>{users.data?.length ?? "—"}</strong>
          </div>
          <p>
            A little organization.
            <br />A better connected team.
          </p>
          <span className="summary-tag">YOUR DIRECTORY</span>
        </div>
        {notice && (
          <div className="notice" role="status">
            {notice}
            <button
              aria-label="Dismiss notification"
              onClick={() => setNotice("")}
            >
              ×
            </button>
          </div>
        )}
        <section className="directory" aria-label="User directory">
          <div className="table-toolbar">
            <div>
              <h2>
                All users{" "}
                <span className="count">{users.data?.length ?? 0}</span>
              </h2>
              <p>Manage contact details and personal information.</p>
            </div>
            <input
              className="search"
              aria-label="Search users"
              placeholder="Search name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {users.isPending ? (
            <div className="empty" role="status">
              <span className="spinner" />
              Loading your directory…
            </div>
          ) : users.isError ? (
            <div className="empty" role="alert">
              <h3>We couldn’t load your directory</h3>
              <p>Check that the API is running, then try again.</p>
              <button className="secondary" onClick={() => users.refetch()}>
                Try again
              </button>
            </div>
          ) : !rows.length ? (
            <div className="empty">
              <h3>
                {search ? "No matching people" : "Your directory starts here"}
              </h3>
              <p>
                {search
                  ? "Try a different name or email address."
                  : "Add your first user to get started."}
              </p>
              <button
                className="secondary"
                onClick={() => (search ? setSearch("") : setForm("new"))}
              >
                {search ? "Clear search" : "Add your first user"}
              </button>
            </div>
          ) : (
            <div className="table-scroll">
              <table>
                <caption className="sr-only">
                  Users and their contact information
                </caption>
                <thead>
                  <tr>
                    {[
                      "Name",
                      "Email address",
                      "Gender",
                      "Age",
                      "Telephone",
                      "Actions",
                    ].map((label) => (
                      <th scope="col" key={label}>
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((user, i) => (
                    <tr key={user.id}>
                      <td>
                        <div className="person">
                          <span
                            className={`avatar tone-${i % 4}`}
                            aria-hidden="true"
                          >
                            {user.first_name.charAt(0)}
                            {user.last_name.charAt(0)}
                          </span>
                          <div>
                            <strong>
                              {user.first_name} {user.last_name}
                            </strong>
                            <small>
                              USER #{String(user.id).padStart(3, "0")}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <a className="email" href={`mailto:${user.email}`}>
                          {user.email}
                        </a>
                      </td>
                      <td>
                        <span className="gender">{user.gender}</span>
                      </td>
                      <td>{user.age}</td>
                      <td className="telephone">{user.telephone || "—"}</td>
                      <td>
                        <div className="row-actions">
                          <button
                            aria-label={`Edit ${user.first_name} ${user.last_name}`}
                            onClick={() => {
                              setNotice("");
                              setForm(user);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            className="delete-button"
                            aria-label={`Delete ${user.first_name} ${user.last_name}`}
                            onClick={() => {
                              setNotice("");
                              setDeleting(user);
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="table-footer">
            <span>
              {users.isPending
                ? "Loading"
                : `Showing ${rows.length} of ${users.data?.length ?? 0} users`}
            </span>
            <span>
              {users.isFetching && !users.isPending
                ? "Refreshing…"
                : "Made for meaningful connections"}
            </span>
          </div>
        </section>
        <footer>
          <span>people. / User management</span>
          <span>Simple. Organized. Connected.</span>
        </footer>
      </main>
      {form && (
        <UserForm
          user={form === "new" ? undefined : form}
          onClose={() => setForm(null)}
          onSuccess={(message) => {
            setNotice(message);
            setForm(null);
          }}
        />
      )}
      {deleting && (
        <DeleteDialog
          user={deleting}
          onClose={() => setDeleting(null)}
          onSuccess={() => {
            setNotice("User deleted successfully.");
            setDeleting(null);
          }}
        />
      )}
    </>
  );
}
