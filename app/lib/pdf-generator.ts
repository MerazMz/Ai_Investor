import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AnalysisReport } from './agents';
import { FinancialMetrics } from './finance';

/**
 * Formats large currency numbers into readable B/M text.
 */
function formatCurrency(value: number | null, currency: string = 'USD'): string {
  if (value === null) return 'N/A';
  const symbol = currency === 'INR' ? '₹' : '$';
  if (value >= 1e12) return `${symbol}${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `${symbol}${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `${symbol}${(value / 1e6).toFixed(2)}M`;
  return `${symbol}${value.toLocaleString()}`;
}

export function generatePDFReport(
  analysis: AnalysisReport,
  metrics: FinancialMetrics
): void {
  // Create PDF document (A4 size, portrait, mm units)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const margin = 15;
  const contentWidth = pageWidth - (margin * 2); // 180mm
  let y = 20;

  // Helper: Text printing with auto-page break
  const printParagraph = (text: string, fontSize: number = 10, isBold: boolean = false) => {
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    
    // Replace double newlines or split into paragraphs
    const paragraphs = text.split('\n');
    
    for (const p of paragraphs) {
      const cleanP = p.trim();
      if (!cleanP) {
        y += 4;
        continue;
      }
      
      const lines = doc.splitTextToSize(cleanP, contentWidth);
      for (const line of lines) {
        if (y > 270) {
          doc.addPage();
          drawHeaderFooter(doc, analysis.ticker);
          y = 25;
        }
        doc.text(line, margin, y);
        y += 5.5; // Line spacing
      }
      y += 2.5; // Paragraph spacing
    }
  };

  // Helper: Section divider line
  const drawDivider = () => {
    y += 2;
    doc.setDrawColor(220, 215, 205); // #DCD7CD beige-grey line
    doc.setLineWidth(0.3);
    doc.line(margin, y, margin + contentWidth, y);
    y += 6;
  };

  // Helper: Draw running header/footer
  const drawHeaderFooter = (pdf: jsPDF, ticker: string) => {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(130, 120, 105);
    
    // Header
    pdf.text('AURA // AI INVESTMENT MEMORANDUM', margin, 12);
    pdf.text(ticker.toUpperCase(), pageWidth - margin - 15, 12);
    pdf.line(margin, 14, pageWidth - margin, 14);

    // Footer
    pdf.line(margin, 283, pageWidth - margin, 283);
    pdf.text('CONFIDENTIAL - FOR RESEARCH PURPOSES ONLY', margin, 288);
    pdf.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth - margin - 35, 288);
  };

  // ----------------------------------------------------
  // COVER / HEADER SECTION
  // ----------------------------------------------------
  // Header line on first page
  drawHeaderFooter(doc, analysis.ticker);
  y = 25;

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  doc.setTextColor(26, 26, 26); // Charcoal Black
  doc.text(analysis.name.toUpperCase(), margin, y);
  y += 8;

  // Subtitle / Ticker info
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(140, 130, 110); // Muted brown
  doc.text(`TICKER: ${analysis.ticker}   |   SECTOR: ${metrics.sector}   |   INDUSTRY: ${metrics.industry}`, margin, y);
  y += 10;

  // ----------------------------------------------------
  // RECOMMENDATION BANNER (INVEST / PASS)
  // ----------------------------------------------------
  const isInvest = analysis.decision === 'INVEST';
  
  // Draw colored panel background
  doc.setFillColor(isInvest ? 241 : 248, isInvest ? 245 : 241, isInvest ? 235 : 240); // Soft gold-beige (#F1ECE3) or rose-beige
  doc.rect(margin, y, contentWidth, 24, 'F');
  
  // Left border accent
  doc.setFillColor(isInvest ? 140 : 180, isInvest ? 120 : 80, isInvest ? 83 : 80); // Gold-brown accent
  doc.rect(margin, y, 2, 24, 'F');

  doc.setTextColor(26, 26, 26);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`INVESTMENT DECISION: ${analysis.decision}`, margin + 6, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  const currencySymbol = metrics.currency === 'INR' ? '₹' : '$';
  doc.text(`Quantitative Score: ${analysis.finalScore}/100    |    Confidence: ${analysis.confidence}    |    Stock Price: ${currencySymbol}${analysis.price}`, margin + 6, y + 16);
  
  y += 32;

  // ----------------------------------------------------
  // SCORE CARD GRAPHICS / ROW
  // ----------------------------------------------------
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(26, 26, 26);
  doc.text('SCORE BREAKDOWN', margin, y);
  y += 5;

  autoTable(doc, {
    startY: y,
    theme: 'plain',
    styles: { fontSize: 9, cellPadding: 2, font: 'helvetica' },
    headStyles: { fontStyle: 'bold', textColor: [140, 130, 110], fillColor: [248, 246, 242] },
    head: [['Financial Health', 'Valuation Index', 'News Sentiment', 'Risk Safety Score']],
    body: [[
      `${analysis.scores.financial}/100`,
      `${analysis.scores.valuation}/100`,
      `${analysis.scores.sentiment}/100`,
      `${analysis.scores.risk}/100`
    ]],
    margin: { left: margin, right: margin }
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  // ----------------------------------------------------
  // EXECUTIVE THESIS
  // ----------------------------------------------------
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(26, 26, 26);
  doc.text('I. EXECUTIVE INVESTMENT THESIS', margin, y);
  y += 5;
  printParagraph(analysis.decisionThesis, 10);
  y += 5;

  // ----------------------------------------------------
  // COMPANY FUNDAMENTALS TABLE
  // ----------------------------------------------------
  if (y > 200) {
    doc.addPage();
    drawHeaderFooter(doc, analysis.ticker);
    y = 25;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(26, 26, 26);
  doc.text('II. CORE COMPANY FUNDAMENTALS', margin, y);
  y += 5;

  const peFormatted = metrics.peRatio ? `${metrics.peRatio.toFixed(1)}x` : 'N/A';
  const fwdPeFormatted = metrics.forwardPe ? `${metrics.forwardPe.toFixed(1)}x` : 'N/A';
  const debtEqFormatted = metrics.debtToEquity !== null ? `${metrics.debtToEquity.toFixed(1)}%` : 'N/A';
  const currentRatioFormatted = metrics.currentRatio !== null ? `${metrics.currentRatio.toFixed(2)}` : 'N/A';
  const roeFormatted = metrics.returnOnEquity !== null ? `${(metrics.returnOnEquity * 100).toFixed(1)}%` : 'N/A';
  const revGrowthFormatted = metrics.revenueGrowth !== null ? `${(metrics.revenueGrowth * 100).toFixed(1)}%` : 'N/A';
  const opMarginFormatted = metrics.operatingMargin !== null ? `${(metrics.operatingMargin * 100).toFixed(1)}%` : 'N/A';

  autoTable(doc, {
    startY: y,
    theme: 'striped',
    styles: { fontSize: 9, font: 'helvetica', textColor: [50, 50, 50] },
    headStyles: { fillColor: [140, 130, 110], textColor: [255, 255, 255] },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 45 },
      1: { cellWidth: 45 },
      2: { fontStyle: 'bold', cellWidth: 45 },
      3: { cellWidth: 45 }
    },
    head: [['Metric', 'Value', 'Metric', 'Value']],
    body: [
      ['Market Cap', formatCurrency(metrics.marketCap, metrics.currency), 'Trailing P/E Ratio', peFormatted],
      ['Revenue', formatCurrency(metrics.revenue, metrics.currency), 'Forward P/E Ratio', fwdPeFormatted],
      ['Net Income', formatCurrency(metrics.netIncome, metrics.currency), 'Debt-to-Equity', debtEqFormatted],
      ['Free Cash Flow', formatCurrency(metrics.freeCashFlow, metrics.currency), 'Current Ratio', currentRatioFormatted],
      ['Return on Equity', roeFormatted, 'Revenue Growth YoY', revGrowthFormatted],
      ['Operating Margin', opMarginFormatted, 'Beta (1y Volatility)', metrics.beta ? metrics.beta.toFixed(2) : 'N/A']
    ],
    margin: { left: margin, right: margin }
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  // ----------------------------------------------------
  // MULTI-AGENT SUB-ANALYSIS REPORTS
  // ----------------------------------------------------
  if (y > 220) {
    doc.addPage();
    drawHeaderFooter(doc, analysis.ticker);
    y = 25;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(26, 26, 26);
  doc.text('III. DETAILED SUB-AGENT REPORTS', margin, y);
  y += 6;

  // A. Research Agent
  printParagraph('A. RESEARCH AGENT: COMPANY PROFILE', 10, true);
  printParagraph(analysis.researchSummary, 9.5);
  y += 4;

  // B. Financial Agent
  if (y > 230) {
    doc.addPage();
    drawHeaderFooter(doc, analysis.ticker);
    y = 25;
  }
  printParagraph('B. FINANCIAL AGENT: BALANCE SHEET & CASH FLOW ASSESMENT', 10, true);
  printParagraph(analysis.financialAnalysis, 9.5);
  y += 4;

  // C. News Agent
  if (y > 230) {
    doc.addPage();
    drawHeaderFooter(doc, analysis.ticker);
    y = 25;
  }
  printParagraph(`C. NEWS AGENT: SENTIMENT REPORT (Score: ${analysis.scores.sentiment}/100)`, 10, true);
  printParagraph(analysis.sentimentSummary, 9.5);
  y += 4;

  // D. Risk Agent
  if (y > 230) {
    doc.addPage();
    drawHeaderFooter(doc, analysis.ticker);
    y = 25;
  }
  printParagraph(`D. RISK AGENT: RISK REGISTER & EXPOSURE (Safety: ${analysis.scores.risk}/100)`, 10, true);
  printParagraph(analysis.riskSummary, 9.5);

  // Save the PDF
  const filename = `${analysis.ticker}_Investment_Memo_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
}
