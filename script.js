document.addEventListener('DOMContentLoaded',()=>{
  const menuButton=document.querySelector('.menu-toggle');
  const nav=document.querySelector('#site-nav');
  if(menuButton&&nav){
    menuButton.addEventListener('click',()=>{
      const open=menuButton.getAttribute('aria-expanded')!=='true';
      menuButton.setAttribute('aria-expanded',String(open));
      menuButton.setAttribute('aria-label',open?'Close navigation':'Open navigation');
      nav.classList.toggle('is-open',open);
    });
    nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
      menuButton.setAttribute('aria-expanded','false');
      menuButton.setAttribute('aria-label','Open navigation');
      nav.classList.remove('is-open');
    }));
  }

  const filterButtons=[...document.querySelectorAll('.filter-btn')];
  const projectCards=[...document.querySelectorAll('.gallery-item')];
  filterButtons.forEach(button=>button.addEventListener('click',()=>{
    const filter=button.dataset.filter;
    filterButtons.forEach(item=>{
      const active=item===button;
      item.classList.toggle('is-active',active);
      item.setAttribute('aria-pressed',String(active));
    });
    projectCards.forEach(card=>{
      card.hidden=filter!=='all'&&card.dataset.category!==filter;
    });
  }));

  const lightbox=document.createElement('div');
  lightbox.className='lightbox';
  lightbox.setAttribute('role','dialog');
  lightbox.setAttribute('aria-modal','true');
  lightbox.setAttribute('aria-label','Project image preview');
  lightbox.hidden=true;
  lightbox.innerHTML='<button class="lightbox-btn lightbox-close" type="button" aria-label="Close preview">×</button><button class="lightbox-btn lightbox-prev" type="button" aria-label="Previous project">‹</button><figure class="lightbox-figure"><img alt=""></figure><button class="lightbox-btn lightbox-next" type="button" aria-label="Next project">›</button><div class="lightbox-caption" aria-live="polite"></div>';
  document.body.append(lightbox);
  const preview=lightbox.querySelector('img');
  const caption=lightbox.querySelector('.lightbox-caption');
  const visibleCards=()=>projectCards.filter(card=>!card.hidden);
  let currentIndex=0,lastFocused=null;
  function showProject(index){
    const cards=visibleCards();
    if(!cards.length)return;
    currentIndex=(index+cards.length)%cards.length;
    const image=cards[currentIndex].querySelector('img');
    preview.src=image.currentSrc||image.src;
    preview.alt=image.alt;
    caption.textContent=(currentIndex+1)+' / '+cards.length+' — '+image.alt;
  }
  function closePreview(){
    lightbox.hidden=true;
    document.body.classList.remove('lightbox-open');
    if(lastFocused)lastFocused.focus();
  }
  projectCards.forEach(card=>card.addEventListener('click',()=>{
    lastFocused=card;
    showProject(visibleCards().indexOf(card));
    lightbox.hidden=false;
    document.body.classList.add('lightbox-open');
    lightbox.querySelector('.lightbox-close').focus();
  }));
  lightbox.querySelector('.lightbox-close').addEventListener('click',closePreview);
  lightbox.querySelector('.lightbox-prev').addEventListener('click',()=>showProject(currentIndex-1));
  lightbox.querySelector('.lightbox-next').addEventListener('click',()=>showProject(currentIndex+1));
  lightbox.addEventListener('click',event=>{if(event.target===lightbox)closePreview()});
  document.addEventListener('keydown',event=>{
    if(lightbox.hidden){
      if(event.key==='Escape'&&nav&&nav.classList.contains('is-open')){
        menuButton.setAttribute('aria-expanded','false');
        menuButton.setAttribute('aria-label','Open navigation');
        nav.classList.remove('is-open');
        menuButton.focus();
      }
      return;
    }
    if(event.key==='Escape'){closePreview();return}
    if(event.key==='ArrowLeft'){showProject(currentIndex-1);return}
    if(event.key==='ArrowRight'){showProject(currentIndex+1);return}
    if(event.key==='Tab'){
      const focusable=[...lightbox.querySelectorAll('button:not([disabled])')];
      const first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
    }
  });

  const revealTargets=document.querySelectorAll('section .section-heading,section .panel,section .experience-grid,section .cards,section .portfolio-toolbar,section .gallery,section .skills-grid,section .contact-panel');
  if('IntersectionObserver'in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.body.classList.add('reveal-ready');
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}
      });
    },{threshold:.12});
    revealTargets.forEach(target=>{target.classList.add('reveal');observer.observe(target)});
  }
});