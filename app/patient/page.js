"use client";

import { Phone, User } from "lucide-react";
import { useMemo, useState } from "react";
import LocationPicker from "../components/location-picker";
import RequestTimeline from "../components/request-timeline";
import SectionShell from "../components/section-shell";
import UICard from "../components/ui-card";
import { UIButton } from "../components/ui-button";
import ValidatedField from "../components/validated-field";

const initialForm = {
  fullName: "",
  issue: "",
  location: "",
  contact: "",
};

function SeverityBadge({ severity }) {
  const colorClass =
    severity === "High"
      ? "border-red-300/40 bg-red-500/15 text-red-200"
      : severity === "Medium"
        ? "border-amber-300/40 bg-amber-500/15 text-amber-200"
        : "border-emerald-300/40 bg-emerald-500/15 text-emerald-200";

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold tracking-wide uppercase ${colorClass}`}
    >
      {severity} Severity
    </span>
  );
}

function LoadingIndicator() {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-900/25 border-t-gray-900" />
      <span className="animate-pulse">Analyzing your symptoms...</span>
    </span>
  );
}

function AnalysisResult({ result }) {
  return (
    <UICard soft className="mt-6 p-6 fade-in-soft">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-white">AI Triage Result</h2>
        <SeverityBadge severity={result.severity} />
      </div>

      <p className="mt-4 text-sm leading-6 text-gray-200 sm:text-base">{result.advice}</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-cyan-300/20 bg-cyan-500/10 p-3">
          <p className="text-xs tracking-wide text-cyan-200 uppercase">Immediate Instruction</p>
          <p className="mt-1 text-sm text-cyan-100">{result.immediateInstruction}</p>
        </div>

        <div className="rounded-xl border border-emerald-300/20 bg-emerald-500/10 p-3">
          <p className="text-xs tracking-wide text-emerald-200 uppercase">Assigned Volunteer</p>
          <p className="mt-1 text-sm text-emerald-100">
            {result.assignedVolunteer?.name || "No volunteer assigned yet"}
          </p>
          {result.assignedVolunteer?.location ? (
            <p className="mt-1 text-xs text-emerald-200/90">
              {result.assignedVolunteer.location}
            </p>
          ) : null}
        </div>
      </div>

      {result.hospitalInfo ? (
        <div className="mt-4 rounded-xl border border-red-300/40 bg-red-500/15 p-3">
          <p className="text-xs tracking-wide text-red-200 uppercase">Nearby Hospital Info</p>
          <p className="mt-1 text-sm text-red-100">{result.hospitalInfo}</p>
        </div>
      ) : null}
    </UICard>
  );
}

export default function PatientPage() {
  const [form, setForm] = useState(initialForm);
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [timelineRunId, setTimelineRunId] = useState(0);

  const formErrors = useMemo(
    () => ({
      fullName:
        form.fullName.trim().length < 3
          ? "Enter your full name (at least 3 characters)."
          : "",
      issue:
        form.issue.trim().length < 10
          ? "Describe symptoms with at least 10 characters."
          : "",
      contact:
        /^[+]?[-()\d\s]{8,16}$/.test(form.contact.trim())
          ? ""
          : "Enter a valid contact number.",
      location:
        form.location.trim().length < 3
          ? "Select location from map or use auto-detect."
          : "",
    }),
    [form]
  );

  const isFormValid = useMemo(
    () => Object.values(formErrors).every((item) => !item),
    [formErrors]
  );

  const isHighSeverity = useMemo(() => result?.severity === "High", [result]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFieldBlur = (fieldName) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const allTouched = {
      fullName: true,
      issue: true,
      contact: true,
      location: true,
    };
    setTouched(allTouched);

    if (!isFormValid) {
      setErrorMessage("Please fix highlighted fields before submitting.");
      return;
    }

    setLoading(true);
    setResult(null);
    setErrorMessage("");

    try {
      const response = await fetch("/api/patient", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.fullName,
          issue: form.issue,
          location: form.location,
          contact: form.contact,
        }),
      });

      const payload = await response.json();

      if (!response.ok || !payload?.success || !payload?.data) {
        throw new Error(payload?.error || "Unable to process your request right now.");
      }

      setResult({
        severity: payload.data.severity,
        advice: payload.data.advice,
        immediateInstruction: payload.data.immediateInstruction,
        hospitalInfo: payload.data.hospitalInfo,
        assignedVolunteer: payload.data.assignedVolunteer,
        location: payload.data.location,
      });
      setTimelineRunId((prev) => prev + 1);
    } catch (error) {
      setErrorMessage(error.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SectionShell containerClassName="max-w-3xl">
      {isHighSeverity ? (
        <div className="alert-error mb-6 sm:text-base" role="alert">
          Immediate medical attention recommended
        </div>
      ) : null}

      {errorMessage ? (
        <div className="alert-error mb-6" role="alert">
          {errorMessage}
        </div>
      ) : null}

      <UICard className="p-6 sm:p-8">
        <div className="mb-6 text-center sm:mb-8">
          <h1 className="page-title">Patient Help</h1>
          <p className="page-subtitle mx-auto">
            Share your symptoms and let AI triage your case in seconds.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <ValidatedField
            id="fullName"
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            onBlur={() => handleFieldBlur("fullName")}
            placeholder="Aarav Sharma"
            icon={User}
            touched={touched.fullName}
            error={formErrors.fullName}
            helperText="Use your legal or commonly used full name."
          />

          <ValidatedField
            id="issue"
            label="Symptoms / Issue"
            name="issue"
            value={form.issue}
            onChange={handleChange}
            onBlur={() => handleFieldBlur("issue")}
            placeholder="Chest pain, fever, dizziness..."
            touched={touched.issue}
            error={formErrors.issue}
            helperText="Add key symptoms, duration, and intensity."
            multiline
            rows={6}
          />

          <ValidatedField
            id="contact"
            label="Contact"
            name="contact"
            value={form.contact}
            onChange={handleChange}
            onBlur={() => handleFieldBlur("contact")}
            placeholder="+91 98765 43210"
            icon={Phone}
            touched={touched.contact}
            error={formErrors.contact}
            helperText="Include phone number with country code when possible."
          />

          <LocationPicker
            label="Location"
            value={form.location}
            onChange={(nextLocation) => {
              setForm((prev) => ({ ...prev, location: nextLocation }));
            }}
            onBlur={() => handleFieldBlur("location")}
            touched={touched.location}
            error={formErrors.location}
            helperText="Click map to pin exact location or auto-detect current position."
          />

          <UIButton type="submit" disabled={loading} className="w-full">
            {loading ? <LoadingIndicator /> : "Analyze with AI"}
          </UIButton>

          {!loading ? (
            <p className="text-center text-xs text-gray-400">
              Your input stays private and is used only for triage guidance.
            </p>
          ) : null}
        </form>
      </UICard>

      {result ? <AnalysisResult result={result} /> : null}
      {result ? (
        <RequestTimeline
          key={timelineRunId}
          severity={result.severity}
          location={result.location || form.location}
        />
      ) : null}
    </SectionShell>
  );
}
