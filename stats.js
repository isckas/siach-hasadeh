/* Visitor counts with Cloudflare Web Analytics: no cookies and no personal data, so no consent banner.
   The TV board (#display) is left out, since it would count all day. Nothing loads until the site token is set. */
(function(){
  var TOKEN='';
  if(!/^[0-9a-f]{32}$/.test(TOKEN)||/^#display/.test(location.hash||''))return;
  var s=document.createElement('script');s.defer=true;s.src='https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon',JSON.stringify({token:TOKEN}));document.head.appendChild(s);
})();
