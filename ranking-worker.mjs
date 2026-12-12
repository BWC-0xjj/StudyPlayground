import data from "./rank-data.js";

const origin = "https://bwc-0xjj.github.io";
const schema = "CREATE TABLE IF NOT EXISTS scores (owner TEXT PRIMARY KEY, week TEXT NOT NULL, alias INTEGER NOT NULL, points INTEGER NOT NULL)";
const prune = "DELETE FROM scores WHERE week < ?";
const leaderboard = `WITH ranked AS (
  SELECT owner, alias, points, rank() OVER (ORDER BY points DESC) AS rank,
    row_number() OVER (ORDER BY points DESC,alias,owner) AS position
  FROM scores WHERE week=?
) SELECT rank,alias,points,owner=? AS mine FROM ranked WHERE position<=20 OR owner=? ORDER BY position`;

export default {
  async scheduled(event, {DB}) {
    await DB.batch([DB.prepare(schema), DB.prepare(prune).bind(data.week()[0])]);
  },
  async fetch(request, {DB}) {
    const headers = {
      "Access-Control-Allow-Origin":origin,
      "Access-Control-Allow-Headers":"Content-Type",
      "Access-Control-Allow-Methods":"GET,POST,OPTIONS",
      "Cache-Control":"no-store"
    };
    const error = status => new Response(null,{status,headers});
    if (new URL(request.url).pathname !== "/ranking") return error(404);
    if (request.headers.get("Origin") && request.headers.get("Origin") !== origin) return error(403);
    if (request.method === "OPTIONS") return error(204);
    const week = data.week()[0];
    const statements = [DB.prepare(schema)];
    let owner = "";
    if (request.method === "POST") {
      if (request.headers.get("Content-Type") !== "application/json") return error(415);
      const length = Number(request.headers.get("Content-Length"));
      if (!length || length > 1024) return error(413);
      const input = await request.json().catch(()=>null);
      if (!input || typeof input.device !== "string" || !/^[a-f0-9]{64}$/.test(input.device)) return error(400);
      const digest = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(input.device));
      owner = Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,"0")).join("");
      if (input.leave === true) {
        statements.push(DB.prepare("DELETE FROM scores WHERE owner=?").bind(owner));
      } else {
        const {alias,points} = input;
        if (input.week!==week || !Number.isInteger(alias) || alias<0 || alias>=data.first.length*data.last.length ||
          !Number.isInteger(points) || points<0 || points>604800) return error(400);
        statements.push(DB.prepare(`INSERT INTO scores VALUES(?,?,?,?)
          ON CONFLICT(owner) DO UPDATE SET week=excluded.week,alias=excluded.alias,
          points=CASE WHEN week=excluded.week THEN max(scores.points,excluded.points) ELSE excluded.points END`)
          .bind(owner,week,alias,points));
      }
    } else if (request.method !== "GET") return error(405);
    statements.push(DB.prepare(leaderboard).bind(week,owner,owner));
    const result = await DB.batch(statements);
    return Response.json({week,rows:result.at(-1).results},{headers});
  }
};
