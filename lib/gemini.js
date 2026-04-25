const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = "gemini-1.5-flash";

const FALLBACK_RESULT = {
  severity: "Medium",
  advice: "Please consult a healthcare professional.",
};

const FALLBACK_CHAT_REPLY =
  "I can help you navigate Jarurat Care (patient help, volunteering, admin access). If this is an emergency, call local emergency services immediately.";

function normalizeAnalysis(payload) {
  if (!payload || typeof payload !== "object") {
    return FALLBACK_RESULT;
  }

  const severity = ["Low", "Medium", "High"].includes(payload.severity)
    ? payload.severity
    : FALLBACK_RESULT.severity;

  const advice =
    typeof payload.advice === "string" && payload.advice.trim()
      ? payload.advice.trim()
      : FALLBACK_RESULT.advice;

  return { severity, advice };
}

function extractJsonObject(text) {
  if (!text || typeof text !== "string") {
    return null;
  }

  const fencedMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fencedMatch ? fencedMatch[1] : text;

  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return null;
  }

  return candidate.slice(firstBrace, lastBrace + 1);
}

function buildGeminiEndpointUrl() {
  if (!GEMINI_API_KEY) {
    return "";
  }

  return (
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    GEMINI_MODEL +
    ":generateContent?key=" +
    GEMINI_API_KEY
  );
}

export async function analyzeSymptoms(issueText) {
  const endpointUrl = buildGeminiEndpointUrl();
  if (!endpointUrl) {
    return FALLBACK_RESULT;
  }

  const prompt = [
    "You are a healthcare assistant for an NGO.",
    "",
    "Analyze the following patient symptoms:",
    String(issueText || ""),
    "",
    "Respond in this exact JSON format:",
    "{",
    '  "severity": "Low | Medium | High",',
    '  "advice": "Short simple advice for the patient"',
    "}",
    "",
    "Keep it concise and practical.",
  ].join("\n");

  try {
    const response = await fetch(endpointUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 120,
        },
      }),
    });

    if (!response.ok) {
      return FALLBACK_RESULT;
    }

    const data = await response.json();
    const modelText =
      data?.candidates?.[0]?.content?.parts
        ?.map((part) => part?.text || "")
        .join("\n") ||
      "";

    const jsonText = extractJsonObject(modelText);
    if (!jsonText) {
      return FALLBACK_RESULT;
    }

    const parsed = JSON.parse(jsonText);
    return normalizeAnalysis(parsed);
  } catch {
    return FALLBACK_RESULT;
  }
}

function toGeminiRole(role) {
  return role === "assistant" ? "model" : "user";
}

function normalizeChatReply(text) {
  if (typeof text !== "string") {
    return FALLBACK_CHAT_REPLY;
  }

  const trimmed = text.trim();
  return trimmed ? trimmed : FALLBACK_CHAT_REPLY;
}

function getHeuristicChatReply(messageText) {
  const input = (messageText || "").toLowerCase();

  if (/(emergency|ambulance|breath|breathing|chest pain|stroke|unconscious|bleeding)/i.test(input)) {
    return "If this is an emergency (severe symptoms, trouble breathing, chest pain, heavy bleeding), call local emergency services immediately. You can also submit a request on the Patient page so a volunteer can try to assist quickly.";
  }

  if (/(patient|get help|request help|symptom|triage)/i.test(input)) {
    return "To request help: open the Patient page, enter symptoms and contact, then pin your location on the map. You'll get immediate guidance and, when available, a nearby volunteer assignment.";
  }

  if (/(volunteer|signup|register|join)/i.test(input)) {
    return "To volunteer: open the Volunteer page, create a username + password, add your skills, and pick your location on the map. Then use Volunteer Dashboard to see assigned requests.";
  }

  if (/(login|password|username)/i.test(input)) {
    return "If you're a volunteer, use the Volunteer Login page and sign in with your username + password. If you just registered, you should be logged in automatically and redirected to the dashboard.";
  }

  if (/(admin|passcode|dashboard)/i.test(input)) {
    return "Admin access is protected by a passcode. Open the Admin page and enter the admin passcode to unlock the overview dashboard.";
  }

  return "Tell me what you’re trying to do (request patient help, volunteer, or admin). If you share your city and what you need, I can guide you to the right screen.";
}

export async function generateChatReply(messages) {
  const endpointUrl = buildGeminiEndpointUrl();
  const safeMessages = Array.isArray(messages) ? messages : [];
  const lastUserMessage = [...safeMessages]
    .reverse()
    .find((msg) => msg?.role === "user" && typeof msg?.text === "string");

  if (!endpointUrl) {
    return getHeuristicChatReply(lastUserMessage?.text || "");
  }

  const systemInstruction = [
    "You are Jarurat Care's in-app assistant.",
    "",
    "Rules:",
    "- Be concise and practical.",
    "- Do not claim to be a doctor.",
    "- For emergencies or severe symptoms, instruct the user to contact local emergency services immediately.",
    "- Prefer navigation help: point the user to Patient (/patient), Volunteer (/volunteer), Volunteer Dashboard (/volunteer/dashboard), Admin (/admin).",
    "- If you provide health guidance, keep it general and encourage professional care.",
  ].join("\n");

  const contents = [
    {
      role: "user",
      parts: [{ text: systemInstruction }],
    },
    ...safeMessages
      .filter((msg) => msg?.text && typeof msg.text === "string")
      .slice(-12)
      .map((msg) => ({
        role: toGeminiRole(msg.role),
        parts: [{ text: msg.text }],
      })),
  ];

  try {
    const response = await fetch(endpointUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents,
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 220,
        },
      }),
    });

    if (!response.ok) {
      return getHeuristicChatReply(lastUserMessage?.text || "");
    }

    const data = await response.json();
    const modelText =
      data?.candidates?.[0]?.content?.parts
        ?.map((part) => part?.text || "")
        .join("\n") ||
      "";

    return normalizeChatReply(modelText);
  } catch {
    return getHeuristicChatReply(lastUserMessage?.text || "");
  }
}
