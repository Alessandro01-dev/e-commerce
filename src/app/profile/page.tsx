import { redirect } from "next/navigation";
import { auth } from "@/auth";
import Avatar from "@/components/Avatar";
import SellerCta from "@/components/SellerCta";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  await connectToDatabase();
  const user = await User.findById(session.user.id)
    .select("name surname email avatar isSeller")
    .lean();
  if (!user) redirect("/login");

  const fullName = `${user.name} ${user.surname}`.trim();

  return (
    <div className="profile-container py-4">
      <div className="d-flex align-items-center gap-3 mb-4">
        <Avatar name={fullName} src={user.avatar} size={72} />
        <div>
          <h1 className="fs-4 mb-1">{fullName}</h1>
          <p className="text-body-secondary mb-0">{user.email}</p>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          {user.isSeller ? (
            <>
              <span className="badge text-bg-dark mb-2">Seller account</span>
              <p className="mb-0 text-body-secondary">
                You can publish and manage your own products.
              </p>
            </>
          ) : (
            <>
              <span className="badge text-bg-secondary mb-2">
                Customer account
              </span>
              <p className="text-body-secondary">
                Want to sell your own products? Activate a seller account to
                publish and manage them.
              </p>
              <SellerCta />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
