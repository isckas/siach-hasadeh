/* Visitor counts with Cloudflare Web Analytics: no cookies and no personal data, so no consent banner.
   The TV board (#display) is left out, since it would count all day, and so are the github.io copy and local tests. */
(function(){
  var TOKEN='4e445b30b18f46c4a8d37e144b7ea81f';  /* the public site code from Cloudflare Web Analytics (not a secret: it only labels the counts) */
  if(location.hostname!=='siachhasadeh.org'||/^#display/.test(location.hash||''))return;  /* only the main address counts; never the TV */
  try{if(localStorage.getItem('shul-admin'))return;}catch(e){}  /* nor the admins' own browsers */
  var s=document.createElement('script');s.defer=true;s.src='https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon',JSON.stringify({token:TOKEN}));document.head.appendChild(s);
})();
