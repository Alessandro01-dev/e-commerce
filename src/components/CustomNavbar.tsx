import Link from "next/link";
import ProfileCard from "./ProfileCard";

export default function CustomNavbar({
  user,
}: {
  user: { name: string; image: string } | null;
}) {
  return (
    <nav className="site-navbar navbar py-3">
      <div className="container d-flex align-items-center justify-content-between">
        <Link href="/" className="navbar-brand fw-bold m-0">
          E-Commerce
        </Link>

        {user ? (
          <ProfileCard user={user} />
        ) : (
          <Link href="/login" className="btn btn-dark btn-sm">
            Log in
          </Link>
        )}
      </div>
    </nav>
  );
}
