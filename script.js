document.querySelectorAll('nav a').forEach(link=>link.addEventListener('click',()=>{document.querySelector(link.getAttribute('href'))?.scrollIntoView({behavior:'smooth'});}));

const gallery = document.querySelector('#portfolio-gallery');
let portfolioRows = [];

function renderPortfolio(filter = 'all') {
  if (!gallery || !portfolioRows.length) return;
  const rows = filter === 'featured' ? portfolioRows.filter(item => item.featured) : portfolioRows;
  gallery.replaceChildren();
  rows.forEach(item => {
    const card = document.createElement('figure');
    card.className = 'portfolio-card';
    const image = document.createElement('img');
    image.src = item.image_url;
    image.alt = item.title;
    image.loading = 'lazy';
    image.dataset.lightbox = 'true';
    const caption = document.createElement('figcaption');
    caption.textContent = item.title;
    card.append(image, caption);
    gallery.append(card);
  });
}

document.querySelectorAll('.filter-btn').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    renderPortfolio(button.dataset.filter);
  });
});

document.addEventListener('click', event => {
  const image = event.target.closest('.gallery img');
  if (!image) return;
  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  const big = document.createElement('img');
  big.src = image.src;
  big.alt = image.alt;
  overlay.append(big);
  overlay.addEventListener('click', () => overlay.remove());
  document.body.append(overlay);
});

async function loadPortfolioFromSupabase() {
  if (!window.supabase || !window.JM_SUPABASE_CONFIG || !gallery) return;
  try {
    const client = window.supabase.createClient(
      window.JM_SUPABASE_CONFIG.url,
      window.JM_SUPABASE_CONFIG.publishableKey
    );
    const { data, error } = await client
      .from('portfolio_projects')
      .select('id,title,image_url,category,description,featured,display_order')
      .order('featured', { ascending: false })
      .order('display_order', { ascending: true });
    if (error) throw error;
    if (Array.isArray(data) && data.length) {
      portfolioRows = data;
      renderPortfolio('all');
    }
  } catch (error) {
    console.warn('JM VISUALS portfolio is using its local fallback gallery.', error.message);
  }
}

loadPortfolioFromSupabase();