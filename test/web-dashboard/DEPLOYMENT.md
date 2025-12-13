# Deployment Guide - Ultimate Security Testing Dashboard v2.0

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Frontend Deployment](#frontend-deployment)
3. [Backend Deployment](#backend-deployment)
4. [Environment Configuration](#environment-configuration)
5. [Production Build](#production-build)
6. [Server Configuration](#server-configuration)
7. [SSL/HTTPS Setup](#sslhttps-setup)
8. [Monitoring & Logging](#monitoring--logging)
9. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software
- Node.js 18+ and npm
- Backend server running (port 1005)
- Web server (Nginx, Apache, or similar)
- SSL certificate (for production)

### Required Knowledge
- Basic command line usage
- Environment variable configuration
- Web server configuration

---

## Frontend Deployment

### 1. Build for Production

```bash
cd frontend
npm install
npm run build
```

This creates an optimized production build in `dist/` directory.

### 2. Build Output

The build process generates:
- Optimized JavaScript bundles
- Minified CSS
- Static assets (images, fonts)
- `index.html` entry point

### 3. Deploy Static Files

Copy the `dist/` folder contents to your web server:

```bash
# Example: Copy to Nginx directory
cp -r dist/* /var/www/html/

# Or to Apache
cp -r dist/* /var/www/html/
```

---

## Backend Deployment

### 1. Install Dependencies

```bash
cd backend
npm install --production
```

### 2. Configure Environment

Create `.env` file:

```env
NODE_ENV=production
PORT=1005
FRONTEND_URL=https://your-domain.com
DATABASE_PATH=./data/test_results.db
```

### 3. Start Backend

**Using PM2 (Recommended):**

```bash
npm install -g pm2
pm2 start server.js --name security-dashboard-api
pm2 save
pm2 startup
```

**Using systemd:**

```bash
# Create service file: /etc/systemd/system/security-dashboard.service
[Unit]
Description=Security Dashboard API
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/path/to/backend
ExecStart=/usr/bin/node server.js
Restart=always

[Install]
WantedBy=multi-user.target

# Enable and start
sudo systemctl enable security-dashboard
sudo systemctl start security-dashboard
```

---

## Environment Configuration

### Frontend Environment Variables

Create `.env.production`:

```env
VITE_API_URL=https://api.your-domain.com/api
VITE_APP_NAME=Ultimate Security Testing Dashboard
VITE_APP_VERSION=2.0.0
```

### Backend Environment Variables

Create `.env`:

```env
NODE_ENV=production
PORT=1005
FRONTEND_URL=https://your-domain.com
DATABASE_PATH=./data/test_results.db
CORS_ORIGIN=https://your-domain.com
RATE_LIMIT_ENABLED=true
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=15
```

---

## Production Build

### Frontend Build Options

```bash
# Standard build
npm run build

# Build with analysis
npm run build -- --mode production

# Preview build locally
npm run preview
```

### Build Optimization

The build process includes:
- ✅ Tree-shaking (removes unused code)
- ✅ Minification (JS, CSS, HTML)
- ✅ Code splitting (lazy-loaded routes)
- ✅ Asset optimization (images, fonts)
- ✅ Source maps (for debugging)

---

## Server Configuration

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    # SSL Configuration
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    
    # Frontend
    root /var/www/html;
    index index.html;
    
    # SPA Routing
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # API Proxy
    location /api {
        proxy_pass http://localhost:1005;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
    
    # Static Assets Caching
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
}
```

### Apache Configuration

```apache
<VirtualHost *:80>
    ServerName your-domain.com
    Redirect permanent / https://your-domain.com/
</VirtualHost>

<VirtualHost *:443>
    ServerName your-domain.com
    
    # SSL Configuration
    SSLEngine on
    SSLCertificateFile /path/to/certificate.crt
    SSLCertificateKeyFile /path/to/private.key
    
    # Frontend
    DocumentRoot /var/www/html
    
    <Directory /var/www/html>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
        
        # SPA Routing
        RewriteEngine On
        RewriteBase /
        RewriteRule ^index\.html$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule . /index.html [L]
    </Directory>
    
    # API Proxy
    ProxyPass /api http://localhost:1005/api
    ProxyPassReverse /api http://localhost:1005/api
    
    # Security Headers
    Header always set X-Frame-Options "SAMEORIGIN"
    Header always set X-Content-Type-Options "nosniff"
    Header always set X-XSS-Protection "1; mode=block"
</VirtualHost>
```

---

## SSL/HTTPS Setup

### Using Let's Encrypt (Free)

```bash
# Install Certbot
sudo apt-get update
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo certbot renew --dry-run
```

### Using Custom Certificate

1. Obtain SSL certificate from your CA
2. Place certificate and key in secure location
3. Update Nginx/Apache configuration
4. Restart web server

---

## Monitoring & Logging

### Application Logs

**Frontend:**
- Browser console (development)
- Error tracking service (production)

**Backend:**
```bash
# PM2 logs
pm2 logs security-dashboard-api

# Systemd logs
sudo journalctl -u security-dashboard -f
```

### Health Checks

**Frontend Health:**
- Check if `index.html` is accessible
- Verify static assets loading

**Backend Health:**
```bash
curl http://localhost:1005/api/health
```

### Monitoring Tools

- **PM2 Monitoring:**
  ```bash
  pm2 monit
  ```

- **System Monitoring:**
  - CPU, Memory usage
  - Network traffic
  - Disk space

---

## Troubleshooting

### Common Issues

#### 1. Build Fails

**Problem:** `npm run build` fails

**Solutions:**
- Clear `node_modules` and reinstall
- Check Node.js version (18+)
- Verify all dependencies installed

#### 2. API Connection Errors

**Problem:** Frontend can't connect to backend

**Solutions:**
- Verify `VITE_API_URL` in `.env.production`
- Check CORS configuration in backend
- Verify backend is running
- Check firewall rules

#### 3. 404 Errors on Routes

**Problem:** Direct URL access returns 404

**Solutions:**
- Configure SPA routing in web server
- Ensure `index.html` fallback is set
- Check `base` in `vite.config.js`

#### 4. Assets Not Loading

**Problem:** Images, fonts not loading

**Solutions:**
- Check `base` path in build
- Verify asset paths in `index.html`
- Check web server static file configuration

#### 5. Performance Issues

**Problem:** Slow page loads

**Solutions:**
- Enable gzip compression
- Configure caching headers
- Use CDN for static assets
- Optimize images
- Enable HTTP/2

---

## Post-Deployment Checklist

- [ ] Frontend accessible at domain
- [ ] Backend API responding
- [ ] SSL certificate valid
- [ ] All routes working
- [ ] API endpoints functional
- [ ] Error handling working
- [ ] Logging configured
- [ ] Monitoring set up
- [ ] Backup strategy in place
- [ ] Documentation updated

---

## Maintenance

### Regular Tasks

1. **Update Dependencies:**
   ```bash
   npm audit
   npm update
   ```

2. **Backup Database:**
   ```bash
   cp data/test_results.db backups/backup-$(date +%Y%m%d).db
   ```

3. **Monitor Logs:**
   - Check error logs daily
   - Review access logs weekly

4. **Security Updates:**
   - Keep Node.js updated
   - Update dependencies regularly
   - Review security advisories

---

## Support

For deployment issues:
1. Check logs (frontend and backend)
2. Review error messages
3. Verify environment configuration
4. Check network connectivity
5. Review server configuration

---

*Last Updated: December 8, 2025*

