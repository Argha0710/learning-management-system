import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./src/models/userModel.js";
import main from "./src/config/database.js";
import "dotenv/config";

const seedDatabase = async () => {
  try {
    const dbUri = process.env.DB_CONNECT_STRING;
    if (!dbUri) {
      console.error("Error: DB_CONNECT_STRING is not defined in backend/.env");
      process.exit(1);
    }

    console.log(`Connecting to MongoDB at: ${dbUri}...`);
    await main();
    console.log("Connected to MongoDB successfully!");

    // Clear existing users to start clean
    console.log("Clearing existing users...");
    await User.deleteMany({});

    // Hash the password
    const hashedPassword = await bcrypt.hash("password", 10);

    // Create default users
    const users = [
      {
        fullName: "Sarah Jenkins",
        email: "teacher@lms.com",
        password: hashedPassword,
        role: "instructor",
      },
      {
        fullName: "Argha Dey",
        email: "student@lms.com",
        password: hashedPassword,
        role: "student",
      },
      {
        fullName: "System Root",
        email: "admin@lms.com",
        password: hashedPassword,
        role: "admin",
      },
    ];

    console.log("Seeding users...");
    const createdUsers = await User.create(users);
    console.log(`Seeding complete! Successfully created ${createdUsers.length} users:`);
    createdUsers.forEach((u) => {
      console.log(`- Name: ${u.fullName} | Email: ${u.email} | Role: ${u.role}`);
    });

  } catch (error) {
    console.error("Failed to seed database:", error);
  } finally {
    await mongoose.connection.close();
    console.log("Database connection closed.");
    process.exit(0);
  }
};

seedDatabase();
