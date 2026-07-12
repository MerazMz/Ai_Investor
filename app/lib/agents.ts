import { GoogleGenerativeAI } from '@google/generative-ai';
import { FinancialMetrics, NewsArticle } from './finance';

export interface AgentLog {
  agentName: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  message: string;
  output?: string;
  timestamp: string;
}

export interface AnalysisReport {
  ticker: string;
  name: string;
  price: number;
  marketCap: number;
  finalScore: number;
  decision: 'INVEST' | 'PASS';
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  
  // Sub-scores
  scores: {
    financial: number;
    valuation: number;
    sentiment: number;
    risk: number; // 0-100, higher means safer / lower risk
  };

  // Agent Outputs
  researchSummary: string;
  financialAnalysis: string;
  sentimentSummary: string;
  riskSummary: string;
  decisionThesis: string;

  // Logs of agent operations
  logs: AgentLog[];
  
  // Metadata
  analyzedAt: string;
}

/**
 * Calculates a deterministic Financial Health score (0-100) based on raw numbers
 */
function calculateFinancialScore(m: FinancialMetrics): number {
  let score = 50; // Neutral baseline

  // Debt to Equity
  if (m.debtToEquity !== null) {
    if (m.debtToEquity <= 50) score += 15;
    else if (m.debtToEquity <= 100) score += 10;
    else if (m.debtToEquity > 200) score -= 15;
    else if (m.debtToEquity > 150) score -= 10;
  }

  // Current Ratio
  if (m.currentRatio !== null) {
    if (m.currentRatio >= 1.8) score += 10;
    else if (m.currentRatio >= 1.2) score += 5;
    else if (m.currentRatio < 1.0) score -= 15;
  }

  // Return on Equity (ROE)
  if (m.returnOnEquity !== null) {
    const roe = m.returnOnEquity * 100;
    if (roe >= 20) score += 15;
    else if (roe >= 10) score += 8;
    else if (roe < 0) score -= 15;
  }

  // Operating Margin
  if (m.operatingMargin !== null) {
    const margin = m.operatingMargin * 100;
    if (margin >= 20) score += 10;
    else if (margin >= 8) score += 5;
    else if (margin < 0) score -= 15;
  }

  // Revenue Growth
  if (m.revenueGrowth !== null) {
    const growth = m.revenueGrowth * 100;
    if (growth >= 15) score += 10;
    else if (growth >= 5) score += 5;
    else if (growth < 0) score -= 15;
  }

  return Math.min(100, Math.max(0, score));
}

/**
 * Calculates a deterministic Valuation score (0-100) based on valuation metrics
 */
function calculateValuationScore(m: FinancialMetrics): number {
  let score = 50; // Neutral baseline

  // Trailing PE Ratio
  if (m.peRatio !== null) {
    if (m.peRatio <= 0) score -= 10; // Unprofitable
    else if (m.peRatio > 0 && m.peRatio <= 15) score += 20; // Under-valued/Deep value
    else if (m.peRatio > 15 && m.peRatio <= 28) score += 10; // Fair value
    else if (m.peRatio > 45) score -= 15; // Growth premium / Overvalued
  } else {
    // Unprofitable/no PE
    score -= 10;
  }

  // Forward PE vs Trailing PE
  if (m.forwardPe !== null && m.peRatio !== null && m.peRatio > 0 && m.forwardPe > 0) {
    if (m.forwardPe < m.peRatio * 0.9) {
      score += 15; // Forward earnings rising, PE contracting (good)
    } else if (m.forwardPe > m.peRatio * 1.1) {
      score -= 10; // Earnings expected to drop (bad)
    }
  }

  // Beta (Risk adjustment to valuation volatility)
  if (m.beta !== null) {
    if (m.beta >= 0.7 && m.beta <= 1.3) score += 10; // Low/market-avg volatility
    else if (m.beta > 1.7) score -= 10; // Highly speculative / High beta
  }

  return Math.min(100, Math.max(0, score));
}

/**
 * Executes the entire multi-agent pipeline using Gemini
 */
