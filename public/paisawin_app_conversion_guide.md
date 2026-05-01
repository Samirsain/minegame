
<h2 class="sr-only">PaisaWin ko Android App mein convert karne ki complete guide — PWA aur WebView APK dono approaches</h2>

<style>
:root { --gold: #c9a84c; }
* { box-sizing: border-box; }

.tabs { display: flex; gap: 8px; margin: 1rem 0 1.5rem; flex-wrap: wrap; }
.tab-btn {
  padding: 8px 20px; border-radius: 999px; border: 0.5px solid var(--color-border-secondary);
  background: var(--color-background-primary); color: var(--color-text-secondary);
  cursor: pointer; font-size: 14px; font-weight: 500; transition: all 0.2s;
}
.tab-btn.active {
  background: var(--color-text-primary); color: var(--color-background-primary);
  border-color: var(--color-text-primary);
}

.tab-content { display: none; }
.tab-content.active { display: block; }

.step-card {
  border: 0.5px solid var(--color-border-tertiary);
  border-radius: var(--border-radius-lg);
  padding: 1.25rem;
  margin-bottom: 1rem;
  background: var(--color-background-primary);
}
.step-header {
  display: flex; align-items: center; gap: 12px; margin-bottom: 12px; cursor: pointer;
}
.step-num {
  width: 32px; height: 32px; border-radius: 50%;
  background: var(--color-text-primary); color: var(--color-background-primary);
  display: flex; align-items: center; justify-content: center;
  font-size: 13px; font-weight: 500; flex-shrink: 0;
}
.step-title { font-weight: 500; font-size: 15px; }
.step-badge {
  margin-left: auto; font-size: 11px; padding: 3px 10px;
  border-radius: 999px; font-weight: 500;
}
.badge-easy { background: var(--color-background-success); color: var(--color-text-success); }
.badge-med { background: var(--color-background-warning); color: var(--color-text-warning); }

.code-block {
  background: var(--color-background-secondary);
  border-radius: var(--border-radius-md);
  padding: 1rem; margin: 10px 0;
  font-family: var(--font-mono); font-size: 12px;
  color: var(--color-text-primary);
  white-space: pre-wrap; word-break: break-all;
  border: 0.5px solid var(--color-border-tertiary);
  position: relative;
}
.copy-btn {
  position: absolute; top: 8px; right: 8px;
  padding: 4px 10px; font-size: 11px; border-radius: var(--border-radius-md);
  border: 0.5px solid var(--color-border-secondary);
  background: var(--color-background-primary); color: var(--color-text-secondary);
  cursor: pointer;
}
.copy-btn:hover { background: var(--color-background-secondary); }

.info-box {
  border-left: 3px solid var(--color-border-info);
  background: var(--color-background-info);
  border-radius: 0 var(--border-radius-md) var(--border-radius-md) 0;
  padding: 10px 14px; margin: 10px 0;
  font-size: 13px; color: var(--color-text-info);
}
.warn-box {
  border-left: 3px solid var(--color-border-warning);
  background: var(--color-background-warning);
  border-radius: 0 var(--border-radius-md) var(--border-radius-md) 0;
  padding: 10px 14px; margin: 10px 0;
  font-size: 13px; color: var(--color-text-warning);
}

.checklist { list-style: none; padding: 0; margin: 10px 0; }
.checklist li {
  padding: 6px 0; font-size: 13px; color: var(--color-text-secondary);
  border-bottom: 0.5px solid var(--color-border-tertiary);
  display: flex; align-items: flex-start; gap: 8px;
}
.checklist li:last-child { border-bottom: none; }
.check-icon { color: var(--color-text-success); font-size: 14px; flex-shrink: 0; margin-top: 1px; }

.method-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 1.5rem;
}
.method-card {
  border-radius: var(--border-radius-lg); padding: 1.25rem;
  border: 2px solid transparent; cursor: pointer; transition: all 0.2s;
  background: var(--color-background-primary);
  border-color: var(--color-border-tertiary);
}
.method-card:hover { border-color: var(--color-border-secondary); }
.method-card.selected { border-color: var(--color-text-primary); }
.method-title { font-weight: 500; font-size: 15px; margin-bottom: 6px; }
.method-desc { font-size: 12px; color: var(--color-text-secondary); line-height: 1.5; }
.recommend-tag {
  display: inline-block; font-size: 11px; padding: 2px 8px;
  border-radius: 999px; margin-bottom: 8px;
  background: var(--color-background-success); color: var(--color-text-success);
}

