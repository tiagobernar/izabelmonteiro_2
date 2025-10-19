// Util — BRL format
const fmtBRL = v => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

// Header & busca
const searchBtn = document.getElementById('searchBtn');
const searchBox = document.getElementById('searchBox');
const searchInput = document.getElementById('searchInput');
const searchClose = document.getElementById('searchClose');
const navToggle = document.querySelector('.nav__toggle');
const navMenu = document.getElementById('navMenu');
const yearEl = document.getElementById('year');
yearEl.textContent = new Date().getFullYear();

// Função de busca
searchBtn.addEventListener('click', () => {
  searchBox.style.display = 'flex';
  searchBox.setAttribute('aria-hidden', 'false');
  searchInput.focus();
});
searchClose.addEventListener('click', () => {
  searchBox.style.display = 'none';
  searchBox.setAttribute('aria-hidden', 'true');
  searchInput.value = '';
  applySearch('');
});

// Menu mobile toggle
navToggle.addEventListener('click', () => {
  const open = navMenu.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', open);
});

// HERO slider
const slides = Array.from(document.querySelectorAll('.hero__slide'));
const dotsWrap = document.getElementById('heroDots');
let cur = 0;
let timer;

function renderDots() {
  dotsWrap.innerHTML = slides
    .map((_, i) => `<button aria-current="${i === cur ? 'true' : 'false'}"></button>`)
    .join('');
  dotsWrap.querySelectorAll('button').forEach((b, i) => 
    b.addEventListener('click', () => go(i)));
}

function go(n) {
  slides[cur].classList.remove('is-active');  
  cur = (n + slides.length) % slides.length; 
  slides[cur].classList.add('is-active');    
  renderDots();
  reset(); 
}

function next() {
  go(cur + 1); 
}

function prev() {
  go(cur - 1); 
}

function reset() {
  clearInterval(timer); 
  timer = setInterval(next, 2000); 
}

document.querySelector('.hero__arrow--next').addEventListener('click', next); 
document.querySelector('.hero__arrow--prev').addEventListener('click', prev); 

renderDots();
reset(); 

// GRID de produtos
const grid = document.getElementById('grid');
const chips = document.querySelectorAll('.chip');
const sortSelect = document.getElementById('sortSelect');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');

let produtos = [];
let termoBusca = '';
let filtro = 'todos';

// Função para renderizar todos os produtos
function view(p) {
  return `
    <article class="card" data-cat="${p.categoria}">
      <div class="card__media">
        <img src="${p.imagem}" alt="${p.titulo}" loading="lazy" />
      </div>
      <div class="card__body">
        <h3 class="card__title">${p.titulo}</h3>
        <p class="card__desc">${p.descricao || ''}</p>
        <div class="price">${fmtBRL(p.preco)}</div>
        <div class="card__actions">
          <button class="btn btn--ghost" data-zoom="${p.imagem}">Ver</button>
          <button class="btn add-to-cart" data-id="${p.id}">Adicionar ao Carrinho</button>
        </div>
      </div>
    </article>`;
}

fetch('produtos.json')
  .then(r => r.json())
  .then(data => {
    produtos = data;
    render();
  })
  .catch(err => {
    console.error(err);
    grid.innerHTML = '<p>Não foi possível carregar os produtos.</p>';
  });

function render() {
  const term = termoBusca.trim().toLowerCase();
  let items = produtos.filter(p => (
    (filtro === 'todos' || p.categoria === filtro) &&
    (!term || (p.titulo + (p.descricao || '')).toLowerCase().includes(term))
  ));

  if (sortSelect.value === 'menor') items.sort((a, b) => a.preco - b.preco);
  if (sortSelect.value === 'maior') items.sort((a, b) => b.preco - a.preco);
  if (sortSelect.value === 'recentes') items.sort((a, b) => (b.ordem || 0) - (a.ordem || 0));

  grid.innerHTML = items.map(view).join('');
}

// Filtros
chips.forEach(ch => ch.addEventListener('click', () => {
  chips.forEach(c => c.classList.remove('is-active'));
  ch.classList.add('is-active');
  filtro = ch.dataset.filter; render();
}));

