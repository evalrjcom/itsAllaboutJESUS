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
        eq('js errors', errs, []); b.close()
finally:
    srv.terminate()
print('FAIL\n' + '\n'.join(fails) if fails else 'e2e OK'); sys.exit(1 if fails else 0)