.step-body { font-size: 13px; color: var(--color-text-secondary); line-height: 1.6; }
.step-body strong { color: var(--color-text-primary); font-weight: 500; }

.toggle-icon { margin-left: auto; font-size: 12px; color: var(--color-text-tertiary); }
.collapsible { overflow: hidden; }

.progress-bar {
  height: 4px; background: var(--color-background-secondary);
  border-radius: 99px; margin-bottom: 1.5rem; overflow: hidden;
}
.progress-fill {
  height: 100%; background: var(--color-text-primary);
  border-radius: 99px; transition: width 0.4s ease;
}

.tool-link {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 14px; border-radius: var(--border-radius-md);
  border: 0.5px solid var(--color-border-secondary);
  font-size: 13px; color: var(--color-text-secondary);
  text-decoration: none; cursor: pointer;
  background: var(--color-background-primary);
  margin: 4px 4px 4px 0;
}
.tool-link:hover { background: var(--color-background-secondary); }
</style>

<div style="padding: 0.5rem 0 1.5rem;">
  <p style="font-size: 13px; color: var(--color-text-secondary); margin: 0 0 1rem;">Apni website ko Android app mein convert karne ke 2 best tarike. Pehle method choose karo:</p>

  <div class="method-grid">
    <div class="method-card selected" id="pwa-card" onclick="selectMethod('pwa')">
      <div class="recommend-tag">Recommended</div>
      <div class="method-title">PWA (Install via Browser)</div>
      <div class="method-desc">Website ko directly installable app banao. Play Store ki zaroorat nahi. Sabse fast — aaj hi live.</div>
    </div>
    <div class="method-card" id="apk-card" onclick="selectMethod('apk')">
      <div class="method-title">WebView APK</div>
      <div class="method-desc">Proper .apk file banao jo users download karein. Android Studio ya GoNative se. Full app feel.</div>
    </div>
  </div>

  <div class="tabs">
    <button class="tab-btn active" onclick="switchTab('pwa-steps', this)">PWA Steps</button>
    <button class="tab-btn" onclick="switchTab('apk-steps', this)">APK Steps</button>
    <button class="tab-btn" onclick="switchTab('checklist-tab', this)">Final Checklist</button>
  </div>

  <!-- PWA TAB -->
  <div class="tab-content active" id="pwa-steps">
    <div class="info-box">PWA = Progressive Web App. User browser mein "Install App" button dekhega aur seedha home screen pe install ho jaayega — bilkul real app jaisa.</div>

    <div class="progress-bar"><div class="progress-fill" style="width: 0%" id="pwa-progress"></div></div>

    <!-- Step 1 -->
    <div class="step-card" id="s1">
      <div class="step-header" onclick="toggleStep('s1')">
        <div class="step-num">1</div>
        <div class="step-title">manifest.json banao</div>
        <span class="step-badge badge-easy">Easy</span>
        <span class="toggle-icon" id="s1-icon">▼</span>
      </div>
      <div class="collapsible" id="s1-body">
        <div class="step-body">
          Public folder mein <strong>/public/manifest.json</strong> file banao aur yeh content daalo:
        </div>
        <div class="code-block" id="c1"><button class="copy-btn" onclick="copyCode('c1')">Copy</button>{
  "name": "PaisaWin — Win Real Cash",
  "short_name": "PaisaWin",
  "description": "Roz khelo, roz jeeto. Instant Paytm withdrawal.",
  "start_url": "/",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#0a0a0a",
  "theme_color": "#f5a623",
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ],
  "screenshots": [
    {
      "src": "/screenshots/screen1.png",
      "sizes": "390x844",
      "type": "image/png",
      "form_factor": "narrow"
    }
  ]
}</div>
        <div class="info-box">Icons banane ke liye: <strong>realfavicongenerator.net</strong> ya <strong>maskable.app</strong> pe jao — ek image upload karo, sab sizes auto generate.</div>
      </div>
    </div>

    <!-- Step 2 -->
    <div class="step-card" id="s2">
      <div class="step-header" onclick="toggleStep('s2')">
        <div class="step-num">2</div>
        <div class="step-title">manifest link HTML mein add karo</div>
        <span class="step-badge badge-easy">Easy</span>
        <span class="toggle-icon" id="s2-icon">▼</span>
      </div>
      <div class="collapsible" id="s2-body" style="display:none">
        <div class="step-body">Apne <strong>index.html</strong> ya Next.js mein <strong>_document.tsx / layout.tsx</strong> ke &lt;head&gt; mein add karo:</div>
        <div class="code-block" id="c2"><button class="copy-btn" onclick="copyCode('c2')"><!-- HTML mein -->
