import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Patient from "@/models/Patient";
import Volunteer from "@/models/Volunteer";

const DEFAULT_PASSCODE = "jarurat-admin";

export async function GET(request) {
  try {
    const providedPasscode = request.headers.get("x-admin-passcode");
    const expectedPasscode = process.env.ADMIN_PASSCODE || DEFAULT_PASSCODE;

    if (!providedPasscode || providedPasscode !== expectedPasscode) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access" },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const [totalPatients, emergencyCases, totalVolunteers, recentRequests] =
      await Promise.all([
        Patient.countDocuments(),
        Patient.countDocuments({ severity: "High" }),
        Volunteer.countDocuments(),
        Patient.find({}, { name: 1, issue: 1, severity: 1, createdAt: 1 })
          .sort({ createdAt: -1 })
          .limit(8)
          .lean(),
      ]);

    return NextResponse.json(
      {
        success: true,
        data: {
          totalPatients,
          emergencyCases,
          totalVolunteers,
          recentRequests,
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
