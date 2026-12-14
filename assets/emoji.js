/* Windows has no flag emoji, so only there load Noto Color Emoji and add it to the font stacks. */
(function(){if(!/Windows/i.test(navigator.userAgent))return;var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&display=swap';document.head.appendChild(l);document.documentElement.classList.add('win');})();