&lt;link rel="manifest" href="/manifest.json" /&gt;
&lt;meta name="theme-color" content="#f5a623" /&gt;
&lt;meta name="mobile-web-app-capable" content="yes" /&gt;
&lt;meta name="apple-mobile-web-app-capable" content="yes" /&gt;
&lt;meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" /&gt;
&lt;meta name="apple-mobile-web-app-title" content="PaisaWin" /&gt;
&lt;link rel="apple-touch-icon" href="/icons/icon-192.png" /&gt;</div>
        <div class="info-box">Next.js use kar rahe ho? <strong>app/layout.tsx</strong> mein metadata object mein add karo.</div>
      </div>
    </div>

    <!-- Step 3 -->
    <div class="step-card" id="s3">
      <div class="step-header" onclick="toggleStep('s3')">
        <div class="step-num">3</div>
        <div class="step-title">Service Worker add karo (Offline + Speed)</div>
        <span class="step-badge badge-med">Medium</span>
        <span class="toggle-icon" id="s3-icon">▼</span>
      </div>
      <div class="collapsible" id="s3-body" style="display:none">
        <div class="step-body"><strong>/public/sw.js</strong> file banao:</div>
        <div class="code-block" id="c3"><button class="copy-btn" onclick="copyCode('c3')">const CACHE = 'paisawin-v1';
const ASSETS = ['/', '/register', '/manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS))
  );
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => {
      return cached || fetch(e.request);
    })
  );
});</div>
        <div class="step-body" style="margin-top:10px">Phir apne main JS file ya <strong>_document.tsx</strong> mein register karo:</div>
        <div class="code-block" id="c3b"><button class="copy-btn" onclick="copyCode('c3b')">// layout.tsx ya _app.tsx mein
useEffect(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js');
  }
}, []);</div>
      </div>
    </div>

    <!-- Step 4 -->
    <div class="step-card" id="s4">
      <div class="step-header" onclick="toggleStep('s4')">
        <div class="step-num">4</div>
        <div class="step-title">"Install App" Button lagao website pe</div>
        <span class="step-badge badge-easy">Easy</span>
        <span class="toggle-icon" id="s4-icon">▼</span>
      </div>
      <div class="collapsible" id="s4-body" style="display:none">
        <div class="step-body">Ye button mobile users ko dikhega jab woh site visit karein:</div>
        <div class="code-block" id="c4"><button class="copy-btn" onclick="copyCode('c4')">// React Component
const [installPrompt, setInstallPrompt] = useState(null);

useEffect(() => {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    setInstallPrompt(e);
  });
}, []);

const handleInstall = async () => {
  if (!installPrompt) return;
  const result = await installPrompt.prompt();
  if (result.outcome === 'accepted') {
    setInstallPrompt(null);
  }
};

