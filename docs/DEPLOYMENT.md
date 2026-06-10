# yfanspace 部署指南

## 方式一：Node.js 直接部署（推荐国内服务器）

### 环境要求

- Ubuntu/Debian Linux
- Node.js 22+
- Nginx

### 快速部署

```bash
# 1. 将代码上传到服务器 /opt/yfanspace
scp -r ./* root@YOUR_SERVER:/opt/yfanspace/

# 2. SSH 登录服务器
ssh root@YOUR_SERVER

# 3. 执行部署脚本
cd /opt/yfanspace
bash scripts/deploy.sh
```

### 手动部署步骤

#### 安装 Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt-get install -y nodejs
npm config set registry https://registry.npmmirror.com
npm install -g pnpm
```

#### 构建项目

```bash
cd /opt/yfanspace
pnpm install
pnpm build

# 复制静态文件到 standalone 目录
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public
```

#### 配置环境变量

```bash
cat > .env.local <<EOF
ADMIN_PASSWORD=你的管理后台密码
SYNC_API_KEY=你的Obsidian同步密钥
EOF
```

#### 配置 systemd 服务

```bash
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
systemctl start yfanspace
```

#### 配置 Nginx

```bash
apt-get install -y nginx

cat > /etc/nginx/sites-available/yfanspace <<'EOF'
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
EOF

ln -sf /etc/nginx/sites-available/yfanspace /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
```

### 常用命令

```bash
# 服务管理
systemctl status yfanspace     # 查看状态
systemctl restart yfanspace    # 重启
systemctl stop yfanspace       # 停止
journalctl -u yfanspace -f     # 查看实时日志
journalctl -u yfanspace -n 50  # 查看最近 50 条日志

# 更新部署
cd /opt/yfanspace
pnpm install && pnpm build
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public
systemctl restart yfanspace
```

### 配置 SSL（域名部署）

如果有域名，可以用 certbot 申请免费 SSL 证书：

```bash
apt-get install -y certbot python3-certbot-nginx
certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

certbot 会自动修改 Nginx 配置添加 HTTPS。

---

## 方式二：Docker 部署

### 环境要求

- Docker 24+
- Docker Compose v2

### 部署步骤

```bash
# 1. 克隆代码
git clone https://github.com/yeyixiang2007/yfanspace.git /opt/yfanspace
cd /opt/yfanspace

# 2. 配置环境变量
cat > .env <<EOF
ADMIN_PASSWORD=你的管理后台密码
SYNC_API_KEY=你的Obsidian同步密钥
EOF

# 3. 构建启动
docker compose up -d --build

# 4. 查看日志
docker compose logs -f
```

### Docker 常用命令

```bash
docker compose ps              # 查看状态
docker compose logs -f         # 查看日志
docker compose restart         # 重启
docker compose down            # 停止
docker compose up -d --build   # 重新构建
```

---

## 访问地址

- 网站: `http://YOUR_IP`
- 管理后台: `http://YOUR_IP/admin`
- RSS: `http://YOUR_IP/rss.xml`
- Sitemap: `http://YOUR_IP/sitemap.xml`
