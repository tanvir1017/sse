const timeEl = document.getElementById("time") || createTimeElement();
const contentEl = document.getElementById("content") || createContentElement();

function createTimeElement() {
  const el = document.createElement("div");
  el.id = "time";
  el.style.cssText = "font-size: 24px; font-weight: bold;";
  document.body.appendChild(el);
  return el;
}

function createContentElement() {
  const el = document.createElement("div");
  el.id = "content";
  el.style.cssText = "margin-top: 20px; padding: 20px;";
  document.body.appendChild(el);
  return el;
}

// Stream text file content
const textEventSource = new EventSource("http://localhost:3000/stream-text");

textEventSource.addEventListener("chunk", (event) => {
  const { chunk } = JSON.parse(event.data);
  contentEl.innerHTML += chunk;
});

textEventSource.addEventListener("complete", (event) => {
  console.log("File streaming complete");
  contentEl.style.borderColor = "green";
});

// Time display
const timeEventSource = new EventSource("http://localhost:3000/current-time");

timeEventSource.addEventListener("time", (event) => {
  timeEl.textContent = `Current Time: ${event.data}`;
});

timeEventSource.addEventListener("color", (event) => {
  timeEl.style.color = event.data;
});
