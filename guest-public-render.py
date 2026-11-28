"""Browser fixture for the public renderer. Run with Playwright/Chromium and a local KaTeX JS/CSS build.
Usage: KATEX_JS=/path/to/katex.js KATEX_CSS=/path/to/katex.css python tests/guest-public-render.py
Supports classic KaTeX and the ESM KaTeX distribution bundled in the test environment.
The actual core formatter and public renderer are extracted unchanged; the database is mocked.
"""
import os, re, base64, json
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parent.parent
core=(root/'09-core-app.js').read_text()
guest=(root/'25-publication-guest-home.js').read_text()
fmt=core[core.index('        const TBL_TOKEN_RE_SRC ='):core.index('        // [CODE34] Nhập trả lời ngắn')]
render=guest[guest.index('const guestTags='):guest.index('function unpackPublic')]
katex=Path(os.environ['KATEX_JS']).read_text()
match=re.search(r'export\{[^{}]*?(\w+) as default,[^{}]*\};\s*$', katex)
if match:
    katex=katex[:match.start()]+f'\nwindow.katex={match.group(1)};'
# Tiny legitimate PNG, a table with math and an image, group stimulus, every question type.
img='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aZ1sAAAAASUVORK5CYII='
enc=lambda s:base64.b64encode(s.encode()).decode()
image='@@IMG_'+enc(img+'#al=c')+'~360x180@@'
old_image='@@IMG_'+enc(img)+'@@'
table='@@TBL_'+enc(json.dumps({'w':[1000,1000],'bd':True,'rows':[[{'t':'$x$'},{'t':image}],[{'t':'$\\frac{1}{2}$'},{'t':'3'}]]}))+'@@'
unsafe='<img src="https://example.invalid/track" onerror="window.pwned=1"><script>window.pwned=1</script><svg onload="window.pwned=1"><foreignObject><div>bad</div></foreignObject></svg><b onclick="window.pwned=1">safe text</b>'
fixture={'id':'public-1','isPublished':True,'publishVisibility':'public','subtitle':'CHỦ ĐỀ MỚI 1','questions':[
 {'type':'mc','gid':'g','ginfo':'Bảng biến thiên:\n'+table,'text':'Cho hàm số $y=f(x)$ có bảng biến thiên\n'+image+'\nChọn khẳng định đúng?','options':[{'text':'$(-1;1)$'}, {'text':'$(-\\infty;-1)$'}, {'text':old_image}, {'text':'$\\mathbb{R}$'}],'correct':'A','solution':'PRIVATE SOLUTION'},
 {'type':'tf','gid':'g','text':'Đúng hay sai? '+r'$\sqrt{x^2+1}$, $\overrightarrow{AB}$','options':[{'text':r'\(x>0\)'},{'text':'$$\\frac{1}{2}$$'}, {'text':'$SA$$\\perp$$(ABCD)$'}, {'text':unsafe}],'tfAnswers':[True,False,True,False]},
 {'type':'sa','text':'Tìm $x$ trong $x+1=2$. '+r'\(x<2\)', 'shortAnswer':'SECRETANSWER'},
 {'type':'mc','text':'Hình lỗi @@IMG_incomplete','options':['A','B','C','D']}
]}
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844})
    page.route('**/*',lambda route:route.abort())
    page.set_content('<section id="guest-home"><section id="guest-preview" hidden></section></section>')
    page.add_style_tag(content=(root/'02-main-ui.css').read_text()+(root/'20-guest-home.css').read_text()+Path(os.environ['KATEX_CSS']).read_text())
    page.add_script_tag(content=katex)
    page.add_script_tag(content=fmt+'\n'+render+'\nconst root=document.getElementById("guest-home");let items=[];function publicList(){return items.filter(x=>x.isPublished===true&&x.publishVisibility==="public");} window.testItems=(x)=>items=x;window.testPreview=previewTopic;')
    page.evaluate('x=>{testItems([x,{...x,id:"private",publishVisibility:"private"}]);testPreview(x)}',fixture)
    preview=page.locator('#guest-preview')
    assert preview.locator('.guest-question').count()==4
    assert preview.locator('.guest-group').count()==1
    assert preview.locator('.katex').count()>=10
    assert preview.locator('.katex math').count()>=10
    assert preview.locator('.katex-error').count()==0
    assert preview.locator('img').count()==3
    assert preview.locator('img').evaluate_all('(xs)=>Promise.all(xs.map(x=>x.decode().then(()=>x.naturalWidth>0).catch(()=>false)))')==[True,True,True]
    assert preview.locator('table.q-tbl').count()==1
    assert preview.locator('.guest-option strong').all_text_contents()[:8]==['A.','B.','C.','D.','a)','b)','c)','d)']
    assert preview.locator('.guest-short-answer').count()==1
    text=preview.inner_text()
    assert '@@IMG_' not in text and '@@TBL_' not in text
    assert 'SECRETANSWER' not in text and 'PRIVATE SOLUTION' not in text
    assert preview.locator('[onerror],[onload],[onclick],script,foreignObject, img[src^="http"]').count()==0
    assert not page.evaluate('window.pwned')
    assert page.locator('#guest-home').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
    assert page.evaluate('()=>{testPreview({id:"private"});return document.querySelectorAll(".guest-question").length}')==4
    print('PASS Chromium '+page.evaluate('katex.version')+': actual KaTeX HTML/MathML, embedded PNGs, Word table, MC/TF/SA, group data, damaged token, inert remote HTML, no answer disclosure in preview, public-only, 390px width')
    # Render when KaTeX is late: trigger the existing library-loading path and
    # verify that the open question is repainted rather than requiring a reload.
    page.evaluate('()=>{window.savedKatex=window.katex;delete window.katex;window.__code98LoadLib=()=>Promise.resolve().then(()=>{window.katex=window.savedKatex});testPreview({id:"public-1"})}')
    page.wait_for_function('document.querySelectorAll("#guest-preview .katex").length>=10')
    assert preview.locator('.guest-math-status').count()==0
    print('PASS late KaTeX recovery rerenders current preview')
    page.set_viewport_size({'width':1280,'height':900})
    assert page.locator('#guest-home').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
    print('PASS desktop width 1280px')
    browser.close()
