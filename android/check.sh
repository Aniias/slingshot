# runs inside the emulator action: start the app, tap through the first screens, take pictures
P=com.aniias.danislingshot.test; shot() { adb exec-out screencap -p > shots/$1.png; }
A=$(which adb); adb() { timeout 60 "$A" "$@"; }
for a in com.google.android.gm com.google.android.youtube com.google.android.apps.photos com.google.android.googlequicksearchbox; do adb shell pm disable-user --user 0 $a; done; sleep 60; adb logcat -G 16M
adb shell wm size 540x1140; adb shell wm density 210; adb shell settings put secure immersive_mode_confirmations confirmed
adb install -r test.apk; adb logcat -c; ("$A" logcat > /tmp/live.txt; echo "logcat ended $(date +%T)" >> shots/log.txt) & ( while sleep 5; do echo "$(date +%T) $(timeout 4 "$A" get-state 2>&1) free $(free -m | awk 'NR==2{print $7}')"; done > shots/state.txt ) & adb shell wm size
# the phone's Google services restart themselves once and take the app with them, so open it a second time
adb shell am start -W -n $P/com.aniias.danislingshot.MainActivity --ez soft true; sleep 45; adb shell am start -W -n $P/com.aniias.danislingshot.MainActivity --ez soft true; sleep 30; shot 1_title; adb shell pidof $P >> shots/log.txt; adb shell dumpsys activity activities | grep -m3 -i resumed >> shots/log.txt
page() { # run JavaScript in the page through the debug port
  adb forward tcp:9333 localabstract:$(adb shell cat /proc/net/unix | grep -o 'webview_devtools_remote_[0-9]*' | head -1) >/dev/null
  node -e '
  (async()=>{const l=await (await fetch("http://127.0.0.1:9333/json")).json();const t=l.find(x=>x.url.includes("index.html"));const w=new WebSocket(t.webSocketDebuggerUrl);
  w.onopen=()=>w.send(JSON.stringify({id:1,method:"Runtime.evaluate",params:{expression:process.argv[1],awaitPromise:true,returnByValue:true}}));
  w.onmessage=m=>{const r=JSON.parse(m.data);if(r.id===1){console.log(JSON.stringify(r.result.result.value??r.result));process.exit()}};setTimeout(()=>{console.log("timeout");process.exit()},+process.argv[2]||9000)})().catch(e=>{console.log("ERR "+e.message);process.exit()})' "$1" "$2" | tee -a shots/log.txt
}
page 'JSON.stringify({ua:navigator.userAgent,w:innerWidth,h:innerHeight,dpr:devicePixelRatio,app:!!window.App,ready:UI.ready,at:UI.at})'
sleep 6; shot 2_first
page 'Object.keys(MON).forEach(k=>Save.d.seen[k]=1),Save.d.lvl=12,Save.d.sl=[4,4,4,4],Save.d.hero=5,Save.put(),location.reload(),App.loadText().length'; sleep 14; shot 3_home
page 'JSON.stringify([Save.d.lvl,App.loadText().length])'
page 'UI.go("map"),1'; sleep 4; shot 4_map
page 'UI.go("play",12),1'; sleep 9; shot 5_play
adb shell input swipe 200 1000 215 1110 400; sleep 1; shot 6_shot; page 'JSON.stringify({shots:View.b.shotN,hp:View.b.hp,mon:View.b.mon.length})'
page '(async()=>{let n=0;const t=performance.now();await new Promise(r=>{const f=()=>{n++;performance.now()-t>4000?r():requestAnimationFrame(f)};f()});return "frames per second "+(n/4)})()'
adb shell input keyevent 4; sleep 2; shot 7_back; page 'UI.at+" running "+View.run'
page 'window.__r="open";Native.ad("rewarded").then(x=>window.__r="closed "+x);"ad asked"'; sleep 12; shot 8_ad; adb shell input keyevent 4; sleep 4; page 'window.__r'
page 'UI.go("shop"),1'; sleep 3; page 'const g0=Save.d.gems;UI.buy("gems_small").then(()=>window.__g=Save.d.gems-g0);1'; sleep 2; page 'window.__g'; sleep 6; shot 9_shop; page 'window.__r+" at "+UI.at'; page 'UI.go("army"),1'; sleep 6; shot a_army
cp /tmp/live.txt /tmp/all.txt; kill %1 %2; grep -E "ANR in|aniias|danislingshot|FATAL|AndroidRuntime|DEBUG   |lowmemory|lmkd|Killing" /tmp/all.txt | head -120 >> shots/log.txt; gzip -c /tmp/all.txt > shots/all.txt.gz
true
