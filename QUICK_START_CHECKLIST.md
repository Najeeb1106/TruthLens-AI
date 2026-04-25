# TruthLens AI - Quick Start Checklist

**Start Date:** April 25, 2026  
**Target Submission:** ~8-10 weeks  
**Status:** 🟢 Ready to execute

---

## WEEK 1: Foundation & Data Acquisition

### Day 1 (Friday, April 25)
- [ ] Read entire refined proposal (TruthLens_AI_Refined_FYP_Proposal.md)
- [ ] Show proposal to FYP advisor; get verbal approval
- [ ] Create GitHub repo: `truthlens-ai` (private initially)
- [ ] Clone repo locally; set up .gitignore
- [ ] Create project management board (Linear or GitHub Projects)
  - Create columns: To Do | In Progress | Review | Done
  - Add all tasks from this checklist
- **Deliverable:** GitHub repo ready; advisor approval documented

### Day 2-3 (Weekend)
- [ ] Download LIAR English dataset (already public on Hugging Face)
- [ ] Verify LIAR integrity: 12.8K samples, binary labels (0=real, 1=fake)
- [ ] Contact FakUR authors: Email requesting Urdu dataset access
  - Subject: "FYP Project - Request for FakUR Dataset"
  - Mention: University, professor, use case
  - CC: Your advisor
- [ ] Set up Python environment (follow TruthLens_AI_Technical_Roadmap.md § 1.1)
  - Create virtual env, install torch + transformers
  - Test installation: `python -c "import torch; print(torch.cuda.is_available())"`
- **Deliverable:** Datasets downloaded (English + FakUR request sent)

### Day 4-5 (Mid-week)
- [ ] Start manual Urdu labeling task on Upwork (500 samples)
  - Budget: $20-30 USD
  - Clear labeling guidelines (Real = factual, Fake = false/misleading)
  - Require 2-3 labeled samples for quality check
- [ ] Create dataset directory structure
  ```
  ml/data/
  ├── english/
  │   ├── train.csv
  │   ├── val.csv
  │   └── test.csv
  └── urdu/
      ├── Urdu_Fake.csv
      ├── Urdu_Authentic.csv
      └── manual_labels.csv
  ```
- [ ] Run preprocessing script (TruthLens_AI_Technical_Roadmap.md § 2.1-2.2)
  - Test English preprocessing on 100 samples
  - Test Urdu preprocessing on 100 samples
  - Verify class balance (Real:Fake ratio)
- **Deliverable:** Datasets prepared; preprocessing validated

### Day 6-7 (End of week)
- [ ] Write Dataset Report (2-3 pages)
  - Sources, counts, class distribution
  - Quality checks (duplicates, null values)
  - Preprocessing methodology
  - Any limitations or biases noted
- [ ] Create GitHub issue: "Data Preparation Complete"
  - Attach dataset report
  - Note: "Ready for model training"
- [ ] Update project board; move tasks to Done
- **Deliverable:** Dataset Report published; data ready for training

---

## WEEK 2: Model Training Setup & English Training

### Day 1-2 (Monday-Tuesday)
- [ ] Set up Google Colab notebook (or local GPU if available)
  - Upload training script (ml/train.py)
  - Mount Google Drive (if using Colab)
  - Test model loading: `AutoModelForSequenceClassification.from_pretrained(...)`
- [ ] Create training notebook
  - Load LIAR train/val data
  - Initialize tokenizer + model
  - Run 1 epoch on 100 samples (sanity check)
  - Verify loss decreases; no OOM errors
- **Deliverable:** Training pipeline tested end-to-end

### Day 3-4 (Wednesday-Thursday)
- [ ] Train English model on full LIAR dataset
  - Hyperparams: epochs=3, batch_size=16, lr=2e-5
  - Log metrics: train loss, val accuracy, val F1
  - Early stopping: stop if val F1 doesn't improve for 2 epochs
  - **Target:** F1 ≥ 0.75 on validation set
- [ ] Save best model checkpoint
  - Path: `ml/models/english_best.pt`
  - Also save: `ml/models/english_history.json`
- [ ] Generate confusion matrix + error analysis
  - Plot: ConfusionMatrix(pred, true)
  - List: Top 20 misclassified examples with explanations
- **Deliverable:** English model trained; F1 ≥ 0.75

