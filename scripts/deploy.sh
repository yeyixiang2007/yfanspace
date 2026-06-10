#!/bin/bash
# ============================================================
# yfanspace 一键部署脚本
# 在服务器上运行: bash scripts/deploy.sh
# ============================================================

set -e

# ── 配置（按需修改）──
REPO_URL="https://github.com/yeyixiang2007/yfanspace.git"
DEPLOY_DIR="/opt/yfanspace"
DOMAIN="120.48.130.193"  # 改成你的域名，如 yfanspace.com

# ── 颜色 ──
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

info()  { echo -e "${GREEN}[INFO]${NC} $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# ============================================================
# 1. 安装 Docker
# ============================================================
install_docker() {
    if command -v docker &> /dev/null; then
        info "Docker 已安装: $(docker --version)"
    else
        info "安装 Docker..."
        curl -fsSL https://get.docker.com | sh
        systemctl enable docker
        systemctl start docker
        info "Docker 安装完成"
    fi

    if docker compose version &> /dev/null; then
        info "Docker Compose 已安装"
    else
        info "安装 Docker Compose 插件..."
        mkdir -p ~/.docker/cli-plugins/
        COMPOSE_VERSION=$(curl -s https://api.github.com/repos/docker/compose/releases/latest | grep tag_name | cut -d '"' -f 4)
        curl -SL "https://github.com/docker/compose/releases/download/${COMPOSE_VERSION}/docker-compose-linux-$(uname -m)" \
            -o ~/.docker/cli-plugins/docker-compose
        chmod +x ~/.docker/cli-plugins/docker-compose
        info "Docker Compose 安装完成"
    fi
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
        rm -rf "$DEPLOY_DIR"
        git clone "$REPO_URL" "$DEPLOY_DIR"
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
# 4. 配置 Nginx
# ============================================================
setup_nginx() {
    cd "$DEPLOY_DIR"

    if [[ "$DOMAIN" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
        # IP 地址 — HTTP only
        info "IP 模式: HTTP only"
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
    else
        # 域名 — HTTPS
        info "域名模式: HTTPS"
        cat > nginx/default.conf <<NGINX
server {
    listen 80;
    server_name ${DOMAIN} www.${DOMAIN};
    location /.well-known/acme-challenge/ { root /var/www/certbot; }
    location / { return 301 https://\$host\$request_uri; }
}
server {
    listen 443 ssl;
    server_name ${DOMAIN} www.${DOMAIN};
    ssl_certificate     /etc/letsencrypt/live/${DOMAIN}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${DOMAIN}/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript image/svg+xml;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    location /_next/static/ {
        proxy_pass http://app:3000;
        add_header Cache-Control "public, max-age=31536000, immutable" always;
    }
    location / {
        proxy_pass http://app:3000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
NGINX
    fi
}

# ============================================================
# 5. 构建并启动
# ============================================================
build_and_start() {
    cd "$DEPLOY_DIR"
    info "构建 Docker 镜像（首次约 3-5 分钟）..."
    docker compose build

    info "启动服务..."
    docker compose up -d

    info "等待服务就绪..."
    sleep 5

    if docker compose ps | grep -q "Up"; then
        info "服务启动成功！"
    else
        warn "服务可能未正常启动，查看日志:"
        docker compose logs --tail=20
    fi
}

# ============================================================
# 主流程
# ============================================================
main() {
    echo ""
    echo "=========================================="
    echo "  yfanspace 部署脚本"
    echo "=========================================="
    echo ""

    install_docker
    clone_or_update
    setup_env
    setup_nginx
    build_and_start

    echo ""
    echo "=========================================="
    echo "  部署完成！"
    echo ""
    if [[ "$DOMAIN" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
        echo "  访问: http://${DOMAIN}"
    else
        echo "  访问: https://${DOMAIN}"
    fi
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
