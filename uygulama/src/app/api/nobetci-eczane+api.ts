import { neon } from "@neondatabase/serverless";
import { dutyWindow, parseDuty, type DutyDataset } from "../../data/pharmacy-duty.cjs";

const unavailable = (status: "source_required"|"unavailable") =>
  Response.json({status,pharmacies:[],source:"Antalya Eczacı Odası"},{headers:{"Cache-Control":"no-store"}});

function fresh(payload:unknown, start:number, end:number): payload is DutyDataset {
  if (!payload || typeof payload!=="object") return false;
  const d=payload as DutyDataset;
  return Array.isArray(d.pharmacies) && d.pharmacies.length>0 && Date.parse(d.validFrom)===start && Date.parse(d.validUntil)===end && Date.now()<end;
}

export async function GET() {
  // Only official credentials issued for this exact application may enable the feed.
  const user=process.env.ANTALYA_EO_USERNAME, pass=process.env.ANTALYA_EO_PASSWORD, db=process.env.DATABASE_URL;
  if (!user || !pass || !db) return unavailable("source_required");
  const sql=neon(db);
  const window=dutyWindow();
  const respond=(payload:DutyDataset)=>Response.json({status:"ok",...payload,source:"Antalya Eczacı Odası"},{headers:{"Cache-Control":"no-store"}});
  try {
    // A shared cache/lease enforces the chamber's request limit even across hosting workers.
    await sql`CREATE TABLE IF NOT EXISTS iyi_yasam_pharmacy_duty (
      duty_day DATE PRIMARY KEY, attempts INTEGER NOT NULL DEFAULT 0,
      next_attempt TIMESTAMPTZ NOT NULL DEFAULT now(), payload JSONB
    )`;
    await sql`DELETE FROM iyi_yasam_pharmacy_duty WHERE duty_day < ${window.day}::date - 3`;
    await sql`INSERT INTO iyi_yasam_pharmacy_duty (duty_day) VALUES (${window.day}::date) ON CONFLICT DO NOTHING`;
    const rows=await sql`SELECT payload FROM iyi_yasam_pharmacy_duty WHERE duty_day=${window.day}::date`;
    if (fresh(rows[0]?.payload,window.start,window.end)) return respond(rows[0].payload);
    const claimed=await sql`UPDATE iyi_yasam_pharmacy_duty
      SET attempts=attempts+1,next_attempt=now()+interval '30 minutes'
      WHERE duty_day=${window.day}::date AND payload IS NULL AND attempts<3 AND next_attempt<=now()
      RETURNING attempts`;
    if (!claimed.length) return unavailable("unavailable");
    const url=new URL("https://www.antalyaeo.org.tr/nobetcieczaneler.xml");
    url.searchParams.set("username",user);url.searchParams.set("password",pass);
    const response=await fetch(url,{signal:AbortSignal.timeout(15000),headers:{Accept:"application/xml,text/xml"},redirect:"error"});
    if (!response.ok) return unavailable("unavailable");
    const payload=parseDuty(await response.text());
    if(!fresh(payload,window.start,window.end))return unavailable("unavailable");
    await sql`UPDATE iyi_yasam_pharmacy_duty SET payload=${JSON.stringify(payload)}::jsonb WHERE duty_day=${window.day}::date`;
    return respond(payload);
  } catch {
    // Never log the credential URL or claim an old schedule is current.
    return unavailable("unavailable");
  }
}
