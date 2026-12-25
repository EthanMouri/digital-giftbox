const icons={
 'zoom-in':'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M7.5 10.5h6m-3-3v6"/>',
 'zoom-out':'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M7.5 10.5h6"/>',
 gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13"/><path d="M12 8C8 8 5 7 5 4.8A2.5 2.5 0 0 1 7.5 2.5C10 2.5 12 8 12 8Zm0 0c4 0 7-1 7-3.2a2.5 2.5 0 0 0-2.5-2.3C14 2.5 12 8 12 8Z"/>',
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 rotate:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 9a8 8 0 0 1 14-2l1 5M4 12l1 5a8 8 0 0 0 14-2"/>',
 tear:'<path d="M4 4h16v16H4zM12 4l-3 5 5 4-3 7"/>',
 reset:'<path d="M4 9a8 8 0 1 1 1.4 9.1M4 4v5h5"/>',
 sound:'<path d="m11 5-6 4H2v6h3l6 4zM15 9a5 5 0 0 1 0 6M18 6a9 9 0 0 1 0 12"/>',
 mute:'<path d="m11 5-6 4H2v6h3l6 4zM15 9l6 6m0-6-6 6"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
 palette:'<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.6-3.2 2 2 0 0 1 1.6-3.2H19a3 3 0 0 0 2.2-2.8A9 9 0 0 0 12 3Z"/><circle cx="7" cy="10" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="17" cy="10" r="1"/><circle cx="8" cy="15" r="1"/>',
 upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
 send:'<path d="m3 3 18 9-18 9 4-9-4-9zm4 9h14"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 sparkle:'<path d="m12 2 2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3L12 2Z"/>',
 download:'<path d="M12 4v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
 external:'<path d="M14 4h6v6m0-6-9 9M10 4H4v16h16v-6"/>'
};
export function icon(name){return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+(icons[name]||icons.gift)+'</svg>'}
export function installIcons(){document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon))}
