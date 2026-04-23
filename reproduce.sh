#!/bin/bash
set -e
ISSUE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TOOLS_DIR="$HOME/.tools"
ENV_FILE="$HOME/.issue_env"

# ──────────────────────────────────────────
# 1. 安装运行环境
# ──────────────────────────────────────────

# [Node.js 项目依赖] npm ci（若项目有 package.json）
if [ -f "$ISSUE_DIR/init/package.json" ]; then
    cd "$ISSUE_DIR/init" && npm ci
fi

# ──────────────────────────────────────────
# 2. 将 init/ 复制为 workspace/（此步必须成功）
# ──────────────────────────────────────────
[ -d "$ISSUE_DIR/workspace" ] && rm -rf "$ISSUE_DIR/workspace"
cp -r "$ISSUE_DIR/init" "$ISSUE_DIR/workspace"

echo "Reproduction environment prepared successfully!"
echo "Workspace created at: $ISSUE_DIR/workspace"