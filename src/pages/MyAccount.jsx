import { useAuth } from "../context/AuthContext.jsx";

export default function MyAccount() {
  const { user, signOut } = useAuth();

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>My Account</h1>
          <p className="subtitle">
            Your email is unique to your account. Names can be shared by different
            users.
          </p>
        </div>
      </header>

      <section className="card account-card">
        <div className="account-row">
          <span className="label">Name</span>
          <span>{user.displayName || "Not provided"}</span>
        </div>

        <div className="account-row">
          <span className="label">Email</span>
          <span>{user.email}</span>
        </div>

        <div className="account-row">
          <span className="label">Sign-in method</span>
          <span>Google</span>
        </div>

        <button type="button" className="btn btn-secondary" onClick={signOut}>
          Sign out
        </button>
      </section>
    </div>
  );
}
