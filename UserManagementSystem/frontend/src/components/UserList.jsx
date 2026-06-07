function getInitials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function SkeletonRows() {
  return (
    <>
      {[1, 2, 3].map((i) => (
        <tr key={i} className="skeleton-row">
          <td><span className="skeleton skeleton--lg" /></td>
          <td><span className="skeleton" /></td>
          <td><span className="skeleton" /></td>
          <td><span className="skeleton skeleton--sm" /></td>
          <td><span className="skeleton skeleton--actions" /></td>
        </tr>
      ))}
    </>
  )
}

export default function UserList({ users, onView, onEdit, onDelete, isLoading }) {
  if (isLoading) {
    return (
      <section className="user-list card card--elevated">
        <div className="card__header">
          <div>
            <span className="card__eyebrow">Directory</span>
            <h2>User profiles</h2>
          </div>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Member</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <SkeletonRows />
            </tbody>
          </table>
        </div>
      </section>
    )
  }

  if (users.length === 0) {
    return (
      <section className="user-list card card--elevated">
        <div className="empty-state">
          <div className="empty-state__icon" aria-hidden="true">
            ∅
          </div>
          <h3>No users match your search</h3>
          <p>Adjust filters or create a new profile using the form.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="user-list card card--elevated">
      <div className="card__header">
        <div>
          <span className="card__eyebrow">Directory</span>
          <h2>User profiles</h2>
        </div>
      </div>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Member</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th className="th-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td data-label="Member">
                  <div className="member-cell">
                    <span className="avatar" aria-hidden="true">
                      {getInitials(user.name)}
                    </span>
                    <span className="member-cell__name">{user.name}</span>
                  </div>
                </td>
                <td data-label="Email">
                  <a href={`mailto:${user.email}`} className="table-link">
                    {user.email}
                  </a>
                </td>
                <td data-label="Phone">{user.phone || '—'}</td>
                <td data-label="Role">
                  <span className={`role-badge role-${user.role.toLowerCase()}`}>
                    {user.role}
                  </span>
                </td>
                <td data-label="Actions" className="actions">
                  <button type="button" className="btn btn-small btn-ghost" onClick={() => onView(user.id)}>
                    View
                  </button>
                  <button type="button" className="btn btn-small btn-secondary" onClick={() => onEdit(user)}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-small btn-danger-outline" onClick={() => onDelete(user)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
