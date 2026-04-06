# 🛡️ Discord XP Leveling Bot & Dashboard

A professional, full-featured Discord leveling system with a sleek **React Dashboard**, **Custom Rank Cards**, and **Role Rewards**. Perfectly optimized for high-performance servers with a built-in API and MongoDB integration.

---

## 📺 Getting Started
- **YouTube Tutorial**: [Coming Soon](#) 🎥
- **Support Server**: [Join Discord](https://discord.gg/your-link) 💬
- **Documentation**: [Wiki](https://github.com/your-repo/wiki) 📖

---

## ✨ Features
- 🚀 **Full Dashboad**: Manage settings, view stats, and design cards via a modern web interface.
- 🎨 **Visual Canvas Editor**: Drag-and-drop studio to design your server's unique rank card.
- 🏆 **Role Rewards**: Automatically assign roles when users reach specific levels.
- 📊 **Global/Local Systems**: Accurate XP tracking with cooldowns and multipliers.
- 🛡️ **Premium Tiers**: bronze, silver, and gold tiers with custom background & XP boosts.
- ⚡ **High Performance**: Built with `discord.py` and `Motor` (Async MongoDB).

---

## 🛠️ Bot Setup (Backend)

### 1. Prerequisites
- **Python 3.10+**
- **MongoDB** (Local or Atlas)
- **Node.js** (For the Dashboard)

### 2. Environment Variables
Create a `.env` file in the **root directory**:
```env
# Discord Settings
BOT_TOKEN=YOUR_BOT_TOKEN
BOT_PREFIX=!
OWNER_IDS=123456789,987654321

# Bot API Auth (For Dashboard)
CLIENT_ID=YOUR_APP_CLIENT_ID
CLIENT_SECRET=YOUR_APP_CLIENT_SECRET

# Database
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/
DB_NAME=xp_system
```

### 3. Installation
```powershell
pip install -r requirements.txt
python main.py
```

---

## 🌐 Dashboard Setup (Frontend)

The dashboard is built with **Vite + React**.

### 1. Configure the Frontend
Navigate to the `dashboard` folder and create a `.env`:
```env
# Use your Bot's Client ID
VITE_DISCORD_CLIENT_ID=YOUR_APP_CLIENT_ID

# The URL where your Bot's API is running (Default is 8080)
VITE_BOT_API_URL=http://localhost:8080/api
```

### 2. Deploy
```powershell
cd dashboard
npm install
npm run dev
```

---

## 🤝 Contributing
Feel free to fork the repository and submit pull requests! For major changes, please open an issue first.

## 📄 License
This project is licensed under the MIT License.
