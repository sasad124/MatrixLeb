
(() => {
  const header=document.getElementById('site-header');
  const btn=document.querySelector('.menu-btn');
  const nav=document.getElementById('navlinks');
  const onScroll=()=>header&&header.classList.toggle('scrolled',window.scrollY>10);
  onScroll(); window.addEventListener('scroll',onScroll,{passive:true});
  if(btn&&nav){
    const close=()=>{btn.setAttribute('aria-expanded','false');nav.classList.remove('open');document.body.classList.remove('nav-open');};
    btn.addEventListener('click',()=>{const o=btn.getAttribute('aria-expanded')==='true'; o?close():(btn.setAttribute('aria-expanded','true'),nav.classList.add('open'),document.body.classList.add('nav-open'));});
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
    document.addEventListener('keydown',e=>{if(e.key==='Escape') close();});
    document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target)&&!btn.contains(e.target)) close();});
  }
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduce && 'IntersectionObserver' in window){
    const io=new IntersectionObserver((es)=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
    document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  } else { document.querySelectorAll('.reveal').forEach(el=>el.classList.add('in')); }
  document.querySelectorAll('[data-demo-form]').forEach(f=>{
    f.addEventListener('submit',e=>{
      e.preventDefault();
      const s=f.querySelector('.form-status');
      const req=[...f.querySelectorAll('[required]')];
      let ok=true;
      req.forEach(i=>{i.classList.remove('invalid'); if(!i.value.trim()){ok=false;i.classList.add('invalid');}});
      if(!ok){s.textContent='Please complete the required fields.';s.className='form-status err'; return;}
      s.textContent='Thanks! Your inquiry is ready. Connect this demo form to Formspree, Netlify Forms, or your backend to receive submissions.';
      s.className='form-status ok'; f.reset();
    });
  });
})();
