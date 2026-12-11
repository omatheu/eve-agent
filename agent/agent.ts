import { createGoogle } from "@ai-sdk/google";
import { defineAgent } from "eve";

const google = createGoogle({ apiKey: process.env.GEMINI_API_KEY });

export default defineAgent({
  model: google(process.env.GEMINI_MODEL || "gemini-3.5-flash-lite"),
  reasoning: "high",
});
