console.log('🔵 Content script loaded!');

// Load animation CSS
function injectAnimationStyles() {
  if (document.getElementById('spam-detector-animations')) return;

  const style = document.createElement('style');
  style.id = 'spam-detector-animations';
  style.textContent = `
    .spam-banner-enter {
      animation: slideDown 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .spam-banner-exit {
      animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .dropdown-expand {
      animation: expandHeight 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      overflow: hidden;
    }

    .dropdown-collapse {
      animation: collapseHeight 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      overflow: hidden;
    }

    .pattern-row-enter {
      animation: rowFadeIn 0.3s ease-out backwards;
    }

    .button-hover {
      transition: all 0.2s ease;
    }

    .button-hover:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0,0,0,0.2);
    }

    .button-hover:active {
      transform: translateY(0);
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }

    .confidence-badge {
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .confidence-badge:hover {
      transform: scale(1.1);
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    }

    .scanning-pulse {
      animation: pulse 1.5s ease-in-out infinite;
    }

    .success-bounce {
      animation: bounce 0.6s ease;
    }

    .error-shake {
      animation: shake 0.4s ease;
    }
    
    /* Slide animations */
    @keyframes slideDown {
      from {
        transform: translateY(-100%);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    @keyframes slideUp {
      from {
        transform: translateY(0);
        opacity: 1;
      }
      to {
        transform: translateY(-100%);
        opacity: 0;
      }
    }

    /* Fade animations */
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes fadeOut {
      from { opacity: 1; }
      to { opacity: 0; }
    }

    /* Expand/collapse */
    @keyframes expandHeight {
      from {
        max-height: 0;
        opacity: 0;
      }
      to {
        max-height: 600px;
        opacity: 1;
      }
    }

    @keyframes collapseHeight {
      from {
        max-height: 600px;
        opacity: 1;
      }
      to {
        max-height: 0;
        opacity: 0;
      }
    }

    /* Pulse effect */
    @keyframes pulse {
      0%, 100% {
        transform: scale(1);
        opacity: 1;
      }
      50% {
        transform: scale(1.05);
        opacity: 0.9;
      }
    }

    /* Spin animation */
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    /* Bounce effect */
    @keyframes bounce {
      0%, 100% { transform: translateY(0); }
      25% { transform: translateY(-10px); }
      50% { transform: translateY(0); }
      75% { transform: translateY(-5px); }
    }

    /* Shake effect (for errors) */
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
      20%, 40%, 60%, 80% { transform: translateX(5px); }
    }

    /* Stagger fade-in for table rows */
    @keyframes rowFadeIn {
      from {
        opacity: 0;
        transform: translateX(-10px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    /* Glow effect */
    @keyframes glow {
      0%, 100% {
        box-shadow: 0 0 5px rgba(33, 150, 243, 0.5);
      }
      50% {
        box-shadow: 0 0 20px rgba(33, 150, 243, 0.8);
      }
    }
  `;
  document.head.appendChild(style);
}

// Theme system for dark mode
function isDarkMode() {
  return window.matchMedia && 
         window.matchMedia('(prefers-color-scheme: dark)').matches;
}

// Listen for changes
if (window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)')
    .addEventListener('change', e => {
      const darkModeOn = e.matches;
      console.log('Dark mode changed:', darkModeOn);
      // Refresh banner if visible
      if (currentBanner) {
        const currentResult = getCurrentSpamResult(); // Store last result
        removeBanner();
        markAsSpam(currentResult);
      }
    });
}

// Color schemes for light and dark mode
const COLOR_SCHEMES = {
  light: {
    HIGH: { bg: '#d32f2f', hover: '#b71c1c', text: '#ffffff' },
    MEDIUM: { bg: '#f57c00', hover: '#e65100', text: '#ffffff' },
    LOW: { bg: '#fbc02d', hover: '#f9a825', text: '#333333' },
    dropdown: {
      bg: '#ffffff',
      text: '#333333',
      headerBg: '#f5f5f5',
      rowAlt: '#fafafa',
      border: '#ddd'
    }
  },
  dark: {
    HIGH: { bg: '#ff5252', hover: '#ff1744', text: '#ffffff' },
    MEDIUM: { bg: '#ff9800', hover: '#ff6f00', text: '#ffffff' },
    LOW: { bg: '#ffeb3b', hover: '#fbc02d', text: '#000000' },
    dropdown: {
      bg: '#2d2d2d',
      text: '#e0e0e0',
      headerBg: '#3d3d3d',
      rowAlt: '#353535',
      border: '#555'
    }
  }
};

function getColorScheme() {
  return isDarkMode() ? COLOR_SCHEMES.dark : COLOR_SCHEMES.light;
}

