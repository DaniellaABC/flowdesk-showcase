'use strict';
window.addEventListener('hashchange',()=>{
 page=routePage(location.hash);
 draw();
 window.scrollTo(0,0)
});
draw();
