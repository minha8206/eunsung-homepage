// 은성 워크 서버 함수: ① 사진·도면 올릴 자리 내주기  ② 휴대폰 알림(웹 푸시) 보내기
// 접속코드가 맞을 때만 동작한다. 알림 서명 키는 DB(app.config)에서 읽는다.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", pdf: "application/pdf" };
const BUCKET = "work";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let b: any;
  try { b = await req.json(); } catch { return json({ error: "bad_json" }, 400); }

  const url = Deno.env.get("SUPABASE_URL")!;
  const sb = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const code = String(b?.code ?? "");
  const { data: conf, error: confErr } = await sb.rpc("work_conf", { p_code: code });
  if (confErr || !conf) return json({ error: "bad_code" }, 401);

  if (b.action === "sign") {
    const ext = String(b.ext ?? "jpg").toLowerCase();
    if (!TYPES[ext]) return json({ error: "bad_ext" }, 400);
    const d = new Date();
    const path = `${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}.${ext}`;
    const { data, error } = await sb.storage.from(BUCKET).createSignedUploadUrl(path);
    if (error || !data) return json({ error: "sign_failed", detail: error?.message }, 500);
    return json({ url: data.signedUrl, path, pub: `${url}/storage/v1/object/public/${BUCKET}/${path}` });
  }

  if (b.action === "vapid") {
    if (conf.vapid_public) return json({ key: conf.vapid_public });
    const k = webpush.generateVAPIDKeys();
    const { data, error } = await sb.rpc("work_vapid", { p_code: code, p_pub: k.publicKey, p_priv: k.privateKey });
    if (error || !data) return json({ error: "vapid_failed", detail: error?.message }, 500);
    return json({ key: data });
  }

  if (b.action === "notify") {
    if (!conf.vapid_public || !conf.vapid_private) return json({ ok: true, sent: 0, failed: 0, gone: 0 });
    const { data: subs, error } = await sb.rpc("work_subs", {
      p_code: code, p_to: Array.isArray(b.to) ? b.to : null, p_from: String(b.from ?? ""), p_self: !!b.self,
    });
    if (error) return json({ error: "subs_failed", detail: error.message }, 500);
    webpush.setVapidDetails("mailto:" + (conf.contact || "eunsung@esstone.co.kr"), conf.vapid_public, conf.vapid_private);
    const payload = JSON.stringify({
      title: String(b.title ?? "은성 워크").slice(0, 80),
      body: String(b.body ?? "").slice(0, 200),
      url: String(b.url ?? "").slice(0, 100),
      tag: String(b.tag ?? "").slice(0, 80),
    });
    const gone: string[] = [];
    let sent = 0, failed = 0;
    await Promise.all((subs ?? []).map(async (s: any) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 86400, urgency: "high" });
        sent++;
      } catch (e: any) {
        if (e?.statusCode === 404 || e?.statusCode === 410) gone.push(s.endpoint); else failed++;
      }
    }));
    if (gone.length) await sb.rpc("work_prune", { p_endpoints: gone });
    return json({ ok: true, sent, failed, gone: gone.length });
  }
  return json({ error: "bad_action" }, 400);
});
