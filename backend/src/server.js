const app = require("./app");
const ENVIRONMENT = require("./shared/config/environment");
const {
  connectDatabase,
  disconnectDatabase,
} = require("./shared/database/connection");

async function startServer() {
  await connectDatabase();

  const server = app.listen(ENVIRONMENT.PORT, () => {
    console.log(`🚀  NyayaSetu server running at http://localhost:${ENVIRONMENT.PORT}`);
  });

  const handleShutdown = async (signal) => {
    console.log(`\nReceived ${signal}. Gracefully shutting down...`);
    server.close(async () => {
      await disconnectDatabase();
      console.log("HTTP server closed.");
      process.exit(0);
    });
  };

  process.on("SIGINT", () => handleShutdown("SIGINT"));
  process.on("SIGTERM", () => handleShutdown("SIGTERM"));

  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = {
  startServer,
};

