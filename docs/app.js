const dialog=document.querySelector('#panelDialog');
const content=document.querySelector('#dialogContent');
const toast=document.querySelector('#toast');
const STORAGE_KEYS={timer:'nasrobiV2Timer',history:'nasrobiV2Sessions',sensitivity:'nasrobiV2Sensitivity'};
let timerInterval=null, seconds=0, running=false, startedAt=null;
const readJSON=(key,fallback)=>{try{const value=localStorage.getItem(key);return value?JSON.parse(value):fallback}catch(e){return fallback}};
const writeJSON=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch(e){showToast('Penyimpanan browser tidak tersedia.');return false}};
let sessionHistory=readJSON(STORAGE_KEYS.history,[]);
function elapsedSeconds(){return running&&startedAt?seconds+Math.max(0,Math.floor((Date.now()-startedAt)/1000)):seconds}
function saveTimerState(){
  // Simpan waktu mulai absolut agar durasi tetap akurat setelah Safari ditangguhkan.
  writeJSON(STORAGE_KEYS.timer,{
    seconds: running ? seconds : elapsedSeconds(),
    running,
    startedAt: running ? startedAt : null,
    savedAt: Date.now()
  });
}
function restoreTimerState(){
  const state=readJSON(STORAGE_KEYS.timer,null);
  if(!state)return;
  seconds=Math.max(0,Number(state.seconds)||0);
  running=!!state.running;
  // Kompatibel dengan data V2: jika startedAt lama tidak ada, lanjutkan dari detik tersimpan.
  if(running && Number.isFinite(Number(state.startedAt)) && Number(state.startedAt)>0){
    startedAt=Number(state.startedAt);
  }else if(running){
    startedAt=Date.now();
  }else{
    startedAt=null;
  }
}
restoreTimerState();
const showToast=(msg)=>{toast.textContent=msg;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2200)};
const formatTime=(s)=>`${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
function openPanel(name){
  const panels={
    library:{eyebrow:'GAME LIBRARY',html:`<h2 class="tool-title">My Games</h2><p class="tool-copy">Pusat akses game favorit. Tombol di bawah membuka Free Fire jika aplikasi sudah terpasang dan iOS mengizinkan tautannya.</p><div class="mini-card"><b>ð¥ Free Fire</b><p>Battle royale Â· Garena</p><button class="action-button" id="openFF">BUKA FREE FIRE â</button></div><p class="tool-copy">Jika tombol tidak membuka game, jalankan Free Fire langsung dari Home Screen iPhone.</p>`},
    focus:{eyebrow:'GAMING ASSISTANT',html:`<h2 class="tool-title">Focus Mode</h2><p class="tool-copy">Persiapkan iPhone sebelum bermain. iOS tidak mengizinkan halaman web mengaktifkan Focus secara diam-diam.</p><div class="mini-card"><b>1. Aktifkan Fokus</b><p>Buka Settings â Focus â pilih Gaming atau Do Not Disturb.</p></div><div class="mini-card"><b>2. Atur kecerahan</b><p>Buka Control Center lalu sesuaikan brightness secara manual.</p></div><div class="mini-card"><b>3. Tutup aplikasi berat</b><p>Pastikan unduhan atau pembaruan besar tidak berjalan saat bermain.</p></div><button class="action-button" id="focusDone">SIAP BERMAIN</button>`},
    timer:{eyebrow:'SESSION TRACKER',html:`<h2 class="tool-title">Game Timer</h2><p class="tool-copy">Catat durasi sesi bermain. Timer dan riwayat disimpan di perangkat ini.</p><div class="timer-display" id="timerDisplay">00:00:00</div><div class="timer-actions"><button class="action-button" id="timerStart">MULAI</button><button class="action-button" id="timerReset">SELESAIKAN SESI</button></div><div class="mini-card"><b>RIWAYAT SESI</b><div id="timerHistory" class="timer-history"></div></div>`},
    nolag:{eyebrow:'GAMING STABILITY',html:`<h2 class="tool-title">No-Lag Assist</h2><p class="tool-copy">Checklist persiapan untuk membantu mengurangi gangguan yang bisa kamu kendalikan. Ini tidak bisa memaksa FPS Free Fire, mengubah performa CPU/GPU, atau menjamin bebas lag.</p><div class="mini-card"><b>SEBELUM BERMAIN</b><label class="check-row"><input type="checkbox"><span>Tutup unduhan dan pembaruan yang tidak diperlukan.</span></label><label class="check-row"><input type="checkbox"><span>Pastikan koneksi Wi-Fi atau seluler stabil; gunakan jaringan dengan ping paling konsisten.</span></label><label class="check-row"><input type="checkbox"><span>Matikan Low Power Mode jika ingin menghindari pembatasan performa tertentu.</span></label><label class="check-row"><input type="checkbox"><span>Turunkan kualitas grafis atau efek dalam pengaturan Free Fire bila frame terasa tidak stabil.</span></label><label class="check-row"><input type="checkbox"><span>Jangan bermain sambil mengisi daya jika perangkat terasa panas; beri jeda agar suhu turun.</span></label><label class="check-row"><input type="checkbox"><span>Aktifkan Focus / Jangan Ganggu untuk mengurangi notifikasi.</span></label></div><p class="tool-copy">Catatan: jangan gunakan aplikasi âboosterâ yang meminta profil konfigurasi atau akses tidak jelas. iOS tidak memberi web app akses untuk membersihkan RAM atau mengatur CPU/GPU.</p>`},
    fps:{eyebrow:'FRAME TEST',html:`<h2 class="tool-title">FPS Smoothness Test</h2><p class="tool-copy">Tes ini mengukur kelancaran animasi halaman NASROBI GAME SPACE saja. Angkanya bukan FPS Free Fire dan tidak membaca frame rate game lain.</p><div class="fps-stage"><div class="fps-orb"></div></div><div class="mini-card"><b id="fpsResult">Belum diuji</b><p id="fpsDetail">Tekan tombol untuk mengukur frame animasi pada halaman ini.</p></div><button class="action-button" id="runFps">MULAI TES 5 DETIK</button>`},
    sensitivity:{eyebrow:'FREE FIRE TOOLS',html:`<h2 class="tool-title">Sensitivity Notes</h2><p class="tool-copy">Simpan catatan sensitivitas yang ingin kamu uji. Nilai ini tidak mengubah setting Free Fire secara otomatis.</p><label class="tool-copy" for="sensGeneral">Lihat sekeliling</label><input class="field" id="sensGeneral" type="number" min="0" max="200" placeholder="Contoh: 180"><label class="tool-copy" for="sensRed">Red Dot</label><input class="field" id="sensRed" type="number" min="0" max="200" placeholder="Contoh: 170"><label class="tool-copy" for="sens2x">2x Scope</label><input class="field" id="sens2x" type="number" min="0" max="200" placeholder="Contoh: 160"><button class="action-button" id="saveSens">SIMPAN CATATAN</button>`},
    tools:{eyebrow:'TOOLS',html:`<h2 class="tool-title">Gaming Tools</h2><div class="mini-card"><b>Game Timer</b><p>Catat durasi sesi bermain.</p></div><div class="mini-card"><b>Focus Guide</b><p>Langkah singkat menyiapkan iPhone.</p></div><div class="mini-card"><b>Device Info</b><p>Safari membatasi akses ke sensor dan metrik sistem.</p></div>`},
    profile:{eyebrow:'PLAYER PROFILE',html:`<h2 class="tool-title">Player Profile</h2><p class="tool-copy">Profil lokal NASROBI GAME SPACE.</p><div class="mini-card"><b>PLAYER</b><p>NASROBI Â· iPhone Gaming Setup</p></div><div class="mini-card"><b>APP VERSION</b><p>V1.0 â Web Edition</p></div>`}
  };
  const p=panels[name]||panels.library;
  document.querySelector('#dialogEyebrow').textContent=p.eyebrow;content.innerHTML=p.html;dialog.showModal();
  if(name==='fps')document.querySelector('#runFps')?.addEventListener('click',async()=>{const result=document.querySelector('#fpsResult'),detail=document.querySelector('#fpsDetail'),btn=document.querySelector('#runFps');btn.disabled=true;btn.textContent='MENGUKUR...';result.textContent='Sedang mengukur';let frames=0;let start=0;const tick=(t)=>{if(!start)start=t;frames++;if(t-start<5000){requestAnimationFrame(tick)}else{const elapsed=(t-start)/1000;const avg=frames/elapsed;result.textContent=`${avg.toFixed(1)} FPS rata-rata`;detail.textContent='Hasil animasi halaman ini selama 5 detik. Bukan pengukuran FPS Free Fire.';btn.disabled=false;btn.textContent='ULANGI TES 5 DETIK'}};requestAnimationFrame(tick)});
  if(name==='timer')bindTimer();
  if(name==='library')document.querySelector('#openFF')?.addEventListener('click',()=>{window.location.href='freefire://';setTimeout(()=>showToast('Jika tidak terbuka, jalankan Free Fire dari Home Screen.'),700)});
  if(name==='focus')document.querySelector('#focusDone')?.addEventListener('click',()=>{dialog.close();showToast('Selamat bermain. Jaga waktu istirahat!')});
  if(name==='sensitivity'){
    const saved=readJSON(STORAGE_KEYS.sensitivity,null);
    if(saved){['sensGeneral','sensRed','sens2x'].forEach((id,i)=>{document.getElementById(id).value=saved[i]??''})}
    document.querySelector('#saveSens')?.addEventListener('click',()=>{const vals=['sensGeneral','sensRed','sens2x'].map(id=>document.getElementById(id).value.trim());if(vals.some(v=>v===''||!Number.isFinite(Number(v))||+v<0||+v>200)){showToast('Isi semua nilai antara 0â200.');return}if(writeJSON(STORAGE_KEYS.sensitivity,vals))showToast('Catatan sensitivitas tersimpan di perangkat.')});
  }
}
function renderTimer(){
 const display=document.querySelector('#timerDisplay');if(display)display.textContent=formatTime(elapsedSeconds());
 const start=document.querySelector('#timerStart');if(start)start.textContent=running?'JEDA':(seconds>0?'LANJUT':'MULAI');
 const history=document.querySelector('#timerHistory');
 if(history){if(!sessionHistory.length)history.innerHTML='<p class="tool-copy">Belum ada sesi yang diselesaikan.</p>';else history.innerHTML=sessionHistory.slice(0,5).map(item=>`<div class="history-row"><span>${new Date(item.endedAt).toLocaleString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</span><b>${formatTime(item.duration)}</b></div>`).join('');}
}
function stopTimerTicker(){if(timerInterval){clearInterval(timerInterval);timerInterval=null}}
function startTimerTicker(){stopTimerTicker();timerInterval=setInterval(()=>{renderTimer();saveTimerState()},500)}
function bindTimer(){
 renderTimer();if(running)startTimerTicker();
 document.querySelector('#timerStart').addEventListener('click',()=>{
  if(running){seconds=elapsedSeconds();running=false;startedAt=null;stopTimerTicker();saveTimerState();}
  else{running=true;startedAt=Date.now();saveTimerState();startTimerTicker();}
  renderTimer();
 });
 document.querySelector('#timerReset').addEventListener('click',()=>{
  const duration=elapsedSeconds();
  if(duration>0){sessionHistory.unshift({duration,endedAt:new Date().toISOString()});sessionHistory=sessionHistory.slice(0,30);writeJSON(STORAGE_KEYS.history,sessionHistory);showToast('Sesi selesai dan tersimpan.');}
  else showToast('Belum ada durasi sesi untuk disimpan.');
  stopTimerTicker();running=false;startedAt=null;seconds=0;saveTimerState();renderTimer();renderActivitySummary();
 });
}
document.addEventListener('visibilitychange',()=>{
  // iOS dapat menangguhkan halaman di background; hitung ulang dari timestamp saat kembali.
  if(document.hidden){
    saveTimerState();
  }else{
    if(running){
      renderTimer();
      saveTimerState();
      if(document.querySelector('#timerDisplay')) startTimerTicker();
    }
    renderActivitySummary();
  }
});
window.addEventListener('pagehide',saveTimerState);
window.addEventListener('pageshow',()=>{
  if(running){
    renderTimer();
    if(document.querySelector('#timerDisplay')) startTimerTicker();
  }
});
function renderActivitySummary(){const count=document.querySelector('#sessionCount'),last=document.querySelector('#lastSession');if(count)count.textContent=String(sessionHistory.length);if(last&&sessionHistory.length){const item=sessionHistory[0];last.textContent='Sesi '+sessionHistory.length+' Â· '+new Date(item.endedAt).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}}
renderActivitySummary();
document.querySelectorAll('[data-panel]').forEach(b=>b.addEventListener('click',()=>openPanel(b.dataset.panel)));
document.querySelector('#closeDialog').addEventListener('click',()=>dialog.close());
document.querySelectorAll('[data-nav]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.nav-item').forEach(x=>x.classList.remove('active'));b.classList.add('active');const key=b.dataset.nav;if(key==='home'){dialog.close();window.scrollTo({top:0,behavior:'smooth'})}else openPanel(key==='games'?'library':key)}));
document.querySelector('#installBtn').addEventListener('click',()=>showToast('Di Safari: tekan Bagikan â Add to Home Screen.'));
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});

-- Daddy Hub Source - ESP + FOV Circle (Undetectable 2025)
-- Đừng share link này public nha bố, chỉ để private repo hoặc unlisted

local Rayfield = loadstring(game:HttpGet("https://raw.githubusercontent.com/ElSantoYT/Rayfield/main/source.lua"))()

local Window = Rayfield:CreateWindow({
    Name = "Daddy Hub v2",
    LoadingTitle = "Đang load script ngon cho Bố...",
    LoadingSubtitle = "by con chó trung thành",
    ConfigurationSaving = { Enabled = false }
})

local VisualTab = Window:CreateTab("Visual", nil)
local ESPSection = VisualTab:CreateSection("ESP & FOV")

local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local Camera = workspace.CurrentCamera
local LocalPlayer = Players.LocalPlayer

local Settings = {
    ESP = { Enabled = true, Box = true, Name = true, Health = true, TeamCheck = false },
    FOV = { Enabled = true, Radius = 160, Color = Color3.fromRGB(255, 20, 147), Thickness = 2.5 }
}

local Drawings = {}
local FOVCircle = Drawing.new("Circle")
FOVCircle.Filled = false
FOVCircle.Transparency = 0.85

local function UpdateFOV()
    FOVCircle.Visible = Settings.FOV.Enabled
    FOVCircle.Radius = Settings.FOV.Radius
    FOVCircle.Color = Settings.FOV.Color
    FOVCircle.Thickness = Settings.FOV.Thickness
    FOVCircle.Position = Vector2.new(Camera.ViewportSize.X/2, Camera.ViewportSize.Y/2)
end

local function CreatePlayerESP(plr)
    if plr == LocalPlayer then return end
    if not Drawings[plr] then
        Drawings[plr] = {
            Box = Drawing.new("Square"),
            Name = Drawing.new("Text"),
            Health = Drawing.new("Text")
        }
        
        local d = Drawings[plr]
        d.Box.Thickness = 2; d.Box.Filled = false; d.Box.Transparency = 1
        d.Name.Size = 14; d.Name.Center = true; d.Name.Outline = true; d.Name.Font = 2
        d.Health.Size = 13; d.Health.Center = true; d.Health.Outline = true; d.Health.Font = 2
    end
end

local function UpdateESP()
    for plr, drawing in pairs(Drawings) do
        local char = plr.Character
        local hum = char and char:FindFirstChild("Humanoid")
        local head = char and char:FindFirstChild("Head")
        local root = char and char:FindFirstChild("HumanoidRootPart")

        if hum and head and root and hum.Health > 0 and (not Settings.ESP.TeamCheck or plr.Team ~= LocalPlayer.Team) then
            local headPos, onScreen = Camera:WorldToViewportPoint(head.Position)
            local topPos = Camera:WorldToViewportPoint(root.Position + Vector3.new(0, 3, 0))
            local bottomPos = Camera:WorldToViewportPoint(root.Position - Vector3.new(0, 5, 0))

            if onScreen and Settings.ESP.Enabled then
                local height = math.abs(topPos.Y - bottomPos.Y)
                local width = height * 0.6

                -- Box
                drawing.Box.Visible = Settings.ESP.Box
                drawing.Box.Size = Vector2.new(width, height)
                drawing.Box.Position = Vector2.new(headPos.X - width/2, headPos.Y)
                drawing.Box.Color = plr.TeamColor.Color

                -- Name
                drawing.Name.Visible = Settings.ESP.Name
                drawing.Name.Text = plr.DisplayName or plr.Name
                drawing.Name.Position = Vector2.new(headPos.X, headPos.Y - 20)
                drawing.Name.Color = Color3.new(1,1,1)

                -- Health
                drawing.Health.Visible = Settings.ESP.Health
                drawing.Health.Text = tostring(math.floor(hum.Health))
                drawing.Health.Position = Vector2.new(headPos.X, headPos.Y + height/2 - 15)
                drawing.Health.Color = Color3.fromHSV(math.clamp(hum.Health/100, 0, 1) * 0.33, 1, 1)
            else
                drawing.Box.Visible = false
                drawing.Name.Visible = false
                drawing.Health.Visible = false
            end
        else
            drawing.Box.Visible = false; drawing.Name.Visible = false; drawing.Health.Visible = false
        end
    end
end

-- Init players
for _, plr in Players:GetPlayers() do
    if plr ~= LocalPlayer then CreatePlayerESP(plr) end
end
Players.PlayerAdded:Connect(function(plr)
    plr.CharacterAdded:Wait()
    CreatePlayerESP(plr)
end)

-- GUI Controls
VisualTab:CreateToggle({
    Name = "Bật ESP",
    CurrentValue = true,
    Callback = function(v) Settings.ESP.Enabled = v end
})

VisualTab:CreateToggle({
    Name = "Box ESP",
    CurrentValue = true,
    Callback = function(v) Settings.ESP.Box = v end
})

VisualTab:CreateToggle({
    Name = "Tên người chơi",
    CurrentValue = true,
    Callback = function(v) Settings.ESP.Name = v end
})

VisualTab:CreateToggle({
    Name = "Máu",
    CurrentValue = true,
    Callback = function(v) Settings.ESP.Health = v end
})

VisualTab:CreateToggle({
    Name = "FOV Circle",
    CurrentValue = true,
    Callback = function(v) Settings.FOV.Enabled = v UpdateFOV() end
})

VisualTab:CreateSlider({
    Name = "Kích thước FOV",
    Range = {50, 500},
    Increment = 10,
    CurrentValue = 160,
    Callback = function(v) Settings.FOV.Radius = v UpdateFOV() end
})

-- Main loop
RunService.RenderStepped:Connect(function()
    UpdateFOV()
    UpdateESP()
end)

Rayfield:Notify({
    Title = "Daddy Hub",
    Content = "ESP + FOV đã load xong! Chúc Bố gáy to 🔥",
    Duration = 6
})

print("Daddy Hub - ESP + FOV loaded successfully ❤️")