export async function runResearchPipeline(
  metrics: FinancialMetrics,
  news: NewsArticle[],
  apiKey: string
): Promise<AnalysisReport> {
  const logs: AgentLog[] = [];
  const log = (agent: string, message: string, status: AgentLog['status'] = 'running', output?: string) => {
    logs.push({
      agentName: agent,
      status,
      message,
      output,
      timestamp: new Date().toLocaleTimeString()
    });
  };

  log('System', 'Initializing analysis pipeline', 'completed');

  // Initialize Gemini Client
  if (!apiKey) {
    throw new Error('Gemini API Key is missing. Please provide a key in the settings panel.');
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  const flashModel = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  const currencySymbol = metrics.currency === 'INR' ? '₹' : '$';

  // ----------------------------------------------------
  // STEP 1: Research Agent (Company Profile & Industry Context)
  // ----------------------------------------------------
  log('Research Agent', 'Analyzing company background, business model, and sector landscape...');
  let researchSummary = '';
  try {
    const researchPrompt = `
      You are the Research Agent. Analyze the following profile for ${metrics.name} (${metrics.ticker}):
      Sector: ${metrics.sector}
      Industry: ${metrics.industry}
      Employees: ${metrics.employees || 'N/A'}
      Description: ${metrics.description}

      Summarize their business model, primary revenue streams, and current market position. Highlight the key macroeconomic trends affecting their sector. Keep it under 250 words, professional, analytical, and structured in clean Markdown.
    `;
    const response = await flashModel.generateContent(researchPrompt);
    researchSummary = response.response.text().trim();
    log('Research Agent', 'Completed profile and sector analysis', 'completed', researchSummary);
  } catch (error: any) {
    researchSummary = `Failed to generate research narrative: ${error.message || error}`;
    log('Research Agent', 'Failed to generate analysis', 'failed');
  }

  // ----------------------------------------------------
  // STEP 2: Financial Agent (Fundamentals & Balance Sheet Narrative)
  // ----------------------------------------------------
  log('Financial Agent', 'Evaluating balance sheet, cash flows, and operating profitability...');
  let financialAnalysis = '';
  const calculatedFinScore = calculateFinancialScore(metrics);
  const calculatedValScore = calculateValuationScore(metrics);

  try {
    const financialPrompt = `
      You are the Financial Agent. Review these metrics for ${metrics.name} (${metrics.ticker}):
      Price: ${currencySymbol}${metrics.price} (Change: ${metrics.changePercent.toFixed(2)}%)
      Market Cap: ${currencySymbol}${(metrics.marketCap / 1e9).toFixed(2)}B
      Trailing P/E: ${metrics.peRatio || 'N/A'} | Forward P/E: ${metrics.forwardPe || 'N/A'}
      EPS: ${metrics.eps || 'N/A'}
      Debt to Equity Ratio: ${metrics.debtToEquity || 'N/A'}
      Current Ratio: ${metrics.currentRatio || 'N/A'}
      Return on Equity (ROE): ${metrics.returnOnEquity ? (metrics.returnOnEquity * 100).toFixed(2) + '%' : 'N/A'}
      Revenue Growth (YoY): ${metrics.revenueGrowth ? (metrics.revenueGrowth * 100).toFixed(2) + '%' : 'N/A'}
      Operating Margin: ${metrics.operatingMargin ? (metrics.operatingMargin * 100).toFixed(2) + '%' : 'N/A'}
      Free Cash Flow: ${metrics.freeCashFlow ? currencySymbol + (metrics.freeCashFlow / 1e6).toFixed(2) + 'M' : 'N/A'}

      Note: All currency values are in ${metrics.currency} (${currencySymbol}). Write a concise financial health memo. Detail key strengths (e.g. strong cash position, high growth) and weaknesses (e.g. mounting debt, shrinking margins). Give your output in clean Markdown. Keep it under 250 words.
    `;
    const response = await flashModel.generateContent(financialPrompt);
    financialAnalysis = response.response.text().trim();
    log('Financial Agent', 'Completed financial statement analysis', 'completed', financialAnalysis);
  } catch (error: any) {
    financialAnalysis = `Failed to generate financial analysis: ${error.message || error}`;
    log('Financial Agent', 'Failed financial statement analysis', 'failed');
  }

  // ----------------------------------------------------
  // STEP 3: News Agent (Sentiment & Market Headlines)
  // ----------------------------------------------------
  log('News Agent', 'Fetching stock headlines and executing sentiment analysis...');
  let sentimentSummary = '';
  let sentimentScore = 50; // Neutral baseline

  const formattedNews = news.map((n, i) => `${i+1}. "${n.title}" (published by ${n.publisher})`).join('\n');

  if (news.length === 0) {
    sentimentSummary = 'No recent news articles found for this company. Neutral sentiment assumed.';
    log('News Agent', 'No news articles available. Defaulting to neutral.', 'completed', sentimentSummary);
  } else {
    try {
      const newsPrompt = `
        You are the News Agent. Analyze the sentiment of the following recent news headlines for ${metrics.name}:
        
        ${formattedNews}

        Rate the overall sentiment of these headlines toward the stock on a scale of 0 to 100.
        - 100: Overwhelmingly positive, strong bullish catalyst.
        - 50: Neutral, mixed, or standard regulatory filings.
        - 0: Overwhelmingly negative, strong bearish catalyst.

        You MUST respond ONLY with a JSON object in this format:
        {
          "score": number, // integer 0-100
          "summary": "Concise paragraph summarizing the general news sentiment, public perception, and specific catalysts mentioned."
        }
      `;
      
      const response = await flashModel.generateContent(newsPrompt);
      let jsonText = response.response.text().trim();
      
      // Clean up markdown block wraps if present
      if (jsonText.startsWith('```')) {
        jsonText = jsonText.replace(/^```(json)?/, '').replace(/```$/, '').trim();
      }
      
      const newsResult = JSON.parse(jsonText);
      
      sentimentScore = typeof newsResult.score === 'number' ? newsResult.score : 50;
      sentimentSummary = newsResult.summary || 'Summary unavailable.';
      
      log('News Agent', `Completed news sentiment analysis (Sentiment Score: ${sentimentScore}/100)`, 'completed', sentimentSummary);
    } catch (error: any) {
      console.error("News Agent Gemini Error:", error);
      sentimentSummary = 'Failed to analyze news sentiment using Gemini. Defaulted to neutral sentiment score of 50.';
      sentimentScore = 50;
      log('News Agent', 'Sentiment analysis failed, defaulted to 50.', 'failed');
    }
  }

  // ----------------------------------------------------
  // STEP 4: Risk Agent (Valuation, Leverage, & Threat Assessment)
  // ----------------------------------------------------
  log('Risk Agent', 'Evaluating business threats, debt leverage risk, and price volatility...');
  let riskSummary = '';
  let riskSafetyScore = 50; // 0 is high danger, 100 is high safety

  try {
    const riskPrompt = `
      You are the Risk Agent. Assess risks for ${metrics.name} (${metrics.ticker}) based on:
      Beta: ${metrics.beta || 'N/A'} (Above 1.3 is volatile, below 0.8 is stable)
      Debt to Equity: ${metrics.debtToEquity || 'N/A'} (Above 150 is highly leveraged)
      Current Ratio: ${metrics.currentRatio || 'N/A'} (Below 1.0 indicates liquidity risk)
      Valuation PE: ${metrics.peRatio || 'N/A'} (Above 45 indicates high valuation risk)

      Evaluate specific risks: Leverage Risk, Market Volatility, Sector Headwinds, and Regulatory/Valuation Risks.
      Rate the risk safety on a scale from 0 to 100, where 100 represents a bulletproof balance sheet with virtually zero risk, and 0 represents extreme danger or potential insolvency.
      
      Respond ONLY with a JSON object in this format:
      {
        "riskSafetyScore": number, // integer 0-100
        "summary": "Bullet points or brief summary outlining the key risk factors."
      }
    `;

    const response = await flashModel.generateContent(riskPrompt);
    let jsonText = response.response.text().trim();
    
    // Clean up markdown block wraps if present
    if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/^```(json)?/, '').replace(/```$/, '').trim();
    }
    
    const riskResult = JSON.parse(jsonText);
    
    riskSafetyScore = typeof riskResult.riskSafetyScore === 'number' ? riskResult.riskSafetyScore : 50;
    riskSummary = riskResult.summary || 'Risk summary unavailable.';
    
    log('Risk Agent', `Completed risk assessment (Safety Score: ${riskSafetyScore}/100)`, 'completed', riskSummary);
  } catch (error: any) {
    riskSummary = 'Failed to analyze risk profile via Gemini. Calculated deterministic safety index instead.';
    // Deterministic safety check
    let safety = 70;
    if (metrics.debtToEquity && metrics.debtToEquity > 180) safety -= 20;
    if (metrics.currentRatio && metrics.currentRatio < 1.0) safety -= 15;
    if (metrics.beta && metrics.beta > 1.6) safety -= 10;
    riskSafetyScore = safety;
    log('Risk Agent', 'Assessed risks using deterministic models', 'completed', riskSummary);
  }

  // ----------------------------------------------------
  // STEP 5: Decision Agent (Aggregation, Weighting & Recommendation)
  // ----------------------------------------------------
  log('Decision Agent', 'Synthesizing recommendations and computing final decision matrix...');
  
  // Calculate weighted final score
  // 35% Financial Health, 20% Valuation, 25% Sentiment, 20% Risk Safety
  const finalScore = Math.round(
    (calculatedFinScore * 0.35) +
    (calculatedValScore * 0.20) +
    (sentimentScore * 0.25) +
    (riskSafetyScore * 0.20)
  );

  const decision = finalScore >= 70 ? 'INVEST' : 'PASS';
  let confidence: 'HIGH' | 'MEDIUM' | 'LOW' = 'MEDIUM';
  if (finalScore >= 80 || finalScore <= 35) confidence = 'HIGH';
  else if (finalScore >= 65 && finalScore <= 75) confidence = 'LOW';

  let decisionThesis = '';
  try {
    const decisionPrompt = `
      You are the Decision Agent (Investment Committee Chair). Your team has compiled the following logs:
      
      Research Summary:
      ${researchSummary}
      
      Financial Analysis:
      ${financialAnalysis}
      
      News Sentiment Summary:
      ${sentimentSummary}
      
      Risk Assessment Summary:
      ${riskSummary}
      
      Based on this data, the deterministic scoring model calculated a score of ${finalScore}/100, which yields a recommendation of: ${decision} with ${confidence} confidence.
      
      Write the official investment committee memo. Detail the primary thesis behind this decision:
      - If INVEST: Why the rewards outweigh the risks, what the target catalyst is.
      - If PASS: What the structural flaws are (leverage, valuation, sentiment, etc.) and what triggers would make us reconsider.
      
      Keep it highly analytical, objective, and authoritative. Style it in clean Markdown. Keep it under 300 words.
    `;

    const response = await flashModel.generateContent(decisionPrompt);
    decisionThesis = response.response.text().trim();
    log('Decision Agent', `Final Decision generated: ${decision} (${finalScore}/100)`, 'completed', decisionThesis);
  } catch (error: any) {
    decisionThesis = `We recommend to ${decision} on ${metrics.name}. The quantitative score is ${finalScore}/100. This is based on a structured aggregation of financial health, valuation, market sentiment, and leverage profile.`;
    log('Decision Agent', 'Completed decision thesis manually', 'completed', decisionThesis);
  }

  return {
    ticker: metrics.ticker,
    name: metrics.name,
    price: metrics.price,
    marketCap: metrics.marketCap,
    finalScore,
    decision,
    confidence,
    scores: {
      financial: calculatedFinScore,
      valuation: calculatedValScore,
      sentiment: sentimentScore,
      risk: riskSafetyScore
    },
    researchSummary,
    financialAnalysis,
    sentimentSummary,
    riskSummary,
    decisionThesis,
    logs,
    analyzedAt: new Date().toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short' })
  };
}
