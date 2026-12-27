# Build sequence

1. Keep frontend/analysis.js as a reference for totals, means, pass thresholds, missing marks and reordered headers. Agree on absent students and grading scales before expanding.
2. Extend backend/main.py to return a validated plan with dataset IDs, metric, grouping, filters and chart type. Ask for clarification on unspecified pass rules or ambiguous measures. Never execute model output as code.
3. Add local microphone capture, local faster-whisper transcription and an editable transcript. Reuse the typed question endpoint. Test numbers and subject names in recordings.
4. Store dataset references and the last confirmed plan per session. Test "now show pass rates", "add last year" and "switch to a table" without changing previous filters. Show current assumptions and denominators.
5. Add Excel, then text PDFs and Word tables, then OCR for scanned images. Preview extracted tables for correction. Handle SQL via read-only, restricted data access. Never execute uploaded SQL dumps directly.
6. Expand charts to grouped bars for categories, lines for dates and scatter plots for numeric pairs. Add accessible data tables. Test each result against hand-calculated fixtures before deployment.
