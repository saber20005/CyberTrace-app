import { CACHE, PUBLIC_GUIDE } from './policy.mjs';
import { readSeasonal, writeSeasonal, applySeasonal } from './seasonal.mjs';

const $ = id => document.getElementById(id);
const installStatus = $('installation-status');
const offlineStatus = $('install-status');
const installButton = $('install-app');
const installHelp = $('install-help');
const standalone = window.matchMedia('(display-mode: standalone)');
const isStandalone = () => standalone.matches || navigator.standalone === true;
let installPrompt;

function showInstalled() {
  installPrompt = undefined;
  installButton.hidden = true;
  installHelp.hidden = true;
  $('install-description').textContent = 'أنت تستخدم التطبيق المثبّت.';
  installStatus.textContent = '';
}

if (isStandalone()) showInstalled();
standalone.addEventListener('change', () => {
  if (isStandalone()) showInstalled();
});
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  if (isStandalone()) return;
  installPrompt = event;
  installButton.hidden = false;
});
window.addEventListener('appinstalled', showInstalled);

installButton.addEventListener('click', async () => {
  if (!installPrompt) return;
  const prompt = installPrompt;
  installPrompt = undefined;
  installButton.hidden = true;
  try {
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (!installHelp.hidden) {
      installStatus.textContent = outcome === 'accepted'
        ? 'تم قبول طلب التثبيت.'
        : 'يمكنك تثبيت التطبيق لاحقًا من قائمة المتصفح.';
    }
  } catch {
    installStatus.textContent = 'استخدم قائمة المتصفح لتثبيت التطبيق.';
  }
});

function waitForActivation(worker) {
  if (!worker) return Promise.reject(new Error('No service worker'));
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => finish(new Error('Activation timed out')), 15000);
    function finish(error) {
      clearTimeout(timer);
      worker.removeEventListener('statechange', check);
      if (error) reject(error);
      else resolve();
    }
    function check() {
      if (worker.state === 'activated') finish();
      if (worker.state === 'redundant') finish(new Error('Activation failed'));
    }
    worker.addEventListener('statechange', check);
    check();
  });
}

const prepareButton = $('prepare-offline');
prepareButton.addEventListener('click', async () => {
  prepareButton.disabled = true;
  offlineStatus.textContent = 'جارٍ تجهيز دليل التدريب العام…';
  try {
    if (!('serviceWorker' in navigator) || !('caches' in window)) {
      offlineStatus.textContent = 'هذا المتصفح لا يدعم تجهيز الدليل دون اتصال.';
      return;
    }
    const registration = await navigator.serviceWorker.register('/experience/sw.mjs', {
      scope: '/', type: 'module', updateViaCache: 'none',
    });
    if (!registration.active) await waitForActivation(registration.installing || registration.waiting);
    const cachedGuide = await caches.match(PUBLIC_GUIDE, { cacheName: CACHE });
    if (!cachedGuide) throw new Error('Offline guide unavailable');
    offlineStatus.textContent = 'تم تجهيز الدليل العام. يمكنك فتحه دون اتصال من هذا المتصفح.';
  } catch {
    offlineStatus.textContent = 'تعذّر تجهيز الدليل. تحقّق من اتصالك وحاول مجددًا.';
  } finally {
    prepareButton.disabled = false;
  }
});

const toggle=$('seasonal-toggle');toggle.checked=readSeasonal();
toggle.addEventListener('change',()=>{const ok=writeSeasonal(toggle.checked);applySeasonal();$('season-status').textContent=ok?'حُفظ التفضيل على هذا الجهاز.':'تعذّر حفظ التفضيل.';});
$('preview-season').addEventListener('change',e=>{const v=e.target.value;applySeasonal(v==='auto'?undefined:v);$('season-status').textContent='معاينة مؤقتة فقط؛ لا تغيّر أيقونة التطبيق المثبّت.';});
const hints=Object.freeze({start:'ابدأ بتحديد نطاق التحقيق، واجمع الأدلة المرتبطة بالتوقيت والمصدر والحساب.',error:'قارن السجل بالأدلة المستقلة. افصل بين ما شوهد فعلًا وما تستنتجه، ولا تتصل بأي عنوان من قضية تدريبية.',evidence:'دوّن مصدر الدليل والتوقيت والحدث والاستنتاج وحدود الثقة. أزل البيانات الشخصية.'});
for(const b of document.querySelectorAll('[data-hint]'))b.addEventListener('click',()=>{$('hint-answer').textContent=hints[b.dataset.hint]||'';});
