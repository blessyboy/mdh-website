const { createServer } = require("node:http");
const next = require("next");

const port = Number.parseInt(process.env.PORT || "3000", 10);
const hostname = "0.0.0.0";

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("The hosting platform provided an invalid PORT value.");
}

const app = next({ dev: false, hostname, port });
const handle = app.getRequestHandler();

app.prepare()
  .then(() => {
    const server = createServer(async (request, response) => {
      try {
        await handle(request, response);
      } catch {
        response.statusCode = 500;
        response.end("Internal Server Error");
      }
    });

    server.listen(port, hostname, () => {
      console.log(`Next.js server listening on ${hostname}:${port}`);
    });
  })
  .catch(() => {
    console.error("Next.js failed to prepare. Check the application build and runtime logs.");
    process.exit(1);
  });
