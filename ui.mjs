import { CACHE, PUBLIC_GUIDE } from './policy.mjs';
import { savePublicGuide } from './public-guide.mjs';
import { readSeasonal, writeSeasonal, applySeasonal } from './seasonal.mjs';

const $ = id => document.getElementById(id);
const installStatus = $('installation-status');
const offlineStatus = $('install-status');
const installButton = $('install-app');
const installHelp = $('install-help');
const installDescription = $('install-description');
const shortcutHelp = $('shortcut-help');
const browserDescription = installDescription.textContent;
const standalone = window.matchMedia('(display-mode: standalone)');
const isStandalone = () => standalone.matches || navigator.standalone === true;
let installPrompt;
let installedDuringVisit = false;

function renderInstallState() {
  const usingApp = isStandalone();
  const installed = usingApp || installedDuringVisit;
  if (installed) installPrompt = undefined;
  installButton.hidden = !installPrompt;
  installHelp.hidden = installed;
  shortcutHelp.hidden = !installed;

  if (usingApp) {
    installDescription.textContent = 'أنت تستخدم التطبيق المثبّت.';
    installStatus.textContent = '';
  } else if (installedDuringVisit) {
    installDescription.textContent = 'افتح التطبيق من الشاشة الرئيسية أو قائمة التطبيقات.';
  } else {
    installDescription.textContent = browserDescription;
  }
}

renderInstallState();
standalone.addEventListener('change', renderInstallState);
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  if (isStandalone() || installedDuringVisit) return;
  installPrompt = event;
  renderInstallState();
});
window.addEventListener('appinstalled', () => {
  installedDuringVisit = true;
  if (!isStandalone()) installStatus.textContent = 'تم تثبيت التطبيق.';
  renderInstallState();
});

installButton.addEventListener('click', async () => {
  if (!installPrompt) return;
  const prompt = installPrompt;
  installPrompt = undefined;
  renderInstallState();
  try {
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (!isStandalone() && !installedDuringVisit) {
      installStatus.textContent = outcome === 'accepted'
        ? 'تم قبول طلب التثبيت.'
        : 'يمكنك تثبيت التطبيق لاحقًا من قائمة المتصفح.';
    }
  } catch {
    if (!isStandalone() && !installedDuringVisit) {
      installStatus.textContent = 'استخدم قائمة المتصفح لتثبيت التطبيق.';
    }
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
const readiness = $('offline-readiness');
const workerUrl = new URL('/experience/sw.mjs', location.origin).href;
const supportsOffline = 'serviceWorker' in navigator && 'caches' in window;
let saveInProgress = false;
let statusRevision = 0;

async function guideIsReady() {
  const registration = await navigator.serviceWorker.getRegistration('/');
  if (registration?.active?.scriptURL !== workerUrl) return false;
  return Boolean(await caches.match(PUBLIC_GUIDE, { cacheName: CACHE }));
}

function reportGuideState(ready) {
  readiness.dataset.ready = String(ready);
  readiness.textContent = ready ? 'الدليل محفوظ على هذا الجهاز.' : 'الدليل غير محفوظ على هذا الجهاز.';
  prepareButton.textContent = ready ? 'تحديث الدليل المحفوظ' : 'تجهيز الدليل دون اتصال';
}

async function checkGuide() {
  if (saveInProgress) return;
  const revision = ++statusRevision;
  try {
    const ready = await guideIsReady();
    if (revision === statusRevision) reportGuideState(ready);
  } catch {
    if (revision === statusRevision) readiness.textContent = 'تعذّر التحقق من النسخة المحفوظة.';
  }
}

if (supportsOffline) {
  void checkGuide();
  window.addEventListener('pageshow', checkGuide);
} else {
  readiness.textContent = 'هذا المتصفح لا يدعم حفظ الدليل دون اتصال.';
  prepareButton.disabled = true;
}

prepareButton.addEventListener('click', async () => {
  saveInProgress = true;
  ++statusRevision;
  prepareButton.disabled = true;
  offlineStatus.textContent = 'جارٍ تجهيز دليل التدريب العام…';
  try {
    const registration = await navigator.serviceWorker.register(workerUrl, {
      scope: '/', type: 'module', updateViaCache: 'none',
    });
    if (registration.active?.scriptURL === workerUrl) {
      await savePublicGuide(location.origin);
    } else {
      await waitForActivation(registration.installing || registration.waiting);
    }
    if (!await guideIsReady()) throw new Error('Offline guide unavailable');
    reportGuideState(true);
    offlineStatus.textContent = 'تم تجهيز الدليل العام. يمكنك فتحه دون اتصال من هذا المتصفح.';
  } catch {
    const ready = await guideIsReady().catch(() => false);
    reportGuideState(ready);
    offlineStatus.textContent = ready
      ? 'تعذّر تحديث الدليل. ما زالت النسخة المحفوظة متاحة.'
      : 'تعذّر تجهيز الدليل. تحقّق من اتصالك وحاول مجددًا.';
  } finally {
    saveInProgress = false;
    prepareButton.disabled = false;
  }
});

const toggle=$('seasonal-toggle');toggle.checked=readSeasonal();
toggle.addEventListener('change',()=>{const ok=writeSeasonal(toggle.checked);applySeasonal();$('season-status').textContent=ok?'حُفظ التفضيل على هذا الجهاز.':'تعذّر حفظ التفضيل.';});
$('preview-season').addEventListener('change',e=>{const v=e.target.value;applySeasonal(v==='auto'?undefined:v);$('season-status').textContent='معاينة مؤقتة فقط؛ لا تغيّر أيقونة التطبيق المثبّت.';});
const hints=Object.freeze({start:'ابدأ بتحديد نطاق التحقيق، واجمع الأدلة المرتبطة بالتوقيت والمصدر والحساب.',error:'قارن السجل بالأدلة المستقلة. افصل بين ما شوهد فعلًا وما تستنتجه، ولا تتصل بأي عنوان من قضية تدريبية.',evidence:'دوّن مصدر الدليل والتوقيت والحدث والاستنتاج وحدود الثقة. أزل البيانات الشخصية.'});
for(const b of document.querySelectorAll('[data-hint]'))b.addEventListener('click',()=>{$('hint-answer').textContent=hints[b.dataset.hint]||'';});