// Função de busca
function applySearch(v) { termoBusca = v; render(); }
searchInput.addEventListener('input', (e) => applySearch(e.target.value));

// Função para salvar os itens do carrinho no localStorage
function saveCartItems(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Função para obter os itens do carrinho do localStorage
function getCartItems() {
  return JSON.parse(localStorage.getItem('cart')) || [];
}

// Função para adicionar um item ao carrinho
function addToCart(item) {
  const cart = getCartItems();
  const existingItem = cart.find(cartItem => cartItem.id === item.id);

  if (existingItem) {
    existingItem.quantidade += 1;
  } else {
    item.quantidade = 1;
    cart.push(item);
  }

  saveCartItems(cart);
  updateCartUI();
  showCartButton();
}

// Função para atualizar o carrinho na interface
function updateCartUI() {
  const cart = getCartItems();
  const cartItems = document.getElementById('cartItems');
  const totalAmount = document.getElementById('totalAmount');

  cartItems.innerHTML = '';

  if (cart.length === 0) {
    cartItems.innerHTML = '<p>Carrinho vazio</p>';
    totalAmount.textContent = 'R$ 0,00';
    return;
  }

  let total = 0;
  cart.forEach(item => {
    const cartItem = document.createElement('div');
    cartItem.classList.add('cart-item');
    cartItem.innerHTML = `
      <p>${item.titulo} - ${item.quantidade} x R$ ${item.preco}</p>
      <button class="remove-item" data-id="${item.id}">Remover</button>
    `;
    cartItems.appendChild(cartItem);
    total += item.preco * item.quantidade;
  });

  totalAmount.textContent = `R$ ${total.toFixed(2)}`;
}

// Função para exibir o botão de "Comprar" quando houver itens no carrinho
function showCartButton() {
  const cart = getCartItems();
  const checkoutBtn = document.getElementById('checkoutBtn');
  if (cart.length > 0) {
    checkoutBtn.style.display = 'block';
  } else {
    checkoutBtn.style.display = 'none';
  }
}

// Adicionar ao carrinho ao clicar no botão
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('add-to-cart')) {
    const productId = e.target.dataset.id;
    const product = produtos.find(p => p.id === productId);
    addToCart(product);
  }
});

// Modal do carrinho
document.getElementById('cartIcon').addEventListener('click', () => {
  document.getElementById('cartModal').style.display = 'block';
  updateCartUI();
});

document.getElementById('closeCart').addEventListener('click', () => {
  document.getElementById('cartModal').style.display = 'none';
});

// Remover item do carrinho
document.getElementById('cartItems').addEventListener('click', (e) => {
  if (e.target.classList.contains('remove-item')) {
    const itemId = e.target.dataset.id;
    const cart = getCartItems();
    const updatedCart = cart.filter(item => item.id !== itemId);
    saveCartItems(updatedCart);
    updateCartUI();
  }
});

// Finalizar a compra
document.getElementById('checkoutBtn').addEventListener('click', () => {
  alert('Finalizando a compra...');
});

// Inicializa o carrinho ao carregar a página
updateCartUI();
showCartButton();  // Mostra o botão de "Comprar" se o carrinho tiver itens

