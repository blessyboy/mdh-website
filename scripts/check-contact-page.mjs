import { chromium } from "playwright-core";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
const base = process.env.PREVIEW_URL || "http://127.0.0.1:3010";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const result = { timestamp: new Date().toISOString(), pages: [], scenarios: [], violations: [], errors: [], realMailSent: false };
await mkdir("qa", { recursive: true });
try {
  for(const width of [1440,390,320]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    page.on("pageerror", error => result.errors.push(error.message));
    await page.goto(base+"/contact", { waitUntil: "networkidle" });
    await page.evaluate(async()=>{
      for(let y=0;y<document.documentElement.scrollHeight;y+=innerHeight){scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}
      await Promise.all([...document.images].filter(img=>img.getClientRects().length).map(img=>img.decode().catch(()=>{})));scrollTo(0,0);
    });
    for(const email of ["info@meridiandrivehotel.com","meridiandrivehotel@gmail.com"]) assert.equal(await page.locator(`.contact-details a[href="mailto:${email}"]`).count(),1);
    for(const phone of ["+233244510133","+233264657812","+233550761141"]) assert.equal(await page.locator(`.contact-details a[href="tel:${phone}"]`).count(),1);
    assert.equal(await page.locator('.inquiry-map a[href="https://ghanapostgps.com/map?gps=GN01891152"]').count(),1);
    assert.equal(await page.getByText("GN-0189-1152",{exact:true}).count(),2);
    const overflow = await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth); assert.equal(overflow,false);
    const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa","best-practice"]).analyze();
    result.violations.push(...axe.violations.map(v=>({width,id:v.id,nodes:v.nodes.map(n=>n.target)})));
    await page.screenshot({path:`qa/contact-updated-${width}.png`,fullPage:true});
    result.pages.push({width,overflow,violations:axe.violations.length});
    if(width===390) {
      await page.getByRole("button",{name:"Prepare Email",exact:true}).click();
      await page.locator("#contact-name").fill("Browser test"); await page.locator("#contact-email").fill("test@example.com");
      await page.locator("#contact-subject").selectOption("General Inquiry"); await page.locator("#contact-privacyConsent").check(); await page.locator("#contact-checkIn").fill("2028-12-10"); await page.locator("#contact-checkOut").fill("2028-12-12"); await page.locator("#contact-message").fill("A simulated browser test; no email will be sent.");
      await page.getByRole("button",{name:"Prepare Email",exact:true}).click();
      const draft = new URL(await page.getByRole("link",{name:"Open the draft"}).getAttribute("href"));
      assert.equal(draft.protocol,"mailto:"); assert.equal(draft.pathname,"info@meridiandrivehotel.com");
      assert.ok(new URLSearchParams(draft.search).get("body").includes("test@example.com"));
      result.scenarios.push("Client validation, prepared email recipient, and message contents");
    }
    await context.close();
  }
  assert.equal(result.violations.length,0); assert.equal(result.errors.length,0);
  console.log("PASS contact details, location/review links, 3 responsive/axe checks, client validation, and prepared email draft");
} catch(error) { result.failure=error.stack;console.error(error);process.exitCode=1; }
finally {await writeFile("qa/contact-page-check.json",JSON.stringify(result,null,2));await browser.close();}
