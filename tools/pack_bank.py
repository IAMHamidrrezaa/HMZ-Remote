"""Pack a user-supplied Flipper database into independently compressed button maps.
No extraction to filesystem. Different models may refer to a shared map.
Usage: python tools/pack_bank.py input.zip"""
import sys,json,re,zipfile,base64,zlib,hashlib,collections
from pathlib import Path,PurePosixPath
from flipper_to_json import ALIAS,LIMITS,little
from bundle import root,bundle

GROUPS={
'Car_Multimedia':('car','مولتی‌مدیای خودرو'),'Head_Units':('car','ضبط خودرو'),
'Audio_and_Video_Receivers':('audio','گیرنده صوتی و تصویری'),'CD_Players':('audio','پخش دیسک'),
'MiniDisc':('audio','مینی‌دیسک'),'SoundBars':('audio','ساندبار'),'Speakers':('audio','اسپیکر'),
'TVs':('tv','تلویزیون'),'Universal_TV_Remotes':('tv','ریموت عمومی تلویزیون'),
'TV_Tuner':('tv','گیرنده تلویزیون'),'Cable_Boxes':('tv','گیرنده کابلی'),
'DVB-T':('tv','گیرنده دیجیتال'),'Streaming_Devices':('tv','پخش آنلاین'),
'LED_Lighting':('light','روشنایی و LED'),
'Projectors':('tv','پروژکتور'),'Blu-Ray':('tv','بلوری'),
'DVD_Players':('tv','پخش DVD'),'Monitors':('tv','مانیتور'),'VCR':('tv','ویدئو'),
'ACs':('other','کولر و تهویه'),'Fans':('other','پنکه'),'Air_Purifiers':('other','تصفیه هوا'),
'Vacuum_Cleaners':('other','جاروبرقی'),'Window_cleaners':('other','شیشه پاک‌کن'),
'Heaters':('other','بخاری'),'Fireplaces':('other','شومینه'),'Humidifiers':('other','رطوبت‌ساز'),
'Cameras':('other','دوربین'),'Toys':('other','اسباب‌بازی'),'CCTV':('other','دوربین مداربسته'),
'Consoles':('other','کنسول'),'Computers':('other','رایانه'),'Clocks':('other','ساعت'),
'Miscellaneous':('other','متفرقه'),'Touchscreen_Displays':('tv','نمایشگر لمسی'),
'Digital_Signs':('tv','تابلوی دیجیتال'),'Multimedia':('other','چندرسانه‌ای')}
def tidy(s):return re.sub(r'\s+',' ',s.replace('_',' ')).strip()
def compact(s):return re.sub(r'[\W_]+','',s).casefold()
def details(path):
    parts=path.split('/');stem=tidy(PurePosixPath(path).stem)
    bucket=parts[0];converted=bucket=='_Converted_'
    source=parts[1] if converted else 'IR'
    brand=tidy(parts[-2]) if len(parts)>2 else ''
    group,kind=GROUPS.get(bucket,('other',tidy(bucket)))
    if source=='CSV' and len(parts)>5:
        brand=tidy(parts[3]);dec=tidy(parts[4]).replace('Unknown ','')
        stem=dec+' · '+PurePosixPath(path).stem.replace('_',',')
    if converted:
        if source=='Power_off.ir':return ('کدهای پاور عمومی','other','کد عمومی','Flipper','IR')
        if brand=='EXAMPLE':return (stem+' · '+brand,'other','کد عمومی','Flipper',source)
        group,kind='other','سایر مدل‌ها'
        t=' '+stem.casefold()+' '
        if re.search(r'\brm-rk|\bdeh-|\bcar (stereo|radio|audio)|^ car multimedia',t): group,kind='car','ضبط خودرو'
        elif re.search('air conditioner|air conditioning',t):group,kind='other','کولر و تهویه'
        elif re.search('projector|projection',t):group,kind='tv','پروژکتور'
        elif re.search('soundbar|sound bar',t):group,kind='audio','ساندبار'
        elif re.search('light(ing)?|rgb|lamp|dimmer|led strip',t):group,kind='light','روشنایی و LED'
        elif re.search(r'\btv\b|\bhdtv|plasma|\blcd\b|television|smarttv|oled tv',t):group,kind='tv','تلویزیون'
        elif re.search('satellite|satelite|cable box|dvb|receiver hddvr|hdtv tuner|^ dss |^ sat ',t):group,kind='tv','گیرنده تلویزیون'
        elif re.search('speaker|boombox',t):group,kind='audio','اسپیکر'
        elif re.search(r'\b(amp|dsp|mp3|cd|av|avr|stereo|hifi)\b|receiver|amplifier|audio|cassette|karaoke|jukebox|tuner|sound|music|surround|mini system|ipod|^ avr[-0-9]',t):group,kind='audio','سیستم صوتی'
        elif re.search('dvd|blu-ray|blu ray|vcr|video|laser disc|bluray',t):group,kind='tv','پخش تصویری'
        elif re.search(r'\bfan\b',t):group,kind='other','پنکه'
        elif 'monitor' in t:group,kind='tv','مانیتور'
    if bucket=='Car_Multimedia' and parts[1]=='CD_Players':kind='ضبط خودرو'
    if '/Advanced_FM_Car_Transmitter/' in path:group,kind='car','فرستنده FM خودرو'
    if not brand:brand=stem.split()[0] if stem else 'Generic'
    if not compact(stem).startswith(compact(brand)):stem=brand+' '+stem
    return stem,group,kind,brand,source
