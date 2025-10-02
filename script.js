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
