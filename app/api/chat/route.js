import { NextResponse } from "next/server";
import { generateChatReply } from "@/lib/gemini";

export async function POST(request) {
  try {
    const body = await request.json();
    const messages = Array.isArray(body?.messages) ? body.messages : [];

    const normalizedMessages = messages
      .filter((msg) => msg?.text && typeof msg.text === "string")
      .map((msg) => ({
        role: msg?.role === "assistant" ? "assistant" : "user",
        text: msg.text,
      }));

    if (!normalizedMessages.length) {
      return NextResponse.json(
        { success: false, error: "No messages provided" },
        { status: 400 }
      );
    }

    const reply = await generateChatReply(normalizedMessages);

    return NextResponse.json({ success: true, reply }, { status: 200 });
  } catch {
    return NextResponse.json(
      { success: false, error: "Something went wrong" },
      { status: 500 }
    );
  }
}
