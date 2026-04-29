# TruthLens AI 🛡️
### Multilingual Fake News Detection with Explainable AI (XAI)

TruthLens AI is a high-performance forensic dashboard designed to identify and analyze fake news across multiple languages (English, Urdu, and more). It combines state-of-the-art Deep Learning models with SHAP (SHapley Additive exPlanations) to provide not just a verdict, but a transparent breakdown of *why* a specific piece of news is flagged.

---

## 🌟 Key Features

- **Multilingual Support:** specialized pipelines for English and Urdu news analysis.
- **Explainable AI (XAI):** Real-time visualization of word-level impact using SHAP values.
- **Forensic Dashboard:** A high-tech, glassmorphic UI for tracking scan history, network intelligence, and audit logs.
- **Real-time Analysis:** Fast, asynchronous processing using FastAPI.
- **Secure Architecture:** Built with security-first principles for forensic data integrity.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React + TypeScript + Vite
- **Styling:** Tailwind CSS v4
- **Animations:** Framer Motion
- **Data Vis:** Recharts
- **Icons:** Lucide-React

### Backend
- **Core:** FastAPI (Python 3.10+)
- **Models:** Hugging Face Transformers (mBERT, XLM-RoBERTa)
- **Explainability:** SHAP
- **Database:** SQLite (Async integration)
- **Deployment:** Uvicorn

---

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- Git

### Installation

1. **Clone the Repository**
   ```bash
   git clone https://github.com/Najeeb1106/TruthLens-AI.git
   cd TruthLens-AI
   ```

2. **Setup Backend**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   pip install -r ../requirements.txt
   cp .env.example .env
   # Run the server
   python main.py
   ```

3. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   # Start the dev server
   npm run dev
   ```

---

## 📂 Project Structure

```text
TruthLens-AI/
├── backend/            # FastAPI application & service layer
│   ├── models/         # Pydantic schemas & DB models
│   ├── services/       # Prediction, DB, and Explainability logic
│   └── main.py         # Entry point
├── frontend/           # React dashboard & landing page
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── hooks/      # Custom React hooks (theme, auth)
│   │   └── pages/      # View layouts (Dashboard, Landing, etc.)
├── ml/                 # Machine Learning research & scripts
│   ├── models/         # Local model storage
│   └── scripts/        # Data downloading & training scripts
└── requirements.txt    # Global Python dependencies
```

---

## 👨‍💻 Developer Information

**Najeeb Ullah Tahir**  
*Full Stack Developer | AI & ML Expert*

- **LinkedIn:** [Najeeb Ullah Tahir](https://www.linkedin.com/in/najeeb-ullah-tahir-071523352?utm_source=share_via&utm_content=profile&utm_medium=member_android)
- **WhatsApp:** [+923390460008](https://wa.me/923390460008)
- **GitHub:** [Najeeb1106](https://github.com/Najeeb1106)
- **Project Repo:** [TruthLens-AI](https://github.com/Najeeb1106/TruthLens-AI)

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.
