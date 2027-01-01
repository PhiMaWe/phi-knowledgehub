/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const express = require("express");

let root;
let server;
let base;
const previous = {
  NODE_ENV: process.env.NODE_ENV,
  STORAGE_DIR: process.env.STORAGE_DIR,
};

beforeAll(async () => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "multer-"));
  fs.mkdirSync(path.join(root, "server", "storage"), { recursive: true });
  fs.mkdirSync(path.join(root, "collector", "hotdir"), { recursive: true });
  process.env.NODE_ENV = "production";
  process.env.STORAGE_DIR = path.join(root, "server", "storage");

  const { handleFileUpload } = require("../../../utils/files/multer");
  const app = express();
  app.post("/upload", handleFileUpload, (request, response) =>
    response.json({
      name: request.file.originalname,
      content: fs.readFileSync(request.file.path, "utf8"),
    })
  );
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
  for (const [key, value] of Object.entries(previous)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  fs.rmSync(root, { recursive: true, force: true });
});

describe("handleFileUpload", () => {
  it("keeps umlauts in uploaded filenames and the file content", async () => {
    const form = new FormData();
    form.append("file", new Blob(["Inhalt"]), "Übersicht.pdf");
    const response = await fetch(`${base}/upload`, {
      method: "POST",
      body: form,
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      name: "Übersicht.pdf",
      content: "Inhalt",
    });
  });
});
