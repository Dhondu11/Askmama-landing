/* Store buttons: the app is not in the stores yet, so show a friendly note instead of a dead link. */
(function(){
  var t=null,timer;
  function toast(store){
    if(!t){t=document.createElement('div');t.className='st-toast';t.setAttribute('role','status');document.body.appendChild(t);}
    t.textContent='';
    var b=document.createElement('b');b.textContent='Coming soon to '+store+' 🐾';t.appendChild(b);
    var s=document.createElement('span');s.textContent='Miso is still packing. Try the live demo in the meantime!';t.appendChild(s);
    var a=document.createElement('a');a.href='#demo';a.textContent='Open the demo →';a.addEventListener('click',function(){t.classList.remove('show');});t.appendChild(a);
    t.classList.add('show');clearTimeout(timer);timer=setTimeout(function(){t.classList.remove('show');},4500);
  }
  document.querySelectorAll('[data-store]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();toast(b.getAttribute('data-store'));});});
})();
