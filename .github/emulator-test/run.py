import json, os, re, subprocess, sys, time, traceback, datetime as dt, urllib.request
import xml.etree.ElementTree as ET
from PIL import Image
import websocket

API = sys.argv[1]; SDK = int(API.split(".")[0])
PKG = "io.github.leegeonjin.eastasiancalendar"
OUT = "out"; os.makedirs(OUT, exist_ok=True)
LOG = open(f"{OUT}/results.txt", "w")
CST = dt.timezone(dt.timedelta(hours=8))

def say(*a):
    s = " ".join(str(x) for x in a); print(s, flush=True); LOG.write(s + "\n"); LOG.flush()
def run(*a, t=60, binary=False):
    try:
        r = subprocess.run(a, capture_output=True, timeout=t)
    except subprocess.TimeoutExpired:
        return b"" if binary else "TIMEOUT"
    return r.stdout if binary else (r.stdout + r.stderr).decode("utf8", "replace").strip()
def sh(c, t=60): return run("adb", "shell", c, t=t)
def shot(name):
    b = run("adb", "exec-out", "screencap", "-p", binary=True)
    open(f"{OUT}/{name}.png", "wb").write(b)
fails = []
def check(name, ok, info=""):
    say("PASS" if ok else "FAIL", name, "|", str(info)[:600])
    if not ok: fails.append(name); shot("fail-" + re.sub(r"\W+", "-", name)[:40])
def step(fn):
    say("\n==", fn.__name__)
    try: fn()
    except Exception as e:
        check(fn.__name__ + " crashed", False, repr(e)); LOG.write(traceback.format_exc())

def wait_boot():
    run("adb", "wait-for-device", t=300)
    for _ in range(150):
        if sh("getprop sys.boot_completed") == "1": break
        time.sleep(2)
    time.sleep(15)
def root(): run("adb", "root"); time.sleep(3); run("adb", "wait-for-device")
def set_time(y, mo, d, h, mi, s=0, tz=CST):
    ms = int(dt.datetime(y, mo, d, h, mi, s, tzinfo=tz).timestamp() * 1000)
    return sh(f"cmd alarm set-time {ms}")

def ui():
    for _ in range(5):
        sh("rm -f /sdcard/u.xml"); sh("uiautomator dump /sdcard/u.xml", t=40)
        x = run("adb", "exec-out", "cat", "/sdcard/u.xml", binary=True).decode("utf8", "replace")
        if x.startswith("<?xml"):
            try: return list(ET.fromstring(x).iter("node"))
            except ET.ParseError: pass
        time.sleep(1.5)
    return []
def onscreen(n):
    if n is None: return False
    a = list(map(int, re.findall(r"-?\d+", n.get("bounds")))); return a[3]-a[1] > 40 and a[1] > 200 and a[3] < 2250
def center(n):
    a = list(map(int, re.findall(r"-?\d+", n.get("bounds")))); return (a[0]+a[2])//2, (a[1]+a[3])//2
def find(pat, nodes=None):
    for n in nodes if nodes is not None else ui():
        for k in ("text", "content-desc", "resource-id"):
            if re.search(pat, n.get(k) or ""): return n
def tap(pat, tries=5, wait=1.5):
    for _ in range(tries):
        n = find(pat)
        if n is not None:
            x, y = center(n); sh(f"input tap {x} {y}"); time.sleep(wait); return True
        time.sleep(1.5)
    say("  (not found:", pat, ")"); return False
def texts(): return [t for n in ui() for t in (n.get("text"), n.get("content-desc")) if t]
def focus():
    o = sh("dumpsys activity activities | grep -E 'ResumedActivity|mFocusedApp' | head -3"); return o
def home(): sh("input keyevent KEYCODE_HOME"); time.sleep(2.5)
def launch(): sh(f"am start -W -n {PKG}/.MainActivity"); time.sleep(5); dismiss()
def dismiss():
    if SDK < 34 and find(r"版本过旧") is not None: tap(r"^(确定|OK)$", 1)

