import {
  DynamoDBClient,
  CreateTableCommand,
  PutItemCommand,
  DescribeTableCommand,
  waitUntilTableExists,
} from "@aws-sdk/client-dynamodb";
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

try {
  await client.send(new DescribeTableCommand({ TableName: TABLE }));
} catch (e: any) {
  if (e.name !== "ResourceNotFoundException") throw e;
  await client.send(
    new CreateTableCommand({
      TableName: TABLE,
      KeySchema: [{ AttributeName: "userId", KeyType: "HASH" }],
      AttributeDefinitions: [{ AttributeName: "userId", AttributeType: "S" }],
      BillingMode: "PAY_PER_REQUEST",
    })
  );
  await waitUntilTableExists({ client, maxWaitTime: 30 }, { TableName: TABLE });
  console.log(`Created table "${TABLE}"`);
}

const items = [
  { userId: "user1", favoriteColor: "blue" },
  { userId: "user2", favoriteColor: "green" },
  { userId: "user3", favoriteColor: "red" },
];

for (const { userId, favoriteColor } of items) {
  await client.send(
    new PutItemCommand({
      TableName: TABLE,
      Item: { userId: { S: userId }, favoriteColor: { S: favoriteColor } },
    })
  );
  console.log(`Seeded: ${userId} -> ${favoriteColor}`);
}
