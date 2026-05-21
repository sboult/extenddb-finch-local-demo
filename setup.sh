#!/bin/bash
set -e

cd "$(dirname "$0")"

# 1. Start Postgres
echo "Starting Postgres..."
finch compose up -d 2>/dev/null || docker compose up -d

# 2. Build and init ExtendDB
if [ ! -d extenddb ]; then
  git clone git@github.com:ExtendDB/extenddb.git extenddb
fi

cd extenddb
cargo build --release

sleep 2  # wait for Postgres to be ready

INIT_OUTPUT=$(./target/release/extenddb init \
  --pg-host localhost --pg-port 5432 \
  --pg-user extenddb --pg-pass extenddb-local-dev 2>&1)

echo "$INIT_OUTPUT"

ACCOUNT_ID=$(echo "$INIT_OUTPUT" | grep "Account ID:" | sed 's/.*Account ID: //')
PASSWORD=$(echo "$INIT_OUTPUT" | grep "Password:" | sed 's/.*Password: //;s/ .*//')

./target/release/extenddb serve --config extenddb.toml &
sleep 1

# 3. Create IAM user
export EXTENDDB_PASSWORD="$PASSWORD"

./target/release/extenddb manage --user admin create-user \
  --account-id "$ACCOUNT_ID" --user-name demo 2>/dev/null

KEY_OUTPUT=$(./target/release/extenddb manage --user admin create-access-key \
  --account-id "$ACCOUNT_ID" --user-name demo)

./target/release/extenddb manage --user admin put-user-policy \
  --account-id "$ACCOUNT_ID" --user-name demo \
  --policy-name DynamoDBFullAccess \
  --policy-document '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":"dynamodb:*","Resource":"*"}]}'

# 4. Write .env
ACCESS_KEY_ID=$(echo "$KEY_OUTPUT" | grep access_key_id | awk -F'"' '{print $4}')
SECRET_KEY=$(echo "$KEY_OUTPUT" | grep secret_access_key | awk -F'"' '{print $4}')

cd ..
cat > .env <<EOF
AWS_ACCESS_KEY_ID=$ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY=$SECRET_KEY
EOF

echo ""
echo "Setup complete. Run the demo:"
echo "  node write-table.ts"
echo "  node read-table.ts"
