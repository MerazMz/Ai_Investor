# AURA // AI Investment Research Agent

AURA is an autonomous multi-agent financial intelligence terminal that analyzes equity assets, crawls corporate balance sheets and market sentiment, and generates structured investment committee recommendations.

Designed with a premium, minimalist **beige, black, and white** editorial aesthetic, AURA runs on **Next.js**, **Tailwind CSS**, and **Gemini 1.5 Flash**, utilizing **LangChain** agent workflows.

---

## Overview

AURA takes any company name or stock ticker (e.g., "Apple" or "TCS"), resolves it to the correct trading symbol, fetches raw financial metrics and news feeds, executes a multi-agent analysis pipeline, and outputs an investment consensus (**INVEST** or **PASS**).

### Core Features
*   **Automatic Ticker Resolution**: Type "Nvidia" or "Reliance", and the Research Agent resolves it to "NVDA" or "RELIANCE.NS" using Yahoo Finance's search index.
*   **Multi-Agent Pipeline**: Invokes five specialized agents sequentially: Research, Financial, News, Risk, and Decision.
*   **Multi-Currency Support**: Dynamically detects the asset's trading currency code. It prints values in **Indian Rupees (₹)** for Indian stocks (NSE/BSE) and **Dollars ($)** for US/international assets.
*   **Interactive Live Terminal**: Displays the real-time operational logs of active agents as they execute the backend pipeline.
*   **Structured Metrics Dashboard**: Features responsive tabs for financials, news feeds, risk ledgers, and raw agent transcripts.
*   **Memo PDF Downloads**: Client-side generation of a multi-page investment committee memorandum using `jspdf` and `jspdf-autotable`.
*   **Comparison Matrix**: Let's you add multiple researched assets to a side-by-side comparative grid.

---

## How to Run & Setup

