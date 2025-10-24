class CSVGenerator {
  // Convert array of objects to CSV string
  static toCSV(data, headers) {
    if (!data || data.length === 0) return '';
    
    // Escape CSV values
    const escape = (value) => {
      if (value === null || value === undefined) return '';
      const str = String(value);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };
    
    // Create header row
    const headerRow = headers.map(h => escape(h.label)).join(',');
    
    // Create data rows
    const dataRows = data.map(item => {
      return headers.map(h => escape(item[h.key])).join(',');
    });
    
    return [headerRow, ...dataRows].join('\n');
  }
  
  // Download CSV file
  static download(csvContent, filename) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || `export-${Date.now()}.csv`;
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  }
  
  // Export detection history
  static exportDetectionHistory(history) {
    const headers = [
      { key: 'timestamp', label: 'Timestamp' },
      { key: 'date', label: 'Date' },
      { key: 'subject', label: 'Email Subject' },
      { key: 'sender', label: 'Sender' },
      { key: 'isSpam', label: 'Is Spam' },
      { key: 'confidence', label: 'Confidence (%)' },
      { key: 'matchedRules', label: 'Matched Rules' },
      { key: 'threatLevel', label: 'Threat Level' },
      { key: 'patterns', label: 'Matched Patterns' }
    ];
    
    const data = history.map(item => ({
      timestamp: item.timestamp,
      date: new Date(item.timestamp).toLocaleString(),
      subject: item.email?.subject || 'N/A',
      sender: item.email?.sender || 'N/A',
      isSpam: item.result?.isSpam ? 'Yes' : 'No',
      confidence: (item.result?.confidence * 100).toFixed(1),
      matchedRules: item.result?.matchedRules || 0,
      threatLevel: getThreatLevel(item.result?.confidence).label,
      patterns: item.result?.allMatchedPatterns
        ?.map(p => `[${p.words.join(' ')}]`)
        .join('; ') || 'None'
    }));
    
    const csv = this.toCSV(data, headers);
    this.download(csv, `spam-detection-history-${Date.now()}.csv`);
  }
  
  // Export statistics
  static exportStatistics(stats) {
    const headers = [
      { key: 'metric', label: 'Metric' },
      { key: 'value', label: 'Value' }
    ];
    
    const data = [
      { metric: 'Total Emails Scanned', value: stats.totalScans },
      { metric: 'Spam Detected', value: stats.spamDetected },
      { metric: 'Safe Emails', value: stats.totalScans - stats.spamDetected },
      { metric: 'Detection Rate (%)', value: ((stats.spamDetected / stats.totalScans) * 100).toFixed(1) },
      { metric: 'Report Generated', value: new Date().toLocaleString() }
    ];
    
    const csv = this.toCSV(data, headers);
    this.download(csv, `spam-statistics-${Date.now()}.csv`);
  }
  
  // Export feedback data
  static exportFeedback(feedbackList) {
    const headers = [
      { key: 'timestamp', label: 'Timestamp' },
      { key: 'date', label: 'Date' },
      { key: 'type', label: 'Feedback Type' },
      { key: 'email', label: 'Email Subject' },
      { key: 'comment', label: 'User Comment' }
    ];
    
    const data = feedbackList.map(item => ({
      timestamp: item.timestamp,
      date: new Date(item.timestamp).toLocaleString(),
      type: item.type,
      email: item.emailSubject,
      comment: item.comment || ''
    }));
    
    const csv = this.toCSV(data, headers);
    this.download(csv, `spam-feedback-${Date.now()}.csv`);
  }
  
  // Export whitelist
  static exportWhitelist(whitelist) {
    const headers = [
      { key: 'domain', label: 'Domain' },
      { key: 'addedDate', label: 'Added Date' }
    ];
    
    const data = whitelist.map(domain => ({
      domain: domain,
      addedDate: 'N/A' // Add if you track this
    }));
    
    const csv = this.toCSV(data, headers);
    this.download(csv, `whitelist-${Date.now()}.csv`);
  }
}