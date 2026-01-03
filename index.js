const express = require("express");
const puppeteer = require("puppeteer");

const app = express();
app.use(express.json({ limit: "50mb" }));

app.post("/decrypt", async (req, res) => {
    const { url } = req.body;

    if (!url) {
        return res.json({ status: false, error: "URL required" });
    }

    try {
        const browser = await puppeteer.launch({
            headless: "new",
            args: ["--no-sandbox", "--disable-setuid-sandbox"]
        });

        const page = await browser.newPage();

        await page.goto(url, {
            waitUntil: "networkidle2",
            timeout: 60000
        });

        // 🔥 EXACT console command
        const html = await page.evaluate(() => {
            return document.documentElement.outerHTML;
        });

        await browser.close();

        res.json({
            status: true,
            size_kb: (html.length / 1024).toFixed(2),
            html: html
        });

    } catch (e) {
        res.json({
            status: false,
            error: e.message
        });
    }
});

app.listen(3000, () => {
    console.log("Decrypt API running on port 3000");
});
