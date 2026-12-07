#!/usr/bin/env bash
set -euo pipefail

image=${1:?Usage: bash scripts/smoke-container.sh IMAGE}
container=$(docker run --detach \
  --publish 127.0.0.1::3000 \
  --tmpfs /app/data \
  --env DATABASE_URL=file:/app/data/smoke.db \
  --env EMAIL_PROVIDER=stub \
  --env ATTENDANCE_SYNC_ENABLED=false \
  "$image")
trap 'docker rm --force "$container" >/dev/null' EXIT

origin="http://$(docker port "$container" 3000/tcp)"
for (( attempt = 1; attempt <= 60; attempt++ )); do
  if health=$(curl --fail --silent --max-time 2 "$origin/api/health") &&
    [[ "$health" == '{"status":"ok"}' ]] &&
    home=$(curl --fail --silent --max-time 5 "$origin/") &&
    [[ "$home" == *MireaCoin* ]]; then
    printf 'MireaCoin home and SQLite readiness checks passed.\n'
    exit 0
  fi

  if [[ $(docker inspect --format '{{.State.Running}}' "$container") != true ]]; then
    break
  fi
  sleep 2
done

printf 'MireaCoin did not become ready.\n' >&2
docker logs "$container" >&2
exit 1
