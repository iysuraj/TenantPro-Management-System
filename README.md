# 🏠 TenantPro - Modern Tenant Management System

**TenantPro** is a professional, high-performance web application designed for property owners and landlords. It simplifies tenant tracking, rent collection, and payment history management in one clean, responsive dashboard.

![TenantPro Banner](https://img.shields.io/badge/Status-Active-emerald?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)
![Firebase](https://img.shields.io/badge/Firebase-Auth_&_DB-orange?style=for-the-badge&logo=firebase)
![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwinds)

---

## 🚀 Key Features

- **🔐 Dual Authentication:** Secure login for landlords via Email/Password or One-Click Google Sign-In.
- **📊 Smart Dashboard:** At-a-glance view of total tenants, total rent collected, and pending rent reminders.
- **👥 Tenant Directory:** Comprehensive management (Add, View, Edit, Delete) for all tenant profiles.
- **💰 Payment Tracking:** Digital ledger to record monthly rent payments and maintain a history of all transactions.
- **🔔 Rent Reminders:** Automatic identification of tenants with pending payments for the current month.
- **📱 Responsive UI:** Optimized for both mobile devices (PWA) and desktop browsers.

---

## 🛠️ Tech Stack

- **Frontend:** React 19 (Hooks, Context)
- **Language:** TypeScript (Type Safety)
- **Styling:** Tailwind CSS (Modern Design)
- **Backend/Database:** Firebase Firestore (Real-time Cloud Database)
- **Security:** Firebase Authentication & Custom Firestore Security Rules
- **Animations:** Framer Motion (Smooth UI Transitions)
- **Icons:** Lucide React

---

## 📂 Project Structure

```text
├── src/
│   ├── components/       # UI Components (Auth, Dashboard, TenantList, etc.)
│   ├── hooks/            # Custom logic for Auth and State management
│   ├── firebase.ts       # Firebase initialization & configuration
│   ├── types.ts          # Data models and interfaces
│   ├── App.tsx           # Main application router and state
│   └── index.css         # Global styles and Tailwind configuration
├── firestore.rules       # Security rules for the database
└── firebase-blueprint.json # Database structure mapping
```

---

## ⚙️ Local Setup Instructions

### 1. Prerequisites
- Node.js installed on your machine.
- A Firebase project set up in the [Firebase Console](https://console.firebase.google.com/).

### 2. Installation
Clone the repository and install dependencies:
```bash
git clone https://github.com/yourusername/tenant-pro.git
cd tenant-pro
npm install
```

### 3. Environment Config
Create a `.env` file in the root folder (you can copy `.env.example`) and fill in your Firebase credentials:
```env
VITE_FIREBASE_API_KEY="your_api_key"
VITE_FIREBASE_AUTH_DOMAIN="your_auth_domain"
VITE_FIREBASE_PROJECT_ID="your_project_id"
VITE_FIREBASE_STORAGE_BUCKET="your_storage_bucket"
VITE_FIREBASE_MESSAGING_SENDER_ID="your_sender_id"
VITE_FIREBASE_APP_ID="your_app_id"
VITE_FIREBASE_FIRESTORE_DATABASE_ID="your_database_id"
```

### 4. Start the App
```bash
npm run dev
```

---

## 🛡️ Security
Security is a top priority. **TenantPro** implements field-level validation and authentication-based access control. Landlords can only see, edit, or delete the data that they have personally created.

---

## 🤝 Contribution
Contributions are welcome! If you have ideas for new features or improvements, feel free to fork the repo and submit a PR.

---

## 📧 Contact
Developed by **Suraj Yadav** - [asurajyadav2001@gmail.com](mailto:asurajyadav2001@gmail.com)

*Built with ❤️ using React and Google AI Studio.*
