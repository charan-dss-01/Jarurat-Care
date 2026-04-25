import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import Patient from "@/models/Patient";
import Volunteer from "@/models/Volunteer";

const demoCredentials = {
  username: "demo_volunteer",
  password: "demo123",
};

const demoAssignments = [
  {
    _id: "demo-a1",
    name: "Aman Patel",
    issue: "High fever and chest discomfort",
    severity: "High",
    location: "Mumbai",
    contact: "+91 90000 11001",
    immediateInstruction:
      "Keep patient seated, avoid movement, and call emergency support immediately.",
    hospitalInfo: "CityCare Emergency Center, Mumbai - Call: +91 22 4000 1111",
  },
  {
    _id: "demo-a2",
    name: "Neha Gupta",
    issue: "Persistent pain with mild breathing issue",
    severity: "Medium",
    location: "Mumbai",
    contact: "+91 90000 11002",
    immediateInstruction:
      "Monitor breathing, keep hydrated, and arrange quick clinical review.",
    hospitalInfo: "",
  },
];

export async function POST(request) {
  try {
    const body = await request.json();
    const username = (body?.username || "").trim().toLowerCase();
    const password = body?.password || "";

    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: "Username and password are required" },
        { status: 400 }
      );
    }

    if (
      username === demoCredentials.username &&
      password === demoCredentials.password
    ) {
      return NextResponse.json(
        {
          success: true,
          data: {
            volunteer: {
              _id: "demo-volunteer",
              name: "Demo Volunteer",
              username: demoCredentials.username,
              skills: "First Aid, General Help",
              location: "Mumbai",
            },
            assignments: demoAssignments,
          },
        },
        { status: 200 }
      );
    }

    await connectToDatabase();

    const volunteer = await Volunteer.findOne({ username }).lean();
    if (!volunteer) {
      return NextResponse.json(
        { success: false, error: "Invalid username or password" },
        { status: 401 }
      );
    }

    if (!volunteer.passwordHash) {
      return NextResponse.json(
        {
          success: false,
          error:
            "This volunteer account is from an older version. Please register again with username and password.",
        },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, volunteer.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, error: "Invalid username or password" },
        { status: 401 }
      );
    }

    const assignments = await Patient.find(
      { assignedVolunteerId: volunteer._id },
      {
        name: 1,
        issue: 1,
        severity: 1,
        location: 1,
        contact: 1,
        immediateInstruction: 1,
        hospitalInfo: 1,
        createdAt: 1,
      }
    )
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    return NextResponse.json(
      {
        success: true,
        data: {
          volunteer: {
            _id: volunteer._id,
            name: volunteer.name,
            username: volunteer.username,
            skills: volunteer.skills,
            location: volunteer.location,
          },
          assignments,
        },
      },
      { status: 200 }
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
