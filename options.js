// Default settings
const DEFAULT_SETTINGS = {
  sensitivity: 2, // 1=Conservative, 2=Balanced, 3=Aggressive
  confidenceThreshold: 0.85,
  minRules: 3,
  whitelist: [],
  showBanner: true,
  autoHide: false,
  desktopNotifications: false,
  soundAlerts: false,
  bannerPosition: 'top',
  highlightEnabled: true
};

// Statistics storage
let stats = {
  totalScans: 0,
  spamDetected: 0
};

// Load settings from storage
async function loadSettings() {
  const stored = await chrome.storage.sync.get(['settings', 'whitelist', 'stats']);
  return {
    ...DEFAULT_SETTINGS,
    ...stored.settings,
    whitelist: stored.whitelist || [],
    stats: stored.stats || stats
  };
}

// Save settings to storage
async function saveSettings(settings) {
  await chrome.storage.sync.set({
    settings: {
      sensitivity: settings.sensitivity,
      confidenceThreshold: settings.confidenceThreshold,
      minRules: settings.minRules,
      showBanner: settings.showBanner,
      autoHide: settings.autoHide,
      desktopNotifications: settings.desktopNotifications,
      soundAlerts: settings.soundAlerts,
      bannerPosition: settings.bannerPosition,
      highlightEnabled: settings.highlightEnabled
    },
    whitelist: settings.whitelist
  });
}

// Initialize UI
async function initializeUI() {
  const settings = await loadSettings();
  
  // Sensitivity slider
  const sensitivitySlider = document.getElementById('sensitivity');
  const sensitivityValue = document.getElementById('sensitivity-value');
  sensitivitySlider.value = settings.sensitivity;
  updateSensitivityLabel(settings.sensitivity);
  
  sensitivitySlider.addEventListener('input', (e) => {
    updateSensitivityLabel(e.target.value);
  });
  
  // Confidence threshold
  const confidenceSlider = document.getElementById('confidence-threshold');
  const confidenceValue = document.getElementById('confidence-value');
  confidenceSlider.value = settings.confidenceThreshold * 100;
  confidenceValue.textContent = `${Math.round(settings.confidenceThreshold * 100)}%`;
  
  confidenceSlider.addEventListener('input', (e) => {
    confidenceValue.textContent = `${e.target.value}%`;
  });
  
  // Min rules
  const rulesSlider = document.getElementById('min-rules');
  const rulesValue = document.getElementById('rules-value');
  rulesSlider.value = settings.minRules;
  rulesValue.textContent = `${settings.minRules} rules`;
  
  rulesSlider.addEventListener('input', (e) => {
    rulesValue.textContent = `${e.target.value} rules`;
  });
  
  // Checkboxes
  document.getElementById('show-banner').checked = settings.showBanner;
  document.getElementById('auto-hide').checked = settings.autoHide;
  document.getElementById('desktop-notifications').checked = settings.desktopNotifications;
  document.getElementById('sound-alerts').checked = settings.soundAlerts;
  document.getElementById('highlight-enabled').checked = settings.highlightEnabled;
  
  // Banner position
  document.getElementById('banner-position').value = settings.bannerPosition;
  
  // Whitelist
  renderWhitelist(settings.whitelist);
  
  // Statistics
  displayStatistics(settings.stats);
}

function updateSensitivityLabel(value) {
  const labels = ['', 'Conservative', 'Balanced', 'Aggressive'];
  document.getElementById('sensitivity-value').textContent = labels[value];
}

function renderWhitelist(whitelist) {
  const container = document.getElementById('whitelist-container');
  container.innerHTML = '';
  
  if (whitelist.length === 0) {
    container.innerHTML = '<div style="text-align: center; color: #999; padding: 20px;">No whitelisted domains</div>';
    return;
  }
  
  whitelist.forEach((domain, index) => {
    const item = document.createElement('div');
    item.className = 'whitelist-item';
    item.innerHTML = `
      <span>${domain}</span>
      <button onclick="removeDomain(${index})">Remove</button>
    `;
    container.appendChild(item);
  });
}

function displayStatistics(statsData) {
  document.getElementById('total-scans').textContent = statsData.totalScans || 0;
  document.getElementById('spam-detected').textContent = statsData.spamDetected || 0;
  
  const rate = statsData.totalScans > 0 
    ? ((statsData.spamDetected / statsData.totalScans) * 100).toFixed(1)
    : 0;
  document.getElementById('detection-rate').textContent = `${rate}%`;
}

