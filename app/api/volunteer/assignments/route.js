import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Patient from "@/models/Patient";
import Volunteer from "@/models/Volunteer";

const DEFAULT_VOLUNTEER_PASSCODE = "jarurat-volunteer";

export async function GET(request) {
  try {
    const passcode = request.headers.get("x-volunteer-passcode");
    const expectedPasscode =
      process.env.VOLUNTEER_PASSCODE || DEFAULT_VOLUNTEER_PASSCODE;

    if (!passcode || passcode !== expectedPasscode) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access" },
        { status: 401 }
      );
    }

    const url = new URL(request.url);
    const volunteerId = url.searchParams.get("volunteerId") || "";

    if (!mongoose.Types.ObjectId.isValid(volunteerId)) {
      return NextResponse.json(
        { success: false, error: "Valid volunteerId is required" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const volunteer = await Volunteer.findById(volunteerId).lean();
    if (!volunteer) {
      return NextResponse.json(
        { success: false, error: "Volunteer not found" },
        { status: 404 }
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
          volunteer,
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
