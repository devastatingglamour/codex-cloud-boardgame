"""Real Chromium, isolated storage for desktop & mobile. Requires Python Playwright and Chromium outside runtime.
python qa/browser_smoke.py [same-origin QA URL] [optional evidence directory]
Default starts an isolated temporary functional-test server+DB (not hosting/publishing).
"""
import os,re,sys,tempfile,socket,subprocess,shutil,time,urllib.request
from contextlib import ExitStack
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
evidence=Path(sys.argv[2]) if len(sys.argv)>2 else (Path(os.environ['QA_SCREENSHOTS']) if os.environ.get('QA_SCREENSHOTS') else None)
def shot(page,name):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), name+' viewport overflow'
    if evidence:
        evidence.mkdir(parents=True,exist_ok=True);page.screenshot(path=str(evidence/(name+'.png')),animations='disabled',full_page=False)
def do(page,target):return page.locator('[data-do="'+target+'"]').first
def select_card(p):
    x=p.locator('.handcard.available').first;x.click()
    if p.locator('[data-tiger=pirate]').count():p.locator('[data-tiger=pirate]').click()
    do(p,'play').click()
def first_bid(p,n='0'):
    p.locator('[data-bid="'+n+'"]').click();do(p,'bid').click()
with ExitStack() as st:
    if len(sys.argv)>1: url=sys.argv[1]
    else:
        tmp=st.enter_context(tempfile.TemporaryDirectory());sock=socket.socket();sock.bind(('127.0.0.1',0));port=sock.getsockname()[1];sock.close()
        server=subprocess.Popen(['node','server.mjs'],cwd=root,env={**os.environ,'SKULL_DB':tmp+'/test.sqlite','HOST':'127.0.0.1','PORT':str(port)},stdout=subprocess.DEVNULL)
        def shutdown(): server.terminate();server.wait(5)
        st.callback(shutdown);url=f'http://127.0.0.1:{port}'
        for _ in range(80):
            try:
                with urllib.request.urlopen(url+'/api/health',timeout=1):break
            except OSError:time.sleep(.08)
        else:raise AssertionError('server did not start')
    pw=st.enter_context(sync_playwright())
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH',shutil.which('chromium')),headless=True,args=['--disable-dev-shm-usage']);st.callback(b.close)
    print('Chromium',b.version,flush=True);errors=[]
    def screen(w,h,m):
        ctx=b.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m,device_scale_factor=1,reduced_motion='reduce',locale='zh-CN')
        p=ctx.new_page();p.set_default_timeout(5500);p.on('pageerror',lambda ex:errors.append(str(ex)))
        views=[]
        def capture(resp):
            if '/api/rooms' in resp.url and resp.status in (200,201):
                try:
                    data=resp.json().get('view')
                    if data:views.append(data)
                except Exception:pass
        p.on('response',capture);p.goto(url,wait_until='networkidle');return p,views
    A,va=screen(1280,820,False); B,vb=screen(360,800,True);shot(A,'desktop-home');shot(B,'mobile-home')
    do(B,'tutorial').click();expect(B.locator('#sheet')).to_be_visible()
    B.locator('[data-tutbid="1"]').click();B.locator('[data-tutcard="green"]').click();shot(B,'mobile-tutorial');do(B,'close').click()
    assert not vb,'tutorial must not create a room'
    do(B,'rules').click();expect(B.locator('#sheet')).to_contain_text('灰胡子');do(B,'close').click()
    A.locator('#nickname').fill('灯塔甲');A.locator('#entry button[type=submit]').focus();A.keyboard.press('Enter')
    expect(A.locator('.code-pill')).to_be_visible();code=A.locator('.code-pill').inner_text()
    do(B,'tab-join').click();B.locator('#nickname').fill('桅杆乙');B.locator('#roomcode').fill(code);B.locator('#entry button[type=submit]').click()
    expect(A.locator('.seats-list')).to_contain_text('桅杆乙')
    A.locator('#bot-count').select_option('1');do(A,'start').click()
    expect(B.locator('.handcard')).to_have_count(1);expect(A.locator('.handcard')).to_have_count(1)
    aCard=A.locator('.handcard').get_attribute('data-card');bCard=B.locator('.handcard').get_attribute('data-card');assert aCard!=bCard
    first_bid(A,'1');expect(B.locator('.seat').filter(has_text='灯塔甲')).to_contain_text('已报');assert '目标' not in B.locator('.seat').filter(has_text='灯塔甲').inner_text()
    assert va[-1]['me']!=vb[-1]['me'];assert vb[-1]['players'][0]['bid'] is None;assert vb[-1]['hand'][0]['id']==bCard
    for x in vb[-1]['players']:assert 'hand' not in x and 'token' not in x
    B.reload();expect(B.locator('.handcard')).to_have_count(1);assert bCard==B.locator('.handcard').get_attribute('data-card');first_bid(B)
    shot(B,'mobile-table')
    for _ in range(2):
        deadline=time.monotonic()+7
        while not any(p.locator('.handcard.available').count() for p in (A,B)) and time.monotonic()<deadline:B.wait_for_timeout(100)
        mover=next(p for p in (A,B) if p.locator('.handcard.available').count());select_card(mover)
    expect(A.locator('.score')).to_be_visible();expect(B.locator('.score')).to_be_visible();assert A.locator('.score').inner_text()==B.locator('.score').inner_text()
    shot(A,'desktop-score');shot(B,'mobile-score')
    print('PASS two real contexts: keyboard create, mobile tutorial/rules, invite by code, digital opponents, privacy, reload, both humans play, identical scorecard; no viewport overflow',flush=True)
    solo,vs=screen(360,800,True);do(solo,'practice').click(); played=0
    for r in range(1,11):
        expect(solo.locator('.handcard')).to_have_count(r);first_bid(solo)
        for i in range(r):
            expect(solo.locator('.handcard.available').first).to_be_visible()
            if r==10 and i==0:shot(solo,'mobile-ten-cards')
            select_card(solo);played+=1
        expect(solo.locator('.score').first).to_be_visible()
        if r<10:do(solo,'next').click()
    assert played==55;assert vs[-1]['phase']=='finished';assert len(vs[-1]['history'])==10;shot(solo,'mobile-final')
    assert not errors,errors;print('PASS mobile solo through 10 rounds / 55 real UI plays; final standings and 10 scorecards; no page exceptions',flush=True)