// Threat level configuration
const THREAT_LEVELS = {
  HIGH: {
    threshold: 0.90,
    color: '#d32f2f',
    hoverColor: '#b71c1c',
    textColor: '#ffffff',
    icon: '🛑',
    label: 'HIGH RISK',
    description: 'Extremely likely to be spam'
  },
  MEDIUM: {
    threshold: 0.75,
    color: '#f57c00',
    hoverColor: '#e65100',
    textColor: '#ffffff',
    icon: '⚠️',
    label: 'SUSPICIOUS',
    description: 'Likely spam, review carefully'
  },
  LOW: {
    threshold: 0.60,
    color: '#fbc02d',
    hoverColor: '#f9a825',
    textColor: '#333333',
    icon: '⚡',
    label: 'CAUTION',
    description: 'Possible spam patterns detected'
  }
};

function getThreatLevel(confidence) {
  if (confidence >= THREAT_LEVELS.HIGH.threshold) return THREAT_LEVELS.HIGH;
  if (confidence >= THREAT_LEVELS.MEDIUM.threshold) return THREAT_LEVELS.MEDIUM;
  return THREAT_LEVELS.LOW;
}

// Make getThreatLevel globally available for the report generator
window.getThreatLevel = getThreatLevel;

class SpamDetector {
  constructor(rules) {
    this.rules = rules;
    console.log('SpamDetector created with', rules.length, 'rules');
  }
  
  analyzeEmail(subject, body, senderEmail) {
    // Check whitelist first
    if (isWhitelisted(senderEmail)) {
      return {
        isSpam: false,
        whitelisted: true,
        confidence: 0,
        matchedRules: 0,
        allMatchedPatterns: []
      };
    }
    
    const text = `${subject} ${body}`.toLowerCase();
    const words = new Set(
      text.replace(/[^\w\s]/g, ' ')
          .split(/\s+/)
          .filter(w => w.length > 2)
    );
    
    let matchedRules = 0;
    let totalConfidence = 0;
    const allMatchedPatterns = []; // Store all matched patterns with details
    
    for (const rule of this.rules) {
      const antecedents = rule.antecedent || [];
      if (antecedents.every(word => words.has(word))) {
        matchedRules++;
        totalConfidence += rule.confidence;
        
        // Store the matched pattern with its details
        allMatchedPatterns.push({
          words: antecedents,
          confidence: rule.confidence,
          support: rule.support || 0,
          spam_ham_ratio: rule.spam_ham_ratio || 0
        });
        
        console.log('✓ Matched:', antecedents);
      }
    }
    
    // Apply sensitivity-based thresholds
    const thresholds = {
      1: { minRules: 4, confidence: 0.90 },  // Conservative
      2: { minRules: 3, confidence: 0.85 },  // Balanced
      3: { minRules: 2, confidence: 0.75 }   // Aggressive
    };
    
    const threshold = thresholds[currentSettings?.sensitivity || 2];
    
    const avgConfidence = matchedRules > 0 ? totalConfidence / matchedRules : 0;
    const isSpam = matchedRules >= threshold.minRules && 
                   avgConfidence >= threshold.confidence;
    
    // Update statistics
    updateStats(isSpam);
    
    console.log(`Analysis: ${matchedRules} matches, ${(avgConfidence * 100).toFixed(1)}% confidence, spam=${isSpam}`);
    
    // Sort matched patterns by confidence (highest first)
    allMatchedPatterns.sort((a, b) => b.confidence - a.confidence);
    
    return {
      isSpam,
      confidence: avgConfidence.toFixed(3),
      matchedRules,
      allMatchedPatterns  // Include detailed pattern information
    };
  }
}

// Settings system
let currentSettings = null;

async function loadDetectionSettings() {
  const stored = await chrome.storage.sync.get(['settings', 'whitelist']);
  currentSettings = {
    sensitivity: stored.settings?.sensitivity || 2,
    confidenceThreshold: stored.settings?.confidenceThreshold || 0.85,
    minRules: stored.settings?.minRules || 3,
    whitelist: stored.whitelist || [],
    showBanner: stored.settings?.showBanner !== false,
    autoHide: stored.settings?.autoHide || false,
    bannerPosition: stored.settings?.bannerPosition || 'top',
    highlightEnabled: stored.settings?.highlightEnabled !== false
  };
  return currentSettings;
}

// Check whitelist before detection
function isWhitelisted(email) {
  if (!currentSettings || !currentSettings.whitelist) return false;
  
  // Extract domain from email
  const match = email.match(/@([a-z0-9.-]+\.[a-z]{2,})$/i);
  if (!match) return false;
  
  const domain = match[1].toLowerCase();
  return currentSettings.whitelist.some(whitelisted => 
    domain === whitelisted || domain.endsWith('.' + whitelisted)
  );
}

// Update statistics
async function updateStats(isSpam) {
  const stored = await chrome.storage.sync.get(['stats']);
  const stats = stored.stats || { totalScans: 0, spamDetected: 0 };
  
  stats.totalScans++;
  if (isSpam) stats.spamDetected++;
  
  await chrome.storage.sync.set({ stats });
  
  // Update badge counter
  chrome.runtime.sendMessage({ 
    action: 'updateBadge', 
    spamCount: stats.spamDetected 
  });
}

// Initialize
let detector;

