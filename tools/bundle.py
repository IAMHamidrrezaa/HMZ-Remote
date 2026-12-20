from pathlib import Path
import base64,hashlib,re,json
root=Path(__file__).resolve().parents[1]
def bundle():
    web=root/'web'
    data=json.loads((root/'app/src/main/assets/devices.json').read_text())
    rows=json.dumps(data,ensure_ascii=True,separators=(',',':')).replace('<',r'\u003c').replace('>',r'\u003e')
    (web/'db.js').write_text('const DATABASE=IR.group('+rows+').remotes;\n')
    html=(web/'index.html').read_text()
    css=(web/'style.css').read_text()
    for style in ('Regular','Bold'):
        path=style+'.woff'
        css=css.replace('url('+path+')','url(data:font/woff;base64,'+base64.b64encode((web/path).read_bytes()).decode()+')')
    html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
    hashes=[]
    for src in re.findall(r'<script src="([^"]+)"></script>',html):
        js=(web/src).read_text()
        assert '</script' not in js.lower()
        hashes.append("'sha256-"+base64.b64encode(hashlib.sha256(js.encode()).digest()).decode()+"'")
        html=html.replace('<script src="'+src+'"></script>','<script>'+js+'</script>')
    html=html.replace("script-src 'self'","script-src "+' '.join(hashes))
    target=root/'app/src/main/assets/index.html'
    target.parent.mkdir(exist_ok=True,parents=True)
    target.write_text(html)
    (target.parent/'Flipper-LICENSE.txt').write_bytes((root/'data/Flipper-LICENSE.txt').read_bytes())
    return html.encode()
if __name__=='__main__':print('Bundled',len(bundle()),'bytes')
