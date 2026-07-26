const canvas = document.getElementById('rainCanvas');
const ctx = canvas.getContext('2d')


let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;


// Redimensiona o canvas se a janela mudar de tamanho
window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  initStars();
});




//=================================
// CONFIGURAÇÕES DAS ESTRELAS
//=================================
const numStars = 75;
let stars = [];


function initStars() {
  stars = [];
  for (let i = 0; i < numStars; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.5 + 0.5,
      alpha: Math.random(),
      speed: Math.random() * 0.005 + 0.005,
      glow: Math.random() * 8 + 4
    });
  }
}


function drawStars() {
  for (let i = 0; i < stars.length; i++) {
    const star = stars[i];
    
    // Fazer a opacidade "pulsar"
    star.alpha += star.speed;
    if (star.alpha > 1 || star.alpha < 0.2) {
      star.speed = -star.speed // Direção do brilho é invertida
    }
    
    ctx.save();
    
    // Efeito Glow Suave usando shadowBlur do canvas
    ctx.shadowBlur = star.glow;
    ctx.shadowColor = `rgba(255, 255, 255, ${star.alpha}`;
    
    // Desenha a estrela
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha}`;
    ctx.fill();
    
    ctx.restore();
  }
}


//===========================
// CONFIGURAÇÕES DA CHUVA
//===========================
const numDrops = 300;
const drops = [];


for (let i = 0; i < numDrops; i++) {
  drops.push({
    x: Math.random() * width,
    y: Math.random() * height,
    length: Math.random() * 20 + 10,
    speed: Math.random() * 10 + 5,
    opacity: Math.random() * 0.5 + 0.1
  });
}


function drawRain() {
  for (let i = 0; i < drops.length; i++) {
    const drop = drops[i];
    
    ctx.beginPath();
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x, drop.y + drop.length);
    ctx.strokeStyle = `rgba(174, 194, 224, ${drop.opacity})`;
    ctx.lineWidth = 1;
    ctx.lineCap = 'round';
    ctx.stroke();
    
    // Mover gota para baixo
    drop.y += drop.speed
    
    // Repor a gota no topo se sair da tela
    if (drop.y > height) {
      drop.y = -drop.length;
      drop.x = Math.random() * width;
    }
  }
}


//===========================
// CONFIGURAÇÕES DO COMETA
//===========================
let activeComet = null;


function createComet() {
  // Ponto de origem aleatorio (no topo ou no lado esquerdo)
  const startX = Math.random() * width;
  const startY = Math.random() * (height * 0.4);
  
  activeComet = {
    x: startX,
    y: startY,
    length: Math.random() * 80 + 50,
    speed: Math.random() * 12 + 10,
    opacity: 1,
    dx: 1,
    dy: 0.5
  };
}


function updateAndDrawComet() {
  // Chance bem baixa de criar um cometa (se nenhum estiver ativo)
  // 0.0008 = ~0.08% de chance por frame(de 15-45 segundos aproximadamente)
  if (!activeComet && Math.random() < 0.0008) {
    createComet();
  }
  
  if (activeComet) {
    const c = activeComet;
    
    ctx.save();
    ctx.beginPath();
    
    // Desenha o rastro com degradê para um visual mais limpo
    const trailX = c.x - (c.dx * c.length);
    const trailY = c.y - (c.dy * c.length);
    
    const gradient = ctx.createLinearGradient(c.x, c.y, trailX, trailY);
    gradient.addColorStop(0, `rgba(255, 243, 176, ${c.opacity})`);
    gradient.addColorStop(0.3, `rgba(242, 193, 78, ${c.opacity * 0.7})`);
    gradient.addColorStop(1, 'rgba(242, 193, 78, 0)');
    
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    
    // Brilho intenso na cabeça do cometa
    ctx.shadowBlur = 12;
    ctx.shadowColor = `rgba(255, 220, 120, ${c.opacity})`;
    
    ctx.moveTo(c.x, c.y);
    ctx.lineTo(trailX, trailY);
    ctx.stroke();
    ctx.restore();
    
    // Mover o cometa
    c.x += c.dx * c.speed;
    c.y += c.dy * c.speed;
    c.opacity -= 0.008; // vai sumindo aos poucos...
    
    // Remove o cometa quando ele sumir ou sair da tela
    if (c.opacity <= 0 || c.x > width || c.y > height) {
      activeComet = null;
    }
  }
}


//===========================
// CONFIGURAÇÕES DO COMETA
//===========================
let lightningOpacity = 0;


function triggerLightning() {
  // Chance bem baixa de acontecer (~0.03% por frame, a cada 20-50s)
  if (lightningOpacity === 0 && Math.random() < 0.0003) {
    lightningOpacity = Math.random() * 0.25 + 0.15;
  }
  
  // Se o relâmpago estiver ativo, vai diminuindo a opacidade até sumir
  if (lightningOpacity > 0) {
    // Desenha uma camada branca bem transparente por cima de tudo para simular o clarão
    ctx.fillStyle = `rgba(220, 230, 255, ${lightningOpacity}`;
    ctx.fillRect(0, 0, width, height);
    
    ctx.restore();
    
    // Diminui a opacidade de forma garantida a cada frame
    lightningOpacity -= 0.003;


    // Se ficar menor que zero, força a zerar completamente
    if (lightningOpacity < 0) {
      lightningOpacity = 0;
    }
    
  }
}


//===================================
// LOOP PRINCIPAL DE ANIMAÇÃO
//===================================
function animate() {
  ctx.clearRect(0, 0, width, height);
  
  // Desenhando as estrelas no fundo
  drawStars();
  
  // Evento de cometas na tela
  updateAndDrawComet();
  
  // Evento de Relâmpago
  triggerLightning();
  
  // Desenhando a chuva por cima
  drawRain();
  
  requestAnimationFrame(animate)
}


// Inicializa e executa
initStars();
animate();


// ==========================================
// PAINEL DE CONFIGURAÇÕES - LÓGICA DO ZERO
// ==========================================
const settingsPanel = document.getElementById('settingsPanel');
const panelTriggerBtn = document.getElementById('panelTriggerBtn');


// Variáveis de Controle dos Eventos
let allowComets = true;
let allowLightning = true;


// 1. Abrir e Fechar o Painel ao clicar na engrenagem
panelTriggerBtn.addEventListener('click', () => {
  settingsPanel.classList.toggle('is-open');
});


// 2. Controlar Volume do Lofi
document.getElementById('lofiVolumeInput').addEventListener('input', (e) => {
  if (player && typeof player.setVolume === 'function') {
    player.setVolume(e.target.value);
  }
});


// 3. Controlar Quantidade de Gotas de Chuva
document.getElementById('rainDensityInput').addEventListener('input', (e) => {
  const targetAmount = parseInt(e.target.value);


  while (drops.length < targetAmount) {
    drops.push({
      x: Math.random() * width,
      y: Math.random() * height,
      length: Math.random() * 20 + 10,
      speed: Math.random() * 10 + 5,
      opacity: Math.random() * 0.4 + 0.1
    });
  }


  if (drops.length > targetAmount) {
    drops.length = targetAmount;
  }
});


// 4. Ligar / Desligar Cometas
document.getElementById('cometsToggleInput').addEventListener('change', (e) => {
  allowComets = e.target.checked;
  if (!allowComets) activeComet = null;
});


// 5. Ligar / Desligar Relâmpagos
document.getElementById('lightningToggleInput').addEventListener('change', (e) => {
  allowLightning = e.target.checked;
  if (!allowLightning) lightningOpacity = 0;
});

// Define o tema padrão inicial no body
document.body.classList.add('theme-sunset');

// Seleciona o elemento do menu
const themeSelect = document.getElementById('themeSelect');

// Troca o tema do background quando o usuário escolhe uma opção
themeSelect.addEventListener('change', (e) => {
  // Remove temas anteriores
  document.body.classList.remove('theme-sunset', 'theme-night', 'theme-deep-blue');
  
  // Adiciona a classe correspondente à opção selecionada
  document.body.classList.add(e.target.value);
});