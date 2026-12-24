/* Runs in the head before anything is drawn, so that a dark page never flashes white. */
export const THEME_SCRIPT = "(function(){var t;try{t=localStorage.getItem('rentapp.theme')}catch(e){}if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t})()";
