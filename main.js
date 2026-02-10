import { fetch_urls } from "./fetch_urls.js";
import { fetch_post } from "./fetch_post.js";
import { download_image } from "./download_image.js";
import { Document, Packer, Paragraph, HeadingLevel } from "docx";
import fs from 'fs';
import path from "path";
import { manualLogin } from "./login.js";
import { Level } from "level";
const db = new Level("./id_db", { valueEncoding: "utf-8" });

function cleanName(name) {
    return name
        .replace(/[\\\/:*?"<>|]/g, '')
        .replace(/\.+$/, '')
        .trim().slice(0, 80);;
}

function make_title(text) {
    return text.split("\n").find(line => line.trim()) || "بدون عنوان";
}

function make_path(post) {
    const date = post.time.split("T")[0];

    const baseDir = path.join(".", "data", date);
    fs.mkdirSync(baseDir, { recursive: true });

    const title = cleanName(make_title(post.text));
    const folderName = `${title}_${date}`;

    const finalPath = path.join(baseDir, folderName);
    fs.mkdirSync(finalPath, { recursive: true });

    return finalPath;
}


async function saveWordFile(url, content, date, savePath) {
    const title = make_title(content);

    const doc = new Document({
        sections: [
            {
                children: [
                    new Paragraph({
                        text: title,
                        heading: HeadingLevel.HEADING_1,
                        bidirectional: true,
                        spacing: {
                            after: 300,
                        },
                    }),
                    ...content.split('\n').map(line => {
                        return new Paragraph({
                            text: line, bidirectional: true, spacing: {
                                after: 200,
                            },
                        });
                    }),

                    new Paragraph({
                        text: '\n\n',
                    }),
                    new Paragraph({
                        text: url,
                    }),
                    new Paragraph({
                        text: '\n\n\n',
                    }),
                    new Paragraph({
                        text: date,
                    }),
                ],
            },
        ],
    });

    const buffer = await Packer.toBuffer(doc);
    const filePath = path.join(savePath, cleanName(title) + ".docx");

    fs.writeFileSync(filePath, buffer);
}

async function check_id_exist(id) {

    try {
        if (await db.get(id) === "1") {
            console.log("hi");
            return true;
        }
        else
            return false;
    } catch (err) {


        return false;

    }
}
let TASK_NUMBER = 1;
async function tasks() {
    console.log("Task #" + TASK_NUMBER.toString());
    const urls = await fetch_urls();
    for (let idx = 2; idx < urls.length; idx++) {
        try {
            const spltUrl = urls[idx].split('/');
            const ID = spltUrl[spltUrl.length - 1];
            if (await check_id_exist(ID)) continue;
            console.log(ID);
            const post = await fetch_post(urls[idx]);
            const savePath = make_path(post);
            await saveWordFile(urls[idx], post.text, post.time.split('T')[0], savePath);
            if (post.hrefs && post.hrefs.length > 0) {
                await download_image(post.hrefs[0], path.join(savePath, '1.png'));
            }
            await db.put(ID, "1");
            console.log("Post Downloaded!!");
        } catch (err) {
            console.log(err);
        }

    }
    console.log("End of task #" + TASK_NUMBER.toString());
}

async function main() {

    try {
        await manualLogin();
        while (true) {
            await tasks();
            await new Promise(r => setTimeout(r, 5 * 60 * 1000)); // wait 5 minutes
        }

    } catch (err) {
        console.log(err);
    }

}

main();