### Prerequisites
*   Node.js (v18 or higher recommended)
*   A Gemini API Key (obtainable for free at [Google AI Studio](https://aistudio.google.com/))

### 1. Installation
Clone the repository, navigate to the directory, and install dependencies:
```bash
npm install
```

### 2. Environment Configuration
Create a `.env` file in the root directory:
```bash
touch .env
```
Open `.env` and add your Gemini API key:
```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
```
*Note: AURA also supports a client-side **Settings Panel** (top-right of the dashboard). If you do not have an env file configured, you can type your key directly in the browser, where it will be stored securely in `localStorage` and sent with request headers.*

### 3. Running Locally
Start the Next.js development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## Architecture & How It Works

AURA uses a sequential multi-agent system built on Next.js Route Handlers (Node.js backend) and React Server components.

```mermaid
graph TD
    A[User Input: Apple] --> B[Research Agent]
    B -->|Resolves Ticker: AAPL| C[Financial Agent]
    C -->|Gathers Fundamentals| D[News Agent]
    D -->|Sentiment Analysis| E[Risk Agent]
    E -->|Leverage & Volatility| F[Decision Agent]
    F -->|Weighted Scoring & Consensus| G[UI Dashboard & PDF]
```

### 1. The Multi-Agent Pipeline (`app/lib/agents.ts`)
*   **Research Agent**: Profiles company description, key operations, sector context, and macro trends.
*   **Financial Agent**: Examines corporate growth rates, operating profitability, liquidity, and capitalization metrics.
*   **News Agent**: Fetches recent headlines related to the ticker and computes a sentiment score (0-100) using Gemini.
*   **Risk Agent**: Scans leverage ratios, beta volatility, and evaluates threats to produce a risk safety index (0-100).
*   **Decision Agent**: Synthesizes the reports from all agents, integrates scores into a weighted consensus, and writes the final investment committee memorandum advising to **INVEST** or **PASS**.

### 2. The Deterministic Scoring Engine
To prevent LLM hallucination and ensure scoring consistency, AURA runs a programmatic scoring matrix:
*   **Financial Health (35%)**: Evaluated using Debt-to-Equity (<100% is favorable), Current Ratio (>1.2), ROE (>15%), Operating Margins, and YoY Revenue Growth.
*   **Valuation Index (20%)**: Evaluated using Trailing P/E (favorable if 5-25x), Forward P/E relative contraction (indicates growth), and Beta volatility.
*   **News Sentiment (25%)**: Rated dynamically by Gemini on a 0-100 scale.
*   **Risk Safety (20%)**: Programmatically derived from balance sheet liquidity checks, leverage exposure, and volatility, where 100 is bulletproof.
*   **Consensus Trigger**: A final score $\ge 70$ yields an **INVEST** consensus; otherwise, the agent recommends a **PASS**.

---

## Key Decisions & Trade-Offs

### 1. Free and Open-Source API Stack
*   **Choice**: We chose the `yahoo-finance2` Node wrapper.
*   **Why**: Paid alternative APIs like Alpha Vantage or Finnhub limit free calls and require keys. Yahoo Finance yields comprehensive corporate balance sheets, profile data, news feeds, and historical price charts out of the box without keys.
*   **Trade-off**: Yahoo Finance quotes are subject to minor rate limits and lack deep institutional filing histories (10-K parsing), which we offset by compiling clean fallbacks.

### 2. Client-Side PDF Generation
*   **Choice**: PDF assembly is done on the client using `jspdf` and `jspdf-autotable`.
*   **Why**: Doing PDF rendering on the server requires heavy engines (like Puppeteer or Chromium instances), which dramatically increase serverless function bundles, deployment costs, and execution times on platforms like Vercel. Client-side printing is instant and free.
*   **Trade-off**: Client-side PDFs cannot easily render interactive charts (Recharts elements) to PDF vectors, requiring us to present data as structured tables in the PDF memo.

### 3. Stable Gemini Endpoint Integration
*   **Choice**: Querying the standard `v1` Gemini model endpoint and manually cleaning/parsing JSON strings, instead of forcing `responseMimeType: 'application/json'`.
*   **Why**: Next.js deployments on Vercel sometimes return `404 (Not Found)` errors for `gemini-1.5-flash` under `v1beta` (the version forced by the SDK's JSON configuration). Manually parsing standard outputs maintains 100% endpoint stability.

---

## Example Pipeline Runs

### 1. NVIDIA (NVDA)
*   **Recommendation**: **INVEST** (High Confidence)
*   **Financial Score**: 84% | **Valuation Score**: 55% | **Sentiment Score**: 92% | **Risk Safety**: 78%
*   **Final Score**: **79/100**
*   **Thesis**: Financial Agent flagged Nvidia's massive revenue growth and operating margins as historically dominant. Valuation Agent noted the high Trailing P/E (expensive) but the Decision Agent concluded that the AI sector catalyst, high growth rate, and bulletproof leverage profile justify the valuation premium. Displays values in **USD ($)**.

### 2. TCS (TCS.NS)
*   **Recommendation**: **INVEST** (High Confidence)
*   **Financial Score**: 88% | **Valuation Score**: 72% | **Sentiment Score**: 65% | **Risk Safety**: 95%
*   **Final Score**: **81/100**
*   **Thesis**: High ROE and excellent current ratios denote structural balance sheet safety. Although news sentiment is neutral, the low beta and negligible leverage make it an optimal core value asset. Displays values in **INR (₹)**.

### 3. TESLA (TSLA)
*   **Recommendation**: **PASS**
*   **Financial Score**: 65% | **Valuation Score**: 40% | **Sentiment Score**: 55% | **Risk Safety**: 50%
*   **Final Score**: **54/100**
*   **Thesis**: Volatile beta (>1.8) and high forward P/E ratios create severe valuation risk. Mixed regulatory headlines and contracting operating margins trigger the pass consensus. Displays values in **USD ($)**.

---

## Future Improvements (With More Time)

1.  **Iterative Agent Graph (LangGraph)**: Transition from a sequential pipeline to a cyclic graph, allowing the Risk Agent to send feedback back to the Financial Agent to perform deep scenario analysis.
2.  **PDF Chart Vectorizing**: Render Recharts elements to standard HTML5 canvas nodes and insert them as images directly into the PDF memo output.
3.  **SEC Filings Indexing (RAG)**: Integrate a Vector Database to parse 10-K/10-Q reports from the SEC EDGAR API, enabling the Risk Agent to query notes on lease obligations and legal proceedings.
