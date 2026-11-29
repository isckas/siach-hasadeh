/* The website and the TV board live at the root address (the TV at #display). Admin links (#manage, #manage/<section>) open the admin page. */
(function(){var h=location.hash||'';if(/^#manage(\/|$)/.test(h))location.replace('admin/'+h);})();
