// Inside a preview iframe: tells the frame its height, so the page around it never scrolls twice.
const frame = window.frameElement;
if (frame) {
  const fit = () => { frame.style.height = `${Math.ceil(document.documentElement.scrollHeight)}px`; };
  new ResizeObserver(fit).observe(document.body);
  fit();
}
