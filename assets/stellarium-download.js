Reveal.on('ready', () => {
  const { userAgent } = navigator;
  const isAndroid = /Android/.test(userAgent);
  const isIOS = /iPhone|iPad|iPod/.test(userAgent);
  if (!isAndroid && !isIOS) return;

  const download = document.getElementById('stellarium-download');
  const android = document.getElementById('stellarium-android');
  if (!download || !android) return;

  if (isAndroid) download.href = android.querySelector('a').href;
  download.textContent = 'Ladda ner Stellarium';
  android.hidden = true;
});
