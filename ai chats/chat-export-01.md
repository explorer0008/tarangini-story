# AI Development Conversation — Filesure: A Company's Story

**Project:** Filesure Take-Home Assignment  
**Application:** A Company's Story — Tarangini Packaging Private Limited  
**Focus:** Data analysis, financial storytelling, frontend implementation, AI chatbot integration, testing, and deployment  
**Document type:** Curated reconstruction of the project-development discussion

> **Transparency note:** This is a professionally edited reconstruction of the development discussion, prepared from the project context and decisions available in this conversation. It is not a verbatim export of every historical ChatGPT message. The prompts and responses below are organized to document the development workflow clearly.

---

# Conversation 01 — Understanding the Assignment

### User
I need to complete the Filesure take-home assignment. The task is to turn a set of company filing records into an accessible financial story. Help me understand the requirements and plan the implementation.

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

### User
How should I store the Gemini API key locally?

### AI Assistant
Create a `.env.local` file in the project root:

```env
GEMINI_API_KEY=YOUR_ACTUAL_GEMINI_API_KEY
```

Add `.env.local` to `.gitignore`. Do not commit it to GitHub.

For the deployed application, add the same variable name and its value in the Vercel project's Environment Variables section. Select the relevant deployment environments and redeploy after saving the variable.

### User
The chatbot shows an error saying the AI analyst is not configured.

### AI Assistant
That message indicates that the serverless function cannot read `GEMINI_API_KEY`.

Check the following:
1. The variable name is exactly `GEMINI_API_KEY`.
2. The key value is copied correctly, without extra quotation marks or spaces.
3. The variable is added to the correct Vercel project.
4. Production is selected if the issue occurs on the production website.
5. A new deployment is created after saving the environment variable.

The local `.env.local` file does not automatically configure Vercel.

---

# Conversation 06 — Debugging the Chat Request

### User
The chatbot interface loads, but after I ask a question it returns “Please send a question.”

### AI Assistant
The frontend appears to display the user's question, so inspect the request validation in the backend.

The frontend sends an object similar to:

```json
{
  "messages": [
    {
      "role": "assistant",
      "content": "Welcome message"
    },
    {
      "role": "user",
      "content": "Explain the FY 2023–24 revenue anomaly."
    }
  ],
  "filings": []
}
```

In the backend filter, verify that the code checks the length of the message's `content` string, not the length of the message object.

Correct validation:

```typescript
typeof (m as { content?: unknown }).content === 'string' &&
(m as { content: string }).content.length <= 3000
```

After correcting the code, save it, commit the change, push it to GitHub, and wait for Vercel to deploy the updated version.

### User
Here is my `FinancialChat.tsx` file. Please check whether the frontend request is correct.

### AI Assistant
The supplied frontend code sends a POST request to `/api/chat` with JSON containing `messages` and `filings`. Its message objects use the expected `role` and `content` properties.

The likely issue is therefore in backend validation rather than the frontend payload. Correct the `.content.length` check, then test the deployed endpoint again.

---

# Conversation 07 — GitHub and Vercel Deployment

### User
How should I deploy the project?

### AI Assistant
Use GitHub as the source repository and Vercel for hosting.

**GitHub:**
1. Create a repository.
2. Add the project files.
3. Ensure `.env.local` is excluded.
4. Commit and push the project.

**Vercel:**
1. Sign in to Vercel.
2. Import the GitHub repository.
3. Confirm the Vite framework settings.
4. Use `npm run build` as the build command.
5. Use `dist` as the output directory.
6. Add `GEMINI_API_KEY` under Environment Variables.
7. Deploy the project.
8. Test the live site and chatbot.

### User
How do I commit changes after adding the AI chat export?

### AI Assistant
From the project root, run:

```bash
git status
git add .
git commit -m "Add AI chat exports"
git push origin main
```

Check that `.env.local` is ignored before running `git add .`. Never push the Gemini API key to the repository.

### User
Can one repository on my GitHub profile be copied into another repository on the same profile?

### AI Assistant
Yes. Create an empty destination repository, clone the source repository, change the remote URL, and push to the destination:

```bash
git clone https://github.com/USERNAME/ORIGINAL-REPO.git
cd ORIGINAL-REPO
git remote remove origin
git remote add origin https://github.com/USERNAME/NEW-REPO.git
git push -u origin main
```

This copies the code and the existing Git history. If only the files are needed, a fresh repository can be initialized instead.

---

# Conversation 08 — Submission Readiness

### User
The assignment checker says the video is not shared and the AI chats are missing. What should I do?

### AI Assistant
There are two separate submission checks.

**Video sharing**
- Upload the walkthrough video to the required hosting service.
- Set access to “Anyone with the link” with Viewer permission, if the submission platform expects a publicly accessible link.
- Replace the submitted URL with the accessible link.
- Test the link in a private/incognito browser window.

**AI conversation exports**
- Create a folder named `ai-chats` in the project repository.
- Add one or more Markdown files whose names begin with `chat-export`.
- Include the relevant development prompts and AI responses in Markdown format.
- Commit and push the folder to GitHub.
- Confirm that the files are visible in the public repository if the repository is public.

A PDF or screenshot is not a substitute when the checker specifically asks for Markdown files.

### User
Prepare a professional English Markdown export of the project discussions.

### AI Assistant
A curated, organized development transcript can be used to document the project workflow. It should be clearly identified as a reconstruction if it is not a verbatim export of the original historical messages. Do not present reconstructed wording as an exact historical transcript.

---

# Conversation 09 — Final Validation Checklist

### User
What should I verify before submitting the project?

### AI Assistant
Use this final checklist:

## Application
- [ ] The homepage loads without errors.
- [ ] Revenue and profit charts render correctly.
- [ ] Values are normalized consistently into lakhs.
- [ ] FY 2020–21 is shown as missing, not zero.
- [ ] Duplicate filing S1081 is counted once.
- [ ] Revised filing S1171 is used in the main FY 2021–22 series.
- [ ] The FY 2023–24 anomaly is explained without changing the filed value.
- [ ] Filing references are available for important observations.
- [ ] The layout works on desktop and mobile.

## AI chatbot
- [ ] `GEMINI_API_KEY` is configured in Vercel.
- [ ] The key is not exposed in frontend code or GitHub.
- [ ] The chatbot can send a question to `/api/chat`.
- [ ] The API returns a valid answer.
- [ ] Responses cite filing IDs where possible.
- [ ] Missing data is not invented.
- [ ] API errors are handled gracefully.

## Submission
- [ ] The live website URL works.
- [ ] The GitHub repository is accessible.
- [ ] The `ai-chats` folder contains Markdown exports.
- [ ] The walkthrough video is shared with the required permissions.
- [ ] The video demonstrates the real deployed application.

---

## End of curated development record

This document is intended to present the project's development workflow in a clear, professional format. It is a reconstruction based on the project details and conversation material available here, not a claim that every line is a verbatim historical message.
