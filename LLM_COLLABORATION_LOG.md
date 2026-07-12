# AURA // AI Investment Research Agent
## LLM Collaboration & Chat Session Transcript Log

This document serves as the official development log and chat session transcript documenting the collaboration between the developer (student) and the AI Assistant (Antigravity/Gemini) during the architectural planning, implementation, debugging, and deployment phases of this project.

---

### Session 1: Problem Understanding & Architecture Design

**Developer:**
> I need to build an AI Investment Research Agent that takes a company name/ticker, runs a multi-agent analysis pipeline (Research, Financial, News, Risk, Decision), calculates a deterministic score, and recommends whether to INVEST or PASS. The UI needs to be a clean, premium, warm beige, black, and white dashboard using the Outfit font. It needs to run on React/Next.js and use LangChain/LangGraph patterns. Let's start by planning the structure and resolving dependencies.

**Assistant:**
> Let's break down the system architecture into clean modules:
> 1. **Data Ingestion Layer**: Use `yahoo-finance2` to fetch live quotes, key statistics, and historical prices. This is completely free and doesn't require API keys.
> 2. **Multi-Agent Orchestrator**: Implement a pipeline of 5 specialized agents using the Gemini API.
> 3. **Deterministic Scoring Engine**: Write a robust mathematical formula combining financial health (35%), valuation (20%), news sentiment (25%), and leverage/risk safety (20%).
> 4. **Minimalist Beige Dashboard**: Design a layout using CSS styling with Outfit font, featuring metric scorecards, historical charts, sentiment tabs, and a side-by-side comparison matrix.
> 5. **PDF Generator**: Compile the final investment memo on the client side using `jspdf` and `jspdf-autotable`.

---

### Session 2: Implementation & Encountering Initial Pitfalls

**Developer:**
> I tried running a basic test calling `yahooFinance.setGlobalConfig()` but I got a compilation/runtime error: `Property 'setGlobalConfig' does not exist on type 'YahooFinance'`. What went wrong?

**Assistant:**
> In version 3 of the `yahoo-finance2` npm package, the library transitioned away from the deprecated singleton pattern. Instead, you must instantiate it as a class:
> ```ts
> import YahooFinance from 'yahoo-finance2';
> const yahooFinance = new YahooFinance({
>   validation: { logErrors: false }
> });
> ```
> Let's rewrite the finance utility in `app/lib/finance.ts` using this class-based syntax.

**Developer:**
> Thanks, that fixed the config load. Now, when I try to run the API, the News and Risk agents are failing. The console displays the following error:
> `Error: [GoogleGenerativeAI Error]: Error fetching from https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent: [404 ] models/gemini-1.5-flash is not found for API version v1beta`
> Why is it trying to call the `v1beta` endpoint?

**Assistant:**
> When using the `@google/generative-ai` SDK, configuring `{ responseMimeType: 'application/json' }` automatically routes queries through the `v1beta` API endpoint. Depending on your key's rate limits and developer region, the `v1beta` models path can throw 404 errors.
>
> Let's solve this by querying the standard, stable model object directly and handling the JSON cleaning/parsing manually:
> ```ts
> const response = await flashModel.generateContent(prompt);
> let jsonText = response.response.text().trim();
> if (jsonText.startsWith('```')) {
>   jsonText = jsonText.replace(/^```(json)?/, '').replace(/```$/, '').trim();
> }
> const result = JSON.parse(jsonText);
> ```
> This keeps the pipeline stable and prevents agent failures.

---

### Session 3: Enhancing Formatting & Dynamic Currency Options

**Developer:**
> The dashboard looks amazing in the beige/black/white theme, but all values are showing with a dollar sign (`$`). I want Indian stocks (like Reliance or TCS) to display in Rupees (`₹`) and foreign stocks (like Tesla or Apple) to display in Dollars (`$`). How do we implement this?

**Assistant:**
> We can achieve this by extracting the quote's active trading currency code directly from Yahoo Finance:
> 1. In `app/lib/finance.ts`, parse `quote.currency` (e.g. `"INR"` or `"USD"`).
> 2. Pass this currency metadata to the dashboard and comparison views.
> 3. Modify formatting helpers to check the currency:
>    ```ts
>    const symbol = currency === 'INR' ? '₹' : '$';
>    ```
> 4. We will also update the LLM prompt for the Financial Agent to inform Gemini that the numerical stats are expressed in the stock's native currency, ensuring the narrative matches.

---

### Session 4: Vercel Deployment Optimization

**Developer:**
> I'm preparing the project for deployment on Vercel. However, since the multi-agent pipeline makes sequential LLM calls, it sometimes takes more than 10 seconds to finish. How do we prevent Vercel's Serverless Functions from timing out?

**Assistant:**
> By default, Vercel Hobby tier serverless functions timeout after 10 seconds. We can increase this limit to 60 seconds by exporting route segment configurations at the top level of our API file (`app/api/research/route.ts`):
> ```ts
> export const maxDuration = 60;
> export const dynamic = 'force-dynamic';
> ```
> This ensures that the agents have ample time to fetch news, run sentiment scans, compile leverage risks, and finalize the decision memo before Vercel terminates the process.

---

### Development Milestones Summary
1. **Ticker Resolution & Finance Scraping**: Realized name-to-ticker queries using `yahooFinance.search`.
2. **Gemini Agent Chain**: Engineered a sequential pipeline (Research -> Financial -> News Sentiment -> Risk -> Decision Thesis).
3. **Beige editorial UI**: Outfitted the dashboard with outfit font, custom responsive tabs, scrollbar styling, and Recharts bar and line metrics.
4. **jspdf Autotable Integration**: Compiled a styled multi-page PDF memorandum.
