import puppeteer from "puppeteer";
import fs from "fs";

export async function manualLogin() {
    const browser = await puppeteer.launch({ headless: false });
    const page = await browser.newPage();
    const cookiesDB = JSON.parse(fs.readFileSync("cookies.json"));
    await page.setCookie(...cookiesDB);
    await page.goto("https://www.facebook.com/login", { waitUntil: "networkidle2" });

    console.log("Please log in manually...");

    await page.waitForFunction(
        'window.location.href !== "https://www.facebook.com/login"',
        { timeout: 0 } // wait forever
    );

    console.log("Login detected!");

    const cookies = await page.cookies();
    fs.writeFileSync("cookies.json", JSON.stringify(cookies, null, 2));

    console.log("Cookies saved!");
    await browser.close();
}