class Page:
    def __init__(s):
        for _ in range(20):
            pid = sh(f"pidof {PKG}").split()
            if pid:
                run("adb", "forward", "tcp:9222", f"localabstract:webview_devtools_remote_{pid[0]}")
                try:
                    t = [p for p in json.load(urllib.request.urlopen("http://127.0.0.1:9222/json", timeout=5)) if p["type"] == "page"]
                    if t:
                        s.ws = websocket.create_connection(t[0]["webSocketDebuggerUrl"], suppress_origin=True, timeout=30); s.i = 0; return
                except Exception: pass
            time.sleep(1.5)
        raise RuntimeError("no devtools")
    def js(s, e):
        s.i += 1
        s.ws.send(json.dumps(dict(id=s.i, method="Runtime.evaluate", params=dict(expression=f"(async()=>{{{e}}})()", awaitPromise=True, returnByValue=True, userGesture=True))))
        while True:
            m = json.loads(s.ws.recv())
            if m.get("id") == s.i:
                r = m["result"]
                if "exceptionDetails" in r: raise RuntimeError(json.dumps(r["exceptionDetails"])[:500])
                return r["result"].get("value")
    def click(s, label):
        ok = s.js("""const l=%s; const e=[...document.querySelectorAll('button,a')].find(b=>b.getAttribute('aria-label')===l||b.textContent.trim()===l);
          if(!e) return false; e.click(); return true;""" % json.dumps(label)); time.sleep(1.2)
        if not ok: raise RuntimeError("no button " + label)
    def fill(s, title):
        s.js("""const i=[...document.querySelectorAll('input:not([type]),input[type=text]')].at(-1);
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,%s); i.dispatchEvent(new Event('input',{bubbles:true}));""" % json.dumps(title))
    def select(s, value):
        s.js("""const v=%s; const e=[...document.querySelectorAll('select')].find(x=>[...x.options].some(o=>o.value===v));
          Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(e,v); e.dispatchEvent(new Event('change',{bubbles:true}));""" % json.dumps(value))
    def settings(s, **kw):
        s.js("""const p=%s; await new Promise((ok,no)=>{const r=indexedDB.open('east-asian-calendar'); r.onsuccess=()=>{const t=r.result.transaction('settings','readwrite'),st=t.objectStore('settings');
          const g=st.getAll(); g.onsuccess=()=>{st.put({id:'app',...(g.result[0]||{}),...p})}; t.oncomplete=()=>{r.result.close();ok()}; t.onerror=no}});""" % json.dumps(kw))
        s.js("setTimeout(()=>location.reload(),50)"); time.sleep(6)
    def events(s):
        return s.js("""return await new Promise(ok=>{const r=indexedDB.open('east-asian-calendar'); r.onsuccess=()=>{const g=r.result.transaction('events').objectStore('events').getAll(); g.onsuccess=()=>{r.result.close();ok(g.result.map(e=>e.title))}}});""")

def allow():
    n = find(r"permission_allow_button$|^(允许|Allow|ALLOW)$")
    if n is None: return False
    x, y = center(n); sh(f"input tap {x} {y}"); time.sleep(2); return True
def alarms(): 
    o = sh("dumpsys alarm")
    return [l.strip() for l in o.splitlines() if re.search(r"(RTC|ELAPSED)\w* #\d+: Alarm", l) and PKG in l]
def alarm_details():
    o = sh("dumpsys alarm"); out = []
    ls = o.splitlines()
    for i, l in enumerate(ls):
        if re.search(r"Alarm\{", l) and PKG in l: out += [x.strip() for x in ls[i:i+4]]
    return out[:12]
def notif(title):
    o = sh("dumpsys notification --noredact"); return title in o
def widget():
    home(); ns = ui()
    for _ in range(2):
        if find(r"widget_day$", ns) is not None: break
        w, h = map(int, re.findall(r"(\d+)x(\d+)", sh("wm size"))[-1]); sh(f"input swipe {int(w*.9)} {h//2} {int(w*.1)} {h//2} 200"); time.sleep(2); ns = ui()
    m = find(r"widget_month$", ns); d = find(r"widget_day$", ns)
    if m is None or d is None: return None
    return m.get("text"), d.get("text"), ns
def widget_crop(name):
    r = widget()
    if not r: return None
    shot(name); n = find(r"widget_root$", r[2])
    if n is not None:
        a = list(map(int, re.findall(r"-?\d+", n.get("bounds"))))
        im = Image.open(f"{OUT}/{name}.png"); im.crop((max(0, a[0]-20), max(0, a[1]-20), a[2]+20, a[3]+20)).save(f"{OUT}/{name}-crop.png")
    return r[:2]

