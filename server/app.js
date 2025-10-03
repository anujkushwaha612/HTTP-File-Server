import http from "http";
import { open, readdir, readFile, rename, rm } from "fs/promises";
import mime from "mime-types";
import { createWriteStream } from "fs";

//? 🧠 `http.createServer()` creates an HTTP server on top of a low-level TCP server.
//? Internally uses the `net` module to handle TCP connections and the HTTP parser to
//? convert raw TCP byte streams into HTTP requests and responses (req, res).
//? - `req` is an IncomingMessage object parsed from the client's raw TCP stream.
//? - `res` is a ServerResponse object used to send structured HTTP responses.
//? When `server.listen()` is called, the TCP server binds to a port and waits for connections.

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "*");
  res.setHeader("Access-Control-Allow-Methods", "*");
  if (req.method === "GET") {
    if (req.url === "/favicon.ico") {
      return res.end("Not Found");
    }
    if (req.url === "/") {
      serverDirectory(req, res);
    } else {
      try {
        const [url, queryString] = req.url.split("?");
        const queryParam = {};
        queryString?.split("&").forEach((pair) => {
          const [key, value] = pair.split("=");
          queryParam[key] = value;
        });
        const fileHandle = await open(`./storage${decodeURIComponent(url)}`);
        const stats = await fileHandle.stat();
        if (stats.isDirectory()) {
          serverDirectory(req, res);
        } else {
          const readStream = fileHandle.createReadStream();
          res.setHeader("Content-Type", mime.contentType(url.slice(1)));
          res.setHeader("Content-Length", stats.size);
          if (queryParam.action === "download") {
            res.setHeader(
              "Content-Disposition",
              "attachment",
              `filename=${url.slice(1)}`
            );
          }
          readStream.pipe(res);
        }
      } catch (error) {
        console.log(error.message);
        res.end("Not Found!!");
      }
    }
  } else if (req.method === "OPTIONS") {
    res.end("OK");
  } else if (req.method === "POST") {
    const writeStream = createWriteStream(`./storage/${req.headers.filename}`);
    req.on("data", (chunk) => {
      writeStream.write(chunk);
    });
    req.on("end", () => {
      writeStream.end();
      res.end("File uploaded on the sever");
    });
  } else if (req.method === "DELETE") {
    req.on("data", async (chunk) => {
      try {
        const filename = chunk.toString();
        await rm(`./storage/${filename}`);
        res.end("File deleted Successfully");
      } catch (error) {
        res.end("File does not exist");
      }
    });
  } else if (req.method === "PATCH") {
    req.on("data", async (chunk) => {
      const data = JSON.parse(chunk.toString());
      await rename(
        `./storage/${data.oldFilename}`,
        `./storage/${data.newFilename}`
      );
    });
    res.end("File renamed");
  }
});

async function serverDirectory(req, res) {
  const [url] = req.url.split("?");
  const itemsList = await readdir(`./storage${decodeURIComponent(url)}`);
  // let dynamicHTML = "";
  // itemsList.forEach((item) => {
  //   dynamicHTML += `${item} <a href=".${
  //     req.url === "/" ? "" : req.url
  //   }/${encodeURIComponent(item)}?action=open">Open</a>
  //   <a href=".${req.url === "/" ? "" : req.url}/${encodeURIComponent(
  //     item
  //   )}?action=download">Download</a> <br>`;
  // });
  // const htmlBoilerplate = await readFile("./boilerplate.html", "utf-8");
  // res.end(htmlBoilerplate.replace("${dynamicHTML}", dynamicHTML));
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(itemsList));
}

server.listen(4000,"192.168.192.198", () => {
  console.log("Server started ");
});
