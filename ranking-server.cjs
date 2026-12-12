"use strict";

const http = require("node:http");
const {DatabaseSync} = require("node:sqlite");
const {createHash} = require("node:crypto");
const {join} = require("node:path");
const {homedir} = require("node:os");
const data = require("./rank-data.js");

const db = new DatabaseSync(process.env.RANK_DB || join(homedir(),"study-rank.sqlite"));
const origin = process.env.RANK_ORIGIN || "https://bwc-0xjj.github.io";
db.exec(`CREATE TABLE IF NOT EXISTS scores (
  owner TEXT PRIMARY KEY, week TEXT NOT NULL, alias INTEGER NOT NULL, points INTEGER NOT NULL
)`);
const upsert = db.prepare(`INSERT INTO scores VALUES(?,?,?,?)
  ON CONFLICT(owner) DO UPDATE SET alias=excluded.alias,points=max(scores.points,excluded.points)`);
const list = db.prepare(`WITH ranked AS (
  SELECT owner, alias, points, rank() OVER (ORDER BY points DESC) AS rank,
  row_number() OVER (ORDER BY points DESC,alias,owner) AS position FROM scores WHERE week=?
) SELECT rank,alias,points,owner=? AS mine FROM ranked WHERE position<=20 OR owner=? ORDER BY position`);
const prune = db.prepare("DELETE FROM scores WHERE week<>?");
const remove = db.prepare("DELETE FROM scores WHERE owner=?");
function cleanup() { prune.run(data.week()[0]); }
cleanup();
setInterval(cleanup,3600000).unref();

http.createServer(async (req,res)=>{
  function reply(code,body={}) {
    res.writeHead(code,{"Content-Type":"application/json","Cache-Control":"no-store"});
    res.end(JSON.stringify(body));
  }
  if (req.url!=="/ranking") return reply(404);
  if (req.headers.origin && req.headers.origin!==origin) return reply(403);
  res.setHeader("Access-Control-Allow-Origin",origin);
  res.setHeader("Access-Control-Allow-Headers","Content-Type");
  res.setHeader("Access-Control-Allow-Methods","GET,POST,OPTIONS");
  if (req.method==="OPTIONS") return reply(204);
  const week=data.week()[0];
  let owner="";
  try {
    if (req.method==="POST") {
      if (req.headers["content-type"]!=="application/json") return reply(415);
      let raw="";
      for await (const chunk of req) {
        raw+=chunk;
        if (raw.length>1024) return reply(413);
      }
      const input=JSON.parse(raw);
      if (typeof input.device!=="string" || !/^[a-f0-9]{64}$/.test(input.device)) return reply(400);
      owner=createHash("sha256").update(input.device).digest("hex");
      if (input.leave===true) remove.run(owner);
      else {
        const {alias,points}=input;
        if (input.week!==week || !Number.isInteger(alias) || alias<0 || alias>=data.first.length*data.last.length ||
          !Number.isInteger(points) || points<0 || points>604800) return reply(400);
        prune.run(week);
        upsert.run(owner,week,alias,points);
      }
    } else if (req.method!=="GET") return reply(405);
    reply(200,{week,rows:list.all(week,owner,owner)});
  } catch (error) {
    reply(error instanceof SyntaxError ? 400 : 500);
  }
}).listen(Number(process.env.PORT || 8787),process.env.HOST || "127.0.0.1");
