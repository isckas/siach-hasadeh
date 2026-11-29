/* The v3 address is kept for old links and the TVs' first setup. Everything now lives at the root address; #manage links open the admin page. */
(function(){var h=location.hash||'';location.replace(/^#manage(\/|$)/.test(h)?'../admin/'+h:'../'+h);})();