KEYS={'volup':'plus','vol+':'plus','volumeup':'plus','volume+':'plus','volumedown':'minus','volumedn':'minus',
 'vol-':'minus','volume-':'minus','volminus':'minus','volplus':'plus','voldown':'minus','voldn':'minus',
 'ch+':'chup','ch-':'chdn','channel+':'chup','channel-':'chdn','chup':'chup','channelup':'chup',
 'chdn':'chdn','chdown':'chdn','channeldown':'chdn','chnext':'chup','chprev':'chdn',
 'volmute':'mute','play/pause':'toggle','playpause':'toggle','enter':'ok','select':'ok','poweron':'on','poweroff':'off',
 'pwr':'power','on/off':'power','poweron/off':'power','poweronoff':'power','bright+':'brighter','bright-':'darker',
 'brightness+':'brighter','brightness-':'darker','brightnessup':'brighter','brightnessdn':'darker','brightnessdown':'darker',
 'src':'source','previous':'prev','input':'source','disp':'display','return':'back','unknown':'کلید','settings':'setup',
 'rew':'rewind','ffwd':'forward','fastforward':'forward','channeldn':'chdn'}
for key in 'power plus minus mute play pause stop menu up down right left ok next prev back exit mode source on off red green blue white yellow orange purple pink cyan brighter darker toggle info sleep radio cd sound audio eq display repeat random timer swing speed clear guide rewind forward record subtitle setup zoom home tools'.split():KEYS[key]=key
def keyname(s,cat):
    s=tidy(s)
    k=re.sub('^key ','',s.lower()).replace(' ','')
    if cat=='light' and k in ('r','g','b','w'):return dict(r='red',g='green',b='blue',w='white')[k]
    return KEYS.get(k,s)
def record(o,counters):
    if o['type'].lower()=='raw':
        f=int(o['frequency']);p=list(map(int,o['data'].split()))
        if len(p)%2==0 and p and p[-1]>0:p.pop() # final off time carries no information
        if not (20000<=f<=60000 and 3<=len(p)<=1500 and min(p)>0 and max(p)<=1000000 and sum(p)<=1700000):
            raise ValueError('raw')
        return ['RAW',f,p]
    p=o['protocol'].lower();p=ALIAS.get(p,p)
    if p=='nec' and re.fullmatch('0x [0-9a-fA-F]{2} [0-9a-fA-F]{2} [0-9a-fA-F]{2}',o['command']):
        num=int(o['command'].replace(' ',''),16)
        if num>>16==255 and (num&255)^((num>>8)&255)==255:
            counters['normalized']+=1;return ['HEX',num]
    a,c=little(o['address']),little(o['command'])
    if p=='nec' and a>255 and a<65536 and (a>>8)^(a&255)==255:
        if c<256 or (c<65536 and (c>>8)^(c&255)==255):
            a,c=a&255,c&255;counters['normalized']+=1
    ab,cb=LIMITS[p]
    if a>=1<<ab or c>=1<<cb:raise ValueError('range')
    return [p,a,c]
