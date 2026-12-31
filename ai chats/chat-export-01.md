# AI Development Conversation — Filesure: A Company's Story

**Project:** Filesure Take-Home Assignment  
**Application:** A Company's Story — Tarangini Packaging Private Limited  
**Focus:** Data analysis, financial storytelling, frontend implementation, AI chatbot integration, testing, and deployment  
**Document type:** Curated reconstruction of the project-development discussion



---

# Conversation 01 — Understanding the Assignment

### User
The task is to turn a set of company filing records into an accessible financial story. Help me understand the requirements and plan the implementation.

### AI Assistant
The assignment should be approached as a data storytelling application rather than a basic filing viewer.

The application should help a visitor understand:
- The company's financial journey over time.
- Revenue and profit trends.
- Important corporate events.
- Missing, duplicate, revised, or inconsistent filing information.
- The limitations of the available records.

The deliverables include a live website, a public GitHub repository, AI conversation exports in Markdown format, and a short video walkthrough.

A strong implementation should prioritize data correctness, explainability, a clear architecture, and a polished responsive interface.

### User
The company in the dataset is Tarangini Packaging Private Limited. The dataset says the company and its figures are fictional. How should I present this?

### AI Assistant
Present the company as a fictional case study and make that clear in the interface or introduction. Avoid implying that the records describe a real business.

A suitable introduction is:

“ A Company's Story explores the financial journey of Tarangini Packaging Private Limited through a structured set of fictional company filings. The application converts fragmented filing information into a clear, interactive financial narrative.”

---

# Conversation 02 — Reviewing the Filing Data

### User
Help me identify the important financial facts and data-quality issues in the supplied filings.

### AI Assistant
The records should first be normalized into a consistent financial unit, while preserving the original filed values and units for traceability.

The main observations are:

1. **Mixed reporting units:** Financial statements use rupees, lakhs, and crores. Convert values to lakhs for consistent comparison.
2. **Duplicate filing:** Filing S1081 appears twice with the same financial information. Count it once in the main financial series.
3. **Revised accounts:** S1171 is a revised FY 2021–22 filing. Use the revised figures in the primary trend and retain S1166 for comparison.
4. **Missing financial year:** No accounts filing is available for FY 2020–21. Represent this as missing, not as zero.
5. **Unusual FY 2023–24 movement:** S1239 reports revenue of 8.91 lakhs. Preserve the filed unit and flag the movement for review rather than silently changing the value.
6. **Loan filing chronology:** The repayment record S1190 has an earlier filing date than the registration record S1102. Filing dates alone do not establish the dates of the underlying transactions or whether the records concern the same facility.

Every observation should be tied to a filing ID wherever possible.

### User
What financial values should be used in the main revenue and profit charts?

### AI Assistant
The normalized main series, expressed in lakhs, is:

| Financial year | Revenue (₹ lakh) | Profit (₹ lakh) |
|---|---:|---:|
| 2016–17 | 18.4 | -3.1 |
| 2017–18 | 96.4 | 4.1 |
| 2018–19 | 214.7 | 18.2 |
| 2019–20 | 198.3 | -22.6 |
| 2020–21 | Missing | Missing |
| 2021–22 | 412.9 | 29.8 |
| 2022–23 | 638.0 | 54.0 |
| 2023–24 | 8.91 | 0.77 |
| 2024–25 | 1124.6 | 102.3 |

Use S1171 for FY 2021–22 because it is the revised filing. Keep FY 2020–21 as a gap in the chart. Do not reinterpret the FY 2023–24 figure as crores unless it is explicitly shown as a hypothetical scenario.

### User
Should the application explain the unusual revenue movement?

### AI Assistant
Yes. The application should flag the unusual movement without claiming to know its cause.

A responsible explanation is:

“The FY 2023–24 filing reports revenue of ₹8.91 lakh, followed by ₹1,124.6 lakh in FY 2024–25. This is a significant movement in the reported series. The available records do not establish whether it reflects a business event, a reporting issue, or another factor. The original filed unit has therefore been preserved.”

