(() => {
 'use strict';
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 const navigation=$('.ski-jump'),content=$('#ski-content');
 if(!navigation||!content)return;
 const panels=[...content.querySelectorAll('.ski-panel')];
 const tabs=[...navigation.querySelectorAll('[data-ski-tab]')].filter(tab=>panels.some(panel=>panel.id===tab.dataset.skiTab));
 if(!tabs.length)return;
 const runPage=document.body.classList.contains('run-page');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const normalizePanel=id=>runPage&&id==='fees'?'prices':id;
 const hasPanel=id=>tabs.some(tab=>tab.dataset.skiTab===id);
 const panelFromHash=()=>normalizePanel(location.hash.slice(1));
 let currentPanel;
 function syncLanguages(){
  $$('[data-language]').forEach(link=>{
   const url=new URL(link.href);
   url.hash=location.hash;
   if(!runPage)url.searchParams.delete('distance');
   link.href=url.href;
  });
 }
 function scrollToContent({force=false,behavior=reduced.matches?'instant':'smooth'}={}){
  const header=$('.header');
  const headerOffset=header&&getComputedStyle(header).position==='sticky'?header.getBoundingClientRect().height:0;
  const contentTop=content.getBoundingClientRect().top;
  // Keep the poster in view when the content already fits below the menu.
  if(force||contentTop>innerHeight*.62||contentTop<headerOffset){
   const top=contentTop+scrollY-headerOffset-navigation.getBoundingClientRect().height;
   window.scrollTo({top,behavior});
  }
 }
 function selectPanel(id,{writeHistory=false,focus=false,scroll=false}={}){
  currentPanel=hasPanel(id)?id:tabs[0].dataset.skiTab;
  tabs.forEach(tab=>{
   const active=tab.dataset.skiTab===currentPanel;
   tab.classList.toggle('is-active',active);tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;
  });
  panels.forEach(panel=>panel.hidden=panel.id!==currentPanel);
  if(writeHistory&&location.hash!==`#${currentPanel}`){
   const url=new URL(location.href);
   url.hash=currentPanel;
   if(!runPage)url.searchParams.delete('distance');
   history.pushState(null,'',url);
  }
  syncLanguages();
  if(scroll)scrollToContent({force:scroll==='start'});
  const activeTab=tabs.find(tab=>tab.dataset.skiTab===currentPanel);
  if(focus)activeTab.focus({preventScroll:true});
  const tabBounds=activeTab.getBoundingClientRect(),navBounds=navigation.getBoundingClientRect();
  if(tabBounds.left<navBounds.left||tabBounds.right>navBounds.right)navigation.scrollTo({left:activeTab.offsetLeft-navigation.clientWidth/2+activeTab.offsetWidth/2,behavior:reduced.matches?'instant':'smooth'});
 }
 navigation.setAttribute('role','tablist');
 tabs.forEach((tab,index)=>{
  tab.setAttribute('role','tab');tab.setAttribute('aria-controls',tab.dataset.skiTab);
  tab.addEventListener('click',event=>{event.preventDefault();selectPanel(tab.dataset.skiTab,{writeHistory:true,scroll:true});});
  tab.addEventListener('keydown',event=>{
   if(!['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;
   event.preventDefault();
   const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
   selectPanel(tabs[next].dataset.skiTab,{writeHistory:true,focus:true,scroll:true});
  });
 });
 panels.forEach(panel=>{panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',`ski-tab-${panel.id}`);panel.tabIndex=0;});
 document.body.classList.add('ski-tabs-ready');
 if(runPage){
  $$('a[data-panel-link]').forEach(link=>link.addEventListener('click',event=>{
   if(event.defaultPrevented||event.button!==0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
   if(link.target&&link.target!=='_self')return;
   const target=new URL(link.href);
   if(target.origin!==location.origin||target.pathname!==location.pathname)return;
   const panel=normalizePanel(link.dataset.panelLink||target.hash.slice(1));
   if(!hasPanel(panel))return;
   event.preventDefault();
   selectPanel(panel,{writeHistory:true,focus:true,scroll:'start'});
  }));
 }
 const onHistory=()=>{
  const panel=panelFromHash();
  if(runPage&&location.hash==='#fees'&&panel==='prices'&&hasPanel(panel)){
   const url=new URL(location.href);
   url.hash=panel;
   history.replaceState(history.state,'',url);
  }
  selectPanel(panel);
 };
 onHistory();
 addEventListener('popstate',onHistory);addEventListener('hashchange',onHistory);
 if(hasPanel(panelFromHash()))requestAnimationFrame(()=>{
  if(runPage)scrollToContent({force:true,behavior:'instant'});
  else content.scrollIntoView({block:'start'});
 });
 const mobileRegistration=$('.ski-mobile-register');
 const heroAction=$('.ski-hero-action');
 if(mobileRegistration&&heroAction&&'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>mobileRegistration.hidden=entries[0].isIntersecting,{threshold:0});
  observer.observe(heroAction);
 }
})();
