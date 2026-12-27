#!/usr/bin/env bash
set -euo pipefail

# The runner keys its private HOME and CLI socket by worktree and vault name.
count=$1
index=$2
vault="metaedit-shard-$index"
runner=./node_modules/.bin/obsidian-e2e
env_file="$RUNNER_TEMP/$vault.sh"

cleanup() {
    # stop deletes the instance log. Preserve it for failure artifact upload.
    if [[ $? != 0 ]]; then
        mkdir -p .obsidian-e2e-artifacts
        cp "/tmp/$vault"/*/obsidian.log ".obsidian-e2e-artifacts/$vault.log" || true
    fi
    timeout -k 5 30 "$runner" stop --vault "$vault" --profile-root "/tmp/$vault"
}
trap cleanup EXIT

# A dead or frozen Obsidian can outlast the limits in Vitest and the runner. Bound each step here
# so the shard ends within about 6 minutes and the CI job (10 minutes) can upload artifacts.
# start gets no --timeout, because on expiry it deletes the instance log.
timeout -k 5 90 "$runner" start --vault "$vault" --profile-root "/tmp/$vault" \
    --obsidian-app "$OBSIDIAN_APP" --obsidian-bin "$OBSIDIAN_CLI" \
    --print-env > "$env_file"
source "$env_file"
HOME="$OBSIDIAN_E2E_OBSIDIAN_HOME" timeout -k 5 240 ./node_modules/.bin/vitest run \
    --config vitest.e2e.config.mts --shard="$index/$count" --no-cache
