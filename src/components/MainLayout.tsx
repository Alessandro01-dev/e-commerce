import { auth } from "@/auth";
import CustomNavbar from "./CustomNavbar";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const user = session?.user
    ? { name: session.user.name ?? "", image: session.user.image ?? "" }
    : null;

  return (
    <div className="d-flex flex-column min-vh-100">
      <CustomNavbar user={user} />
      <main className="container flex-grow-1 py-3">{children}</main>
    </div>
  );
}