async function init() {
  try {
    const rulesUrl = chrome.runtime.getURL('spam-rules.json');
    console.log('📥 Fetching rules from:', rulesUrl);
    
    const response = await fetch(rulesUrl);
    const rules = await response.json();
    
    detector = new SpamDetector(rules);
    console.log('✅ Initialized with', rules.length, 'rules');
    
    // Make detector globally accessible for testing
    window.testDetector = detector;
    
    // Initialize settings
    await loadDetectionSettings();
    
    // Inject animation styles
    injectAnimationStyles();
    
  } catch (error) {
    console.error('❌ Init failed:', error);
  }
}

init();

// Variables for banner
let currentBanner = null;
let currentEmailData = null;

// Create tooltip for pattern words
function createTooltip(word, tactic) {
  const tooltip = document.createElement('div');
  tooltip.className = 'spam-pattern-tooltip';
  tooltip.style.cssText = `
    position: absolute;
    background: #333;
    color: white;
    padding: 12px 16px;
    border-radius: 6px;
    font-size: 13px;
    font-family: Arial, sans-serif;
    max-width: 300px;
    z-index: 10002;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s ease;
  `;
  
  // Risk level badge color
  const riskColors = {
    HIGH: '#f44336',
    MEDIUM: '#ff9800',
    LOW: '#fbc02d'
  };
  
  tooltip.innerHTML = `
    <div style="margin-bottom: 8px;">
      <span style="
        background: ${riskColors[tactic.riskLevel]};
        padding: 2px 8px;
        border-radius: 3px;
        font-size: 11px;
        font-weight: bold;
      ">${tactic.riskLevel} RISK</span>
      <span style="
        background: rgba(255,255,255,0.1);
        padding: 2px 8px;
        border-radius: 3px;
        font-size: 11px;
        margin-left: 6px;
      ">${tactic.category}</span>
    </div>
    <div style="font-weight: 600; margin-bottom: 6px;">"${word}"</div>
    <div style="margin-bottom: 8px; line-height: 1.4;">
      ${tactic.explanation}
    </div>
    <div style="
      background: rgba(255,255,255,0.1);
      padding: 8px;
      border-radius: 4px;
      font-size: 12px;
      margin-bottom: 6px;
      font-style: italic;
    ">
      📧 Example: ${tactic.realExample}
    </div>
    <div style="font-size: 11px; color: #aaa;">
      📊 Frequency: ${tactic.frequency}
    </div>
  `;
  
  return tooltip;
}

// Position tooltip near mouse
function positionTooltip(tooltip, targetElement, mouseEvent) {
  const rect = targetElement.getBoundingClientRect();
  const tooltipRect = tooltip.getBoundingClientRect();
  
  let top = mouseEvent.clientY + 15;
  let left = mouseEvent.clientX - (tooltipRect.width / 2);
  
  // Keep within viewport
  if (left + tooltipRect.width > window.innerWidth - 10) {
    left = window.innerWidth - tooltipRect.width - 10;
  }
  if (left < 10) {
    left = 10;
  }
  
  if (top + tooltipRect.height > window.innerHeight - 10) {
    top = mouseEvent.clientY - tooltipRect.height - 10;
  }
  
  tooltip.style.top = top + 'px';
  tooltip.style.left = left + 'px';
  tooltip.style.opacity = '1';
}

