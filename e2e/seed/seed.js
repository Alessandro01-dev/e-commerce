const readline = require("node:readline/promises");
const { randomBytes } = require("node:crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { User, Product, Order, Review } = require("./models");

const usersData = require("./usersData");
const productsData = require("./productsData");
const reviewsData = require("./reviewsData");

const ALLOWED_DATABASES = ["ecommerce", "ecommerce_dev", "ecommerce_test"];
const PRODUCTION_DATABASE = "ecommerce";

const getDatabaseName = (url) => {
  try {
    return new URL(url).pathname.replace(/^\//, "");
  } catch {
    return "";
  }
};

const confirmIfProduction = async (dbName) => {
  if (dbName !== PRODUCTION_DATABASE) return;

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const answer = await rl.question(
    `This will ERASE and reseed the PRODUCTION database "${dbName}". Type its name to continue: `,
  );
  rl.close();

  if (answer.trim() !== dbName) {
    throw new Error("Confirmation failed: nothing was changed.");
  }
};

const seedDB = async () => {
  try {
    const dbName = getDatabaseName(process.env.DB_URL ?? "");
    if (!ALLOWED_DATABASES.includes(dbName)) {
      throw new Error(
        `Refusing to seed database "${dbName}". Allowed: ${ALLOWED_DATABASES.join(", ")}.`,
      );
    }
    console.log(`Target database: ${dbName}`);
    await confirmIfProduction(dbName);

    await mongoose.connect(process.env.DB_URL);

    await User.deleteMany({});
    await Product.deleteMany({});
    await Review.deleteMany({});
    await Order.deleteMany({});
    console.log("Database cleared! 🧹");

    const usersToCreate = await Promise.all(
      usersData.map(async ({ name, surname, email }) => ({
        name,
        surname,
        email,
        password: await bcrypt.hash(randomBytes(32).toString("hex"), 10),
        isSeller: true,
      })),
    );
    const createdUsers = await User.create(usersToCreate);
    console.log(`- Created ${createdUsers.length} sellers`);

    const productsToCreate = productsData.map((product, index) => ({
      ...product,
      rating: { rate: 0, count: 0 },
      seller: createdUsers[index % createdUsers.length]._id,
    }));
    const createdProducts = await Product.insertMany(productsToCreate);
    const categories = new Set(createdProducts.map((p) => p.category));
    console.log(
      `- Created ${createdProducts.length} products in ${categories.size} categories`,
    );

    const reviews = Array.isArray(reviewsData)
      ? reviewsData
      : reviewsData.reviewsData;
    const usedPairs = new Set();

    const reviewsToCreate = reviews.map((review) => {
      const product = createdProducts[review.productIdx];
      let userIndex = review.userIdx;

      while (
        usedPairs.has(`${userIndex % createdUsers.length}-${product._id}`)
      ) {
        userIndex++;
      }

      const finalIndex = userIndex % createdUsers.length;
      usedPairs.add(`${finalIndex}-${product._id}`);

      return {
        comment: review.comment,
        rating: review.rating,
        user: createdUsers[finalIndex]._id,
        product: product._id,
      };
    });
    await Review.insertMany(reviewsToCreate);
    console.log(`- Created ${reviewsToCreate.length} reviews`);

    const totals = new Map();
    for (const review of reviewsToCreate) {
      const key = String(review.product);
      const entry = totals.get(key) ?? { sum: 0, count: 0 };
      entry.sum += review.rating;
      entry.count += 1;
      totals.set(key, entry);
    }
    await Product.bulkWrite(
      [...totals].map(([id, { sum, count }]) => ({
        updateOne: {
          filter: { _id: id },
          update: {
            $set: {
              "rating.rate": Math.round((sum / count) * 10) / 10,
              "rating.count": count,
            },
          },
        },
      })),
    );
    console.log("- Updated product ratings");

    console.log("Database Seeded Successfully! 🌱");
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error("Error during seeding:", err);
    process.exit(1);
  }
};

seedDB();