// JSX
{installPrompt && (
  &lt;button onClick={handleInstall} className="install-btn"&gt;
    📲 App Install Karo — FREE
  &lt;/button&gt;
)}</div>
      </div>
    </div>

    <!-- Step 5 -->
    <div class="step-card" id="s5">
      <div class="step-header" onclick="toggleStep('s5')">
        <div class="step-num">5</div>
        <div class="step-title">Test karo & Deploy karo</div>
        <span class="step-badge badge-easy">Easy</span>
        <span class="toggle-icon" id="s5-icon">▼</span>
      </div>
      <div class="collapsible" id="s5-body" style="display:none">
        <div class="step-body"><strong>Chrome DevTools pe test karo:</strong></div>
        <ul class="checklist">
          <li><span class="check-icon">✓</span> Chrome open karo → F12 → Application tab</li>
          <li><span class="check-icon">✓</span> Manifest section check karo — errors nahi hone chahiye</li>
          <li><span class="check-icon">✓</span> Service Workers section mein "activated and running" dikhna chahiye</li>
          <li><span class="check-icon">✓</span> Lighthouse audit chalao — PWA score 90+ aana chahiye</li>
        </ul>
        <div class="warn-box">PWA sirf <strong>HTTPS</strong> pe kaam karta hai. Vercel pe already HTTPS hai — koi issue nahi.</div>
        <div class="step-body" style="margin-top:10px">Deploy ke baad apne Android phone mein Chrome se site open karo — neeche "Add to Home Screen" prompt aayega automatically.</div>
      </div>
    </div>
  </div>

  <!-- APK TAB -->
  <div class="tab-content" id="apk-steps">
    <div class="info-box">WebView APK = Ek Android shell jiske andar aapki website load hoti hai. Users APK download karke install kar sakte hain — Play Store ki zaroorat nahi.</div>

    <div style="margin-bottom: 1.25rem;">
      <p style="font-size: 13px; color: var(--color-text-secondary); margin: 0 0 8px;">Tool choose karo:</p>
      <div style="display:flex; gap: 8px; flex-wrap: wrap;">
        <a class="tool-link" onclick="showTool('gonative')">GoNative.io (No-code) ↗</a>
        <a class="tool-link" onclick="showTool('studio')">Android Studio (Manual) ↗</a>
        <a class="tool-link" onclick="showTool('appmaker')">AppMaker.xyz (Free) ↗</a>
      </div>
    </div>

    <div id="gonative-info" class="step-card">
      <div class="step-header">
        <div class="step-num" style="background:var(--color-background-info);color:var(--color-text-info)">G</div>
        <div class="step-title">GoNative.io — Sabse Easy APK</div>
        <span class="step-badge badge-easy">No-Code</span>
      </div>
      <ul class="checklist">
        <li><span class="check-icon">1</span> gonative.io pe jao → "Start Building" click karo</li>
        <li><span class="check-icon">2</span> URL daalo: <strong>https://www.paisawin.online</strong></li>
        <li><span class="check-icon">3</span> App name: PaisaWin, Icon upload karo</li>
        <li><span class="check-icon">4</span> Android select karo → Build APK click karo</li>
        <li><span class="check-icon">5</span> Email pe APK milega — 5-10 minute mein</li>
      </ul>
      <div class="warn-box">GoNative free plan mein "GoNative" watermark aata hai. Remove karne ke liye $49/month plan lena hoga.</div>
    </div>

    <div id="studio-info" class="step-card">
      <div class="step-header">
        <div class="step-num" style="background:var(--color-background-success);color:var(--color-text-success)">A</div>
        <div class="step-title">Android Studio — Manual APK (100% Free, No Watermark)</div>
        <span class="step-badge badge-med">Technical</span>
      </div>
      <div class="step-body" style="margin-bottom:10px"><strong>Step 1:</strong> Android Studio install karo (free): developer.android.com/studio</div>
      <div class="step-body"><strong>Step 2:</strong> New Project → Empty Activity → Ye code daalo:</div>
      <div class="code-block" id="c5"><button class="copy-btn" onclick="copyCode('c5')">// MainActivity.java
import android.webkit.*;
import android.os.Bundle;
import androidx.appcompat.app.AppCompatActivity;

public class MainActivity extends AppCompatActivity {
  WebView webView;

  @Override
  protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    setContentView(R.layout.activity_main);

    webView = findViewById(R.id.webview);
    WebSettings settings = webView.getSettings();
    settings.setJavaScriptEnabled(true);
    settings.setDomStorageEnabled(true);
    settings.setLoadWithOverviewMode(true);
    settings.setUseWideViewPort(true);
    settings.setCacheMode(WebSettings.LOAD_DEFAULT);

    webView.setWebViewClient(new WebViewClient());
    webView.loadUrl("https://www.paisawin.online");
  }

  @Override
  public void onBackPressed() {
    if (webView.canGoBack()) webView.goBack();
    else super.onBackPressed();
  }
}</div>
      <div class="code-block" id="c6"><button class="copy-btn" onclick="copyCode('c6')"><!-- activity_main.xml -->
&lt;?xml version="1.0" encoding="utf-8"?&gt;
&lt;LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"&gt;
    &lt;WebView
        android:id="@+id/webview"
        android:layout_width="match_parent"
        android:layout_height="match_parent"/&gt;
&lt;/LinearLayout&gt;</div>
      <div class="code-block" id="c7"><button class="copy-btn" onclick="copyCode('c7')"><!-- AndroidManifest.xml mein add karo -->
