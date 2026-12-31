import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { Review } from "@/models/Review";
import { User } from "@/models/User";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await connectToDatabase();

  const [products, categories, sellers, reviews] = await Promise.all([
    Product.countDocuments(),
    Product.distinct("category"),
    User.countDocuments({ isSeller: true }),
    Review.countDocuments(),
  ]);

  return (
    <main className="container py-5">
      <h1 className="mb-3">E-Commerce</h1>
      <p className="text-body-secondary">
        Foundation check: the database is connected.
      </p>
      <ul>
        <li>
          {products} products in {categories.length} categories
        </li>
        <li>{sellers} sellers</li>
        <li>{reviews} reviews</li>
      </ul>
    </main>
  );
}
