

import puppeteer from "puppeteer";
import fs from "fs";

export async function fetch_post(url) {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    const cookies = JSON.parse(fs.readFileSync("cookies.json"));
    await page.setCookie(...cookies);

    await page.goto(url, {
        waitUntil: "networkidle2"
    });

    await new Promise(resolve => setTimeout(resolve, 1000));

    const lastPost = await page.evaluate(() => {
        const article = document.querySelector("div[role='dialog'] div[role='article'] div[data-ad-rendering-role='story_message']");
        const photoLinks = document.querySelectorAll(
            "div[role='dialog'] div[role='article'] a[href^='https://www.facebook.com/photo']"
        );
        const hrefs = Array.from(photoLinks).map(a => a.href);
        if (!article) return null;

        return {
            text: article.innerText,
            time: new Date().toISOString(),
            hrefs: hrefs
        };
    });

    await browser.close();
    return lastPost;
}