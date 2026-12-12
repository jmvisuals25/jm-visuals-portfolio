(() => {
  const config = window.JM_SUPABASE_CONFIG;
  if (!window.supabase || !config) return;
  const db = window.supabase.createClient(config.url, config.publishableKey);
  const $ = (selector) => document.querySelector(selector);
  const loginPanel = $('#login-panel'), dashboard = $('#dashboard');
  const loginMessage = $('#login-message'), formMessage = $('#form-message'), projectList = $('#project-list');
  let projects = [];
  const themeMessage = $('#theme-message');
  const defaultTheme = { accentColor: '#C8F635', backgroundColor: '#080B13', animations: true };
  const themePresets = {
    lime: { accentColor: '#C8F635', backgroundColor: '#080B13' },
    blue: { accentColor: '#48A9FF', backgroundColor: '#0B1220' },
    purple: { accentColor: '#B58AFF', backgroundColor: '#15101F' },
    red: { accentColor: '#FF5364', backgroundColor: '#171014' },
    gold: { accentColor: '#D9B76E', backgroundColor: '#171612' }
  };
  let currentTheme = { ...defaultTheme };

  async function loadThemeSettings() {
    const { data, error } = await db.from('site_settings').select('value').eq('key', 'public_theme').maybeSingle();
    if (error) { message(themeMessage, 'Theme settings table is not ready yet. Publish the database setup before using this section.', true); return; }
    currentTheme = { ...defaultTheme, ...(data?.value || {}) };
    $('#theme-accent').value = currentTheme.accentColor;
    $('#theme-background').value = currentTheme.backgroundColor;
    $('#theme-animations').checked = currentTheme.animations !== false;
    $('#theme-preset').value = Object.keys(themePresets).find(key => themePresets[key].accentColor === currentTheme.accentColor && themePresets[key].backgroundColor === currentTheme.backgroundColor) || 'custom';
    message(themeMessage, 'Theme settings loaded.');
  }

  $('#theme-preset').addEventListener('change', event => {
    const preset = themePresets[event.target.value];
    if (!preset) return;
    $('#theme-accent').value = preset.accentColor;
    $('#theme-background').value = preset.backgroundColor;
  });
  $('#theme-form').addEventListener('submit', async event => {
    event.preventDefault();
    const payload = {
      accentColor: $('#theme-accent').value,
      backgroundColor: $('#theme-background').value,
      animations: $('#theme-animations').checked
    };
    const button = $('#save-theme-button');
    button.disabled = true;
    message(themeMessage, 'Saving theme settings…');
    const { error } = await db.from('site_settings').upsert(
      { key: 'public_theme', value: payload, updated_at: new Date().toISOString() },
      { onConflict: 'key' }
    );
    button.disabled = false;
    if (error) { message(themeMessage, error.message, true); return; }
    currentTheme = payload;
    message(themeMessage, 'Theme saved. Visitors will see the new colors and motion settings on their next page load.');
  });

  $('#reset-theme-button').addEventListener('click', () => {
    $('#theme-accent').value = defaultTheme.accentColor;
    $('#theme-background').value = defaultTheme.backgroundColor;
    $('#theme-animations').checked = true;
    $('#theme-preset').value = 'lime';
  });

  function message(node, text, isError = false) { node.textContent = text; node.classList.toggle('error', isError); }
  function showLogin(text = '') { loginPanel.hidden = false; dashboard.hidden = true; message(loginMessage, text); }

  async function checkAdmin() {
    const { data: { session } } = await db.auth.getSession();
    if (!session) { showLogin(); return; }
    const { data, error } = await db.rpc('is_portfolio_admin');
    if (error || data !== true) { await db.auth.signOut(); showLogin('This account is not authorized for the admin panel.'); return; }
    loginPanel.hidden = true; dashboard.hidden = false; await loadProjects();
  }

  $('#login-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = event.currentTarget.querySelector('button[type="submit"]');
    button.disabled = true; message(loginMessage, 'Signing in…');
    const { error } = await db.auth.signInWithPassword({ email: $('#login-email').value.trim(), password: $('#login-password').value });
    button.disabled = false;
    if (error) { message(loginMessage, error.message, true); return; }
    $('#login-password').value = ''; await checkAdmin();
  });
  $('#signout-button').addEventListener('click', async () => { await db.auth.signOut(); showLogin('You have signed out.'); });

  function resetForm() {
    $('#project-form').reset(); $('#project-id').value = ''; $('#project-order').value = '0';
    $('#editor-title').textContent = 'Add a project'; $('#save-button').textContent = 'Save project';
    $('#cancel-edit').hidden = true; message(formMessage, '');
  }
  $('#cancel-edit').addEventListener('click', resetForm);

  $('#project-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const id = $('#project-id').value;
    const payload = {
      title: $('#project-title').value.trim(), category: $('#project-category').value.trim(),
      image_url: $('#project-image').value.trim(), description: $('#project-description').value.trim(),
      featured: $('#project-featured').checked, display_order: Math.max(0, Number.parseInt($('#project-order').value || '0', 10))
    };
    const button = $('#save-button'); button.disabled = true; message(formMessage, id ? 'Updating project…' : 'Adding project…');
    const result = id ? await db.from('portfolio_projects').update(payload).eq('id', id) : await db.from('portfolio_projects').insert(payload);
    button.disabled = false;
    if (result.error) { message(formMessage, result.error.message, true); return; }
    resetForm(); message(formMessage, id ? 'Project updated.' : 'Project added.'); await loadProjects();
  });

  function editProject(project) {
    $('#project-id').value = project.id; $('#project-title').value = project.title || '';
    $('#project-category').value = project.category || ''; $('#project-image').value = project.image_url || '';
    $('#project-description').value = project.description || ''; $('#project-featured').checked = Boolean(project.featured);
    $('#project-order').value = project.display_order ?? 0; $('#editor-title').textContent = 'Edit project';
    $('#save-button').textContent = 'Update project'; $('#cancel-edit').hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  async function deleteProject(project) {
    if (!window.confirm('Delete "' + project.title + '"? This cannot be undone.')) return;
    const { error } = await db.from('portfolio_projects').delete().eq('id', project.id);
    if (error) { message(formMessage, error.message, true); return; }
    message(formMessage, 'Project deleted.'); await loadProjects();
  }
  function renderProjects() {
    projectList.replaceChildren(); $('#project-count').textContent = projects.length + ' projects';
    if (!projects.length) { const empty = document.createElement('p'); empty.className = 'muted'; empty.textContent = 'No projects yet. Add your first project above.'; projectList.append(empty); return; }
    projects.forEach((project) => {
      const row = document.createElement('article'); row.className = 'project-row';
      const img = document.createElement('img'); img.src = project.image_url; img.alt = ''; img.loading = 'lazy';
      const info = document.createElement('div'); info.className = 'project-info';
      const title = document.createElement('strong'); title.textContent = project.title;
      const meta = document.createElement('small'); meta.textContent = project.category + ' · Order ' + project.display_order + (project.featured ? ' · FEATURED' : '');
      if (project.featured) meta.className = 'featured-tag'; info.append(title, meta);
      const actions = document.createElement('div'); actions.className = 'project-actions';
      const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'secondary'; edit.textContent = 'Edit'; edit.addEventListener('click', () => editProject(project));
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'secondary'; remove.textContent = 'Delete'; remove.addEventListener('click', () => deleteProject(project));
      actions.append(edit, remove); row.append(img, info, actions); projectList.append(row);
    });
  }
  async function loadProjects() {
    const { data, error } = await db.from('portfolio_projects').select('id,title,image_url,category,description,featured,display_order').order('featured', { ascending: false }).order('display_order', { ascending: true });
    if (error) { message(formMessage, error.message, true); return; }
    projects = data || []; renderProjects(); await loadThemeSettings();
  }
  db.auth.onAuthStateChange((_event, session) => { if (!session) showLogin(); });
  checkAdmin();
})();
