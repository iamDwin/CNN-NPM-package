/**
 * Export Formatter - Format output for heatmap platform
 */

import { IdentifiedElement, ClassificationResult } from '../types/IdentifiedElement.js';
import { AnalysisResult } from './analyzer.js';

export interface ExportOptions {
  includeUncertain?: boolean;
  format?: 'json' | 'csv';
}

export class ExportFormatter {
  /**
   * Format analysis results for export
   */
  format(results: AnalysisResult, options: ExportOptions = {}): string {
    const { includeUncertain = false, format = 'json' } = options;

    const filteredResults = includeUncertain
      ? results.results
      : results.results.filter(r => r.confidence >= 0.7);

    if (format === 'csv') {
      return this.formatCSV(filteredResults);
    }

    return JSON.stringify(filteredResults, null, 2);
  }

  /**
   * Format as CSV
   */
  private formatCSV(results: ClassificationResult[]): string {
    const headers = ['selector', 'type', 'classificationName', 'confidence'];
    const rows = results.map(r => [
      r.selector,
      r.type,
      r.classificationName,
      r.confidence.toFixed(2),
    ]);

    return [
      headers.join(','),
      ...rows.map(row => row.join(',')),
    ].join('\n');
  }

  /**
   * Get summary statistics
   */
  getSummary(results: AnalysisResult): Record<string, any> {
    const typeCounts: Record<string, number> = {};
    
    results.results.forEach(result => {
      typeCounts[result.type] = (typeCounts[result.type] || 0) + 1;
    });

    return {
      total: results.total,
      confident: results.confident,
      uncertain: results.uncertain,
      confidenceRate: results.total > 0 
        ? (results.confident / results.total * 100).toFixed(2) + '%'
        : '0%',
      typeCounts,
    };
  }
}