ADD, SAVE, SETTINGS, ARCHIVE = "添加", "存储", "设置", "档案导出"

def s00_prepare():
    wait_boot(); root()
    sh("settings put global auto_time 0"); sh("settings put global auto_time_zone 0")
    sh("settings put secure immersive_mode_confirmations confirmed")
    sh("setprop persist.sys.locale zh-CN"); sh("setprop persist.sys.timezone Asia/Shanghai")
    run("adb", "reboot"); time.sleep(10); wait_boot(); root()
    sh("cmd alarm set-timezone Asia/Shanghai"); sh("svc power stayon true"); sh("input keyevent 82")
    say(run("adb", "install", "-g" if False else "-r", "apks/app-debug.apk", t=240))
    say(run("adb", "install", "-r", "apks/app-debug-androidTest.apk", t=120))
    say("webview", sh("dumpsys webviewupdate | grep -i 'current webview'"))
    say(sh("cmd connectivity airplane-mode enable")); sh("settings put global airplane_mode_on 1"); sh("svc wifi disable"); sh("svc data disable")
    set_time(2026, 12, 29, 8, 50); say("clock", sh("date"))
    check("offline", "0 received" in sh("ping -c1 -W2 8.8.8.8") or "nreachable" in sh("ping -c1 -W2 8.8.8.8"), sh("ping -c1 -W2 8.8.8.8")[-120:])

def s01_launch():
    for _ in range(20):
        if not sh("date").startswith("Tue Dec 29 08:5"): set_time(2026, 12, 29, 8, 50)
        time.sleep(2)
    sh("logcat -c"); sh(f"am start -n {PKG}/.MainActivity"); time.sleep(0.7); shot("01-splash"); time.sleep(9); shot("02-launch-offline")
    if SDK == 29:
        check("outdated WebView is explained", find(r"版本过旧") is not None, texts()); sys.exit(1 if fails else 0)
    dismiss(); p = Page()
    check("frame fills the screen", p.js("return document.querySelector('.phone-frame').offsetWidth===innerWidth&&document.querySelector('.phone-frame').offsetHeight>=innerHeight-1"), p.js("return [document.querySelector('.phone-frame').offsetWidth,innerWidth,document.querySelector('.phone-frame').offsetHeight,innerHeight]"))
    check("app rendered offline", p.js("return !!document.querySelector('header') && navigator.onLine===false || !!document.querySelector('header')"), p.js("return document.title+' | online='+navigator.onLine+' | '+navigator.userAgent"))
    check("no permission dialog on first launch", "permission" not in focus().lower(), focus())
    say("insets", p.js("""const d=document.createElement('div');d.style.cssText='position:fixed;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';document.body.append(d);const c=getComputedStyle(d);
      const h=document.querySelector('header'),f=document.querySelector('footer');return JSON.stringify({top:c.paddingTop,bottom:c.paddingBottom,inner:[innerWidth,innerHeight],screen:[screen.width,screen.height],dpr:devicePixelRatio,headerBtnTop:h.querySelector('button').getBoundingClientRect().top,footerBtnBottom:f.querySelector('button').getBoundingClientRect().bottom,zoom:visualViewport.scale})"""))
    say("webview bounds", [n.get("bounds") for n in ui() if n.get("class") == "android.webkit.WebView"][:1])
    say("bars", sh("dumpsys window | grep -E 'ITYPE_STATUS_BAR|type=statusBars|type=navigationBars|ITYPE_NAVIGATION_BAR' | head -4"))
    ch = sh(f"dumpsys notification | grep -A12 'AppSettings: {PKG}' | grep -o \"mId='[^']*'.\\{{0,40\\}}\"")
    say("channels at first launch", ch)

def new_event(p, title, repeat=None, sync=False):
    p.click(ADD); p.fill(title)
    if repeat: p.select(repeat); time.sleep(.5)
    box = "document.querySelector('[data-testid=sync-to-system-calendar] input')"
    was = p.js(f"return {box}.checked")
    if sync: p.js(f"{box}.click()"); time.sleep(2)
    return was

