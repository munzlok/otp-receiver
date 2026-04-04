console.log("NEW VERSION DEPLOYED");
const express = require("express");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());

const otpStore = {};

// Extract OTP
function extractOTP(message) {
  if (!message) return null;

  let match = message.match(/(?:otp|code|verification)[^\w]*([A-Z0-9]{4,})/i);
  if (match) return match[1];

  match = message.match(/\b[A-Z0-9]+(?:-[A-Z0-9]+)*\b/i);
  return match ? match[0] : null;
}

// Webhook
app.post("/webhook", (req, res) => {
  console.log("BODY:", req.body);

  const data = req.body.data;

  if (!data) {
    console.log("No data field");
    return res.sendStatus(200);
  }

  if (data.type === "sms") {
    const message = data.message || "";
    const phone = "+61423171919";

    const otp = extractOTP(message);
    const now = new Date().toLocaleString();

    if (!otpStore[phone]) otpStore[phone] = {};

    otpStore[phone].previous = otpStore[phone].current;
    otpStore[phone].previousTime = otpStore[phone].currentTime;

    otpStore[phone].current = otp;
    otpStore[phone].currentTime = now;

    console.log(`OTP for ${phone}: ${otp}`);
  }

  res.sendStatus(200);
});

// View OTP
app.get("/phone/:number", (req, res) => {
  const number = req.params.number;
  const data = otpStore[number];

  if (!data) {
    return res.send(`<h2>No OTP yet for ${number}</h2>`);
  }

  res.send(`
    <h1>${number}</h1>
    <h2>Latest OTP: ${data.current}</h2>
    <p>${data.currentTime}</p>
    <hr>
    <h3>Previous: ${data.previous || "None"}</h3>
  `);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running"));

