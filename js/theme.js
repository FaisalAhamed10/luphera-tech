/* runs in <head>: apply theme before paint (no flash); the preloader shows on every page load */
(function(){var h=document.documentElement,t=localStorage.getItem('lp-theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');h.dataset.theme=t;h.classList.remove('no-js');if('scrollRestoration' in history)history.scrollRestoration='manual';if(!location.hash)scrollTo(0,0);})();