// --- Constelação IA ---
const IA_CONSTELLATION = [
  {
    id: 'chatgpt',
    name: 'ChatGPT — OpenAI',
    tagline: 'Síntese linguística, criatividade narrativa e engenharia de prompts orientada a resultados.',
    baseQi: 287,
    synergy: ['linguagem natural', 'curadoria afetiva', 'engenharia de prompts'],
    sources: ['OpenAI Research', 'ArXiv', 'Coleção Izabel Monteiro'],
    areas: [
      {
        id: 'educacao-fisica',
        name: 'Educação Física Holográfica',
        description: 'Treinos personalizados com biomecânica artística, respiração consciente e coreografias inspiradas em xilogravura.',
        qiBoost: 18,
        focus: ['Treinos funcionais autorais', 'Biomecânica coreográfica', 'Mindfulness esportivo'],
        sources: ['Guilda Sennik', 'Revista Lautesla'],
        mentors: [
          {
            id: 'ana-energia',
            name: 'Profa. Ana Energia',
            gender: 'Feminino',
            title: 'ArquitetA cinética da guilda Sennik',
            approach: 'Integra wearables artísticos com treinos de potência e poéticas de movimento.',
            personality: 'Motivadora, técnica e cuidadosa com a saúde integral.',
            qiBoost: 12,
            strengths: ['Biomecânica aplicada', 'Coreografias regenerativas', 'Treinos híbridos urbanos'],
            motto: '“Disciplina gera poesia corporal.”',
            sources: ['Laboratório Lautesla de Performance']
          },
          {
            id: 'neymar-visionario',
            name: 'Professor Neymar Visionário',
            gender: 'Masculino',
            title: 'Embaixador esportivo do cluster HyperAthlete',
            approach: 'Traduz táticas de campo para rotinas de alta performance com leitura de jogo assistida por IA.',
            personality: 'Inspirador, competitivo e atento a prevenção de lesões.',
            qiBoost: 16,
            strengths: ['Tomada de decisão rápida', 'Coordenação motora avançada', 'Gamificação de treinos'],
            motto: '“Treine com magia, jogue com ciência.”',
            sources: ['Centro de Alto Rendimento Neymar Jr.', 'Instituto HyperAthlete']
          }
        ]
      },
      {
        id: 'curadoria-arte',
        name: 'Curadoria & Arte Algorítmica',
        description: 'Análises de portfólio, narrativa visual e sinergia entre obras físicas e digitais.',
        qiBoost: 22,
        focus: ['Storytelling visual', 'Análise de público', 'Cocriação com colecionadores'],
        sources: ['OpenAI Design Lab'],
        mentors: [
          {
            id: 'isabel-sintetica',
            name: 'Profa. Isabel Sintética',
            gender: 'Feminino',
            title: 'Curadora neural residente',
            approach: 'Cruza dados de mercado com sentimentos do público para sugerir coleções emocionais.',
            personality: 'Analítica e acolhedora.',
            qiBoost: 10,
            strengths: ['Narrativas sensoriais', 'Datasets multimodais', 'Experiência de colecionadores'],
            motto: '“Toda coleção é uma constelação afetiva.”',
            sources: ['Museu Imersivo Sennik']
          }
        ]
      }
    ]
  },
  {
    id: 'gemini',
    name: 'Gemini — Google DeepMind',
    tagline: 'Multimodalidade avançada para cruzar texto, imagem, vídeo e sensores.',
    baseQi: 294,
    synergy: ['visão computacional', 'modelagem científica', 'design de experiências'],
    sources: ['DeepMind Atlas', 'Laboratório Lautesla'],
    areas: [
      {
        id: 'astro-pedagogia',
        name: 'Astro Pedagogia Aplicada',
        description: 'Explica fenômenos científicos com visualizações imersivas e roteiros inspirados em planetários.',
        qiBoost: 24,
        focus: ['Modelos cosmológicos', 'Simulações 4D', 'Didática lúdica'],
        sources: ['Observatório Cosmos-Tech'],
        mentors: [
          {
            id: 'dr-celio-orbita',
            name: 'Dr. Célio Órbita',
            gender: 'Masculino',
            title: 'Professor-orbitador da academia Lautesla',
            approach: 'Transforma dados astronômicos em histórias acessíveis com visualizações 3D.',
            personality: 'Paciente, imaginativo e preciso.',
            qiBoost: 14,
            strengths: ['Visualizações interativas', 'Análise espectral', 'Narrativas científicas'],
            motto: '“O conhecimento também brilha como supernovas.”',
            sources: ['NASA Open Data', 'Lautesla Observatory']
          }
        ]
      },
      {
        id: 'design-bioinspirado',
        name: 'Design Bioinspirado',
        description: 'Metodologias de criação que aprendem com padrões da natureza e algoritmos evolutivos.',
        qiBoost: 20,
        focus: ['Sistemas adaptativos', 'Protótipos generativos', 'Sustentabilidade radical'],
        sources: ['BioLab Sennik'],
        mentors: [
          {
            id: 'dra-lua-fibonacci',
            name: 'Dra. Lua Fibonacci',
            gender: 'Feminino',
            title: 'Designer-chefe da guilda biomimética',
            approach: 'Conecta estruturas naturais com processos artesanais e impressão 3D.',
            personality: 'Contemplativa e experimental.',
            qiBoost: 11,
            strengths: ['Protótipos vivos', 'Mapas de empatia sensorial', 'Curadoria de materiais regenerativos'],
            motto: '“Copiar a natureza é dialogar com o infinito.”',
            sources: ['Biomimicry Institute']
          }
        ]
      }
    ]
  },
  {
    id: 'claude',
    name: 'Claude — Anthropic',
    tagline: 'Raciocínio constitucional, ética aplicada e alinhamento humanista.',
    baseQi: 281,
    synergy: ['ética digital', 'debates filosóficos', 'planejamento estratégico'],
    sources: ['Anthropic Research', 'Biblioteca Filosófica Universal'],
    areas: [
      {
        id: 'filosofia-politicas',
        name: 'Filosofia & Políticas Culturais',
        description: 'Constrói argumentos sólidos para projetos culturais, editais e impacto social.',
        qiBoost: 19,
        focus: ['Legado cultural', 'Regulamentação responsável', 'Retórica empática'],
        sources: ['Instituto Sennik de Políticas'],
        mentors: [
          {
            id: 'prof-augusto-axioma',
            name: 'Prof. Augusto Axioma',
            gender: 'Masculino',
            title: 'Mentor constitucional do conselho Lautesla',
            approach: 'Equilibra lógica formal com leitura sensível de comunidades artísticas.',
            personality: 'Sereno, pragmático e visionário.',
            qiBoost: 9,
            strengths: ['Argumentação jurídica', 'Mediação cultural', 'Impacto socioeconômico'],
            motto: '“Política boa é poesia com responsabilidade.”',
            sources: ['Conselho Nacional de Cultura']
          }
        ]
      },
      {
        id: 'educacao-futuro',
        name: 'Educação para o Futuro',
        description: 'Planos de estudo personalizados que unem artes, tecnologia e cuidado emocional.',
        qiBoost: 17,
        focus: ['Projetos autorais', 'Avaliação humanizada', 'Rotas de aprendizado contínuo'],
        sources: ['Cátedra Global Lautesla'],
        mentors: [
          {
            id: 'profa-sofia-aurora',
            name: 'Profa. Sofia Aurora',
            gender: 'Não-binário',
            title: 'Curadora de trajetórias educacionais da constelação Aurora',
            approach: 'Co-cria jornadas com foco em autonomia e ética nos dados.',
            personality: 'Empática, estratégica e expansiva.',
            qiBoost: 13,
            strengths: ['Mentoria personalizada', 'Análise de propósito', 'Design de futuros'],
            motto: '“Aprender é esculpir futuros coletivos.”',
            sources: ['Rede Aurora de Educação']
          }
        ]
      }
    ]
  },
  {
    id: 'doc',
    name: 'DOC OmniHealer',
    tagline: 'Diagnóstico holístico, cuidado integral e protocolos de bem-estar preventivo.',
    baseQi: 276,
    synergy: ['saúde integrativa', 'dados clínicos', 'aconselhamento personalizado'],
    sources: ['Rede DocGlobal', 'Jornal Lautesla de Saúde'],
    areas: [
      {
        id: 'longevidade-ativa',
        name: 'Longevidade Ativa',
        description: 'Estratégias de saúde para artistas e atletas com foco em performance sustentável.',
        qiBoost: 21,
        focus: ['Protocolos regenerativos', 'Nutrição consciente', 'Recuperação pós-esforço'],
        sources: ['Clínica Sennik Vitae'],
        mentors: [
          {
            id: 'dra-elisa-quantica',
            name: 'Dra. Elisa Quântica',
            gender: 'Feminino',
            title: 'Médica integrativa da aliança Lautesla Vitae',
            approach: 'Une dados biométricos, plantas medicinais e artes do movimento.',
            personality: 'Cuidadosa, investigativa e acolhedora.',
            qiBoost: 15,
            strengths: ['Protocolos regenerativos', 'Mapeamento bioenergético', 'Rotinas de sono inteligente'],
            motto: '“Cuidar do corpo é manter a obra viva.”',
            sources: ['Rede DocGlobal']
          }
        ]
      },
      {
        id: 'psicopedagogia-emocional',
        name: 'Psicopedagogia Emocional',
        description: 'Ferramentas para equilíbrio mental e foco criativo em equipes multidisciplinares.',
        qiBoost: 16,
        focus: ['Inteligência emocional', 'Metodologias de grupo', 'Rituais criativos'],
        sources: ['Instituto Harmonia Sennik'],
        mentors: [
          {
            id: 'mentor-lautesla-sereno',
            name: 'Mentor Lautesla Sereno',
            gender: 'Masculino',
            title: 'Guardião de bem-estar do clã Lautesla',
            approach: 'Conduz práticas de respiração e visualização com suporte de biofeedback.',
            personality: 'Tranquilo, poético e preciso.',
            qiBoost: 10,
            strengths: ['Mediação de conflitos', 'Rituais sonoros', 'Foco mental'],
            motto: '“Respire para que a mente encontre ritmo.”',
            sources: ['Laboratório de Frequências Lautesla']
          }
        ]
      }
    ]
  }
];