// Create pattern table with search/filter capabilities
function createPatternTable(patterns, scheme) {
  const table = document.createElement('table');
  table.style.cssText = `
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  `;
  
  const thead = document.createElement('thead');
  thead.innerHTML = `
    <tr style="background: ${scheme.dropdown.headerBg}; border-bottom: 2px solid ${scheme.dropdown.border};">
      <th style="padding: 8px; text-align: left; font-weight: 600;">#</th>
      <th style="padding: 8px; text-align: left; font-weight: 600;">Pattern Words</th>
      <th style="padding: 8px; text-align: center; font-weight: 600;">Confidence</th>
      <th style="padding: 8px; text-align: center; font-weight: 600;">Support</th>
    </tr>
  `;
  table.appendChild(thead);
  
  const tbody = document.createElement('tbody');
  patterns.forEach((pattern, index) => {
    const row = document.createElement('tr');
    row.className = 'pattern-row-enter';
    row.style.animationDelay = `${index * 0.05}s`; // Stagger by 50ms
    row.style.cssText = `
      border-bottom: 1px solid ${scheme.dropdown.border};
      ${index % 2 === 0 ? `background: ${scheme.dropdown.rowAlt};` : ''}
    `;
    
    const confidencePercent = (pattern.confidence * 100).toFixed(1);
    let confidenceColor = '#fbc02d';
    if (pattern.confidence >= 0.90) confidenceColor = '#d32f2f';
    else if (pattern.confidence >= 0.85) confidenceColor = '#f57c00';
    
    const supportPercent = (pattern.support * 100).toFixed(1);
    
    // Create row cells
    const indexCell = document.createElement('td');
    indexCell.style.padding = '8px';
    indexCell.style.color = '#666';
    indexCell.textContent = `${index + 1}`;
    
    // Create pattern cell with interactive tooltips
    const patternCell = document.createElement('td');
    patternCell.style.padding = '8px';
    
    const codeBlock = document.createElement('code');
    codeBlock.style.cssText = `
      background: #e3f2fd;
      padding: 2px 6px;
      border-radius: 3px;
      font-size: 12px;
    `;
    
    // Add opening bracket
    codeBlock.textContent = '[';
    
    // Add each word as hoverable span
    pattern.words.forEach((word, i) => {
      const wordSpan = document.createElement('span');
      wordSpan.textContent = word;
      wordSpan.style.cssText = `
        cursor: help;
        padding: 2px 4px;
        border-radius: 2px;
        transition: background 0.2s ease;
      `;
      
      let currentTooltip = null;
      
      // Hover to show tooltip
      wordSpan.addEventListener('mouseenter', (e) => {
        const tactic = getTacticExplanation(word);
        currentTooltip = createTooltip(word, tactic);
        document.body.appendChild(currentTooltip);
        
        // Position after brief delay for measurement
        setTimeout(() => {
          positionTooltip(currentTooltip, wordSpan, e);
        }, 10);
      });
      
      wordSpan.addEventListener('mouseleave', () => {
        if (currentTooltip) {
          currentTooltip.remove();
          currentTooltip = null;
        }
      });
      
      // Highlight on hover
      wordSpan.addEventListener('mouseover', () => {
        wordSpan.style.background = 'rgba(33, 150, 243, 0.2)';
      });
      
      wordSpan.addEventListener('mouseout', () => {
        wordSpan.style.background = 'transparent';
      });
      
      codeBlock.appendChild(wordSpan);
      if (i < pattern.words.length - 1) {
        codeBlock.appendChild(document.createTextNode(', '));
      }
    });
    
    // Add closing bracket
    codeBlock.appendChild(document.createTextNode(']'));
    patternCell.appendChild(codeBlock);
    
    // Create confidence cell
    const confidenceCell = document.createElement('td');
    confidenceCell.style.cssText = `
      padding: 8px;
      text-align: center;
      font-weight: 600;
      color: ${confidenceColor};
    `;
    confidenceCell.textContent = `${confidencePercent}%`;
    
    // Create support cell
    const supportCell = document.createElement('td');
    supportCell.style.cssText = `
      padding: 8px;
      text-align: center;
      color: #666;
    `;
    supportCell.textContent = `${supportPercent}%`;
    
    // Append cells to row
    row.appendChild(indexCell);
    row.appendChild(patternCell);
    row.appendChild(confidenceCell);
    row.appendChild(supportCell);
    
    tbody.appendChild(row);
  });
  table.appendChild(tbody);
  
  return table;
}

// Create detailed spam pattern table with filtering
function createSpamDetailsTable(matchedPatterns, colorScheme) {
  const scheme = colorScheme || getColorScheme();
  
  const container = document.createElement('div');
  container.style.cssText = `
    background: ${scheme.dropdown.bg};
    color: ${scheme.dropdown.text};
    margin-top: 12px;
    padding: 16px;
    border-radius: 0 0 6px 6px;
    text-align: left;
    max-height: 400px;
    overflow-y: auto;
    box-shadow: inset 0 2px 4px rgba(0,0,0,0.1);
  `;
  
  // Title with count
  const header = document.createElement('div');
  header.style.cssText = `
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  `;
  
  const title = document.createElement('div');
  title.innerHTML = `<strong style="font-size: 14px;">Matched Spam Patterns</strong>`;
  header.appendChild(title);
  
  // Filter controls container
  const controls = document.createElement('div');
  controls.style.cssText = `
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 12px;
  `;
  
  // Search input
  const searchInput = document.createElement('input');
  searchInput.type = 'text';
  searchInput.placeholder = '🔍 Search patterns...';
  searchInput.style.cssText = `
    flex: 1;
    min-width: 200px;
    padding: 6px 10px;
    border: 1px solid ${scheme.dropdown.border};
    border-radius: 4px;
    font-size: 13px;
    background: ${scheme.dropdown.bg};
    color: ${scheme.dropdown.text};
  `;
  
  // Sort dropdown
  const sortSelect = document.createElement('select');
  sortSelect.style.cssText = `
    padding: 6px 10px;
    border: 1px solid ${scheme.dropdown.border};
    border-radius: 4px;
    font-size: 13px;
    background: ${scheme.dropdown.bg};
    color: ${scheme.dropdown.text};
    cursor: pointer;
  `;
  sortSelect.innerHTML = `
    <option value="confidence-desc">Confidence (High-Low)</option>
    <option value="confidence-asc">Confidence (Low-High)</option>
    <option value="support-desc">Support (High-Low)</option>
    <option value="support-asc">Support (Low-High)</option>
  `;
  
  // Filter by confidence checkbox
  const highConfCheckbox = document.createElement('label');
  highConfCheckbox.style.cssText = `
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 13px;
    cursor: pointer;
    white-space: nowrap;
  `;
  highConfCheckbox.innerHTML = `
    <input type="checkbox" id="high-conf-only" style="cursor: pointer;">
    High confidence only (90%+)
  `;
  
  controls.appendChild(searchInput);
  controls.appendChild(sortSelect);
  controls.appendChild(highConfCheckbox);
  
  container.appendChild(header);
  container.appendChild(controls);
  
  // Results count
  const resultsCount = document.createElement('div');
  resultsCount.style.cssText = `
    font-size: 12px;
    color: #888;
    margin-bottom: 8px;
  `;
  resultsCount.textContent = `Showing ${matchedPatterns.length} of ${matchedPatterns.length} patterns`;
  container.appendChild(resultsCount);
  
  // Table
  const tableContainer = document.createElement('div');
  const table = createPatternTable(matchedPatterns, scheme);
  tableContainer.appendChild(table);
  container.appendChild(tableContainer);
  
  // Setup filtering logic
  setupPatternFiltering(
    searchInput,
    sortSelect,
    highConfCheckbox.querySelector('input'),
    matchedPatterns,
    tableContainer,
    resultsCount,
    scheme
  );
  
  return container;
}

