import { error } from "console";
import type { FastifyInstance } from "fastify";
import { DietPlaRequestSchema } from "../types";
import { generateDietPlan } from "../agent";

export async function planRoutes(app: FastifyInstance) {
  app.post("/plan", async (req, res) => {

    res.raw.setHeader("Access-Control-Allow-Origin", "*");
    res.raw.setHeader("Content-Type", "text/plain; charset=utf-8");

    res.raw.setHeader("Content-Type", "text/event-stream");
    res.raw.setHeader("Cache-Control", "no-cache");
    res.raw.setHeader("Connection", "keep-alive");

    const parse = DietPlaRequestSchema.safeParse(req.body);

    if(!parse.success) {
      return res.status(400).send({ 
        error: "Invalid request body",
        details: parse.error.flatten(issue => issue.message) 
      }); 
    }

    try {
      for await (const delta of generateDietPlan(parse.data)){
        res.raw.write(delta);
      }

      res.raw.end();
      
    } catch (err: any) {
      req.log.error(err);
      res.raw.write(`event: error\n ${JSON.stringify(err.message)}`); 
      res.raw.end();
    }

    return res;
  });
}