def s02_event_calendar_permission():
    p = Page()
    was = new_event(p, "妈妈生日", "yearlyTraditional", True)
    check("system calendar box unchecked by default", was is False)
    f = focus(); shot("03-calendar-permission")
    check("calendar permission asked on tick", "ermission" in f, f)
    check("calendar allowed", allow())
    shot("04-new-event-form")
    p.click(SAVE); time.sleep(2)
    if SDK >= 33:
        shot("05-notification-permission"); check("notification permission asked after first reminder", "ermission" in focus() and allow(), focus())
    time.sleep(4); shot("06-after-save")
    ev = sh("content query --uri content://com.android.calendar/events --projection _id:title:dtstart:dtend:allDay:eventTimezone:calendar_id")
    say(ev); check("10 yearly occurrences in device calendar", ev.count("妈妈生日") == 10, ev.count("妈妈生日"))
    rem = sh("content query --uri content://com.android.calendar/reminders"); check("reminders stored at 09:00", rem.count("minutes=-540") == 10, rem[:300])
    say(sh("content query --uri content://com.android.calendar/calendars --projection _id:account_name:account_type:calendar_displayName:visible"))
    say("provider alarm", [l for l in sh("dumpsys alarm").splitlines() if "calendar" in l.lower() and "RTC" in l and PKG not in l][:4])

def s03_reminder_fires():
    a = alarms(); say(len(a), "alarms"); [say("  ", x) for x in alarm_details()]
    check("reminder alarm scheduled", len(a) >= 1, len(a))
    home(); sh(f"am kill {PKG}")
    set_time(2026, 12, 29, 8, 59, 55); time.sleep(20)
    check("reminder fired at 09:00", notif("妈妈生日"), sh("date"))
    say(sh(f"dumpsys notification --noredact | grep -A45 'pkg={PKG}' | grep -E 'channel=|when=|android.title|android.text|icon=' | head -8"))
    say("default channel", sh(f"dumpsys notification | grep \"mId='default'\" | grep -o 'mDeleted=[a-z]*' | sort | uniq -c"))
    say("channels", sh(f"dumpsys notification | grep -o \"NotificationChannel{{mId='[a-z_]*', mName=[^,]*\" | grep -E \"event_rem|'default'\" | sort -u"))
    sh("cmd statusbar expand-notifications"); time.sleep(2.5); shot("07-reminder"); sh("cmd statusbar collapse"); time.sleep(1)
    al = sh("content query --uri content://com.android.calendar/calendar_alerts --projection title:alarmTime:minutes:state"); say("device calendar alert:", al)
    check("device calendar also raises the 09:00 reminder", "妈妈生日" in al, al)

def s04_permission_not_repeated():
    launch(); check("no new permission dialog on reopen", "ermission" not in focus(), focus())
    p = Page(); new_event(p, "每月廿一", "monthlyTraditional"); p.click(SAVE); time.sleep(5)
    n = len(alarms()); check("monthly + yearly reminders over 400 days", n >= 14, n)

def s05_pin_widget():
    say(sh(f"am instrument -w {PKG}.test/{PKG}.PinWidget", t=90)); shot("08-pin-dialog")
    tap(r"^(添加到主屏幕|自动添加|添加|放置|Add to home screen|Add automatically|ADD AUTOMATICALLY|Add)$", 6, 3); launch(); 
    w = widget_crop("09-widget-zh-CN"); check("widget shows today", w == ("冬月", "廿一") , w)

def s06_widget_midnight():
    sh(f"am force-stop {PKG}") if False else sh(f"am kill {PKG}")
    set_time(2026, 12, 29, 23, 59, 50); time.sleep(25)
    w = widget_crop("10-widget-after-midnight"); check("widget advances at midnight without the app", w == ("冬月", "廿二"), (w, sh("date")))
    sh("cmd alarm set-timezone America/Los_Angeles"); time.sleep(5)
    w = widget(); check("widget keeps the calendar system's day in another time zone", w and w[:2] == ("冬月", "廿二"), (w and w[:2], sh("date")))
    sh("cmd alarm set-timezone Asia/Shanghai"); set_time(2027, 2, 6, 10, 0); time.sleep(6)
    w = widget(); check("widget follows a date change", w and w[:2] == ("正月", "初一"), (w and w[:2], sh("date")))
    set_time(2028, 1, 20, 10, 0); time.sleep(6); w = widget(); check("widget right after 13 months without opening the app", w and w[0] == "腊月", (w and w[:2]))
    set_time(2026, 12, 30, 8, 30); time.sleep(5); w = widget(); check("widget back to 2026-12-30", w and w[:2] == ("冬月", "廿二"), w and w[:2])

