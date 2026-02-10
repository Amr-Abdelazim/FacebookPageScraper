// filename: downloadImage.mjs
import puppeteer from "puppeteer";
import fs from "fs";
import https from "https";
import path from "path";


function downloadUrl(url, filepath) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(filepath);
        https.get(url, response => {
            response.pipe(file);
            file.on("finish", () => file.close(resolve));
        }).on("error", err => {
            fs.unlink(filepath, () => reject(err));
        });
    });
}

export async function download_image(photoUrl, filePath) {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    const cookies = JSON.parse(fs.readFileSync("cookies.json"));
    await page.setCookie(...cookies);

    await page.goto(photoUrl, { waitUntil: "networkidle2" });


    await page.waitForSelector('div[data-pagelet="MediaViewerPhoto"] img');

    const imageUrl = await page.$eval(
        'div[data-pagelet="MediaViewerPhoto"] img',
        img => img.src
    );

    await downloadUrl(imageUrl, filePath);

    await browser.close();
}