### Day 5-7 (Friday-Sunday)
- [ ] Fine-tune on Urdu dataset (transfer learning)
  - Load English checkpoint
  - Fine-tune for 5 epochs (lower learning rate: 1e-5)
  - **Target:** F1 ≥ 0.65 on Urdu validation set
  - Verify English F1 doesn't drop >5% (cross-language test)
- [ ] Generate Urdu error analysis
  - Confusion matrix
  - Top 20 misclassified Urdu samples
  - Any systematic failures? (e.g., political bias, domain bias)
- [ ] Create Model Report (2-3 pages)
  - Training methodology
  - Hyperparameters + rationale
  - Results: English F1 + Urdu F1
  - Error analysis + limitations
  - Next steps
- **Deliverable:** Multilingual model trained; Model Report complete

---

## WEEK 3: Explainability & Testing

### Day 1-2 (Monday-Tuesday)
- [ ] Integrate SHAP into inference pipeline
  - Implement `explainer.explain_prediction(text)`
  - Test on 10 English samples
  - Test on 10 Urdu samples
  - Verify SHAP output is correct (top tokens make sense)
- [ ] Benchmark SHAP latency
  - Time per prediction: target <1s
  - If >2s: use sampling optimization (see Roadmap § 4.1)
- [ ] Create Explainability Report
  - Explain SHAP methodology
  - Show 5 example explanations (English + Urdu)
  - Discuss interpretation + user understanding
- **Deliverable:** SHAP integration working; latency measured

### Day 3-4 (Wednesday-Thursday)
- [ ] Write unit tests (pytest)
  - Test preprocessing: `test_normalize_urdu()`, `test_normalize_english()`
  - Test language detection: `test_language_detection()`
  - Test inference: `test_predict_proba()`
  - Run: `pytest tests/` —should pass ✓
- [ ] Write model evaluation script
  - Load test set (English + Urdu)
  - Compute metrics: Accuracy, Precision, Recall, F1
  - Generate confusion matrices
  - Save results to JSON
- [ ] Run test suite; fix any failures
- **Deliverable:** Test suite ≥70% coverage; all tests pass

### Day 5-7 (Friday-Sunday)
- [ ] Create Model Evaluation Report
  - Test set results (both languages)
  - Confusion matrices (with visualizations)
  - Error analysis: what's failing? Why?
  - Fair comparison: are English and Urdu equally accurate? (if not, why?)
  - Bias audit: any systematic errors on male/female names, political domains?
- [ ] Create demo script
  - Load model; run inference on 5 hand-picked examples
  - Show predictions + SHAP explanations
  - Save results to `demo_results.json`
- [ ] Update GitHub repo
  - Commit all model checkpoints, reports, and test results
  - Tag: v1.0-model-training
- **Deliverable:** Model Evaluation Report + demo script working

---

## WEEK 4: Backend API Development

### Day 1-3 (Monday-Wednesday)
- [ ] Design FastAPI endpoints (Roadmap § 5.1)
  - POST /api/v1/predict (main endpoint)
  - GET /api/v1/health (health check)
  - GET /api/v1/languages (list supported languages)
- [ ] Implement prediction endpoint
  - Load model in memory on startup
  - Accept text + language
  - Return: prediction, confidence, language_detected, explanation, processing_time
  - Error handling: invalid input, model errors
- [ ] Implement language detection
  - Use fastText for auto-detect
  - Fallback to heuristic if fastText unavailable
- [ ] Write API tests
  - Test valid request
  - Test invalid request (too short, invalid language)
  - Test error handling
  - All tests should pass ✓
- **Deliverable:** API fully functional; tests pass

### Day 4-5 (Thursday-Friday)
- [ ] Set up MongoDB Atlas (free tier)
  - Create account
  - Create cluster
  - Create database: truthlens_ai
  - Create collection: scans
  - Schema:
    ```json
    {
      "user_id": "string",
      "text": "string (first 500 chars only)",
      "language": "string",
      "prediction": "string",
      "confidence": "float",
      "created_at": "timestamp"
    }
    ```
- [ ] Implement database integration
  - Function: `insert_scan(user_id, text, language, prediction, confidence)`
  - Call this async after each prediction
  - Test: predict something; verify it's in MongoDB
- **Deliverable:** Database connected; predictions persisted

