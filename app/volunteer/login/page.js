"use client";

import { useRouter } from "next/navigation";
import { KeyRound, UserRound } from "lucide-react";
import { useMemo, useState } from "react";
import Container from "../../components/container";
import ValidatedField from "../../components/validated-field";

export default function VolunteerLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const errors = useMemo(
    () => ({
      username:
        username.trim().length < 4 ? "Username must be at least 4 characters." : "",
      password:
        password.length < 6 ? "Password must be at least 6 characters." : "",
    }),
    [password, username]
  );

  const canSubmit = useMemo(
    () => Object.values(errors).every((value) => !value),
    [errors]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTouched({ username: true, password: true });

    if (!canSubmit) {
      setErrorMessage("Please correct the highlighted fields.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/volunteer/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const payload = await response.json();
      if (!response.ok || !payload?.success || !payload?.data) {
        throw new Error(payload?.error || "Invalid credentials");
      }

      window.sessionStorage.setItem(
        "jaruratcare_volunteer_session",
        JSON.stringify(payload.data)
      );
      router.push("/volunteer/dashboard");
    } catch (error) {
      setErrorMessage(error.message || "Unable to login now.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="app-section">
      <Container className="max-w-xl">
        <div className="glass-card p-6 sm:p-8">
          <h1 className="page-title">Volunteer Login</h1>
          <p className="page-subtitle">
            Login with your unique volunteer username and password.
          </p>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <ValidatedField
              id="username"
              label="Username"
              name="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, username: true }))}
              placeholder="volunteer_username"
              icon={UserRound}
              touched={touched.username}
              error={errors.username}
              helperText="Use the same username created during registration."
            />

            <ValidatedField
              id="password"
              label="Password"
              name="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
              placeholder="Enter your password"
              icon={KeyRound}
              touched={touched.password}
              error={errors.password}
              helperText="Minimum 6 characters."
            />

            {errorMessage ? (
              <div className="alert-error" role="alert">
                {errorMessage}
              </div>
            ) : null}

            <button type="submit" disabled={isLoading} className="btn-primary w-full">
              {isLoading ? "Signing in..." : "Open Volunteer Panel"}
            </button>
          </form>

          <p className="mt-4 text-xs text-gray-400">
            Demo login: username demo_volunteer and password demo123.
          </p>
        </div>
      </Container>
    </section>
  );
}
