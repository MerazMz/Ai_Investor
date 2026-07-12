import { NextRequest, NextResponse } from 'next/server';
import { resolveTicker, fetchCompanyData, fetchCompanyNews } from '../../lib/finance';
import { runResearchPipeline } from '../../lib/agents';

// Vercel serverless function configuration to support multi-agent execution times
export const maxDuration = 60;
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { query, geminiApiKey } = body;

    if (!query || typeof query !== 'string' || query.trim() === '') {
      return NextResponse.json(
        { error: 'Invalid search query. Please enter a company name or ticker.' },
        { status: 400 }
      );
    }

    // Determine the API Key to use: first try user provided key, then environment variable
    const apiKey = (geminiApiKey && typeof geminiApiKey === 'string' && geminiApiKey.trim() !== '')
      ? geminiApiKey.trim()
      : process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { 
          error: 'Gemini API Key is required. Please set the GEMINI_API_KEY environment variable or enter your key in the Settings Panel in the top-right.' 
        },
        { status: 400 }
      );
    }

    // Step 1: Resolve the ticker
    let resolved;
    try {
      resolved = await resolveTicker(query.trim());
    } catch (err: any) {
      return NextResponse.json(
        { error: `Ticker resolution failed: ${err.message || 'Symbol not found.'}` },
        { status: 404 }
      );
    }

    const { ticker, name } = resolved;

    // Step 2: Fetch company fundamentals & statistics
    let companyMetrics;
    try {
      companyMetrics = await fetchCompanyData(ticker);
    } catch (err: any) {
      return NextResponse.json(
        { error: `Failed to fetch financial data for ticker "${ticker}": ${err.message || 'Network error.'}` },
        { status: 500 }
      );
    }

    // Step 3: Fetch related news
    const companyNews = await fetchCompanyNews(ticker).catch(() => []);

    // Step 4: Run multi-agent research pipeline
    let analysisResult;
    try {
      analysisResult = await runResearchPipeline(companyMetrics, companyNews, apiKey);
    } catch (err: any) {
      return NextResponse.json(
        { error: `Agent processing failed: ${err.message || 'Error executing pipeline.'}` },
        { status: 500 }
      );
    }

    // Step 5: Append news and raw metrics to return object for dashboard display
    return NextResponse.json({
      success: true,
      data: {
        analysis: analysisResult,
        metrics: companyMetrics,
        news: companyNews
      }
    });

  } catch (error: any) {
    console.error('API Error in /api/research:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