&lt;uses-permission android:name="android.permission.INTERNET"/&gt;
&lt;uses-permission android:name="android.permission.ACCESS_NETWORK_STATE"/&gt;</div>
      <div class="step-body" style="margin-top:10px"><strong>Step 3:</strong> Build → Generate Signed APK → APK ready!</div>
      <div class="info-box">APK ko apni website pe upload karo aur "Download App" button lagao. Users directly install kar sakte hain.</div>
    </div>

    <div id="appmaker-info" style="display:none" class="step-card">
      <div class="step-header">
        <div class="step-num">M</div>
        <div class="step-title">AppMaker.xyz — Free Online APK Builder</div>
        <span class="step-badge badge-easy">Free</span>
      </div>
      <ul class="checklist">
        <li><span class="check-icon">1</span> appmaker.xyz ya appsgeyser.com pe jao</li>
        <li><span class="check-icon">2</span> WebSite type select karo</li>
        <li><span class="check-icon">3</span> paisawin.online URL daalo</li>
        <li><span class="check-icon">4</span> App details fill karo (name, icon, color)</li>
        <li><span class="check-icon">5</span> Create App → Download APK</li>
      </ul>
    </div>
  </div>

  <!-- CHECKLIST TAB -->
  <div class="tab-content" id="checklist-tab">
    <div class="step-card">
      <div class="step-title" style="margin-bottom: 12px;">PWA Launch Checklist</div>
      <ul class="checklist">
        <li><span class="check-icon">✓</span> manifest.json /public folder mein hai</li>
        <li><span class="check-icon">✓</span> 192x192 aur 512x512 icons hain</li>
        <li><span class="check-icon">✓</span> &lt;link rel="manifest"&gt; head mein add kiya</li>
        <li><span class="check-icon">✓</span> Service Worker register ho raha hai</li>
        <li><span class="check-icon">✓</span> Site HTTPS pe hai (Vercel = automatic)</li>
        <li><span class="check-icon">✓</span> Chrome DevTools → Application → no errors</li>
        <li><span class="check-icon">✓</span> Mobile se visit kiya — install prompt aaya</li>
        <li><span class="check-icon">✓</span> Lighthouse PWA score 90+</li>
      </ul>
    </div>
    <div class="step-card">
      <div class="step-title" style="margin-bottom: 12px;">APK Distribution Checklist</div>
      <ul class="checklist">
        <li><span class="check-icon">✓</span> APK build ho gayi (signed)</li>
        <li><span class="check-icon">✓</span> APK website pe upload ki (ya Google Drive pe)</li>
        <li><span class="check-icon">✓</span> "Download App" button homepage pe lagaya</li>
        <li><span class="check-icon">✓</span> Install instructions page banaya (allow unknown sources)</li>
        <li><span class="check-icon">✓</span> WhatsApp pe APK link share kiya users ko</li>
      </ul>
    </div>
    <div class="warn-box">APK install ke liye users ko phone settings mein "Unknown Sources / Install Unknown Apps" allow karna hoga. Ek simple instructions page zaroor banao.</div>
    <div style="margin-top: 1rem;">
      <button class="tool-link" onclick="sendPrompt('Mujhe PWA ke liye complete Next.js code chahiye paisawin.online ke liye — manifest, service worker, aur install button component sab ek saath do')">Next.js complete code chahiye ↗</button>
      <button class="tool-link" onclick="sendPrompt('Android Studio mein WebView APK banane ki step by step guide do screenshots ke saath')">APK step-by-step guide ↗</button>
    </div>
  </div>
</div>

<script>
function switchTab(id, btn) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  btn.classList.add('active');
}

function selectMethod(m) {
  document.querySelectorAll('.method-card').forEach(c => c.classList.remove('selected'));
  document.getElementById(m + '-card').classList.add('selected');
}

function toggleStep(id) {
  const body = document.getElementById(id + '-body');
  const icon = document.getElementById(id + '-icon');
  if (body.style.display === 'none') {
    body.style.display = 'block';
    icon.textContent = '▲';
  } else {
    body.style.display = 'none';
    icon.textContent = '▼';
  }
  updateProgress();
}

function updateProgress() {
  const steps = ['s1','s2','s3','s4','s5'];
  const open = steps.filter(s => document.getElementById(s+'-body')?.style.display !== 'none').length;
  document.getElementById('pwa-progress').style.width = (open/steps.length*100) + '%';
}

function showTool(t) {
  ['gonative-info','studio-info','appmaker-info'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
  const target = document.getElementById(t + '-info');
  if (target) target.style.display = 'block';
}

function copyCode(id) {
  const el = document.getElementById(id);
  const btn = el.querySelector('.copy-btn');
  const text = el.innerText.replace('Copy','').replace('Copied!','').trim();
  navigator.clipboard.writeText(text).then(() => {
    btn.textContent = 'Copied!';
    setTimeout(() => btn.textContent = 'Copy', 2000);
  });
}

document.getElementById('s1-body').style.display = 'block';
</script>
