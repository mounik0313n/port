// Tell Bing, Yandex, Seznam and other IndexNow engines that the site's pages changed.
// Run after a deploy is live: node scripts/indexnow.mjs   (add --dry-run to only list the URLs)
// The key is public by design: IndexNow checks it at https://<site>/<key>.txt (public/<key>.txt).
import { readFileSync, readdirSync } from "node:fs";

const site = JSON.parse(readFileSync(new URL("../content/site.json", import.meta.url), "utf8")).meta.url.replace(/\/+$/, "");
const keyFile = readdirSync(new URL("../public/", import.meta.url)).find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) throw new Error("No IndexNow key file (public/<32 hex chars>.txt) found.");
const key = keyFile.slice(0, -4);
const host = new URL(site).host;

const xml = await (await fetch(`${site}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => m[1].replace(/&amp;/g, "&"))
  .filter((u) => new URL(u).host === host);
if (!urls.length) throw new Error(`No URLs for ${host} in the sitemap.`);

if (process.argv.includes("--dry-run")) {
  console.log(`Would submit ${urls.length} URLs for ${host} with key file ${keyFile}:\n${urls.join("\n")}`);
  process.exit(0);
}

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation: `${site}/${keyFile}`, urlList: urls.slice(0, 10000) }),
});
// 200 = accepted, 202 = accepted while the key is being checked (normal on the first ping).
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urls.length} URLs on ${host}`);
if (!res.ok) {
  console.log(await res.text());
  process.exit(1);
}
