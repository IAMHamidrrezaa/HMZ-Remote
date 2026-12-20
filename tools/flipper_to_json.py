#!/usr/bin/env python3
"""Read genuine Flipper .ir records from a folder or ZIP. No external modules.
The default build merges into the app's devices.json by remote ID. An alternate
--output path creates a separate JSON file for on-device import."""
import argparse, json, re, zipfile, hashlib, sys, os
from pathlib import Path, PurePosixPath
from bundle import root,bundle
DEFAULT=root/'app/src/main/assets/devices.json'
MAX_FILE=512000
LIMITS={'nec':(8,8),'necext':(16,16),'nec42':(13,8),'nec42ext':(26,16),
    'samsung32':(8,8),'sirc':(5,7),'sirc15':(8,7),'sirc20':(13,7),'rc5':(5,7),
    'rc5x':(5,7),'rc6':(8,8),'pioneer':(8,8),'kaseikyo':(26,10),'jvc':(8,8),
    'rca':(4,8),'sharp':(5,8),'denon':(5,8)}
ALIAS={'samsung':'samsung32','sony':'sirc','sony12':'sirc','sony15':'sirc15','sony20':'sirc20','lg':'nec'}
def little(s):
    if not re.fullmatch(r'[\da-fA-F]{2}(?:\s+[\da-fA-F]{2}){0,3}',s):raise ValueError('bad hex')
    return int.from_bytes(bytes.fromhex(s),'little')
def parse_ir(text,stats=None):
    if stats is None:stats={'skipped':0}
    items=[];seen=set()
    for block in re.split(r'(?im)^[ \t]*name[ \t]*:[ \t]*',text.lstrip('\ufeff'))[1:]:
        lines=block.splitlines()
        try:
            label=lines[0].strip()
            if not label or len(label)>48 or len(items)>=180:raise ValueError('label or size')
            fields={}
            for line in lines[1:]:
                if line.lstrip().startswith('#') or ':' not in line:continue
                k,v=line.split(':',1);fields[k.strip().lower()]=v.strip()
            if fields.get('type','parsed').lower()=='raw':
                f=int(fields['frequency']);data=list(map(int,fields['data'].split()))
                if not (20000<=f<=60000 and 3<=len(data)<=1500 and min(data)>0 and sum(data)<=1700000 and max(data)<=1000000):
                    raise ValueError('raw')
                row=dict(label=label,protocol='raw',frequency=f,data=data)
            else:
                p=fields['protocol'].lower()
                p=ALIAS.get(p,p);a,c=little(fields['address']),little(fields['command'])
                ab,cb=LIMITS[p]
                if a>=1<<ab or c>=1<<cb:raise ValueError('range')
                row=dict(label=label,protocol=p,address=a,command=c)
            key=json.dumps(row,sort_keys=True)
            if key not in seen:items.append(row);seen.add(key)
        except (ValueError,KeyError,IndexError):
            stats['skipped']+=1
    return items
def files(src,match):
    def accept(path,size):
        return 0<size<=MAX_FILE and path.lower().endswith('.ir') and match.casefold() in path.casefold()
    if src.is_dir():
        for f in sorted(src.rglob('*')):
            if not f.is_file() or f.is_symlink():continue
            path=f.relative_to(src).as_posix()
            if accept(path,f.stat().st_size):yield path,f.read_bytes()
    elif zipfile.is_zipfile(src):
        with zipfile.ZipFile(src) as z:
            for info in z.infolist():
                path=info.filename
                if not accept(path,info.file_size) or info.flag_bits&1:continue
                with z.open(info) as reader:raw=reader.read(MAX_FILE+1)
                if len(raw)<=MAX_FILE:yield path,raw
    else:raise SystemExit('Choose a directory or a ZIP file containing .ir files.')
def convert(src,match=''):
    stats={'skipped':0,'files':0};out=[];total=0
    for path,raw in files(src,match):
        total+=len(raw)
        if total>512*1024*1024:raise SystemExit('Input too large. Narrow the set with --match.')
        path=re.sub('(?i)^Flipper-IRDB(?:-main|-master)?/','',path)
        f=PurePosixPath(path);brand=f.parent.name or 'Generic';dtype=f.parent.parent.name or 'other'
        model=f.stem.replace('_',' ')
        if brand.casefold() not in model.casefold():model=brand+' '+model
        rid='fl_'+hashlib.sha256(path.encode()).hexdigest()[:20]
        items=parse_ir(raw.decode('utf-8-sig',errors='replace'),stats)
        if items:stats['files']+=1
        for row in items:out.append(dict(brand=brand,model=model,remote=rid,type=dtype,**row))
    return out,stats
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source',nargs='?',type=Path,default=root/'Flipper-IRDB')
    parser.add_argument('--match',default='',help='Substring of a source path, for example Car_Multimedia')
    parser.add_argument('--output',type=Path,default=DEFAULT)
    args=parser.parse_args()
    rows,stats=convert(args.source,args.match)
    if not rows:raise SystemExit('No supported commands found. No files written.')
    out=args.output.resolve()
    if out==DEFAULT and out.exists():
        imported={r['remote'] for r in rows}
        rows=[r for r in json.loads(out.read_text(encoding='utf-8')) if r.get('remote') not in imported]+rows
    if len(rows)>250000:raise SystemExit('More than 250000 rows. Use --match or load the ZIP in the app.')
    text='[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n'
    if len(text.encode())>24*1024*1024:raise SystemExit('Output exceeds 24 MiB. Use --match or load the ZIP in the app.')
    out.parent.mkdir(parents=True,exist_ok=True)
    tmp=out.with_suffix('.json.tmp');tmp.write_text(text,encoding='utf-8');os.replace(tmp,out)
    if out==DEFAULT:bundle()
    print('Imported',stats['files'],'remotes, skipped',stats['skipped'],'commands. Total rows',len(rows),out)
if __name__=='__main__':main()