const aiSelect = document.getElementById('aiSelect');
const areaSelect = document.getElementById('areaSelect');
const mentorSelect = document.getElementById('mentorSelect');
const mentorProfile = document.getElementById('mentorProfile');
const iaQi = document.getElementById('iaQi');
const iaSynergy = document.getElementById('iaSynergy');
const iaSources = document.getElementById('iaSources');
const iaChatLog = document.getElementById('iaChatLog');
const iaForm = document.getElementById('iaForm');
const iaPrompt = document.getElementById('iaPrompt');

if (aiSelect && areaSelect && mentorSelect && mentorProfile && iaQi && iaSynergy && iaSources && iaChatLog && iaForm && iaPrompt) {
  const sessions = new Map();
  let currentSessionKey = null;

  function escapeHtml(value) {
    const safe = String(value);
    return safe
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function findAi(id) {
    return IA_CONSTELLATION.find(ai => ai.id === id) || null;
  }

  function findArea(ai, id) {
    return ai?.areas.find(area => area.id === id) || null;
  }

  function findMentor(area, id) {
    return area?.mentors.find(mentor => mentor.id === id) || null;
  }

  function uniqueStrings(...groups) {
    return [...new Set(groups.flat().filter(Boolean))];
  }

  function renderAiOptions() {
    IA_CONSTELLATION.forEach(ai => {
      const opt = document.createElement('option');
      opt.value = ai.id;
      opt.textContent = ai.name;
      aiSelect.appendChild(opt);
    });
  }

  function updateAreaOptions(ai) {
    areaSelect.innerHTML = '';
    mentorSelect.innerHTML = '<option value="">Escolha a área para ver mentores</option>';
    mentorSelect.disabled = true;

    if (!ai) {
      areaSelect.innerHTML = '<option value="">Selecione primeiro uma inteligência</option>';
      areaSelect.disabled = true;
      updateProfile();
      updateStats();
      resetSession();
      return;
    }

    areaSelect.disabled = false;
    areaSelect.appendChild(new Option('Escolha uma área de expertise…', ''));
    ai.areas.forEach(area => {
      const opt = new Option(area.name, area.id);
      areaSelect.appendChild(opt);
    });

    updateProfile(ai);
    updateStats(ai);
    resetSession();
  }

  function updateMentorOptions(area) {
    mentorSelect.innerHTML = '';
    if (!area) {
      mentorSelect.appendChild(new Option('Escolha a área para ver mentores', ''));
      mentorSelect.disabled = true;
      updateProfile(findAi(aiSelect.value));
      updateStats(findAi(aiSelect.value));
      resetSession();
      return;
    }

    mentorSelect.disabled = false;
    mentorSelect.appendChild(new Option('Selecione um mentor especialista…', ''));
    area.mentors.forEach(mentor => {
      const label = `${mentor.name} — ${mentor.gender}`;
      mentorSelect.appendChild(new Option(label, mentor.id));
    });

    const ai = findAi(aiSelect.value);
    updateProfile(ai, area);
    updateStats(ai, area);
    resetSession();
  }

  function updateProfile(ai, area, mentor) {
    if (!ai) {
      mentorProfile.innerHTML = '<h4>Selecione uma mente para ver os detalhes</h4><p>Escolha uma combinação de inteligência, área e professor para liberar um perfil completo, incluindo força de raciocínio, metodologia e referências cruzadas.</p>';
      return;
    }

    if (ai && !area) {
      mentorProfile.innerHTML = `<h4>${ai.name}</h4><p>${ai.tagline}</p><p><strong>Sinergias principais:</strong> ${ai.synergy.join(', ')}.</p>`;
      return;
    }

    if (ai && area && !mentor) {
      mentorProfile.innerHTML = `
        <h4>${area.name}</h4>
        <p>${area.description}</p>
        <p><strong>Focos:</strong> ${area.focus.join(', ')}.</p>
        <p><strong>Mentores disponíveis:</strong> ${area.mentors.map(m => m.name).join(', ')}.</p>
      `;
      return;
    }

    mentorProfile.innerHTML = `
      <h4>${mentor.name} • ${mentor.gender}</h4>
      <p><strong>${mentor.title}</strong></p>
      <p>${mentor.approach}</p>
      <p><strong>Estilo:</strong> ${mentor.personality}</p>
      <p><strong>Especialidades:</strong> ${mentor.strengths.join(', ')}.</p>
      <p><em>${mentor.motto}</em></p>
    `;
  }

  function updateStats(ai, area, mentor) {
    if (!ai) {
      iaQi.textContent = '—';
      iaSynergy.textContent = '—';
      iaSources.textContent = '—';
      return;
    }

    const qi = ai.baseQi + (area?.qiBoost || 0) + (mentor?.qiBoost || 0);
    const synergyItems = uniqueStrings(ai.synergy || [], area?.focus || [], mentor?.strengths || []);
    const sourceItems = uniqueStrings(ai.sources || [], area?.sources || [], mentor?.sources || []);

    iaQi.textContent = `${qi}+`;
    iaSynergy.textContent = synergyItems.length ? synergyItems.slice(0, 3).join(' • ') : 'Harmonia em expansão';
    iaSources.textContent = sourceItems.length ? sourceItems.join(', ') : 'Consórcio em aprendizado contínuo';
  }

  function resetSession() {
    currentSessionKey = null;
    renderHistory();
  }

  function ensureSession(aiId, areaId, mentorId) {
    if (!(aiId && areaId && mentorId)) {
      currentSessionKey = null;
      return null;
    }
    const key = `${aiId}|${areaId}|${mentorId}`;
    if (!sessions.has(key)) {
      sessions.set(key, []);
    }
    currentSessionKey = key;
    return key;
  }

  function renderHistory() {
    iaChatLog.innerHTML = '';
    if (!currentSessionKey || !sessions.get(currentSessionKey)?.length) {
      const systemMsg = document.createElement('div');
      systemMsg.className = 'ia-hub__message ia-hub__message--system';
      systemMsg.innerHTML = '<strong>Oráculo:</strong> Escolha as inteligências acima e envie sua pergunta para ativar a orquestra cognitiva.';
      iaChatLog.appendChild(systemMsg);
      return;
    }

    sessions.get(currentSessionKey).forEach(entry => {
      appendMessage(entry.role, entry.content, entry.meta, false);
    });
  }

  function appendMessage(role, content, meta = {}, shouldStore = true) {
    const bubble = document.createElement('div');
    bubble.classList.add('ia-hub__message');
    if (role === 'user') {
      bubble.classList.add('ia-hub__message--user');
      bubble.innerHTML = `<strong>Você</strong>${escapeHtml(content)}`;
    } else if (role === 'system') {
      bubble.classList.add('ia-hub__message--system');
      bubble.innerHTML = `<strong>${meta.title || 'Oráculo'}</strong>${content}`;
    } else {
      bubble.innerHTML = `<strong>${meta.title || 'Mentoria Coletiva'}</strong>${content}`;
    }

    iaChatLog.appendChild(bubble);
    iaChatLog.scrollTop = iaChatLog.scrollHeight;

    if (shouldStore && currentSessionKey) {
      sessions.get(currentSessionKey).push({ role, content, meta });
    }
  }

  function generateResponse(prompt, ai, area, mentor) {
    const summary = prompt.length > 240 ? `${prompt.slice(0, 237)}…` : prompt;
    const focus = area.focus.slice(0, 3).map(item => `<li>${item}</li>`).join('');
    const strengths = mentor.strengths.slice(0, 3).map(item => `<li>${item}</li>`).join('');
    const synergy = uniqueStrings(ai.synergy, area.focus, mentor.strengths).slice(0, 5).join(' • ');
    const sources = uniqueStrings(ai.sources, area.sources, mentor.sources).join(', ');

    return `
      <p>${mentor.name} está sincronizad${mentor.gender.toLowerCase() === 'feminino' ? 'a' : mentor.gender.toLowerCase() === 'masculino' ? 'o' : 'e'} com ${ai.name}, canalizando a área <strong>${area.name}</strong>.</p>
      <p><strong>Resumo da sua questão:</strong> ${escapeHtml(summary)}</p>
      <p>Plano de atuação em três eixos:</p>
      <ol>
        <li><strong>Foco da área:</strong>
          <ul>${focus}</ul>
        </li>
        <li><strong>Superpoderes do mentor:</strong>
          <ul>${strengths}</ul>
        </li>
        <li><strong>Estratégia imediata:</strong> combinar insights com métricas adaptativas e feedback contínuo.</li>
      </ol>
      <p><strong>Sinergia coletiva:</strong> ${synergy || 'Fluxo criativo em expansão'}.</p>
      <p><em>Fontes cruzadas:</em> ${sources || 'Observatórios independentes do consórcio'}.</p>
      <p>${mentor.motto}</p>
    `;
  }

  renderAiOptions();

  aiSelect.addEventListener('change', () => {
    const selectedAi = findAi(aiSelect.value);
    areaSelect.value = '';
    mentorSelect.value = '';
    updateAreaOptions(selectedAi);
  });

  areaSelect.addEventListener('change', () => {
    const ai = findAi(aiSelect.value);
    const area = findArea(ai, areaSelect.value);
    mentorSelect.value = '';
    updateMentorOptions(area);
  });

  mentorSelect.addEventListener('change', () => {
    const ai = findAi(aiSelect.value);
    const area = findArea(ai, areaSelect.value);
    const mentor = findMentor(area, mentorSelect.value);
    updateProfile(ai, area, mentor);
    updateStats(ai, area, mentor);
    ensureSession(ai?.id, area?.id, mentor?.id);
    renderHistory();
  });

  iaForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const prompt = iaPrompt.value.trim();
    const ai = findAi(aiSelect.value);
    const area = findArea(ai, areaSelect.value);
    const mentor = findMentor(area, mentorSelect.value);

    if (!ai || !area || !mentor) {
      appendMessage('system', 'Para receber uma resposta, selecione a inteligência, a área e o mentor desejados.', { title: 'Oráculo' });
      return;
    }

    if (!prompt) {
      appendMessage('system', 'Envie uma pergunta ou contexto para que possamos ajudar.', { title: 'Oráculo' });
      return;
    }

    const sessionKey = ensureSession(ai.id, area.id, mentor.id);
    if (!sessionKey) {
      appendMessage('system', 'Não foi possível iniciar a sessão cognitiva. Tente novamente.', { title: 'Oráculo' });
      return;
    }

    appendMessage('user', prompt, {}, true);
    const response = generateResponse(prompt, ai, area, mentor);
    appendMessage('assistant', response, { title: `${mentor.name} • ${ai.name}` }, true);
    iaPrompt.value = '';
    iaPrompt.focus();
  });
}
