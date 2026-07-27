// ===== AI Center Page (API-connected) =====
(function () {
  'use strict';

  var selectedTool = null;
  var chatInitialized = false;
  var api = window.EdrakAPI;
  var mock = window.EdrakData;

  var icons = window.EdrakIcons;
  var AI_TOOLS = [
    { id: 'evaluate', icon: 'home', key: 'ai.evaluate', descKey: 'ai.evaluate_desc' },
    { id: 'feasibility', icon: 'bar-chart-3', key: 'ai.feasibility', descKey: 'ai.feasibility_desc' },
    { id: 'market', icon: 'trending-up', key: 'ai.market', descKey: 'ai.market_desc' },
    { id: 'assistant', icon: 'bot', key: 'ai.assistant', descKey: 'ai.assistant_desc' },
    { id: 'design', icon: 'pen-tool', key: 'ai.design', descKey: 'ai.design_desc' },
    { id: 'cost', icon: 'dollar-sign', key: 'ai.cost', descKey: 'ai.cost_desc' },
    { id: 'contracts', icon: 'clipboard', key: 'ai.contracts', descKey: 'ai.contracts_desc' }
  ];

  function renderTools() {
    var grid = document.getElementById('aiToolsGrid');
    if (!grid) return;
    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };
    grid.innerHTML = AI_TOOLS.map(function (tool) {
      var active = selectedTool === tool.id ? ' active' : '';
      return '<div class="ai-tool-card' + active + '" data-tool="' + tool.id + '" onclick="selectTool(\'' + tool.id + '\')">'
        + '<div class="ai-tool-icon">' + (icons ? icons.inline(tool.icon, 36) : tool.icon) + '</div>'
        + '<h4>' + t(tool.key) + '</h4>'
        + '<p>' + t(tool.descKey) + '</p>'
        + '</div>';
    }).join('');
  }

  function selectTool(toolId) {
    selectedTool = toolId;
    renderTools();
    runAnalysis(toolId);
  }
  window.selectTool = selectTool;

  function runAnalysis(toolId) {
    var placeholder = document.getElementById('aiResultsPlaceholder');
    var loading = document.getElementById('aiLoading');
    var content = document.getElementById('aiResultsContent');
    if (!content) return;

    if (placeholder) placeholder.style.display = 'none';
    if (loading) loading.classList.add('show');
    if (content) content.classList.remove('show');

    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';

    var renderResult = function (html) {
      if (loading) loading.classList.remove('show');
      if (content) {
        content.innerHTML = html;
        content.classList.add('show');
      }
    };

    var fallback = function () {
      renderResult(generateLocalResult(toolId));
    };

    var aiMethod = null;
    var aiParams = {};
    var properties = (mock && mock.properties) || [];

    switch (toolId) {
      case 'evaluate': 
        aiMethod = api ? api.ai.evaluate : null; 
        aiParams = { propertyId: properties.length > 0 ? properties[0].id : null };
        break;
      case 'feasibility': 
        aiMethod = api ? api.ai.feasibility : null; 
        aiParams = { projectType: 'residential', budget: 5000000 };
        break;
      case 'market': 
        aiMethod = api ? api.ai.marketAnalysis : null; 
        aiParams = { city: 'Riyadh', sector: 'residential' };
        break;
      case 'assistant':
        aiMethod = null; 
        fallback();
        return;
      case 'cost': 
        aiMethod = api ? api.ai.costEstimate : null; 
        aiParams = { propertyType: 'villa', area: 300 };
        break;
      case 'contracts': 
        aiMethod = api ? api.ai.contractReview : null; 
        aiParams = { contractType: 'sale' };
        break;
      default: 
        aiMethod = api ? api.ai.evaluate : null;
    }

    if (aiMethod) {
      aiMethod(aiParams).then(function (res) {
        renderResult(formatAIResult(toolId, res));
      }).catch(fallback);
    } else {
      fallback();
    }
  }

  function formatAIResult(toolId, res) {
    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    var isAr = lang === 'ar';

    var html = '';
    if (res.items) {
      res.items.forEach(function (item) {
        html += '<div class="ai-result-item"><span class="ai-result-label">' + item.label + '</span><span class="ai-result-value">' + item.value + '</span></div>';
      });
    }
    if (res.summary) {
      html += '<p class="ai-result-text">' + res.summary + '</p>';
    }
    if (!html) html = generateLocalResult(toolId);
    return html;
  }

  function generateLocalResult(toolId) {
    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };
    var lang = window.EdrakLang ? window.EdrakLang.getCurrent() : 'ar';
    var isAr = lang === 'ar';
    var properties = (mock && mock.properties) || [];

    var avgPrice = properties.length > 0
      ? Math.round(properties.reduce(function (s, p) { return s + p.price; }, 0) / properties.length)
      : 0;
    var avgArea = properties.length > 0
      ? Math.round(properties.reduce(function (s, p) { return s + p.area; }, 0) / properties.length)
      : 0;
    var help = window.EdrakHelpers;

    var results = {
      evaluate: '<div class="ai-result-item"><span class="ai-result-label">' + t('ai.result.evaluate') + '</span><span class="ai-result-value">' + (help ? help.formatPrice(avgPrice, lang) : avgPrice) + '</span></div>'
        + '<div class="ai-result-item"><span class="ai-result-label">' + t('lands.area') + '</span><span class="ai-result-value">' + (help ? help.formatArea(avgArea, lang) : avgArea + ' m²') + '</span></div>'
        + '<div class="ai-result-item"><span class="ai-result-label">' + t('search.results') + '</span><span class="ai-result-value">' + properties.length + '</span></div>'
        + '<p class="ai-result-text">' + (isAr ? 'تقييم العقار يتم بناءً على تحليلات السوق الحالية ومقارنة بالعقارات المشابهة في نفس المنطقة.' : 'Property evaluation is based on current market analysis and comparison with similar properties in the same area.') + '</p>',
      feasibility: '<div class="ai-result-item"><span class="ai-result-label">' + t('ai.result.feasibility') + '</span><span class="ai-result-value">' + (isAr ? 'ممتازة' : 'Excellent') + '</span></div>'
        + '<div class="ai-result-item"><span class="ai-result-label">' + (isAr ? 'مدة الاسترداد' : 'Payback Period') + '</span><span class="ai-result-value">' + (isAr ? '٥-٧ سنوات' : '5-7 Years') + '</span></div>'
        + '<div class="ai-result-item"><span class="ai-result-label">' + (isAr ? 'معدل العائد' : 'ROI') + '</span><span class="ai-result-value">' + (isAr ? '١٢-١٥٪' : '12-15%') + '</span></div>'
        + '<p class="ai-result-text">' + (isAr ? 'دراسة الجدوى تشير إلى أن المشروع العقاري يتمتع بفرص استثمارية واعدة مع عوائد متوقعة ممتازة.' : 'The feasibility study indicates that the real estate project has promising investment opportunities with excellent expected returns.') + '</p>',
      market: '<div class="ai-result-item"><span class="ai-result-label">' + t('ai.result.market') + '</span><span class="ai-result-value">' + (isAr ? 'متنامٍ' : 'Growing') + '</span></div>'
        + '<div class="ai-result-item"><span class="ai-result-label">' + (isAr ? 'متوسط الأسعار' : 'Average Price') + '</span><span class="ai-result-value">' + (help ? help.formatPrice(avgPrice, lang) : avgPrice) + '</span></div>'
        + '<div class="ai-result-item"><span class="ai-result-label">' + (isAr ? 'العقارات المتاحة' : 'Available Properties') + '</span><span class="ai-result-value">' + properties.length + '</span></div>'
        + '<p class="ai-result-text">' + (isAr ? 'تحليل السوق يظهر نمواً مطرداً في القطاع العقاري مع زيادة في الطلب على العقارات السكنية والتجارية.' : 'Market analysis shows steady growth in the real estate sector with increased demand for residential and commercial properties.') + '</p>',
      assistant: '<p class="ai-result-text" style="text-align:center;padding:var(--spacing-xl)">'
        + (isAr ? 'يمكنك التحدث مع المساعد العقاري الذكي من خلال نافذة المحادثة. اطرح سؤالك وسأجيبك بناءً على أحدث البيانات.' : 'You can chat with the smart real estate assistant through the chat window. Ask your question and I will answer based on the latest data.') + '</p>',
      design: '<div class="ai-result-item"><span class="ai-result-label">' + (isAr ? 'المساحة المقترحة' : 'Suggested Area') + '</span><span class="ai-result-value">' + (help ? help.formatArea(avgArea, lang) : avgArea + ' m²') + '</span></div>'
        + '<div class="ai-result-item"><span class="ai-result-label">' + (isAr ? 'عدد الغرف' : 'Rooms') + '</span><span class="ai-result-value">' + (isAr ? '٣-٤ غرف' : '3-4 Rooms') + '</span></div>'
        + '<div class="ai-result-item"><span class="ai-result-label">' + (isAr ? 'النمط' : 'Style') + '</span><span class="ai-result-value">' + (isAr ? 'عصري' : 'Modern') + '</span></div>'
        + '<p class="ai-result-text">' + (isAr ? 'تصميم المخططات يتم باستخدام أحدث تقنيات الذكاء الاصطناعي لاقتراح أفضل التصاميم المعمارية.' : 'Plan design uses the latest AI technologies to suggest the best architectural designs.') + '</p>',
      cost: '<div class="ai-result-item"><span class="ai-result-label">' + (isAr ? 'تكلفة البناء' : 'Construction Cost') + '</span><span class="ai-result-value">' + (help ? help.formatPrice(avgPrice * 0.6, lang) : avgPrice * 0.6) + '</span></div>'
        + '<div class="ai-result-item"><span class="ai-result-label">' + (isAr ? 'تكلفة التشطيب' : 'Finishing Cost') + '</span><span class="ai-result-value">' + (help ? help.formatPrice(avgPrice * 0.25, lang) : avgPrice * 0.25) + '</span></div>'
        + '<div class="ai-result-item"><span class="ai-result-label">' + (isAr ? 'تكاليف إضافية' : 'Additional Costs') + '</span><span class="ai-result-value">' + (help ? help.formatPrice(avgPrice * 0.15, lang) : avgPrice * 0.15) + '</span></div>'
        + '<p class="ai-result-text">' + (isAr ? 'تقدير التكلفة يشمل جميع مراحل البناء والتشطيب بناءً على متوسط أسعار السوق.' : 'Cost estimation includes all construction and finishing stages based on average market prices.') + '</p>',
      contracts: '<div class="ai-result-item"><span class="ai-result-label">' + (isAr ? 'حالة المراجعة' : 'Review Status') + '</span><span class="ai-result-value">' + (isAr ? 'ممتازة' : 'Excellent') + '</span></div>'
        + '<div class="ai-result-item"><span class="ai-result-label">' + (isAr ? 'البنود المتوافقة' : 'Compliant Clauses') + '</span><span class="ai-result-value">' + (isAr ? '٩٥٪' : '95%') + '</span></div>'
        + '<div class="ai-result-item"><span class="ai-result-label">' + (isAr ? 'التوصيات' : 'Recommendations') + '</span><span class="ai-result-value">' + (isAr ? 'توصيات بسيطة' : 'Minor Suggestions') + '</span></div>'
        + '<p class="ai-result-text">' + (isAr ? 'مراجعة العقود تظهر أن العقد متوافق مع الأنظمة والتشريعات العقارية مع بعض التوصيات البسيطة.' : 'Contract review shows the contract is compliant with real estate regulations with some minor recommendations.') + '</p>'
    };
    return results[toolId] || '<p class="ai-result-text" style="text-align:center;padding:var(--spacing-xl)">' + (isAr ? 'الرجاء اختيار أداة للتحليل' : 'Please select a tool for analysis') + '</p>';
  }

  function initChat() {
    var messagesEl = document.getElementById('aiChatMessages');
    if (!messagesEl || chatInitialized) return;
    chatInitialized = true;
    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };
    messagesEl.innerHTML = '<div class="ai-message bot">' + t('ai.chat_welcome') + '</div>';
  }

  function sendAIChat() {
    var input = document.getElementById('aiChatInput');
    var messages = document.getElementById('aiChatMessages');
    if (!input || !messages || !input.value.trim()) return;

    var t = window.EdrakLang ? window.EdrakLang.t : function (k) { return k; };
    var userMsg = input.value.trim();
    input.value = '';

    messages.innerHTML += '<div class="ai-message user">' + userMsg + '</div>';

    var typingEl = document.createElement('div');
    typingEl.className = 'ai-message typing';
    typingEl.innerHTML = '<span class="ai-typing-dot"></span><span class="ai-typing-dot"></span><span class="ai-typing-dot"></span>';
    messages.appendChild(typingEl);
    messages.scrollTop = messages.scrollHeight;

    var addBotResponse = function (text) {
      if (typingEl.parentNode) typingEl.remove();
      messages.innerHTML += '<div class="ai-message bot">' + text + '</div>';
      messages.scrollTop = messages.scrollHeight;
    };

    if (api) {
      api.ai.chat({ message: userMsg }).then(function (res) {
        addBotResponse(res.reply);
      }).catch(function () {
        addBotResponse(t('ai.chat_welcome'));
      });
    } else {
      var responses = [
        (t('ai.result_title') + ': ' + (window.EdrakLang && window.EdrakLang.getCurrent() === 'ar' ? 'شكراً لسؤالك. بناءً على تحليلاتنا، ننصحك بالاستثمار في العقارات السكنية في الرياض.' : 'Thank you for your question. Based on our analysis, we recommend investing in residential properties in Riyadh.')),
        (window.EdrakLang && window.EdrakLang.getCurrent() === 'ar' ? 'متوسط أسعار العقارات في الرياض يتراوح بين ٨٠٠,٠٠٠ و ٢,٥٠٠,٠٠٠ ريال حسب المنطقة والمساحة.' : 'Average property prices in Riyadh range between SAR 800,000 and SAR 2,500,000 depending on the area and size.')
      ];
      setTimeout(function () { addBotResponse(responses[Math.floor(Math.random() * responses.length)]); }, 1500);
    }
  }
  window.sendAIChat = sendAIChat;

  function initAICenter() {
    renderTools();
    initChat();
    document.addEventListener('languageChanged', function () {
      renderTools();
      initChat();
      if (selectedTool) {
        var placeholder = document.getElementById('aiResultsPlaceholder');
        var content = document.getElementById('aiResultsContent');
        if (placeholder) placeholder.style.display = 'none';
        if (content) {
          content.innerHTML = generateLocalResult(selectedTool);
          content.classList.add('show');
        }
      }
    });

    var chatInput = document.getElementById('aiChatInput');
    if (chatInput) chatInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') sendAIChat(); });

    var loading = document.getElementById('loadingOverlay');
    if (loading) loading.style.display = 'none';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAICenter);
  } else {
    initAICenter();
  }
})();
