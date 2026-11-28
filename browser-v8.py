from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844})
    def route(r):
        from urllib.parse import urlparse
        u=urlparse(r.request.url)
        f=Path.cwd()/u.path.lstrip('/')
        if u.hostname=='v8.test' and f.is_file(): r.fulfill(path=str(f))
        else: r.abort()
    page.route('**/*',route)
    page.goto('http://v8.test/index.html',wait_until='load')
    page.wait_for_selector('#guest-search',state='attached')
    assert page.locator('#guest-subject-nav button').count()==8
    page.locator('#guest-subject-nav button').nth(1).click(force=True)
    assert page.locator('#guest-subject-nav button').nth(1).get_attribute('aria-pressed')=='true'
    assert page.evaluate("typeof V8Reliability === 'object'")
    assert page.evaluate("!V8Reliability.safeKey('matrix_teacher_auth_v1') && V8Reliability.safeKey('matrix_student_results_v1')")
    print('PASS Chromium guest navigation, search control, V8 module, backup key filter (external requests blocked)')
    browser.close()