### Day 6-7 (Saturday-Sunday)
- [ ] Add JWT authentication (optional, but good practice)
  - Create admin user: username "admin", password (hashed)
  - Implement login endpoint: POST /api/v1/admin/login
  - Return JWT token
  - Protect admin endpoints with JWT middleware
- [ ] Deploy backend to Render (or Railway)
  - Create Procfile: `web: uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
  - Push to GitHub
  - Connect GitHub repo to Render; auto-deploy on push
  - Test: curl https://your-api.render.com/health
- [ ] Document API (auto-generated via Swagger)
  - Check: http://your-api.render.com/docs
  - Test endpoint: try /predict via Swagger UI
- **Deliverable:** Backend deployed & live; API docs accessible

---

## WEEK 5: Frontend Development

### Day 1-3 (Monday-Wednesday)
- [ ] Create React app
  ```bash
  npx create-react-app truthlens-frontend --template typescript
  npm install -D tailwindcss postcss autoprefixer
  npx tailwindcss init -p
  ```
- [ ] Build UI components (Roadmap § 6.1)
  - PredictionForm: input textarea, language select, submit button
  - ResultsDisplay: show prediction, confidence, explanation
  - ExplanationViewer: highlight supporting/opposing tokens
- [ ] Implement API integration
  - `useApi()` hook: handle POST to /api/v1/predict
  - Error handling: network errors, API errors
  - Loading state: show spinner while predicting
- [ ] Test locally
  - `npm run dev`
  - Try predicting: "This is completely false information"
  - Verify result displays correctly
- **Deliverable:** UI complete; API integration working

### Day 4-5 (Thursday-Friday)
- [ ] Add dashboard page
  - Show aggregate stats: total predictions, real vs. fake ratio
  - Show language breakdown
  - Use Recharts for visualization
  - Data source: call GET /api/v1/stats (implement this in backend)
- [ ] Add history page
  - Show user's past predictions (requires authentication)
  - Simple table: date, text (truncated), prediction, confidence
- [ ] Implement dark/light mode
  - Use Tailwind dark: mode
  - Store preference in localStorage
- **Deliverable:** Dashboard + history pages complete

### Day 6-7 (Saturday-Sunday)
- [ ] Test Urdu rendering
  - Test with Urdu text in PredictionForm
  - Verify: form accepts Urdu, prediction works, results display
  - Check: Urdu characters render correctly (not boxes)
  - If not: add font configuration
    ```css
    @import url('https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic&display=swap');
    .urdu-text {
      font-family: 'Noto Naskh Arabic', serif;
    }
    ```
- [ ] Deploy to Vercel
  ```bash
  npm install -g vercel
  vercel deploy
  ```
  - Set environment variable: REACT_APP_API_URL=https://your-api.render.com
  - Test live: https://truthlens.vercel.app
- [ ] Test end-to-end
  - Go to live frontend
  - Predict something
  - Verify result displays correctly
  - Check MongoDB: scan was recorded
- **Deliverable:** Frontend deployed & live

---

## WEEK 6: Integration & Testing

### Day 1-3 (Monday-Wednesday)
- [ ] Full integration testing
  - Frontend → Backend → Model → Database
  - Test scenarios:
    1. Valid English text → Correct prediction
    2. Valid Urdu text → Correct prediction
    3. Invalid input (too short) → Error message
    4. Very long input (>5000 chars) → Handle gracefully
    5. Empty input → Error message
    6. SQL injection attempt → Rejected (sanitized)
  - All should pass ✓
- [ ] Performance testing
  - Load test: 10 concurrent users making predictions
  - Measure latency, error rate
  - Target: p95 latency <2s
  - If slower: optimize (caching, batch processing, model quantization)
- **Deliverable:** Integration tests pass; performance acceptable

### Day 4-5 (Thursday-Friday)
- [ ] Cross-browser testing
  - Chrome: ✓
  - Firefox: ✓
  - Safari: ✓
  - Mobile (iOS Safari, Chrome Mobile): ✓
  - Any rendering issues? Fix.
- [ ] Urdu verification
  - Test all Urdu features:
    - Input Urdu text
    - Language auto-detection (should detect "ur")
    - Results display Urdu correctly
    - SHAP explanation shows Urdu tokens correctly
- [ ] Security audit
  - CORS: only allow frontend origin
  - Rate limiting: max 10 requests/minute per IP
  - Input validation: sanitize all user inputs
  - No secrets in code (check .env)
  - Check dependencies for vulnerabilities: `npm audit`
- **Deliverable:** Cross-browser testing done; security audit passed

### Day 6-7 (Saturday-Sunday)
- [ ] Write Integration Test Report
  - Scenarios tested + results
  - Performance metrics
  - Any issues found + resolved
  - Browser compatibility matrix
- [ ] Create bug tracker (GitHub Issues)
  - Any known issues? → Create issue
  - Any edge cases? → Create issue
  - Link issues to demo video (for explanation)
- [ ] Update documentation
  - README: how to run locally, deploy, test
  - API docs: finalize Swagger
  - User manual: how to use web app
- **Deliverable:** Integration testing complete; documentation updated

---

## WEEK 7: Deployment & Polish

### Day 1-3 (Monday-Wednesday)
- [ ] Set up monitoring (basic)
  - Backend: log every prediction (timestamp, text length, language, result)
  - Frontend: track errors via Sentry (free tier) or simple logging
  - Check logs daily: any anomalies?
- [ ] Optimize model inference
  - Current latency: ? ms
  - Target: <500ms per prediction
  - If slower:
    - Cache SHAP results? (tricky for unique inputs)
    - Use TorchScript for compilation?
    - Quantize model (INT8)?
  - Measure after optimization
- [ ] Create demo video (3-5 min)
  - Show: input → prediction → explanation
  - Test both English and Urdu
  - Show dashboard
  - Screen recording: OBS or Loom
  - Upload to YouTube (unlisted) or file
- **Deliverable:** Demo video complete; model optimized

### Day 4-5 (Thursday-Friday)
- [ ] Write Technical Report (15-20 pages)
  - **1. Introduction** — Problem, motivation
  - **2. Literature Review** — Existing fake news detection systems
  - **3. Methodology** — Dataset, preprocessing, model architecture, SHAP
  - **4. Implementation** — Tech stack, API design, frontend
  - **5. Results** — English F1, Urdu F1, error analysis, explanations
  - **6. Evaluation** — Accuracy, fairness, bias, limitations
  - **7. Discussion** — What worked, what didn't, why
  - **8. Conclusion** — Summary, future work
  - **9. References** — All citations
  - **Appendices** — Code snippets, sample outputs, user manual
- [ ] Write documentation
  - API Documentation (Swagger link + README)
  - Dataset Report (sources, statistics, quality checks)
  - Error Analysis (top misclassifications, explanations)
  - User Manual (how to use web app)
- **Deliverable:** Technical report + all documentation

### Day 6-7 (Saturday-Sunday)
- [ ] Create presentation slides (15-20 slides)
  - 1-2 slides: Problem statement
  - 2-3 slides: Solution overview (architecture)
  - 3-4 slides: Dataset + methodology
  - 4-5 slides: Results (F1 scores, confusion matrices)
  - 2-3 slides: Live demo walkthrough
  - 2-3 slides: Limitations + future work
  - 1 slide: Conclusion
  - Use: Canva or Google Slides (professional template)
- [ ] Practice presentation
  - Time yourself: should fit in 10-15 min
  - Record yourself: check clarity, pacing
  - Get feedback from advisor
- [ ] Final checks
  - Code: clean, commented, no hardcoded secrets
  - GitHub: all commits pushed, meaningful messages
  - Dependencies: all listed in requirements.txt
  - Models: saved and accessible
  - Data: final version documented
  - Tests: all passing
  - Deployed: both frontend and backend live
- **Deliverable:** Presentation slides + practice recording

---

## WEEK 8: Final Submission Prep

### Day 1-2 (Monday-Tuesday)
- [ ] Compile final deliverables
  - GitHub repo: code + documentation
  - Live demo links: frontend URL + backend health check
  - Video walkthrough: 5-min demo
  - Technical report: PDF
  - Presentation: slides + PDF
  - Dataset report: PDF
  - Any other documents: README, etc.
- [ ] Create deliverables manifest
  - List all files + where they are
  - Explain how to run/access each
  - Include links
- [ ] Test every deliverable one more time
  - Click live links → should work
  - Watch demo video → should be clear
  - Read report → should be coherent
  - Run tests locally → all pass
  - Clone repo fresh → can run locally
- **Deliverable:** All deliverables verified

### Day 3-4 (Wednesday-Thursday)
- [ ] Meet with advisor
  - Show: live demo + slides
  - Get feedback on any improvements
  - Confirm submission deadline + format
  - Clarify any questions about grading
- [ ] Make any final adjustments
  - Advisor feedback
  - Polish presentation
  - Fix any typos in report
  - Optimize any slow parts
- **Deliverable:** Advisor signoff (if required)

### Day 5-7 (Friday-Sunday)
- [ ] Prepare submission package
  - Everything in one folder
  - Named: TruthLens_AI_Final_Submission_Najeeb_Ullah
  - Structure:
    ```
    TruthLens_AI_Final_Submission/
    ├── 1_Technical_Report.pdf
    ├── 2_Presentation_Slides.pdf
    ├── 3_GitHub_Link.txt (with access link)
    ├── 4_Live_Demo_Video.mp4
    ├── 5_API_Docs.md
    ├── 6_User_Manual.md
    ├── 7_Dataset_Report.pdf
    ├── README.md (overview of all files)
    └── Contact_Info.txt
    ```
- [ ] Submit
  - Follow university submission guidelines
  - Include cover letter
  - Double-check: all files included
  - Confirmation: print/screenshot of submission receipt
- [ ] Post-submission
  - Keep GitHub repo public (for portfolio)
  - Keep live demo accessible (for portfolio)
  - Collect feedback (grade + comments from graders)
  - Plan improvements for portfolio
- **Deliverable:** Submitted!

---

## Daily Standup Template

Each day, update your project board:

```
✅ Completed today:
- [Task 1]
- [Task 2]

