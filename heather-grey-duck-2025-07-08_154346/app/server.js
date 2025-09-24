const express = require("express");
const fetch = require("node-fetch");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const AZURE_KEY = process.env.AZURE_KEY;
const AZURE_REGION = process.env.AZURE_REGION;

app.post("/tts", async (req, res) => {
  const text = req.body.text;
  if (!text) return res.status(400).send("Missing text");

  const ttsEndpoint = `https://${AZURE_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`;
  const ssml = `
    <speak version='1.0' xml:lang='zh-HK'>
      <voice xml:lang='zh-HK' xml:gender='Female' name='zh-HK-HiuMaanNeural'>
        ${text}
      </voice>
    </speak>`;

  try {
    const response = await fetch(ttsEndpoint, {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": AZURE_KEY,
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "audio-16khz-32kbitrate-mono-mp3",
      },
      body: ssml,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Azure TTS failed:", errorText);
      return res.status(500).send("Azure TTS failed.");
    }

    // Convert response stream to buffer
    const audioBuffer = await response.buffer();

    res.set({
      "Content-Type": "audio/mpeg",
      "Content-Length": audioBuffer.length,
      "Content-Disposition": 'inline; filename="speech.mp3"',
    });

    console.log("Audio buffer size:", audioBuffer.length);
    res.send(audioBuffer);

  } catch (err) {
    console.error("Azure TTS error:", err);
    res.status(500).send("Server error");
  }
});

app.get("/tts", async (req, res) => {
  const text = req.query.text;
  if (!text) return res.status(400).send("Missing text");

  const ttsEndpoint = `https://${AZURE_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`;
  const ssml = `
    <speak version='1.0' xml:lang='zh-HK'>
      <voice xml:lang='zh-HK' xml:gender='Female' name='zh-HK-HiuMaanNeural'>
        ${text}
      </voice>
    </speak>`;

  try {
    const response = await fetch(ttsEndpoint, {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": AZURE_KEY,
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "audio-16khz-32kbitrate-mono-mp3",
      },
      body: ssml,
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(500).send(`TTS failed: ${errorText}`);
    }

    res.set({
      "Content-Type": "audio/mpeg",
      "Content-Disposition": 'inline; filename="speech.mp3"',
    });

    response.body.pipe(res);
  } catch (err) {
    console.error("Azure TTS error:", err);
    res.status(500).send("Server error");
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ TTS backend running on port ${PORT}`));
