import fs from "fs";
import type { DietPlanRequest } from "./types";
import OpenAI from "openai";
import { buildSystemPrompt, buildUserPrompt } from "./prompt";

const client= new OpenAI({
  apiKey: process.env.OPENAI_APE_KEY as string,
  timeout: 2 * 60 * 1000,
  logLevel: "debug"
});

export async function* generateDietPlan(input: DietPlanRequest) {
  const diretrizes = fs.readFileSync("./knowledge/diretrizes.md", "utf-8");

  const stream = await client.chat.completions.create({
    model: "gpt-5.4-mini",
    messages: [
      {role: "system", content: buildSystemPrompt()},
      {role: "user", content: buildUserPrompt(input)}
    ],
    temperature: 0.6,
    stream: true,
  });

  for await (const chunk of stream ){
    const delta = chunk.choices[0]?.delta?.content;
    if(delta) yield delta;
    // yield intenrrompe a execução e retorna de onde parou.
    // é como um return, mas que pausa a função em dez de encerrá-la.
  }

  return "OK";
}