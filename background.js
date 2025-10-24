// Store detection history
let detectionHistory = [];

chrome.runtime.onInstalled.addListener(() => {
  console.log('Spam Detector Extension Installed');
});

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'saveDetection') {
    detectionHistory.push({
      timestamp: Date.now(),
      email: request.emailData,
      result: request.detectionResult
    });

    // Limit to last 100 detections
    if (detectionHistory.length > 100) {
      detectionHistory = detectionHistory.slice(-100);
    }

    chrome.storage.local.set({ detectionHistory });
    sendResponse({ success: true });
  }

  if (request.action === 'getDetectionHistory') {
    sendResponse({ history: detectionHistory });
  }
  
  // Handle badge updates
  if (request.action === 'updateBadge') {
    chrome.action.setBadgeText({ text: String(request.spamCount || 0) });
    chrome.action.setBadgeBackgroundColor({ color: '#f44336' });
  }

  return true; // Indicates we want to send a response asynchronously
});

// Load history on startup
chrome.storage.local.get(['detectionHistory'], (result) => {
  if (result.detectionHistory) {
    detectionHistory = result.detectionHistory;
  }
});

chrome.action.onClicked.addListener((tab) => {
  if (tab.url.includes('mail.google.com')) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    });
  }
});