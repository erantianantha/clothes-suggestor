import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import clinics from "./api/clinics.js";
createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  if (path === "/api/clinics") return clinics(req, res);
  const file = path === "/" ? "index.html" : path.slice(1);
  if (/^[a-z]+\.(html|js|css)$/.test(file)) {
    try {
      const body = await readFile("dist/" + file);
      res.setHeader(
        "Content-Type",
        file.endsWith("js")
          ? "text/javascript"
          : file.endsWith("css")
            ? "text/css"
            : "text/html",
      );
      return res.end(body);
    } catch {}
  }
  res.writeHead(404);
  res.end();
}).listen(4198, "127.0.0.1");
