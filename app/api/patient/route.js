import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Patient from "@/models/Patient";
import Volunteer from "@/models/Volunteer";

const HOSPITALS_BY_CITY = {
  mumbai: "CityCare Emergency Center, Mumbai - Call: +91 22 4000 1111",
  pune: "Lifeline Trauma Hospital, Pune - Call: +91 20 4100 2222",
  delhi: "MetroCare Hospital, Delhi - Call: +91 11 4200 3333",
  bangalore: "RapidAid Medical Center, Bangalore - Call: +91 80 4300 4444",
};

function analyzeIssue(issueText) {
  const issue = issueText.toLowerCase();
  const highKeywords = ["chest pain", "breathing", "accident", "severe"];
  const mediumKeywords = ["fever", "pain", "infection"];

  if (highKeywords.some((keyword) => issue.includes(keyword))) {
    return {
      severity: "High",
      advice: "Immediate medical attention is recommended.",
    };
  }

  if (mediumKeywords.some((keyword) => issue.includes(keyword))) {
    return {
      severity: "Medium",
      advice: "Consult a doctor soon and monitor your symptoms.",
    };
  }

  return {
    severity: "Low",
    advice: "Rest and basic care should help, monitor your condition.",
  };
}

function getImmediateInstruction(severity) {
  if (severity === "High") {
    return "Stay calm, keep the patient seated or lying down safely, and contact emergency medical services immediately.";
  }

  if (severity === "Medium") {
    return "Avoid physical strain, stay hydrated, and arrange a doctor consultation as soon as possible.";
  }

  return "Take rest, monitor symptoms for the next few hours, and seek medical help if the condition worsens.";
}

function getNearbyHospitalInfo(location, severity) {
  if (severity !== "High") {
    return "";
  }

  const cityKey = location.trim().toLowerCase();
  return (
    HOSPITALS_BY_CITY[cityKey] ||
    `Nearest emergency care for ${location}: Contact your local ambulance service at 108 immediately.`
  );
}

async function assignNearbyVolunteer(location) {
  const city = location.trim();
  if (!city) {
    return null;
  }

  const sameCityVolunteer = await Volunteer.findOne({
    location: { $regex: `^${city}$`, $options: "i" },
  })
    .sort({ createdAt: -1 })
    .lean();

  if (sameCityVolunteer) {
    return sameCityVolunteer;
  }

  return Volunteer.findOne({}).sort({ createdAt: -1 }).lean();
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, issue, location, contact } = body;

    if (!name || !issue || !location || !contact) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const triage = analyzeIssue(issue);
    const immediateInstruction = getImmediateInstruction(triage.severity);
    const hospitalInfo = getNearbyHospitalInfo(location, triage.severity);
    const assignedVolunteer = await assignNearbyVolunteer(location);

    const savedPatient = await Patient.create({
      name,
      issue,
      location,
      contact,
      assignedVolunteerId: assignedVolunteer?._id || null,
      assignedVolunteerName: assignedVolunteer?.name || "No volunteer assigned yet",
      severity: triage.severity,
      advice: triage.advice,
      immediateInstruction,
      hospitalInfo,
      createdAt: new Date(),
    });

    const patientData = savedPatient.toObject();

    return NextResponse.json(
      {
        success: true,
        data: {
          ...patientData,
          assignedVolunteer: assignedVolunteer
            ? {
                id: assignedVolunteer._id,
                name: assignedVolunteer.name,
                location: assignedVolunteer.location,
                skills: assignedVolunteer.skills,
              }
            : null,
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
