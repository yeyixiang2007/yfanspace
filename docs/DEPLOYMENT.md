# 部署指南

## 前置要求

- Docker + Docker Compose
- 域名已解析到服务器 IP

## 首次部署

### 1. 克隆项目

```bash
git clone <repo-url> /opt/yfanspace
cd /opt/yfanspace
```

### 2. 修改 Nginx 配置

编辑 `nginx/default.conf`，将 `server_name` 和 SSL 证书路径中的 `example.com` 替换为你的域名。

### 3. 申请 SSL 证书

使用 certbot（推荐）：

```bash
# 安装 certbot
apt install certbot

# 临时停止占用 80 端口的服务，或使用 standalone 模式
docker compose stop nginx

# 申请证书
certbot certonly --standalone -d your-domain.com

# 证书文件位于 /etc/letsencrypt/live/your-domain.com/
```

或者使用 acme.sh：

```bash
# 安装 acme.sh
curl https://get.acme.sh | sh

# 申请证书
acme.sh --issue --standalone -d your-domain.com

# 安装证书到项目目录
acme.sh --install-cert -d your-domain.com \
  --key-file       ./certbot/conf/live/your-domain.com/privkey.pem \
  --fullchain-file ./certbot/conf/live/your-domain.com/fullchain.pem
```

### 4. 创建证书目录

```bash
mkdir -p certbot/conf certbot/www
```

如果是 certbot，软链证书：

```bash
ln -s /etc/letsencrypt certbot/conf
```

### 5. 启动服务

```bash
docker compose up -d
```

### 6. 验证

```bash
docker compose ps
curl -I https://your-domain.com
```

## 日常更新

```bash
bash scripts/deploy.sh
```

## SSL 证书自动续期

### certbot

```bash
# 测试续期
certbot renew --dry-run

# 添加 cron（每天凌晨 3 点检查）
echo "0 3 * * * certbot renew --quiet --post-hook 'docker compose restart nginx'" | crontab -
```

### acme.sh

acme.sh 安装时已自动添加 cron 任务，无需额外配置。手动检查：

```bash
acme.sh --cron
```

## 目录结构

```
.
├── Dockerfile              # 多阶段构建
├── docker-compose.yml      # 服务编排
├── nginx/
│   └── default.conf        # Nginx 反向代理配置
├── scripts/
│   └── deploy.sh           # 部署脚本
└── certbot/
    ├── conf/               # SSL 证书（运行时挂载）
    └── www/                # ACME challenge 目录
```
