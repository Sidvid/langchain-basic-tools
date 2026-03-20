import { NextRequest, NextResponse } from "next/server";
import { ChatOpenAI } from "@langchain/openai";
import { createAgent, tool } from "langchain";
import { z } from "zod";
import { STATIC_TOOLS_PROMPT } from "@/app/utils/prompts";

// ----------- TOOLS ----------- //

// Coding Tool
const codingTool = tool(
  async ({ query }) => {
    return `💻 Coding Answer:\n${query}\n\n(You can integrate real code generation logic here)`;
  },
  {
    name: "coding_tool",
    description:
      "Use this for programming, code, debugging, or technical questions",
    schema: z.object({
      query: z.string(),
    }),
  },
);

// Math Tool
const mathTool = tool(
  async ({ query }) => {
    try {
      const result = eval(query); // ⚠️ replace with safe parser in production
      return `Result: ${result}`;
    } catch {
      return "Invalid math expression";
    }
  },
  {
    name: "math_tool",
    description: "Use this for math calculations and numerical problems",
    schema: z.object({
      query: z.string(),
    }),
  },
);

// General Tool
const generalTool = tool(
  async ({ query }) => {
    return `General Answer:\n${query}`;
  },
  {
    name: "general_tool",
    description:
      "Use this for general questions, explanations, or conversations",
    schema: z.object({
      query: z.string(),
    }),
  },
);

// ----------- API HANDLER ----------- //

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();

    const model = new ChatOpenAI({
      model: "gpt-4o-mini",
      temperature: 0,
    });

    const agent = createAgent({
      model,
      tools: [codingTool, mathTool, generalTool],
      systemPrompt: STATIC_TOOLS_PROMPT,
    });

    const response = await agent.invoke({
      messages: [
        {
          role: "user",
          content: message,
        },
      ],
    });
    console.log("RESPONSE", response);

    return NextResponse.json({
      output: response.messages?.at(-1)?.content,
      rawData: response,
      toolCalled: response?.messages[1]?.tool_calls?.[0]?.name ?? "No Tool",
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 },
    );
  }
}
