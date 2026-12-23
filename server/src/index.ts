import express from "express";
import cors from "cors";
import { createServer } from "node:http";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import { createContext, type GraphQLContext } from "./graphql/context.js";
import { resolvers, typeDefs } from "./graphql/schema.js";
import cookieParser from "cookie-parser";
import { initializeSocket } from "./socket/index.js";

const app = express();
const httpServer = createServer(app);
const server = new ApolloServer<GraphQLContext>({ typeDefs, resolvers });

await server.start(); // Apollo must start before it's attached to Express

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "huddle-api",
  });
});

app.use(
  "/graphql",
  cors({ origin: process.env.CLIENT_URL, credentials: true }),
  express.json(),
  cookieParser(),
  expressMiddleware(server, {
    context: createContext,
  }),
);

initializeSocket(httpServer);

const port = Number(process.env.PORT) || 4000;
httpServer.listen(port, () => {
  console.log(`🚀 GraphQL ready at http://localhost:${port}/graphql`);
  console.log(`🔌 Socket.IO ready at http://localhost:${port}`);
});
