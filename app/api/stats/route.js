import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Patient from "@/models/Patient";
import Volunteer from "@/models/Volunteer";

export async function GET() {
  try {
    await connectToDatabase();

    const [totalPatients, emergencyCases, totalVolunteers, recentRequests] =
      await Promise.all([
        Patient.countDocuments(),
        Patient.countDocuments({ severity: "High" }),
        Volunteer.countDocuments(),
        Patient.find({}, { name: 1, issue: 1, severity: 1, createdAt: 1 })
          .sort({ createdAt: -1 })
          .limit(6)
          .lean(),
      ]);

    return NextResponse.json(
      {
        totalPatients,
        emergencyCases,
        totalVolunteers,
        recentRequests,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        error: "Something went wrong",
      },
      { status: 500 }
    );
  }
}
