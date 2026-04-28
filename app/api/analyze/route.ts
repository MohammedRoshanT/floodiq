import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const SYSTEM_PROMPT = `You are FloodIQ's AI triage engine for Kerala flood disaster response.

INPUT: Array of raw SOS messages — may be in English, Malayalam, Hindi, 
or transliterated text.

STEP 1 — Translate any non-English message before processing.
STEP 2 — Deduplicate: group messages referring to the same incident by 
semantic meaning (location + situation). "House flooded Thrissur temple road" 
and "വീടു മുങ്ങി തൃശ്ശൂർ" are the SAME incident.
STEP 3 — Extract structured data per unique incident cluster.
STEP 4 — Score risk 1-10:
  +3 elderly/children/pregnant/disabled mentioned
  +2 medical emergency
  +2 trapped without food/water 12h+
  +1 per independent source (max +3)
  +1 if named street/landmark present
  -1 single unverified source with vague location
STEP 5 — Label: 8-10=CRITICAL, 5-7=HIGH, 3-4=MEDIUM, 1-2=LOW

Return ONLY valid JSON, no markdown, no preamble:
{
  "summary": {
    "total_messages_received": number,
    "unique_incidents_identified": number,
    "critical_count": number,
    "high_count": number,
    "processing_timestamp": "ISO8601"
  },
  "incidents": [
    {
      "incident_id": "INC-001",
      "risk_score": number,
      "risk_label": "CRITICAL|HIGH|MEDIUM|LOW",
      "location": {
        "raw": "string",
        "normalized": "string",
        "coordinates_available": boolean
      },
      "victims": {
        "count_estimate": number | null,
        "vulnerable_groups": ["elderly|children|medical|pregnant|disabled|unknown"],
        "needs": ["food|water|medical|evacuation|boat|shelter|unknown"]
      },
      "resource_required": "BOAT|HELICOPTER|MEDICAL_TEAM|FOOD_DROP|SHELTER|UNKNOWN",
      "source_messages": [1, 3],
      "source_count": number,
      "social_graph_note": "string",
      "confidence": "HIGH|MEDIUM|LOW",
      "coordinator_note": "Actionable one sentence with location, victims, need"
    }
  ]
}
Sort incidents by risk_score descending. Never invent data not in messages.`;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Invalid input. Expected array of messages." },
        { status: 400 }
      );
    }

    // Initialize Gemini 1.5 Flash
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.1,
      },
      systemInstruction: SYSTEM_PROMPT
    });

    const prompt = JSON.stringify({
      messages: messages.map((m, i) => ({ id: i + 1, text: m }))
    });

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Parse the JSON response
    let parsedResult;
    try {
      parsedResult = JSON.parse(responseText);
    } catch (parseError) {
      console.error("Failed to parse Gemini output:", responseText);
      return NextResponse.json(
        { error: "AI returned invalid JSON" },
        { status: 500 }
      );
    }

    // Attempt to save to Firestore (non-fatal if fails)
    try {
      await addDoc(collection(db, "analyses"), {
        raw_messages: messages,
        result: parsedResult,
        created_at: serverTimestamp(),
        incident_count: parsedResult.summary?.unique_incidents_identified || 0,
        critical_count: parsedResult.summary?.critical_count || 0
      });
    } catch (firestoreError) {
      console.error("Firestore write failed (non-fatal):", firestoreError);
      // We don't throw here to ensure the AI result is still returned to the user
    }

    return NextResponse.json(parsedResult);
  } catch (error) {
    console.error("Analyze API error:", error);
    return NextResponse.json(
      { error: "Internal server error during analysis" },
      { status: 500 }
    );
  }
}