def compact_json(v):return json.dumps(v,ensure_ascii=True,separators=(',',':')).replace('<',r'\u003c').replace('>',r'\u003e')
def compile_bank(filename):
    counter=collections.Counter();protos=collections.Counter();types=collections.Counter()
    models=[];payload=[];ref={};seen=set();skips=[];notes=[];uniques=set();digest=hashlib.sha256()
    with zipfile.ZipFile(filename) as z:
        for i in sorted(z.infolist(),key=lambda i:i.filename):
            if not i.filename.lower().endswith('.ir'):continue
            if i.file_size>2000000 or i.flag_bits&1:raise ValueError('invalid member size or encryption')
            path=re.sub('(?i)^Flipper-IRDB(?:-main|-master)?/','',i.filename)
            raw=z.read(i);digest.update(path.encode()+b'\0'+raw)
            name,cat,kind,brand,source=details(path)
            counter['ir_files']+=1
            if counter['ir_files']>40000:raise ValueError('too many files')
            rid='f'+hashlib.sha256(path.encode()).hexdigest()[:20]
            assert rid not in seen;seen.add(rid)
            keys={};counts=collections.Counter();distinct=set();rejected=0
            text=raw.decode('utf-8-sig')
            for block in re.split(r'(?im)^[ \t]*name:[ \t]*',text)[1:]:
                counter['source_commands']+=1
                try:
                    lines=block.splitlines();k=keyname(lines[0],cat)
                    if not k or len(k)>150:raise ValueError('name')
                    o={}
                    for line in lines[1:]:
                        if line.startswith('#') or ':' not in line:continue
                        a,v=line.split(':',1);o[a.strip().lower()]=v.strip()
                    code=record(o,counter)
                except (KeyError,IndexError,ValueError):
                    rejected+=1;counter['invalid_commands']+=1;continue
                sig=(k,compact_json(code))
                if sig in distinct:counter['duplicates_within_file']+=1;continue
                distinct.add(sig);counts[k]+=1
                key=k if counts[k]==1 else k+' '+str(counts[k])
                while key in keys:
                    counts[k]+=1;key=k+' '+str(counts[k])
                keys[key]=code;protos[code[0]]+=1
            if not keys:skips.append(path);continue
            if rejected:notes.append([path,rejected])
            encoded=compact_json(keys).encode('ascii')
            fid=hashlib.sha256(encoded).digest()
            if fid not in ref:
                ref[fid]=len(payload)
                payload.append([len(encoded),base64.b64encode(zlib.compress(encoded,9,wbits=-15)).decode('ascii')])
            models.append([rid,name,cat,kind,brand,source,len(keys),ref[fid]])
            types[cat]+=1;counter['model_files']+=1;counter['bank_commands']+=len(keys)
            uniques.add(brand.casefold())
    counter['shared_maps']=len(models)-len(payload);counter['button_maps']=len(payload)
    report=dict(counts=dict(counter),categories=dict(types),protocols=dict(protos),ir_digest=digest.hexdigest(),
                excluded_files=skips,partial_files=notes)
    (root/'data/bank-report.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
    (root/'web/packed.js').write_text('const PACKED_MODELS='+compact_json(models)+';\nconst PACKED_MAPS='+compact_json(payload)+';\n')
    print(counter,dict(types),'excluded',len(skips),'partial',len(notes))
if __name__=='__main__':
    compile_bank(Path(sys.argv[1]) if len(sys.argv)>1 else root/'data/signals.zip')
    bundle()
