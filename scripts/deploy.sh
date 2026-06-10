#!/bin/bash
# ============================================================
# yfanspace 一键部署脚本（国内服务器版）
# 在服务器上运行: bash deploy.sh
# ============================================================

set -e

# ── 配置 ──
REPO_URL="https://github.com/yeyixiang2007/yfanspace.git"
DEPLOY_DIR="/opt/yfanspace"
DOMAIN="120.48.130.193"

# ── 颜色 ──
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'
info()  { echo -e "${GREEN}[INFO]${NC} $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# ============================================================
# 1. 安装 Docker（国内镜像）
# ============================================================
install_docker() {
    if command -v docker &> /dev/null; then
        info "Docker 已安装: $(docker --version)"
    else
        info "安装 Docker（使用阿里云镜像）..."

        # 安装依赖
        apt-get update -qq
        apt-get install -y -qq ca-certificates curl gnupg lsb-release

        # 添加 Docker GPG key（阿里云镜像）
        install -m 0755 -d /etc/apt/keyrings
        curl -fsSL https://mirrors.aliyun.com/docker-ce/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
        chmod a+r /etc/apt/keyrings/docker.gpg

        # 添加 Docker 源（阿里云镜像）
        echo \
          "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://mirrors.aliyun.com/docker-ce/linux/ubuntu \
          $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
          tee /etc/apt/sources.list.d/docker.list > /dev/null

        apt-get update -qq
        apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

        # 配置 Docker 镜像加速
        mkdir -p /etc/docker
        cat > /etc/docker/daemon.json <<'EOF'
{
  "registry-mirrors": [
    "https://mirror.ccs.tencentyun.com",
    "https://registry.docker-cn.com",
    "https://docker.mirrors.ustc.edu.cn"
  ]
}
EOF

        systemctl daemon-reload
        systemctl enable docker
        systemctl start docker
        info "Docker 安装完成"
    fi

    # 确认 docker compose 可用
    if ! docker compose version &> /dev/null; then
        error "Docker Compose 不可用，请手动安装"
    fi
    info "Docker Compose: $(docker compose version --short)"
}

# ============================================================
# 2. 克隆/更新代码
# ============================================================
clone_or_update() {
    if [ -d "$DEPLOY_DIR/.git" ]; then
        info "更新代码..."
        cd "$DEPLOY_DIR"
        git pull origin master
    else
        info "克隆仓库..."
        # 设置 git 克隆超时
        git clone --depth 1 "$REPO_URL" "$DEPLOY_DIR" || {
            warn "GitHub 克隆失败，尝试使用 ghproxy 代理..."
            git clone --depth 1 "https://ghproxy.com/${REPO_URL}" "$DEPLOY_DIR" || {
                error "克隆失败，请检查网络或手动上传代码"
            }
        }
        cd "$DEPLOY_DIR"
    fi
}

# ============================================================
# 3. 配置环境变量
# ============================================================
setup_env() {
    cd "$DEPLOY_DIR"

    if [ -f .env ]; then
        info ".env 已存在，保留现有配置"
        source .env
    else
        info "生成环境变量..."
        ADMIN_PASSWORD=$(openssl rand -base64 16)
        SYNC_API_KEY=$(openssl rand -hex 24)
        cat > .env <<EOF
ADMIN_PASSWORD=${ADMIN_PASSWORD}
SYNC_API_KEY=${SYNC_API_KEY}
EOF
    fi

    echo ""
    echo "=========================================="
    echo "  管理后台密码: ${ADMIN_PASSWORD}"
    echo "  同步 API Key: ${SYNC_API_KEY}"
    echo "  请妥善保存！"
    echo "=========================================="
    echo ""
}

# ============================================================
# 4. 配置 Nginx + Docker Compose
# ============================================================
setup_nginx() {
    cd "$DEPLOY_DIR"

    # IP 模式: HTTP only
    cat > nginx/default.conf <<'NGINX'
server {
    listen 80;
    server_name _;

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript image/svg+xml;
    gzip_min_length 256;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;

    location /_next/static/ {
        proxy_pass http://app:3000;
        proxy_cache_valid 200 365d;
        add_header Cache-Control "public, max-age=31536000, immutable" always;
    }

    location / {
        proxy_pass http://app:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }
}
NGINX

    cat > docker-compose.yml <<'COMPOSE'
services:
  app:
    build: .
    restart: unless-stopped
    expose:
      - "3000"
    environment:
      - ADMIN_PASSWORD=${ADMIN_PASSWORD}
      - SYNC_API_KEY=${SYNC_API_KEY}

  nginx:
    image: nginx:alpine
    restart: unless-stopped
    ports:
      - "80:80"
    volumes:
      - ./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - app
COMPOSE
}

# ============================================================
# 5. 配置 Docker 镜像加速（构建时也需要）
# ============================================================
setup_build_mirrors() {
    cd "$DEPLOY_DIR"

    # 在 Dockerfile 中使用国内镜像源加速 npm install
    # 检查是否已经配置过
    if ! grep -q "registry.npmmirror.com" Dockerfile; then
        info "配置 npm 国内镜像加速..."
        # 在 Dockerfile 的 pnpm install 之前添加 npm 镜像配置
        sed -i '/RUN corepack enable/a RUN npm config set registry https://registry.npmmirror.com' Dockerfile
    fi
}

# ============================================================
# 6. 构建并启动
# ============================================================
build_and_start() {
    cd "$DEPLOY_DIR"
    info "构建 Docker 镜像（首次约 5-10 分钟）..."
    docker compose build

    info "启动服务..."
    docker compose up -d

    info "等待服务就绪..."
    sleep 8

    if docker compose ps | grep -q "Up"; then
        info "服务启动成功！"
    else
        warn "服务可能未正常启动，查看日志:"
        docker compose logs --tail=30
    fi
}

# ============================================================
# 主流程
# ============================================================
main() {
    echo ""
    echo "=========================================="
    echo "  yfanspace 部署脚本（国内服务器版）"
    echo "=========================================="
    echo ""

    install_docker
    clone_or_update
    setup_env
    setup_nginx
    setup_build_mirrors
    build_and_start

    echo ""
    echo "=========================================="
    echo "  部署完成！"
    echo ""
    echo "  访问: http://${DOMAIN}"
    echo "  后台: http://${DOMAIN}/admin"
    echo ""
    echo "  常用命令:"
    echo "    cd ${DEPLOY_DIR}"
    echo "    docker compose logs -f        # 日志"
    echo "    docker compose restart        # 重启"
    echo "    docker compose down           # 停止"
    echo "    docker compose up -d --build  # 重新构建"
    echo "=========================================="
    echo ""
}

main "$@"
