require("dotenv").config();
const mongoose = require("mongoose");
const MeetingRoom = require("../models/MeetingRoom");
const connectDB = require("../config/database");

const rooms = [
  {
    name: "Conference Room – Alpha",
    capacity: 10,
    isActive: true,
  },
  {
    name: "Conference Room – Beta",
    capacity: 8,
    isActive: true,
  },
  {
    name: "Meeting Room – Gamma",
    capacity: 6,
    isActive: true,
  },
  {
    name: "Meeting Room – Delta",
    capacity: 4,
    isActive: true,
  },
];

const seedRooms = async () => {
  try {
    await connectDB();

    // Clear existing rooms
    await MeetingRoom.deleteMany({});
    console.log("Cleared existing rooms");

    // Insert new rooms
    await MeetingRoom.insertMany(rooms);
    console.log("Seeded meeting rooms successfully");

    const insertedRooms = await MeetingRoom.find({});
    console.log(`Total rooms: ${insertedRooms.length}`);
    insertedRooms.forEach((room) => {
      console.log(`- ${room.name} (Capacity: ${room.capacity})`);
    });

    process.exit(0);
  } catch (error) {
    console.error("Error seeding rooms:", error);
    process.exit(1);
  }
};

seedRooms();
