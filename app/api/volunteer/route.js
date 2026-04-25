import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import Volunteer from "@/models/Volunteer";

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, username, password, skills, location } = body;

    if (!name || !username || !password || !skills || !location) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const normalizedUsername = username.trim().toLowerCase();
    const existingVolunteer = await Volunteer.findOne({ username: normalizedUsername });
    if (existingVolunteer) {
      return NextResponse.json(
        { success: false, error: "Username already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const savedVolunteer = await Volunteer.create({
      name,
      username: normalizedUsername,
      passwordHash,
      skills,
      location,
    });

    const volunteerData = {
      _id: savedVolunteer._id,
      name: savedVolunteer.name,
      username: savedVolunteer.username,
      skills: savedVolunteer.skills,
      location: savedVolunteer.location,
      createdAt: savedVolunteer.createdAt,
    };

    return NextResponse.json(
      {
        success: true,
        data: volunteerData,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Something went wrong",
      },
      { status: 500 }
    );
  }
}
