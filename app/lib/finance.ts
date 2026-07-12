import YahooFinance from 'yahoo-finance2';

// Ensure yahooFinance doesn't crash on invalid/unknown modules using the v3 class API
const yahooFinance = new YahooFinance({
  validation: {
    logErrors: false,
  },
  suppressNotices: ['yahooSurvey', 'ripHistorical']
});

export interface FinancialMetrics {
  ticker: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  marketCap: number;
  peRatio: number | null;
  forwardPe: number | null;
  eps: number | null;
  dividendYield: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  beta: number | null;
  
  // Balance Sheet / Cash Flow
  revenue: number | null;
  netIncome: number | null;
  freeCashFlow: number | null;
  debtToEquity: number | null;
  currentRatio: number | null;
  returnOnEquity: number | null;
  revenueGrowth: number | null;
  operatingMargin: number | null;
  
  // Profile
  sector: string;
  industry: string;
  description: string;
  website: string;
  employees: number | null;
  currency: string;

  // Chart data
  historicalPrices: { date: string; close: number }[];
  financialHistory: { year: string; revenue: number; netIncome: number }[];
}

export interface NewsArticle {
  title: string;
  publisher: string;
  link: string;
  providerPublishTime: number;
  type: string;
}

/**
 * Searches for a query (name or ticker) and returns the top ticker symbol.
 */
export async function resolveTicker(query: string): Promise<{ ticker: string; name: string }> {
  const result = await yahooFinance.search(query);
  const quotes = (result.quotes || []) as any[];
  const firstStock = quotes.find(q => q.quoteType === 'EQUITY');
  
  if (!firstStock) {
    // If no equity, try any symbol
    if (quotes.length > 0 && quotes[0].symbol) {
      return {
        ticker: quotes[0].symbol as string,
        name: (quotes[0].shortname || quotes[0].longname || quotes[0].symbol) as string
      };
    }
    throw new Error(`Could not find a stock symbol matching "${query}"`);
  }

  return {
    ticker: firstStock.symbol as string,
    name: (firstStock.longname || firstStock.shortname || firstStock.symbol) as string
  };
}

/**
 * Fetches all financials, key statistics, and historical prices for a resolved ticker.
 */
export async function fetchCompanyData(ticker: string): Promise<FinancialMetrics> {
  try {
    // 1. Fetch live quotes and statistics
    const quote = await yahooFinance.quote(ticker);
    
    // 2. Fetch summary details and financial histories
    const summary = await yahooFinance.quoteSummary(ticker, {
      modules: [
        'summaryDetail',
        'financialData',
        'defaultKeyStatistics',
        'incomeStatementHistory',
        'assetProfile'
      ]
    });

    // 3. Fetch historical prices (last 1 year)
    const today = new Date();
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(today.getFullYear() - 1);
    
    const historicalResult = await yahooFinance.historical(ticker, {
      period1: oneYearAgo.toISOString().split('T')[0],
      period2: today.toISOString().split('T')[0],
      interval: '1wk' // weekly interval for cleaner charts and smaller payload
    }).catch(() => []);

    const historicalPrices = historicalResult.map((p: any) => ({
      date: new Date(p.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      close: p.close || p.adjClose || 0
    })).filter(p => p.close > 0);

    // Extract asset profile
    const profile = (summary.assetProfile || {}) as any;
    const financialData = (summary.financialData || {}) as any;
    const summaryDetail = (summary.summaryDetail || {}) as any;
    const defaultStats = (summary.defaultKeyStatistics || {}) as any;

    // Extract income statement history (last 3-4 years)
    const incomeHistoryList = summary.incomeStatementHistory?.incomeStatementHistory || [];
    const financialHistory = incomeHistoryList.map((item: any) => {
      const dateVal = item.endDate ? new Date(item.endDate) : null;
      const year = dateVal ? String(dateVal.getFullYear()) : 'N/A';
      return {
        year,
        revenue: item.totalRevenue || 0,
        netIncome: item.netIncome || 0
      };
    }).reverse(); // chronologically ordered (oldest to newest)

    return {
      ticker: ticker.toUpperCase(),
      name: quote.longName || quote.shortName || ticker,
      currency: (quote.currency || 'USD') as string,
      price: quote.regularMarketPrice || financialData.currentPrice || 0,
      change: quote.regularMarketChange || 0,
      changePercent: quote.regularMarketChangePercent || 0,
      marketCap: quote.marketCap || summaryDetail.marketCap || 0,
      peRatio: quote.trailingPE || summaryDetail.trailingPE || null,
      forwardPe: quote.forwardPE || summaryDetail.forwardPE || null,
      eps: quote.trailingEps || defaultStats.trailingEps || null,
      dividendYield: summaryDetail.dividendYield || null,
      fiftyTwoWeekHigh: quote.fiftyTwoWeekHigh || summaryDetail.fiftyTwoWeekHigh || null,
      fiftyTwoWeekLow: quote.fiftyTwoWeekLow || summaryDetail.fiftyTwoWeekLow || null,
      beta: summaryDetail.beta || defaultStats.beta || null,
      
      // Balance Sheet / Cash Flow metrics
      revenue: financialData.totalRevenue || null,
      netIncome: financialData.netIncome || null,
      freeCashFlow: financialData.freeCashflow || null,
      debtToEquity: financialData.debtToEquity || null,
      currentRatio: financialData.currentRatio || null,
      returnOnEquity: financialData.returnOnEquity || null,
      revenueGrowth: financialData.revenueGrowth || null,
      operatingMargin: financialData.operatingMargins || null,

      // Profile details
      sector: profile.sector || 'N/A',
      industry: profile.industry || 'N/A',
      description: profile.summary || 'No description available.',
      website: profile.website || '',
      employees: profile.fullTimeEmployees || null,

      // Charts
      historicalPrices,
      financialHistory
    };
  } catch (error: any) {
    console.error(`Error fetching data for ${ticker}:`, error);
    throw new Error(`Failed to retrieve stock data for ticker ${ticker}. Please check connection or ticker spelling.`);
  }
}

/**
 * Fetches recent news articles for a resolved ticker using yahooFinance.search
 */
export async function fetchCompanyNews(ticker: string): Promise<NewsArticle[]> {
  try {
    const searchResult = await yahooFinance.search(ticker);
    const rawNews = searchResult.news || [];
    
    return rawNews.map((n: any) => ({
      title: n.title || '',
      publisher: n.publisher || 'Yahoo Finance',
      link: n.link || '#',
      providerPublishTime: n.providerPublishTime || Math.floor(Date.now() / 1000),
      type: n.type || 'STORY'
    })).slice(0, 8); // return top 8 news items
  } catch (error) {
    console.error(`Error fetching news for ${ticker}:`, error);
    return [];
  }
}
