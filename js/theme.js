/* runs in <head>: apply theme before paint (no flash); the preloader shows on every page load */
(function(){var h=document.documentElement,t=localStorage.getItem('lp-theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');h.dataset.theme=t;h.classList.remove('no-js');if(matchMedia('(pointer: coarse)').matches)h.classList.add('touch');
/* refresh starts at the top so effects play in order; Back/Forward keeps your place */
try{var n=performance.getEntriesByType('navigation')[0];if(n&&n.type==='reload'&&!location.hash){history.scrollRestoration='manual';scrollTo(0,0);}else{history.scrollRestoration='auto';}}catch(e){}})();