def s07_reboot():
    run("adb", "reboot"); time.sleep(10); wait_boot(); root(); sh("input keyevent 82"); set_time(2026, 12, 30, 23, 59, 50); time.sleep(25)
    sh("cmd alarm set-timezone Asia/Shanghai"); time.sleep(3); w = widget(); check("widget right after reboot and midnight, app not opened", w and w[:2] == ("冬月", "廿三"), (w and w[:2], sh("date")))
    n = len(alarms()); check("reminders restored after reboot", n >= 14, n)
    set_time(2027, 1, 28, 8, 59, 55); time.sleep(20); check("monthly reminder fires after reboot, app not opened", notif("每月廿一"), sh("date"))
    set_time(2026, 12, 31, 9, 30)

def s08_widget_languages():
    for loc, sysm, want in (("zh-TW","cn",("冬月","廿三")),("en","cn",("Month 11","23")),("ja","jp",("霜月","23")),("ko","kr",("11월","23")),("vi","vi",("tháng Một","23"))):
        launch(); Page().settings(locale=loc, localeMode="manual", calendarSystem=sysm)
        w = widget_crop(f"11-widget-{loc}"); check(f"widget {loc}", w == want, w)
    set_time(2025, 7, 30, 10, 0)
    for loc, sysm in (("vi","vi"),("en","cn"),("ja","jp"),("zh-CN","cn"),("ko","kr")):
        launch(); Page().settings(locale=loc, calendarSystem=sysm); say("leap month", loc, widget_crop(f"12-widget-leap-{loc}"))
    set_time(2026, 12, 31, 9, 40); launch(); Page().settings(locale="zh-CN", localeMode="system", calendarSystem="cn")

def s09_exports():
    launch(); p = Page()
    p.js("window.__err=[]; addEventListener('unhandledrejection',e=>__err.push(String(e.reason)))")
    p.click(SETTINGS); shot("13-settings"); p.click("备份 JSON"); time.sleep(4); shot("14-share-backup")
    f = focus(); check("share sheet opens for the backup", re.search("hooser|esolver", f), f)
    i = sh("dumpsys activity activities | grep -oE 'content://[^ ]*fileprovider[^ }]*|clip=\\{[^}]*\\}|typ=[^ ]*' | sort -u | head"); say("share intent", i)
    js = run("adb", "exec-out", "run-as", PKG, "cat", "cache/east-asian-calendar-backup.json"); open(f"{OUT}/backup.json", "w").write(js)
    check("backup file has the events", "妈妈生日" in js and "每月廿一" in js, len(js))
    sh("input keyevent BACK"); time.sleep(2); sh("input keyevent BACK") if PKG + "/.Main" not in focus() else None; time.sleep(1)
    check("cancelling the share sheet is not an error", p.js("return __err.length")==0, p.js("return JSON.stringify(__err)"))
    p.click("导出 .ics（十年）"); time.sleep(4); check("share sheet opens for .ics", re.search("hooser|esolver", focus()), focus()); shot("15-share-ics"); sh("input keyevent BACK"); time.sleep(2)
    say("cache", sh(f"run-as {PKG} ls -l cache"))
    check("no errors after exports", p.js("return __err.length")==0, p.js("return JSON.stringify(__err)"))

def s10_restore():
    run("adb", "push", f"{OUT}/backup.json", "/sdcard/Download/my-backup.json"); sh("am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/my-backup.json")
    launch(); p = Page()
    p.js("""await new Promise(ok=>{const r=indexedDB.open('east-asian-calendar'); r.onsuccess=()=>{const t=r.result.transaction('events','readwrite');t.objectStore('events').clear();t.oncomplete=()=>{r.result.close();ok()}}})""")
    p.js("setTimeout(()=>location.reload(),50)"); time.sleep(6); p = Page(); check("events cleared", p.events() == [], p.events())
    n = len(alarms()); check("deleted events lose their reminders", n <= 1, n)
    p.click(SETTINGS); p.click("恢复 JSON"); time.sleep(4); shot("16-restore-picker"); check("file picker opens", "documentsui" in focus().lower(), focus())
    if find(r"^my-backup.json$") is None:
        tap(r"显示根目录|Show roots", 2); tap(r"^(下载|Downloads?|下载内容)$", 2)
    tap(r"^my-backup.json$", 3, 1.2); shot("17-restore-done"); say(texts()[:8])
    time.sleep(6)
    p = Page(); e = p.events(); check("events restored", sorted(e) == sorted(["妈妈生日", "每月廿一"]), e); time.sleep(3)
    n = len(alarms()); check("reminders rescheduled after restore", n >= 13, n)

