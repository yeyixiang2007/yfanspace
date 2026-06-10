#!/bin/bash
# ============================================================
# yfanspace 一键部署脚本（非 Docker 版）
# 在服务器上运行: bash deploy.sh
# 适用于: Ubuntu/Debian 国内服务器
# ============================================================

set -e

# ── 配置（按需修改）──
DOMAIN="0.0.0.0"              # 改成你的域名，如 yfanspace.com
ADMIN_PASSWORD="Yyx070706#"   # 管理后台密码
SYNC_API_KEY=""               # Obsidian 同步密钥，留空则自动生成

# ── 颜色 ──
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'
info()  { echo -e "${GREEN}[INFO]${NC} $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# ============================================================
# 1. 安装 Node.js 22 + pnpm
# ============================================================
install_node() {
    if command -v node &> /dev/null && [[ "$(node -v)" == v22* ]]; then
        info "Node.js 已安装: $(node -v)"
    else
        info "安装 Node.js 22..."
        curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
        apt-get install -y nodejs
        info "Node.js 安装完成: $(node -v)"
    fi

    # npm 使用国内镜像
    npm config set registry https://registry.npmmirror.com

    if ! command -v pnpm &> /dev/null; then
        info "安装 pnpm..."
        npm install -g pnpm
    fi
    info "pnpm: $(pnpm -v)"
}

# ============================================================
# 2. 安装 Nginx
# ============================================================
install_nginx() {
    if command -v nginx &> /dev/null; then
        info "Nginx 已安装"
    else
        info "安装 Nginx..."
        apt-get install -y nginx
    fi
}

# ============================================================
# 3. 安装依赖 + 构建
# ============================================================
build_app() {
    cd /opt/yfanspace
    info "安装依赖..."
    pnpm install

    info "构建项目（Velite + Next.js）..."
    pnpm build

    # 复制静态文件到 standalone 目录
    info "复制静态资源..."
    cp -r .next/static .next/standalone/.next/static
    cp -r public .next/standalone/public
}

# ============================================================
# 4. 配置环境变量
# ============================================================
setup_env() {
    cd /opt/yfanspace

    if [ -z "$SYNC_API_KEY" ]; then
        SYNC_API_KEY=$(openssl rand -hex 24)
    fi

    cat > .env.local <<EOF
ADMIN_PASSWORD=${ADMIN_PASSWORD}
SYNC_API_KEY=${SYNC_API_KEY}
EOF

    echo ""
    echo "=========================================="
    echo "  管理后台密码: ${ADMIN_PASSWORD}"
    echo "  同步 API Key: ${SYNC_API_KEY}"
    echo "  请妥善保存！"
    echo "=========================================="
    echo ""
}

# ============================================================
# 5. 配置 systemd 服务
# ============================================================
setup_systemd() {
    info "配置 systemd 服务..."

    cat > /etc/systemd/system/yfanspace.service <<'EOF'
[Unit]
Description=yfanspace website
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/yfanspace/.next/standalone
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=5
Environment=NODE_ENV=production
Environment=HOSTNAME=0.0.0.0
Environment=PORT=3000

[Install]
WantedBy=multi-user.target
EOF

    systemctl daemon-reload
    systemctl enable yfanspace
    systemctl restart yfanspace
    info "服务已启动"
}

# ============================================================
# 6. 配置 Nginx 反向代理
# ============================================================
setup_nginx_config() {
    info "配置 Nginx..."

    cat > /etc/nginx/sites-available/yfanspace <<'NGINX'
server {
    listen 80;
    server_name _;

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml text/javascript image/svg+xml;
    gzip_min_length 256;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;

    location /_next/static/ {
        proxy_pass http://127.0.0.1:3000;
        add_header Cache-Control "public, max-age=31536000, immutable" always;
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_read_timeout 60s;
    }
}
NGINX

    ln -sf /etc/nginx/sites-available/yfanspace /etc/nginx/sites-enabled/
    rm -f /etc/nginx/sites-enabled/default
    nginx -t && systemctl reload nginx
    info "Nginx 配置完成"
}

# ============================================================
# 7. 验证
# ============================================================
verify() {
    sleep 3
    if systemctl is-active --quiet yfanspace; then
        info "yfanspace 服务运行中"
    else
        warn "服务未启动，查看日志: journalctl -u yfanspace -n 20"
    fi

    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/ 2>/dev/null || echo "000")
    if [ "$HTTP_CODE" = "200" ]; then
        info "网站响应正常 (HTTP 200)"
    else
        warn "网站响应异常 (HTTP ${HTTP_CODE})，可能正在启动中..."
    fi
}

# ============================================================
# 主流程
# ============================================================
main() {
    echo ""
    echo "=========================================="
    echo "  yfanspace 部署脚本（非 Docker 版）"
    echo "=========================================="
    echo ""

    # 检查代码是否在 /opt/yfanspace
    if [ ! -f "/opt/yfanspace/package.json" ]; then
        error "请先将代码放到 /opt/yfanspace 目录"
    fi

    install_node
    install_nginx
    setup_env
    build_app
    setup_systemd
    setup_nginx_config
    verify

    echo ""
    echo "=========================================="
    echo "  部署完成！"
    echo ""
    echo "  访问: http://$(curl -s ifconfig.me 2>/dev/null || echo 'YOUR_IP')"
    echo "  后台: http://$(curl -s ifconfig.me 2>/dev/null || echo 'YOUR_IP')/admin"
    echo ""
    echo "  常用命令:"
    echo "    systemctl status yfanspace    # 查看状态"
    echo "    systemctl restart yfanspace   # 重启"
    echo "    journalctl -u yfanspace -f    # 查看日志"
    echo "    systemctl stop yfanspace      # 停止"
    echo ""
    echo "  更新部署:"
    echo "    cd /opt/yfanspace"
    echo "    git pull                      # 拉取代码（如果用 git）"
    echo "    pnpm install && pnpm build    # 重新构建"
    echo "    cp -r .next/static .next/standalone/.next/static"
    echo "    cp -r public .next/standalone/public"
    echo "    systemctl restart yfanspace   # 重启"
    echo "=========================================="
    echo ""
}

main "$@"
