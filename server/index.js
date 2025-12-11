console.log("Starting the server...");
import cors from "cors";
import express from "express";
import fs from "fs";
import path from "path";

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Sample route
app.get("/", (req, res) => {
  res.send("Hello, World!");
});

const colors = ["red", "green", "blue", "yellow", "purple", "orange"];

// SSE for markdown content in chunks
app.get("/stream-text", (req, res) => {
  res.header("Content-Type", "text/event-stream");
  res.header("Cache-Control", "no-cache");
  res.header("Connection", "keep-alive");
  res.flushHeaders();

  // Read the HTML file
  const filePath = path.join(process.cwd(), "server", "text.html");
  fs.readFile(filePath, "utf-8", (err, data) => {
    if (err) {
      res.write(
        `event: error\ndata: ${JSON.stringify({
          error: "Failed to read file",
        })}\n\n`
      );
      res.end();
      return;
    }
    console.log("Streaming file content...");

    // Send content in chunks (e.g., every 50 characters)
    const chunkSize = 1;
    for (let i = 0; i < data.length; i += chunkSize) {
      const chunk = data.slice(i, i + chunkSize);
      res.write(
        `event: chunk\ndata: ${JSON.stringify({
          chunk,
          index: Math.floor(i / chunkSize),
        })}\n\n`
      );
    }

    // Send complete event and close the connection to stop writing data
    res.write(
      `event: complete\ndata: ${JSON.stringify({
        message: "File streaming complete",
      })}\n\n`
    );
    // Stop the stream - no more data will be sent after this
    res.end();
  });
});

// SSE check
app.get("/current-time", (req, res) => {
  res.header("Content-Type", "text/event-stream");
  res.header("Cache-Control", "no-cache");
  res.header("Connection", "keep-alive");
  res.flushHeaders();

  const sendTime = () => {
    const currentTime = new Date().toLocaleTimeString();
    res.write(`data: ${currentTime}\n\n`);
    res.write(`event: time\ndata: ${currentTime}\n\n`);
    res.write(`event: color\ndata: ${getRandomColor()}\n\n`);
  };

  const intervalId = setInterval(sendTime, 1000);

  req.on("close", () => {
    clearInterval(intervalId);
  });
});

const getRandomColor = () => {
  return colors[Math.floor(Math.random() * colors.length)];
};

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on 🈂 http://localhost:${PORT}`);
});