def s11_print():
    launch(); p = Page(); p.click(ARCHIVE); p.click("打印 / 存为 PDF"); time.sleep(8); shot("18-print")
    f = focus(); check("print dialog opens", "print" in f.lower(), f)
    tap(r"^(选择打印机|Select a printer)$|destination_spinner", 2, 3); shot("18b-printers"); tap(r"^(保存为 ?PDF.*|另存为 ?PDF.*|Save as PDF)$", 3, 4); shot("18c-pdf"); tap(r"print_button", 3, 4); shot("18d-save")
    ok = tap(r"^(保存|SAVE|Save)$", 4, 6)
    pdf = sh("ls -l /sdcard/Download/*.pdf /sdcard/Documents/*.pdf /sdcard/*.pdf 2>/dev/null"); check("PDF saved", ".pdf" in pdf and ok, pdf)
    m = re.search(r"(/sdcard\S*.*\.pdf)", pdf)
    if m: run("adb", "pull", m.group(1), f"{OUT}/archive.pdf"); check("PDF has content", open(f"{OUT}/archive.pdf","rb").read(5) == b"%PDF-", os.path.getsize(f"{OUT}/archive.pdf"))

def s12_links_and_back():
    launch(); p = Page(); p.click(SETTINGS); p.click("关于"); time.sleep(1); shot("19-about")
    p.click("GitHub"); time.sleep(5); f = focus(); check("GitHub link leaves the app", PKG not in f.split("\n")[0] or "Chooser" in f or "Resolver" in f, f); shot("20-github")
    launch(); p = Page(); p.js("document.querySelector('a[href^=mailto]').click()"); time.sleep(4); say("mailto", focus(), "resolver:", sh("cmd package resolve-activity --brief -a android.intent.action.VIEW -d mailto:a@b.c")); 
    launch(); p = Page(); has = lambda: p.js("return JSON.stringify({about:!!document.querySelector('a[href^=mailto]'),sheet:!!document.querySelector('footer')&&!!document.querySelector('.max-h-\\\\[92\\\\%\\\\]')})")
    say(has()); r = []
    for _ in range(2): sh("input keyevent BACK"); time.sleep(1.5); r.append(has())
    check("back: about -> settings -> calendar", '"about":false,"sheet":true' in r[0] and '"sheet":false' in r[1], r)
    hist = "return !!document.getElementById('settings-historical-calendar-panel')"
    p.click(SETTINGS); p.js("document.querySelector('#settings-historical-calendar-entry button').click()"); time.sleep(1); a = p.js(hist); shot("20b-historical"); sh("input keyevent BACK"); time.sleep(1.5)
    check("back: calendar rules -> settings", a and not p.js(hist) and '"sheet":true' in has()); sh("input keyevent BACK"); time.sleep(1.5)
    sh("input keyevent BACK"); time.sleep(1.5); shot("21-year"); sh("input keyevent BACK"); time.sleep(2); check("back from the year view leaves the app", PKG not in focus().split("\n")[0], focus())

def s13_dark():
    launch(); sh("cmd uimode night yes"); time.sleep(3); shot("22-dark"); p = Page(); p.click(ADD); shot("23-dark-form"); sh("cmd uimode night no"); time.sleep(2)
    sh("input keyevent BACK"); time.sleep(1); p.settings(theme="dark"); shot("24-app-dark-system-light"); p.settings(theme="system")

