# Quick Start Guide - Ultimate Security Testing Dashboard v2.0

Get up and running in 5 minutes! 🚀

---

## ⚡ Quick Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:1051` (or next available port).

### 3. Start Backend (if needed)

```bash
cd ../backend
npm install
npm start
```

Backend runs on `http://localhost:1005`

---

## 🎯 First Steps

### 1. Open the Dashboard

Navigate to `http://localhost:1051` in your browser.

### 2. Explore Pages

- **Dashboard** (`/`) - Main analysis and testing
- **Tests** (`/tests`) - Browse and run security tests
- **Reports** (`/reports`) - View test reports
- **Monitoring** (`/monitoring`) - Real-time system metrics
- **Comparison** (`/comparison`) - Compare reports
- **Settings** (`/settings`) - Configure preferences
- **Help** (`/help`) - Documentation and FAQs

### 3. Run Your First Test

1. Go to **Dashboard**
2. Enter a URL in the analysis field
3. Click "بدء التحليل الشامل" (Start Comprehensive Analysis)
4. View results in the analysis tab

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + G` | Go to Dashboard |
| `Ctrl + ,` | Open Settings |
| `Ctrl + Shift + R` | Open Reports |
| `Ctrl + Shift + D` | Toggle Dark Mode |
| `Shift + ?` | Show Help |

---

## 🎨 Features to Try

### Dark Mode
- Click the theme toggle in the header
- Or use `Ctrl + Shift + D`

### Export Reports
1. Go to **Reports** page
2. Click the export button on any report
3. Choose format (PDF, CSV, Excel, JSON)

### Compare Reports
1. Go to **Comparison** page
2. Select two reports
3. Click "مقارنة التقارير" (Compare Reports)
4. View differences and recommendations

### Real-time Monitoring
1. Go to **Monitoring** page
2. Watch CPU and Memory metrics update
3. View activity logs
4. Filter by log type

---

## 🔧 Configuration

### Environment Variables

Create `.env` in `frontend/`:

```env
VITE_API_URL=http://localhost:1005/api
```

### API Connection

If backend is on a different port, update `.env`:

```env
VITE_API_URL=http://localhost:YOUR_PORT/api
```

---

## 🐛 Troubleshooting

### Port Already in Use

Vite will automatically try the next available port. Check the terminal output.

### API Connection Failed

1. Ensure backend is running
2. Check `VITE_API_URL` in `.env`
3. Verify CORS is configured in backend

### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 Next Steps

- Read [README.md](README.md) for full documentation
- Check [MODULE_MAP.md](docs/MODULE_MAP.md) for architecture details
- See [DEPLOYMENT.md](DEPLOYMENT.md) for production setup
- Visit `/help` in the app for user guide

---

## 💡 Tips

1. **Use Search**: Most pages have search functionality
2. **Keyboard Navigation**: Use Tab to navigate, Enter to activate
3. **Export Data**: Export reports in multiple formats
4. **Dark Mode**: Easier on the eyes for long sessions
5. **Help Page**: Contains FAQs and documentation

---

## 🎉 You're Ready!

Start exploring the dashboard and running security tests. For more information, check the documentation or visit the Help page in the app.

**Happy Testing!** 🛡️

---

*Last Updated: December 8, 2025*
