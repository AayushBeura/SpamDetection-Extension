document.getElementById('scanBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const resultDiv = document.getElementById('result');
  
  // Check if on supported page
  if (!tab.url.includes('mail.google.com') && !tab.url.includes('outlook')) {
    resultDiv.textContent = 'Please navigate to Gmail or Outlook to scan emails';
    resultDiv.className = 'result-box';
    return;
  }
  
  resultDiv.textContent = 'Scanning...';
  resultDiv.className = 'result-box';
  
  chrome.tabs.sendMessage(tab.id, { action: 'scanEmail' }, (response) => {
    if (chrome.runtime.lastError || response?.error) {
      resultDiv.textContent = 'Error: ' + (response?.error || chrome.runtime.lastError.message);
      return;
    }
    if (response.isSpam) {
      resultDiv.className = 'result-box spam';
      resultDiv.innerHTML = `<strong>⚠️ SPAM DETECTED</strong><br>Confidence: ${(response.confidence * 100).toFixed(1)}%<br>Suspicious Patterns: ${response.matchedRules}`;
    } else {
      resultDiv.className = 'result-box safe';
      resultDiv.textContent = '✓ Email appears safe';
    }
  });
});