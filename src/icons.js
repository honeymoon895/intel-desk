const paths={
 radar:'<circle cx="12" cy="12" r="9"/><path d="M16 8a6 6 0 1 0 2 5M14 10a3 3 0 1 0 1 3M12 12l8-8"/><circle cx="12" cy="12" r="1"/>',
 sliders:'<path d="M3 7h8m4 0h6M3 17h3m4 0h11"/><circle cx="13" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
 cpu:'<rect x="5" y="5" width="14" height="14" rx="3"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
 atom:'<ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(40 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-40 12 12)"/><circle cx="12" cy="12" r="1"/>',
 chart:'<path d="M3 3v18h18M6 15l5-5 3 3 6-7"/>',
 gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12m0-12C8 9 4 5 7 3c2-1 4 2 5 5Zm0 0c4 1 8-3 5-5-2-1-4 2-5 5Z"/>',
 bookmark:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 spark:'<path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2Z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 trophy:'<path d="M7 3h10v5a5 5 0 0 1-10 0Zm0 2H3v2a4 4 0 0 0 5 4m9-6h4v2a4 4 0 0 1-5 4m-4 2v5m-4 3h8m-6-3h4"/>',
 file:'<path d="M6 3h9l4 4v14H6zm8 0v5h5M9 12h6m-6 4h6"/>',
 check:'<path d="m5 12 4 4L19 6"/>', x:'<path d="m6 6 12 12M18 6 6 18"/>', refresh:'<path d="M4 10a8 8 0 0 1 14-4l2 3M20 4v5h-5m5 5a8 8 0 0 1-14 4l-2-3m0 5v-5h5"/>',
 link:'<path d="M10 13a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-2 2m3 5a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l2-2"/>'
};
function icon(name){return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+(paths[name]||'')+'</svg>'}
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