function setupPatternFiltering(searchInput, sortSelect, highConfCheckbox, 
                                originalPatterns, tableContainer, resultsCount, scheme) {
  let filteredPatterns = [...originalPatterns];
  
  function applyFilters() {
    // Start with all patterns
    filteredPatterns = [...originalPatterns];
    
    // Apply search filter
    const searchTerm = searchInput.value.toLowerCase().trim();
    if (searchTerm) {
      filteredPatterns = filteredPatterns.filter(pattern => 
        pattern.words.some(word => word.toLowerCase().includes(searchTerm))
      );
    }
    
    // Apply confidence filter
    if (highConfCheckbox.checked) {
      filteredPatterns = filteredPatterns.filter(pattern => 
        pattern.confidence >= 0.90
      );
    }
    
    // Apply sorting
    const sortValue = sortSelect.value;
    switch (sortValue) {
      case 'confidence-desc':
        filteredPatterns.sort((a, b) => b.confidence - a.confidence);
        break;
      case 'confidence-asc':
        filteredPatterns.sort((a, b) => a.confidence - b.confidence);
        break;
      case 'support-desc':
        filteredPatterns.sort((a, b) => b.support - a.support);
        break;
      case 'support-asc':
        filteredPatterns.sort((a, b) => a.support - b.support);
        break;
    }
    
    // Update table
    updateTable();
  }
  
  function updateTable() {
    // Clear existing table
    tableContainer.innerHTML = '';
    
    // Show no results message if empty
    if (filteredPatterns.length === 0) {
      const noResults = document.createElement('div');
      noResults.style.cssText = `
        text-align: center;
        padding: 30px;
        color: #999;
        font-size: 14px;
      `;
      noResults.innerHTML = `
        <div style="font-size: 48px; margin-bottom: 10px;">🔍</div>
        <div>No patterns match your filters</div>
      `;
      tableContainer.appendChild(noResults);
    } else {
      // Create new table with filtered data
      const table = createPatternTable(filteredPatterns, scheme);
      tableContainer.appendChild(table);
    }
    
    // Update count
    resultsCount.textContent = `Showing ${filteredPatterns.length} of ${originalPatterns.length} patterns`;
  }
  
  // Attach event listeners
  searchInput.addEventListener('input', applyFilters);
  sortSelect.addEventListener('change', applyFilters);
  highConfCheckbox.addEventListener('change', applyFilters);
}

// Scanning indicator
let scanningIndicator = null;

function showScanningIndicator() {
  removeScanningIndicator();
  
  const indicator = document.createElement('div');
  indicator.id = 'spam-scan-indicator';
  indicator.style.cssText = `
    position: fixed;
    top: 10px;
    right: 10px;
    background: #2196F3;
    color: white;
    padding: 8px 16px;
    border-radius: 20px;
    font-size: 12px;
    font-family: Arial, sans-serif;
    z-index: 10001;
    box-shadow: 0 2px 6px rgba(0,0,0,0.2);
    display: flex;
    align-items: center;
    gap: 8px;
  `;
  
  const spinner = document.createElement('div');
  spinner.style.cssText = `
    width: 12px;
    height: 12px;
    border: 2px solid rgba(255,255,255,0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  `;
  
  indicator.appendChild(spinner);
  indicator.appendChild(document.createTextNode('🔍 Scanning email...'));
  
  document.body.appendChild(indicator);
  scanningIndicator = indicator;
}

function removeScanningIndicator() {
  if (scanningIndicator) {
    scanningIndicator.remove();
    scanningIndicator = null;
  }
}

