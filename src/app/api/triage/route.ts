import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { bugDescription, stepsToReproduce, environment } = await req.json();
    if (!bugDescription?.trim()) {
      return NextResponse.json({ error: "Bug description is required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert software engineer and bug triage specialist. Analyze bug reports thoroughly, assign appropriate priority and category, suggest root cause, and recommend the best assignee.`,
        },
        {
          role: "user",
          content: `Triage this bug report:

BUG DESCRIPTION:
${bugDescription}
${stepsToReproduce ? `\nSTEPS TO REPRODUCE:\n${stepsToReproduce}` : ""}
${environment ? `\nENVIRONMENT:\n${environment}` : ""}

Provide a complete triage report:

## TRIAGE SUMMARY

### Priority Assignment
Assign one: P0 (Critical) / P1 (High) / P2 (Medium) / P3 (Low) / P4 (Cosmetic)
Priority rationale: [Why this priority level]

### Category
Assign one: Frontend / Backend / Database / Security / Performance / API / Mobile / DevOps / Unknown
Category rationale: [Why this category]

### Root Cause Hypothesis
[Your best guess at the root cause based on the description]
Confidence level: [High / Medium / Low]
Reasoning: [Brief explanation]

### Recommended Assignee
[Frontend Engineer / Backend Engineer / Database Engineer / Security Engineer / DevOps]
Why: [Reasoning based on the category]

## SUGGESTED TICKET FORMAT

Generate a complete Jira/Linear-style ticket:

**Title:**
**Description:**
**Priority:** [assigned priority]
**Labels:** [category, bug, [relevant labels]]
**Assignee:** [recommended]
**Acceptance Criteria:**
1. [ ]
2. [ ]
3. [ ]

## REPRODUCTION GUIDE
[If steps were provided, validate and improve them. If not, suggest the steps to reproduce]

## TECHNICAL NOTES
[Any additional technical observations or recommendations]

## ESCALATION RECOMMENDATION
[Should this be escalated? To whom? Based on what criteria?]

Be specific and actionable.`,
        },
      ],
      max_tokens: 1200,
      temperature: 0.5,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Triage failed." }, { status: 500 });
  }
}