// Add whitelist domain
document.getElementById('add-whitelist').addEventListener('click', async () => {
  const input = document.getElementById('whitelist-input');
  const domain = input.value.trim().toLowerCase();
  
  if (!domain) return;
  
  // Validate domain format
  const domainRegex = /^[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,}$/;
  if (!domainRegex.test(domain)) {
    alert('Invalid domain format. Example: example.com');
    return;
  }
  
  const settings = await loadSettings();
  
  if (settings.whitelist.includes(domain)) {
    alert('Domain already whitelisted');
    return;
  }
  
  settings.whitelist.push(domain);
  await saveSettings(settings);
  renderWhitelist(settings.whitelist);
  input.value = '';
});

// Remove whitelist domain
window.removeDomain = async function(index) {
  const settings = await loadSettings();
  settings.whitelist.splice(index, 1);
  await saveSettings(settings);
  renderWhitelist(settings.whitelist);
};

// Save settings
document.getElementById('save-settings').addEventListener('click', async () => {
  const settings = {
    sensitivity: parseInt(document.getElementById('sensitivity').value),
    confidenceThreshold: parseInt(document.getElementById('confidence-threshold').value) / 100,
    minRules: parseInt(document.getElementById('min-rules').value),
    showBanner: document.getElementById('show-banner').checked,
    autoHide: document.getElementById('auto-hide').checked,
    desktopNotifications: document.getElementById('desktop-notifications').checked,
    soundAlerts: document.getElementById('sound-alerts').checked,
    bannerPosition: document.getElementById('banner-position').value,
    highlightEnabled: document.getElementById('highlight-enabled').checked,
    whitelist: (await loadSettings()).whitelist
  };
  
  await saveSettings(settings);
  
  // Show success message
  const message = document.getElementById('success-message');
  message.style.display = 'block';
  setTimeout(() => {
    message.style.display = 'none';
  }, 3000);
});

// Restore defaults
document.getElementById('restore-defaults').addEventListener('click', async () => {
  if (confirm('Reset all settings to default values?')) {
    await saveSettings(DEFAULT_SETTINGS);
    location.reload();
  }
});

// Reset statistics
document.getElementById('reset-stats').addEventListener('click', async () => {
  if (confirm('Clear all statistics data?')) {
    await chrome.storage.sync.set({ stats: { totalScans: 0, spamDetected: 0 } });
    displayStatistics({ totalScans: 0, spamDetected: 0 });
  }
});

// Export detection history
document.getElementById('export-history-csv').addEventListener('click', async () => {
  const response = await chrome.runtime.sendMessage({ action: 'getDetectionHistory' });
  const history = response.history || [];
  
  if (history.length === 0) {
    alert('No detection history to export');
    return;
  }
  
  // Simple CSV export for now - would need CSVGenerator class implementation
  alert('CSV export feature would be implemented here');
});

// Export statistics
document.getElementById('export-stats-csv').addEventListener('click', async () => {
  const stored = await chrome.storage.sync.get(['stats']);
  const stats = stored.stats || { totalScans: 0, spamDetected: 0 };
  
  // Simple CSV export for now - would need CSVGenerator class implementation
  alert('Statistics CSV export would be implemented here');
});

// Export whitelist
document.getElementById('export-whitelist-csv').addEventListener('click', async () => {
  const settings = await loadSettings();
  
  if (settings.whitelist.length === 0) {
    alert('Whitelist is empty');
    return;
  }
  
  // Simple CSV export for now - would need CSVGenerator class implementation
  alert('Whitelist CSV export would be implemented here');
});

// Export feedback
document.getElementById('export-feedback-csv').addEventListener('click', async () => {
  const stored = await chrome.storage.local.get(['feedback']);
  const feedback = stored.feedback || [];
  
  if (feedback.length === 0) {
    alert('No feedback data to export');
    return;
  }
  
  // Simple CSV export for now - would need CSVGenerator class implementation
  alert('Feedback CSV export would be implemented here');
});

// Export all detections PDF
document.getElementById('export-all-pdf').addEventListener('click', async () => {
  alert('PDF export feature would be implemented here');
});

// Export monthly PDF
document.getElementById('export-monthly-pdf').addEventListener('click', async () => {
  alert('Monthly PDF export would be implemented here');
});

// Initialize on load
document.addEventListener('DOMContentLoaded', initializeUI);