// Contextual highlighting function
function highlightPatternWords(bodyElement, matchedPatterns) {
  if (!bodyElement || !matchedPatterns || matchedPatterns.length === 0) {
    return;
  }
  
  // Collect all unique words from matched patterns
  const wordsToHighlight = new Set();
  matchedPatterns.forEach(pattern => {
    pattern.words.forEach(word => wordsToHighlight.add(word.toLowerCase()));
  });
  
  // Check if styles already exist, if not create them
  if (!document.getElementById('spam-highlight-styles')) {
    const style = document.createElement('style');
    style.id = 'spam-highlight-styles';
    style.textContent = `
      .spam-highlight {
        background-color: rgba(255, 235, 59, 0.4);
        padding: 2px 4px;
        border-radius: 2px;
        cursor: help;
        position: relative;
        transition: background-color 0.2s ease;
      }
      
      .spam-highlight:hover {
        background-color: rgba(255, 235, 59, 0.6);
      }
      
      .spam-highlight-tooltip {
        position: absolute;
        bottom: 100%;
        left: 50%;
        transform: translateX(-50%);
        background: #333;
        color: white;
        padding: 6px 10px;
        border-radius: 4px;
        font-size: 11px;
        white-space: nowrap;
        margin-bottom: 5px;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s ease;
        z-index: 10003;
      }
      
      .spam-highlight:hover .spam-highlight-tooltip {
        opacity: 1;
      }
      
      .spam-highlight-tooltip::after {
        content: '';
        position: absolute;
        top: 100%;
        left: 50%;
        transform: translateX(-50%);
        border: 5px solid transparent;
        border-top-color: #333;
      }
    `;
    document.head.appendChild(style);
  }
  
  // Recursive function to highlight text nodes
  function highlightTextNode(node) {
    const text = node.textContent;
    let hasMatch = false;
    
    // Check if any word to highlight exists
    for (const word of wordsToHighlight) {
      if (text.toLowerCase().includes(word)) {
        hasMatch = true;
        break;
      }
    }
    
    if (!hasMatch) return;
    
    // Create highlighted version
    const span = document.createElement('span');
    let lastIndex = 0;
    const textLower = text.toLowerCase();
    
    // Sort words by length (longest first) to avoid partial matches
    const sortedWords = Array.from(wordsToHighlight).sort((a, b) => b.length - a.length);
    
    // Track highlighted regions to avoid overlaps
    const highlighted = [];
    
    sortedWords.forEach(word => {
      let index = textLower.indexOf(word);
      while (index !== -1) {
        // Check if this region is already highlighted
        const overlaps = highlighted.some(([start, end]) => 
          (index >= start && index < end) || (index + word.length > start && index + word.length <= end)
        );
        
        if (!overlaps) {
          highlighted.push([index, index + word.length]);
        }
        
        index = textLower.indexOf(word, index + 1);
      }
    });
    
    // Sort by position
    highlighted.sort((a, b) => a[0] - b[0]);
    
    // Build highlighted HTML
    lastIndex = 0;
    highlighted.forEach(([start, end]) => {
      // Add text before highlight
      if (start > lastIndex) {
        span.appendChild(document.createTextNode(text.substring(lastIndex, start)));
      }
      
      // Add highlighted word
      const highlightSpan = document.createElement('span');
      highlightSpan.className = 'spam-highlight';
      
      // Add tooltip
      const tooltip = document.createElement('span');
      tooltip.className = 'spam-highlight-tooltip';
      tooltip.textContent = '🚨 Spam pattern detected';
      highlightSpan.appendChild(tooltip);
      
      // Add the actual text content
      highlightSpan.appendChild(document.createTextNode(text.substring(start, end)));
      
      span.appendChild(highlightSpan);
      lastIndex = end;
    });
    
    // Add remaining text
    if (lastIndex < text.length) {
      span.appendChild(document.createTextNode(text.substring(lastIndex)));
    }
    
    // Replace original node
    if (highlighted.length > 0 && node.parentNode) {
      node.parentNode.replaceChild(span, node);
    }
  }
  
  // Walk through text nodes
  function walkTextNodes(element) {
    const walker = document.createTreeWalker(
      element,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: (node) => {
          // Skip script, style, and already highlighted elements
          if (node.parentElement.tagName === 'SCRIPT' ||
              node.parentElement.tagName === 'STYLE' ||
              node.parentElement.classList.contains('spam-highlight') ||
              node.parentElement.classList.contains('spam-highlight-tooltip')) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );
    
    const textNodes = [];
    let node;
    while (node = walker.nextNode()) {
      textNodes.push(node);
    }
    
    // Highlight each text node
    textNodes.forEach(highlightTextNode);
  }
  
  // Start highlighting
  walkTextNodes(bodyElement);
}


// Function to show spam banner with all new features
function showSpamBanner(confidence, matchedRulesCount, allMatchedPatterns) {
  // Remove old banner with exit animation
  if (currentBanner) {
    currentBanner.classList.add('spam-banner-exit');
    setTimeout(() => {
      currentBanner.remove();
    }, 300);
  }
  
  const scheme = getColorScheme();
  const threatLevel = getThreatLevel(confidence);
  const colors = scheme[threatLevel.label.replace(' RISK', '').replace('SUSPICIOUS', 'MEDIUM')] || scheme.HIGH;
  
  const banner = document.createElement('div');
  banner.id = 'spam-warning-banner';
  banner.className = 'spam-banner-enter'; // Add enter animation
  banner.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    background: ${colors.bg};
    color: ${colors.text};
    padding: 12px 20px;
    text-align: center;
    font-weight: bold;
    z-index: 10000;
    font-size: 16px;
    font-family: Arial, sans-serif;
    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
  `;
  
  // Header with threat level badge
  const headerText = document.createElement('div');
  headerText.innerHTML = `
    <span title="${threatLevel.description}" style="
      background: rgba(0,0,0,0.2);
      padding: 4px 12px;
      border-radius: 20px;
      margin-right: 10px;
      font-size: 14px;
    ">${threatLevel.icon} ${threatLevel.label}</span>
    Confidence: ${(confidence * 100).toFixed(1)}% | 
    Matched Rules: ${matchedRulesCount}
  `;
  headerText.style.cssText = `
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
  `;
  
  // Highlight toggle button
  const highlightButton = document.createElement('button');
  highlightButton.textContent = '🔍 Highlight Patterns';
  highlightButton.id = 'highlight-toggle-btn';
  highlightButton.style.cssText = `
    background: rgba(255,255,255,0.2);
    color: white;
    border: none;
    padding: 6px 12px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 13px;
    margin-left: 10px;
    font-weight: normal;
  `;
  
  let highlightEnabled = false;
  
  highlightButton.addEventListener('click', () => {
    // Get email body element
    const bodyElement = document.querySelector('.a3s.aiL') || 
                        document.querySelector('.ii.gt');
    
    if (!bodyElement) return;
    
    // ALWAYS remove existing highlights first
    const existingHighlights = bodyElement.querySelectorAll('.spam-highlight');
    existingHighlights.forEach(el => {
      // Get the text content (excluding tooltip)
      const textContent = Array.from(el.childNodes)
        .filter(node => node.nodeType === Node.TEXT_NODE)
        .map(node => node.textContent)
        .join('');
      
      const parent = el.parentNode;
      if (parent) {
        parent.replaceChild(document.createTextNode(textContent), el);
      }
    });
    
    // Normalize to merge text nodes
    bodyElement.normalize();
    
    // Toggle state
    highlightEnabled = !highlightEnabled;
    
    if (highlightEnabled) {
      // Apply fresh highlights
      highlightPatternWords(bodyElement, allMatchedPatterns);
      highlightButton.textContent = '✓ Highlighting On';
      highlightButton.style.background = 'rgba(76, 175, 80, 0.3)';
    } else {
      highlightButton.textContent = '🔍 Highlight Patterns';
      highlightButton.style.background = 'rgba(255,255,255,0.2)';
    }
  });


  
  headerText.appendChild(highlightButton);
  
  // Export dropdown menu
  const exportMenu = document.createElement('div');
  exportMenu.style.cssText = `
    position: relative;
    display: inline-block;
    margin-left: 10px;
  `;
  
  const exportBtn = document.createElement('button');
  exportBtn.className = 'button-hover';
  exportBtn.innerHTML = '💾 Export ▼';
  exportBtn.style.cssText = `
    background: rgba(255,255,255,0.2);
    color: white;
    border: none;
    padding: 6px 12px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 13px;
    font-weight: normal;
  `;
  
  const dropdown = document.createElement('div');
  dropdown.style.cssText = `
    display: none;
    position: absolute;
    background: white;
    min-width: 180px;
    box-shadow: 0 4px 8px rgba(0,0,0,0.2);
    border-radius: 4px;
    z-index: 10001;
    top: 100%;
    right: 0;
    margin-top: 5px;
  `;
  
  const options = [
    { text: '📄 PDF Report', action: 'pdf' },
    { text: '📊 CSV Data', action: 'csv' },
    { text: '📋 Copy to Clipboard', action: 'clipboard' }
  ];
  
  options.forEach(opt => {
    const item = document.createElement('div');
    item.textContent = opt.text;
    item.style.cssText = `
      padding: 10px 15px;
      cursor: pointer;
      font-size: 13px;
      color: #333;
      border-bottom: 1px solid #eee;
    `;
    
    item.addEventListener('mouseenter', () => {
      item.style.background = '#f5f5f5';
    });
    
    item.addEventListener('mouseleave', () => {
      item.style.background = 'white';
    });
    
    item.addEventListener('click', async () => {
      dropdown.style.display = 'none';
      
      if (opt.action === 'pdf') {
        // Export PDF
        const subjectElement = document.querySelector('.hP');
        const senderElement = document.querySelector('.go');
        
        const emailData = {
          subject: subjectElement?.textContent || 'Unknown',
          sender: senderElement?.textContent || 'Unknown',
          body: currentEmailData?.body || ''
        };
        
        const detectionResult = {
          isSpam: true,
          confidence: confidence,
          matchedRules: matchedRulesCount,
          allMatchedPatterns: allMatchedPatterns
        };
        
        await reportGenerator.downloadReport(emailData, detectionResult);
      } else if (opt.action === 'csv') {
        // Quick CSV export of current detection
        const data = [{
          timestamp: Date.now(),
          email: currentEmailData,
          result: {
            isSpam: true,
            confidence: confidence,
            matchedRules: matchedRulesCount,
            allMatchedPatterns: allMatchedPatterns
          }
        }];
        CSVGenerator.exportDetectionHistory(data);
      } else if (opt.action === 'clipboard') {
        // Copy detection summary to clipboard
        const summary = `
Spam Detection Report
Date: ${new Date().toLocaleString()}
Confidence: ${(confidence * 100).toFixed(1)}%
Matched Rules: ${matchedRulesCount}
Patterns: ${allMatchedPatterns.map(p => p.words.join(', ')).join('; ')}
        `.trim();
        
        navigator.clipboard.writeText(summary);
        alert('Detection summary copied to clipboard!');
      }
    });
    
    dropdown.appendChild(item);
  });
  
  exportBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
  });
  
  // Close dropdown when clicking outside
  document.addEventListener('click', () => {
    dropdown.style.display = 'none';
  });
  
  exportMenu.appendChild(exportBtn);
  exportMenu.appendChild(dropdown);
  headerText.appendChild(exportMenu);
  
  // Toggle button with hover animation
  const toggleButton = document.createElement('button');
  toggleButton.className = 'button-hover';
  toggleButton.textContent = 'Show Details ▼';
  toggleButton.style.cssText = `
    background: ${colors.hover};
    color: white;
    border: none;
    padding: 6px 12px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 13px;
    margin-left: 10px;
    font-weight: normal;
  `;
  
  headerText.appendChild(toggleButton);
  banner.appendChild(headerText);
  
  // Create dropdown with transition
  const dropdownTable = createSpamDetailsTable(allMatchedPatterns, scheme);
  if (dropdownTable) {
    dropdownTable.style.display = 'none';
    dropdownTable.style.overflow = 'hidden';
    dropdownTable.style.maxHeight = '0';
    dropdownTable.style.transition = 'max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease';
    dropdownTable.style.opacity = '0';
    
    banner.appendChild(dropdownTable);
    
    let isOpen = false;
    toggleButton.addEventListener('click', () => {
      isOpen = !isOpen;
      
      if (isOpen) {
        dropdownTable.style.display = 'block';
        // Trigger reflow
        void dropdownTable.offsetHeight;
        dropdownTable.style.maxHeight = '600px';
        dropdownTable.style.opacity = '1';
        toggleButton.textContent = 'Hide Details ▲';
      } else {
        dropdownTable.style.maxHeight = '0';
        dropdownTable.style.opacity = '0';
        setTimeout(() => {
          dropdownTable.style.display = 'none';
        }, 300);
        toggleButton.textContent = 'Show Details ▼';
      }
    });
  }
  
  document.body.appendChild(banner);
  currentBanner = banner;
  
  // Auto-hide if enabled
  if (currentSettings?.autoHide) {
    setTimeout(() => {
      removeBanner();
    }, 10000);
  }
  
  return banner;
}

function removeBanner() {
  if (currentBanner) {
    currentBanner.classList.add('spam-banner-exit');
    setTimeout(() => {
      currentBanner.remove();
      currentBanner = null;
    }, 300);
  }
}

function getCurrentSpamResult() {
  // Return the current result to allow banner refresh
  // This is a placeholder - in a real implementation, you'd need to store this
  return window.currentSpamResult || null;
}

function markAsSpam(result) {
  if (result.isSpam && currentSettings?.showBanner !== false) {
    showSpamBanner(result.confidence, result.matchedRules, result.allMatchedPatterns);
    window.currentSpamResult = result; // Store for refresh
  } else {
    removeBanner(); // Remove banner if email is not spam
  }
}

// Listen for popup messages
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('📨 Message received:', request.action);
  
  if (request.action === 'scanEmail') {
    console.log('🔍 Starting email scan...');
    
    // Show scanning indicator immediately
    showScanningIndicator();
    
    if (!detector) {
      console.error('❌ Detector not initialized');
      sendResponse({ error: 'Detector not initialized' });
      return true;
    }
    
    // Extract email content from Gmail
    const subjectElement = document.querySelector('.hP');
    const bodyElement = document.querySelector('.a3s.aiL');
    const senderElement = document.querySelector('.go'); // For sender email
    
    const subject = subjectElement?.textContent || '';
    const body = bodyElement?.textContent || '';
    const sender = senderElement?.textContent || '';
    
    console.log('📧 Subject length:', subject.length);
    console.log('📄 Body length:', body.length);
    console.log('👤 Sender:', sender);
    
    if (body.length === 0) {
      console.warn('⚠️ No email body found - trying alternative selectors');
      // Try alternative selectors
      const altBody = document.querySelector('.ii.gt')?.textContent || '';
      console.log('📄 Alt body length:', altBody.length);
    }
    
    currentEmailData = {
      subject: subject,
      body: body,
      sender: sender
    };
    
    const result = detector.analyzeEmail(subject, body, sender);
    console.log('✉️ Analysis result:', result);
    
    // Remove scanning indicator after analysis
    removeScanningIndicator();
    
    // Show spam banner with details
    markAsSpam(result);
    
    // Send message to update badge
    chrome.runtime.sendMessage({ 
      action: 'updateBadge', 
      isSpam: result.isSpam 
    });
    
    // Save detection for history
    chrome.runtime.sendMessage({
      action: 'saveDetection',
      emailData: currentEmailData,
      detectionResult: result
    });
    
    sendResponse(result);
  }
  
  return true; // Keep channel open for async response
});

console.log('🟢 Content script ready');;