🔄 In progress:
- [Task 3]
- [Task 4]

🚧 Blockers:
- [Issue]: [Solution]

📊 Progress: [X/Y weeks complete]
```

---

## Success Criteria Checklist

At submission, verify:

- [ ] **Code quality**: TypeScript strict mode, no console.logs, proper error handling
- [ ] **Documentation**: Every module has docstrings; API is documented
- [ ] **Testing**: ≥70% code coverage; all tests pass
- [ ] **Performance**: Prediction latency <1s; frontend load time <3s
- [ ] **Security**: No hardcoded secrets; CORS configured; input sanitized
- [ ] **Accuracy**: English F1 ≥ 0.75; Urdu F1 ≥ 0.65
- [ ] **Explainability**: Every prediction has SHAP explanation; tokens highlighted
- [ ] **User experience**: Clear UI; Urdu renders correctly; error messages helpful
- [ ] **Deployment**: Frontend + backend live; accessible to graders
- [ ] **Documentation**: Report, manual, API docs comprehensive and clear

---

## Resource Links

- **GitHub**: [Create repo](https://github.com/new)
- **Hugging Face**: [LIAR dataset](https://huggingface.co/datasets/liar)
- **FakUR**: [GitHub repo](https://github.com/MahnazKarimi/FakUR)
- **Vercel**: [Deploy React app](https://vercel.com/new)
- **Render**: [Deploy FastAPI app](https://render.com)
- **MongoDB Atlas**: [Free tier database](https://www.mongodb.com/cloud/atlas)
- **Google Colab**: [Free GPU training](https://colab.research.google.com)
- **Canva**: [Presentation design](https://canva.com)
- **Loom**: [Screen recording](https://loom.com)

---

## Important Notes

1. **Stay ahead of schedule.** If you finish a week early, use the extra time for:
   - Testing edge cases
   - Optimizing performance
   - Improving documentation
   - Getting advisor feedback

2. **Communicate blockers early.** If you're stuck:
   - Document the issue (what you tried, error message)
   - Reach out to advisor within 24 hours
   - Don't spend >4 hours on a single blocker alone

3. **Commit regularly.** Push to GitHub every day:
   ```bash
   git add .
   git commit -m "Week 1, Day 2: Data preprocessing complete"
   git push
   ```

4. **Save everything.** Never lose work:
   - GitHub (code)
   - Google Drive (reports, videos, presentations)
   - Local backup

5. **Test frequently.** Don't wait until the end:
   - After each feature: manual test
   - After each module: unit test
   - After each week: integration test

---

**Good luck! You've got this.** 💪

For questions or blockers, refer back to:
- TruthLens_AI_Refined_FYP_Proposal.md (concept)
- TruthLens_AI_Technical_Roadmap.md (implementation details)
- This checklist (daily tasks)

---

**Last Updated:** April 25, 2026  
**Status:** ✅ Ready to execute
