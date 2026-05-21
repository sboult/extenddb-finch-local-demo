import { DynamoDBClient, GetItemCommand, ScanCommand } from "@aws-sdk/client-dynamodb";
import { NodeHttpHandler } from "@smithy/node-http-handler";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { Agent } from "node:https";
import dotenv from "dotenv";
dotenv.config({ override: true, quiet: true });

const ca = readFileSync(`${homedir()}/.extenddb/tls/cert.pem`);

const client = new DynamoDBClient({
  endpoint: "https://127.0.0.1:8000",
  region: "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
  requestHandler: new NodeHttpHandler({ httpsAgent: new Agent({ ca }) }),
});

const TABLE = "FavoriteColors";

const { Item } = await client.send(
  new GetItemCommand({ TableName: TABLE, Key: { userId: { S: "user1" } } })
);
console.log("GetItem user1:", Item?.favoriteColor?.S);

const { Items } = await client.send(new ScanCommand({ TableName: TABLE }));
console.log("\nAll items:");
for (const item of Items ?? []) {
  console.log(`  ${item.userId?.S} -> ${item.favoriteColor?.S}`);
}
