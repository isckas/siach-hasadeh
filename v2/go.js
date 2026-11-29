/* v2 is retired. Its address opens the website at the root (or the admin page, for #manage links). */
(function(){var h=location.hash||'';location.replace(/^#manage(\/|$)/.test(h)?'../admin/'+h:'../'+h);})();