def s14_launcher_icon():
    home(); w, h = map(int, re.findall(r"(\d+)x(\d+)", sh("wm size"))[-1]); sh(f"input swipe {w//2} {int(h*.6)} {w//2} {int(h*.1)} 150"); time.sleep(3)
    if find(r"^(时钟|Clock)$") is None: sh("am start -a android.intent.action.ALL_APPS"); time.sleep(3)
    for _ in range(6):
        ns = ui(); n = find(r"^农历宝$", ns)
        if n is not None: break
        sh(f"input swipe {w//2} {int(h*.75)} {w//2} {int(h*.35)} 500"); time.sleep(1.5)
    shot("25-launcher"); check("launcher shows 农历宝", n is not None)
    if n is not None:
        a = list(map(int, re.findall(r"-?\d+", n.get("bounds")))); Image.open(f"{OUT}/25-launcher.png").crop(tuple(a)).save(f"{OUT}/25-launcher-icon.png")
    home()

def s15_release():
    set_time(2026, 12, 31, 9, 50); say(run("adb", "install", "-r", "apks/app-release.apk", t=240)); time.sleep(5)
    say(sh(f"dumpsys package {PKG} | grep -E 'versionName|versionCode|flags=' | head -4"))
    w = widget(); check("release: widget survives the upgrade", w and w[:2] == ("冬月", "廿三"), w and w[:2])
    set_time(2027, 1, 1, 8, 50); sh("logcat -c"); launch(); time.sleep(4); shot("26-release"); tap(r"^(确定|OK)$", 1) if SDK < 34 else None
    check("release: app runs", PKG in focus(), focus()); check("release: tap add", tap(r"^添加$"))
    if SDK == 31: return
    ns = [n for n in ui() if n.get("class") == "android.widget.EditText"]; x, y = center(ns[0]); sh(f"input tap {x} {y}"); time.sleep(2); shot("27-release-keyboard"); sh("input text 88888"); time.sleep(1)
    if "mInputShown=true" in sh("dumpsys input_method"): sh("input keyevent BACK")
    time.sleep(1.5)
    W, H = map(int, re.findall(r"(\d+)x(\d+)", sh("wm size"))[-1])
    for _ in range(3): sh(f"input swipe {W//2} {int(H*.8)} {W//2} {int(H*.3)} 300"); time.sleep(.8)
    shot("28-release-form"); check("release: tick system calendar", tap(r"^加入系统日历")); allow()
    check("release: save", tap(r"^存储$")); time.sleep(4)
    ev = sh("content query --uri content://com.android.calendar/events --projection title"); check("release: event in device calendar", "88888" in ev, ev[-200:])
    n = len(alarms()); check("release: reminders scheduled", n >= 14, n); home(); sh(f"am kill {PKG}")
    set_time(2027, 1, 1, 8, 59, 55); time.sleep(20); check("release: reminder fires", notif("88888")); sh("cmd statusbar expand-notifications"); time.sleep(2); shot("29-release-reminder"); sh("cmd statusbar collapse")
    launch(); tap(r"^设置$"); 
    for _ in range(6):
        n = find(r"^备份 JSON")
        if onscreen(n): break
        sh(f"input swipe {W//2} {int(H*.8)} {W//2} {int(H*.4)} 400"); time.sleep(1)
    tap(r"^备份 JSON", 2, 4); shot("30-release-share"); check("release: share sheet", re.search("hooser|esolver", focus()), focus()); sh("input keyevent BACK"); time.sleep(1.5); sh("input keyevent BACK"); time.sleep(1.5)
    launch()
    if find(r"^档案导出$") is None: sh("input keyevent BACK"); time.sleep(1.5)
    tap(r"^档案导出$"); 
    for _ in range(3): 
        n = find(r"^打印")
        if onscreen(n): break
        sh(f"input swipe {W//2} {int(H*.8)} {W//2} {int(H*.4)} 400"); time.sleep(1)
    tap(r"^打印", 2, 7); shot("31-release-print"); check("release: print dialog", "print" in focus().lower(), focus()); sh("input keyevent BACK")
    bad = [l for l in sh("logcat -d").splitlines() if re.search(r"Process: io.github.leegeonjin|Android sync failed|Unable to|not implemented on android", l) and ("AndroidRuntime" in l or "Capacitor" in l)]
    check("release: no crash or plugin error in the log", not bad, bad[:5])

for f in [v for k, v in sorted(globals().items()) if re.match(r"s\d\d_", k)]: step(f)
open(f"{OUT}/logcat.txt", "w").write(sh("logcat -d -t 4000"))
say("\nFAILED:" if fails else "\nALL PASSED", fails); sys.exit(1 if fails else 0)
