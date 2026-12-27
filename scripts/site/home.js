// The overview of elements used to be the first page: links to a search, a group or its status list lead on to it.
if (/[?&](q|group|kind)=/.test(location.search) || /^#(g-.+|status)$/.test(location.hash)) location.replace(`elements.html${location.search}${location.hash}`);
