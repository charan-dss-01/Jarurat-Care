"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, KeyRound, ShieldPlus, User, UserRound } from "lucide-react";
import { useMemo, useState } from "react";
import Container from "../components/container";
import LocationPicker from "../components/location-picker";
import ValidatedField from "../components/validated-field";

const initialForm = {
  fullName: "",
  username: "",
  password: "",
  skills: "",
  location: "",
};

export default function VolunteerPage() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const formErrors = useMemo(
    () => ({
      fullName:
        form.fullName.trim().length < 3
          ? "Full name must be at least 3 characters."
          : "",
      username:
        /^[a-z0-9_]{4,20}$/i.test(form.username.trim())
          ? ""
          : "Use 4-20 characters (letters, numbers, underscore).",
      password:
        form.password.length >= 6
          ? ""
          : "Password should be at least 6 characters.",
      skills:
        form.skills.trim().length < 3
          ? "Please mention your key support skills."
          : "",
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

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFieldBlur = (fieldName) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setTouched({
      fullName: true,
      username: true,
      password: true,
      skills: true,
      location: true,
    });

    if (!isFormValid) {
      setErrorMessage("Please fix highlighted fields before submitting.");
      return;
    }

    setIsSubmitting(true);
    setIsSuccess(false);
    setErrorMessage("");
    const submittedCredentials = {
      username: form.username,
      password: form.password,
    };

    try {
      const response = await fetch("/api/volunteer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.fullName,
          username: form.username,
          password: form.password,
          skills: form.skills,
          location: form.location,
        }),
      });

      const payload = await response.json();

      if (!response.ok || !payload?.success || !payload?.data) {
        throw new Error(payload?.error || "Unable to submit volunteer details.");
      }

      const loginResponse = await fetch("/api/volunteer/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submittedCredentials),
      });
      const loginPayload = await loginResponse.json();

      if (!loginResponse.ok || !loginPayload?.success || !loginPayload?.data) {
        throw new Error(loginPayload?.error || "Volunteer created, but login session failed.");
      }

      setIsSuccess(true);
      try {
        window.sessionStorage.setItem(
          "jaruratcare_volunteer_session",
          JSON.stringify(loginPayload.data)
        );
      } catch {
        // Ignore storage failures and continue normal UX.
      }
      setForm(initialForm);
      router.push("/volunteer/dashboard");
    } catch (error) {
      setErrorMessage(error.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="app-section">
      <Container className="max-w-3xl">
        <div className="glass-card p-6 sm:p-8">
          <div className="mb-6 text-center sm:mb-8">
            <h1 className="page-title">Volunteer Registration</h1>
            <p className="page-subtitle mx-auto">
              Join Jarurat Care and support patients in your community.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            {errorMessage ? (
              <div className="alert-error" role="alert">
                {errorMessage}
              </div>
            ) : null}

            <ValidatedField
              id="fullName"
              label="Full Name"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              onBlur={() => handleFieldBlur("fullName")}
              placeholder="Riya Mehta"
              icon={User}
              touched={touched.fullName}
              error={formErrors.fullName}
              helperText="This name appears in volunteer assignments."
            />

            <ValidatedField
              id="username"
              label="Username"
              name="username"
              value={form.username}
              onChange={handleChange}
              onBlur={() => handleFieldBlur("username")}
              placeholder="riya_helper"
              icon={UserRound}
              touched={touched.username}
              error={formErrors.username}
              helperText="Unique login ID for volunteer dashboard access."
            />

            <ValidatedField
              id="password"
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              onBlur={() => handleFieldBlur("password")}
              placeholder="Create a strong password"
              icon={KeyRound}
              touched={touched.password}
              error={formErrors.password}
              helperText="Use at least 6 characters."
            />

            <ValidatedField
              id="skills"
              label="Skills"
              name="skills"
              value={form.skills}
              onChange={handleChange}
              onBlur={() => handleFieldBlur("skills")}
              placeholder="First Aid, Nursing, General Help"
              icon={ShieldPlus}
              touched={touched.skills}
              error={formErrors.skills}
              helperText="Add comma-separated skills for better matching."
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
              helperText="Pin your active city/area to receive nearby assignments."
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full"
            >
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-900/25 border-t-gray-900" />
                  <span className="animate-pulse">Processing...</span>
                </span>
              ) : (
                "Join as Volunteer"
              )}
            </button>
          </form>
        </div>

        <div
          className={`mt-6 rounded-2xl border p-5 shadow-xl backdrop-blur-xl transition-all duration-500 ${
            isSuccess
              ? "translate-y-0 border-emerald-300/35 bg-emerald-500/15 opacity-100"
              : "pointer-events-none -translate-y-1 border-transparent bg-transparent opacity-0"
          }`}
          aria-live="polite"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-200" />
            <div>
              <p className="text-sm font-medium text-emerald-100 sm:text-base">
                Thank you for joining! You are now a part of Jarurat Care.
              </p>
              <Link href="/volunteer/login" className="mt-3 inline-flex text-sm font-semibold text-emerald-100 underline decoration-emerald-200/60 underline-offset-4 transition-colors hover:text-white">
                Login to Volunteer Dashboard
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
