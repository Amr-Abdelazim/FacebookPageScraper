
import puppeteer from "puppeteer";
import fs from "fs";
export async function fetch_urls() {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    const cookies = JSON.parse(fs.readFileSync("cookies.json"));
    await page.setCookie(...cookies);

    const postUrls = new Set();
    page.on("requestfinished", async (req) => {
        const url = req.url();
        if (url.includes("/ajax/bulk-route-definitions/")) {
            const res = req.response();
            const text = await res.text();
            const postLinks = Array.from(
                text.matchAll(/\/[a-zA-Z0-9_.-]+\/posts\/pfbid[^\s"']+/g),
                m => m[0].split("?")[0] // strip query params
            );
            for (let l of postLinks) {
                postUrls.add('https://www.facebook.com/' + l);
            }
        }
    });

    await page.goto("https://www.facebook.com/EgyptianCabinet", { waitUntil: "networkidle2" });

    for (let i = 0; postUrls.size < 20 && i < 60; i++) {
        await page.mouse.wheel({ deltaY: 1000 });
        await new Promise(r => setTimeout(r, 2000));
    }
    await browser.close();
    return [...postUrls];
}