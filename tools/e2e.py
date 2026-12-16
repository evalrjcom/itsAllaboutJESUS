#!/usr/bin/env python3
"""Browser regression test. Usage: python3 tools/e2e.py  (needs: pip install playwright && playwright install chromium)"""
import subprocess, sys, time, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8799', '-d', str(root)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1); B = 'http://localhost:8799/'; fails = []
def eq(name, got, want):
    if got != want: fails.append(f'{name}: got {got!r}, want {want!r}')
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_context(viewport={'width': 390, 'height': 844}).new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(B + '#/l/1.1'); pg.wait_for_selector('#note'); pg.click('#note'); pg.keyboard.type('abc')
        pg.evaluate("location.hash='#/rev'"); pg.wait_for_timeout(200)
        eq('nav while note focused', pg.inner_text('main h1'), 'Revelation Explorer')
        for r in ['#/l/__proto__', '#/l/%E0%A4%A', '#/m/0', '#/m/99', '#/nope']:
            pg.goto(B + r); pg.reload(); pg.wait_for_selector('main h1'); eq(r, pg.inner_text('main h1'), 'Page not found')
        pg.goto(B + '#/l/2.3'); pg.wait_for_selector('#back:not([hidden])'); pg.click('#back'); pg.wait_for_timeout(150)
        eq('back->module', 'Who Is Jesus?' in pg.inner_text('main h1'), True)
        pg.goto(B + '#/l/1.1'); pg.reload(); pg.wait_for_selector('#note'); eq('note persisted', pg.input_value('#note'), 'abc')
        pg.evaluate("localStorage.setItem('iaaj.state.v1','{\"done\":{\"__proto__\":true,\"1.1\":true},\"notes\":{\"constructor\":\"x\"},\"theme\":\"evil\"}')")
        pg.goto(B); pg.reload(); pg.wait_for_selector('.hero'); eq('corrupt storage', '1 of 25' in pg.inner_text('.hero'), True)
        for r in ['#/', '#/m/3', '#/l/4.3', '#/iam', '#/iam/7', '#/beat', '#/beat/8', '#/rev', '#/ask', '#/respond', '#/me']:
            pg.goto(B + r); pg.wait_for_selector('main h1')
        # v1.1.0: streak logic across day boundaries (dates computed in the browser's local time)
        js = "(n)=>{const d=new Date();d.setDate(d.getDate()-n);const p=x=>String(x).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}"
        def streak_case(days_ago, count):
            pg.goto(B); pg.evaluate("([js,n,c])=>{const f=eval(js);localStorage.setItem('iaaj.state.v1',JSON.stringify({streak:{last:f(n),count:c,best:c}}))}", [js, days_ago, count])
            pg.goto(B + '#/today'); pg.reload(); pg.wait_for_selector('text=I read it today'); pg.click('text=I read it today'); pg.wait_for_timeout(200)
            return pg.evaluate("JSON.parse(localStorage.getItem('iaaj.state.v1')).streak.count")
        eq('streak continues from yesterday', streak_case(1, 3), 4)
        eq('streak resets after gap', streak_case(3, 7), 1)
        pg.goto(B); pg.evaluate("localStorage.setItem('iaaj.state.v1','{\"streak\":{\"last\":\"<b>\",\"count\":-5,\"best\":1e99},\"known\":[\"x\",1,\"John 3:16\"]}')")
        pg.goto(B + '#/me'); pg.reload(); pg.wait_for_selector('main h1'); eq('bad streak ignored', '0 days streak' in pg.inner_text('main'), True)
        pg.goto(B + '#/memorize'); pg.wait_for_selector('button.blank'); n0 = pg.locator('button.blank').count()
        pg.click('button.blank >> nth=0'); eq('reveal reduces blanks', pg.locator('button.blank').count(), n0 - 1)
        pg.click('text=Hard'); eq('hard hides more', pg.locator('button.blank').count() >= n0, True)
        pg.goto(B + '#/seeker'); pg.wait_for_selector('.card.tap'); eq('seeker steps', pg.locator('.card.tap').count(), 6)
        # v1.1.1 regressions
        pg.goto(B); pg.evaluate("(()=>{const d=new Date();d.setDate(d.getDate()+1);const p=x=>String(x).padStart(2,'0');localStorage.setItem('iaaj.state.v1',JSON.stringify({streak:{last:d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()),count:5,best:5}}))})()")
        pg.goto(B + '#/today'); pg.reload(); pg.wait_for_selector('main h1'); t = pg.inner_text('main')
        eq('future-dated streak kept', '5 days streak' in t and 'Read today' in t, True)
        pg.goto(B + '#/memorize'); pg.reload(); pg.wait_for_selector('button.blank'); pg.click('button.blank >> nth=0')
        eq('focus kept after reveal', pg.evaluate("document.activeElement.className"), 'blank')
        pg.goto(B + '#/l/1.1'); pg.reload(); pg.wait_for_selector('[data-fid=done]'); pg.click('[data-fid=done]'); pg.wait_for_timeout(100)
        eq('focus kept after toggle', pg.evaluate("document.activeElement.getAttribute('data-fid')"), 'done')
        pg.evaluate("() => { navigator.share = d => { window.__shared = d.url; return Promise.resolve(); }; }")
        pg.click('text=Share this lesson'); pg.wait_for_timeout(100)
        sh = pg.evaluate("window.__shared || ''"); eq('share url', sh.startswith(B) and sh.endswith('#/l/1.1') and 'null' not in sh, True)
        pg.goto(B + '#/memorize'); pg.click('#back'); pg.wait_for_timeout(100); eq('memorize back', pg.evaluate('location.hash'), '#/today')
        eq('js errors', errs, []); b.close()
finally:
    srv.terminate()
print('FAIL\n' + '\n'.join(fails) if fails else 'e2e OK'); sys.exit(1 if fails else 0)