---

# Conversation 03 — Data Processing and Architecture

### User
Suggest a simple architecture for the application. I want to keep it practical and easy to deploy.

### AI Assistant
A lightweight frontend-focused architecture is appropriate for this assignment.

**Suggested architecture:**

- React and TypeScript for the user interface.
- Tailwind CSS for styling and responsive layouts.
- A structured JSON file for the supplied filing records.
- A dedicated data-processing module for normalization, duplicate handling, and revised-filing selection.
- Recharts for revenue and profit visualizations.
- A serverless API endpoint for the AI chatbot.
- Gemini API for natural-language questions about the supplied records.

Keep data processing separate from UI components. This makes the logic easier to test and prevents presentation code from becoming responsible for financial calculations.

### User
How should the duplicate and revised filings be handled?

### AI Assistant
Use explicit, deterministic rules:

- Deduplicate records using filing identifiers and matching filing content where appropriate.
- Preserve the original source record for traceability.
- Prefer a clearly identified revised filing in the primary financial series.
- Retain the original filing so that the revision can be explained.
- Do not silently discard records that are relevant to a data-quality finding.

Document these rules in the interface or a data-quality section.

---

# Conversation 04 — Building the User Interface

### User
I want the website to look polished and professional, not like a plain data table. What should the layout include?

### AI Assistant
Use an editorial financial-story layout with a clear visual hierarchy.

Recommended sections:

1. **Hero section:** Company name, short description, and fictional-data note.
2. **Financial overview:** Key revenue and profit indicators.
3. **Performance charts:** Revenue and profit trends over the available years.
4. **Company timeline:** Important filing and corporate events.
5. **Key findings:** Revised accounts, missing filings, duplicate records, and unusual movements.
6. **Filing details:** A traceable view of the source records.
7. **AI Analyst:** A conversational interface for asking questions about the supplied data.

Use consistent spacing, readable typography, restrained colors, and responsive layouts. On mobile, stack charts and content vertically and ensure that the chatbot does not cover important controls.

### User
Should the charts show missing FY 2020–21 as zero?

### AI Assistant
No. A missing filing is not evidence of zero revenue or zero profit.

Represent the year as missing and ensure the chart does not draw a misleading zero-value point. Add a short note explaining that the financial statements for that year were not present in the supplied dataset.

---

# Conversation 05 — Adding the AI Financial Analyst

### User
I want to add a chatbot so visitors can ask questions about the company's financial performance and filing issues. Can Gemini be used instead of OpenAI?

### AI Assistant
Yes. Gemini can power the chatbot. The backend must be adapted to Gemini's API because its endpoint, authentication, request structure, and response format differ from OpenAI's.

A suitable design is:

1. The React chatbot collects the user's question.
2. The frontend sends the recent conversation and filing dataset to `/api/chat`.
3. The serverless function reads `GEMINI_API_KEY` from the server environment.
4. The function sends the filing data and conversation to Gemini.
5. Gemini returns an answer.
6. The API responds with an `answer` field, which the frontend displays.

The API key must remain on the server. It should never be embedded in frontend code or committed to GitHub.

### User
What instructions should the chatbot follow so it does not make up financial information?

### AI Assistant
Use a system instruction that limits the chatbot to the supplied filing records.

The chatbot should:
- Answer only from the supplied dataset.
- Cite filing IDs for material factual claims.
- Distinguish filed facts from calculations and hypotheses.
- Treat missing FY 2020–21 accounts as unknown, not zero.
- Count duplicate filing S1081 once.
- Prefer revised filing S1171 for FY 2021–22 while retaining S1166 for comparison.
- Preserve S1239's filed value of 8.91 lakhs and avoid presenting an alternative unit as fact.
- Explain the loan filing chronology cautiously.
- Avoid inventing assets, liabilities, cash flow, causes, or business events.
- State when the records do not contain enough information to answer.



## End of curated development record

