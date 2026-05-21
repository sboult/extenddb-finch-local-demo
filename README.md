# ExtendDB + Finch Local Demo

Use the AWS DynamoDB SDK against a local [ExtendDB](https://github.com/ExtendDB/extenddb) instance backed by Postgres.

## Prerequisites

- [Finch](https://github.com/runfinch/finch) or Docker
- [Rust toolchain](https://rustup.rs/)
- Node.js 24+

## Quick Start

```bash
./setup.sh
npm install
node write-table.ts
node read-table.ts
```

Expected output:

```
Created table "FavoriteColors"
Seeded: user1 -> blue
Seeded: user2 -> green
Seeded: user3 -> red

GetItem user1: blue

All items:
  user1 -> blue
  user2 -> green
  user3 -> red
```

## Teardown

```bash
./teardown.sh
```

## What setup.sh does

1. Starts Postgres via Finch/Docker
2. Clones and builds ExtendDB
3. Initializes the database and starts the server
4. Creates an IAM user with DynamoDB access
5. Writes credentials to `.env`

## Notes

- ExtendDB requires HTTPS. The scripts load the self-signed cert from `~/.extenddb/tls/cert.pem` and pass it to the SDK via a custom `NodeHttpHandler`.
- For the AWS CLI: `export AWS_CA_BUNDLE=~/.extenddb/tls/cert.pem`
