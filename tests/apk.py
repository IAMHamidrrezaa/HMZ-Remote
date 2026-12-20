"""Independent format and signature checks for the SDK-free package. Not an emulator."""
from pathlib import Path
import struct,sys,hashlib,zipfile,zlib,io
from cryptography import x509
from cryptography.hazmat.primitives import serialization as ser,hashes
from cryptography.hazmat.primitives.asymmetric import padding
def rd(data,offset=0,fmt='I'):
    return struct.unpack_from('<'+fmt,data,offset)[0]
def le(n):return n.to_bytes(4,'little')
def consume(data):
    n=rd(data)
    assert 4+n<=len(data)
    return data[4:4+n],data[4+n:]
def only(data):
    part,rest=consume(data)
    assert not rest
    return part
def signature(b):
    pos=len(b)-22
    assert b[pos:pos+4]==b'PK\x05\x06'
    cd=rd(b,pos+16)
    assert b[cd-16:cd]==b'APK Sig Block 42'
    start=cd-8-rd(b,cd-24,'Q')
    assert rd(b,start,'Q')==cd-start-8 and rd(b,start+8,'Q')==cd-start-40
    assert rd(b,start+16)==0x7109871a
    signed,tail=consume(only(only(b[start+20:cd-24])))
    sig,tail=consume(tail)
    pk=only(tail)
    dig,tail=consume(signed)
    cert,tail=consume(tail)
    assert only(tail)==b''
    cert=x509.load_der_x509_certificate(only(cert))
    assert cert.public_key().public_bytes(ser.Encoding.DER,ser.PublicFormat.SubjectPublicKeyInfo)==pk
    assert rd(only(sig))==rd(only(dig))==259
    cert.public_key().verify(only(only(sig)[4:]),signed,padding.PKCS1v15(),hashes.SHA256())
    pieces=[]
    for part in (b[:start],b[cd:pos],b[pos:pos+16]+le(start)+b[-2:]):
        view=io.BytesIO(part)
        while chunk:=view.read(1<<20):
            pieces.append(hashlib.sha256(b'\xa5'+le(len(chunk))+chunk).digest())
    assert hashlib.sha256(b'\x5a'+le(len(pieces))+b''.join(pieces)).digest()==only(only(dig)[4:])
    print('PASS APK v2 signature, cert SHA256',cert.fingerprint(hashes.SHA256()).hex())
def chunks(buf,off=0):
    while off<len(buf):
        t,h,n=struct.unpack_from('<HHI',buf,off)
        assert 8<=h<=n<=len(buf)-off and n%4==0
        yield t,buf[off:off+n]
        off+=n
def strings(chunk):
    start=rd(chunk,20)
    for k in range(rd(chunk,8)):
        p=start+rd(chunk,28+4*k)
        yield chunk[p+2:p+2+rd(chunk,p,'H')*2].decode('utf-16le')
def manifest(b):
    assert rd(b,4)==len(b)
    stack=[];tags={}
    for t,c in chunks(b,8):
        if t==1:ss=list(strings(c))
        if t==384:res=struct.unpack_from('<%dI'%((len(c)-8)//4),c,8)
        if t==258:
            name=ss[rd(c,20)]
            stack.append(name);tags[name]={}
            indices=[]
            assert rd(c,24,'H')==20 and rd(c,26,'H')==20
            for j in range(rd(c,28,'H')):
                ns,key,raw,size,_,typ,val=struct.unpack_from('<IIIHBBI',c,36+20*j)
                assert size==8
                if ns!=0xffffffff:
                    assert ss[ns]=='http://schemas.android.com/apk/res/android'
                    indices.append(res[key])
                tags[name][ss[key]]=ss[val] if typ==3 else val
            assert indices==sorted(indices)
        if t==259:assert stack.pop()==ss[rd(c,20)]
    assert not stack and tags['manifest']['package']=='ir.hmz.remote'
    assert tags['manifest']['versionCode']==3 and tags['manifest']['versionName']=='1.2'
    assert tags['uses-sdk']==dict(minSdkVersion=21,targetSdkVersion=34)
    assert tags['uses-permission']['name']=='android.permission.TRANSMIT_IR'
    assert tags['uses-feature']['required']==0
    assert tags['application']['icon']==0x7f010000
    assert tags['activity']['exported']==0xffffffff
    assert tags['action']['name']=='android.intent.action.MAIN'
    assert tags['category']['name']=='android.intent.category.LAUNCHER'
    print('PASS manifest',tags['activity'])
def resources(r,files):
    (a,g),(t,p)=chunks(r,12)
    assert a==1 and t==512 and rd(p,8)==127
    (a,s),(a2,k),(ts,spec),(tt,typ)=chunks(p,rd(p,2,'H'))
    assert list(strings(s))==['drawable'] and list(strings(k))==['icon']
    assert ts==514 and tt==513 and rd(typ,8)==1 and rd(typ,12)==1
    entry=rd(typ,16)+rd(typ,rd(typ,2,'H'))
    assert rd(typ,entry,'H')==8 and typ[entry+11]==3
    assert list(strings(g))[rd(typ,entry+12)] in files
    print('PASS resources')
def dex(b):
    def u(pos):
        n=0;k=0
        while True:
            x=b[pos];pos+=1
            n|=(x&127)<<k;k+=7
            if x<128:return n,pos
    assert b[:8]==b'dex\n035\0'
    assert rd(b,8)==zlib.adler32(b[12:])
    assert b[12:32]==hashlib.sha1(b[32:]).digest()
    assert rd(b,32)==len(b) and rd(b,36)==112
    md=rd(b,52);last=-1;starts={}
    for j in range(rd(b,md)):
        typ,zero,count,pos=struct.unpack_from('<HHII',b,md+4+j*12)
        assert zero==0 and count>=1 and last<pos<len(b) and typ not in starts
        starts[typ]=pos;last=pos
    ss=[]
    for j in range(rd(b,56)):
        n,off=u(rd(b,starts[1]+4*j));ss.append(b[off:off+n].decode())
    assert ss==sorted(set(ss))
    types=[ss[rd(b,starts[2]+j*4)] for j in range(rd(b,64))]
    assert types==sorted(set(types))
    methods=[]
    for j in range(rd(b,88)):
        cls,pr,name=struct.unpack_from('<HHI',b,starts[5]+j*8)
        methods.append((cls,name,pr))
    assert methods==sorted(set(methods))
    def method(x):return ss[methods[x][1]]
    cls=starts[6];anno=rd(b,cls+20);pos=rd(b,cls+24)
    assert types[rd(b,cls)]=='Lir/hmz/remote/MainActivity;'
    assert types[rd(b,cls+8)]=='Landroid/app/Activity;'
    names=[]
    for k in range(rd(b,anno+8)):
        idx,directory=struct.unpack_from('<II',b,anno+16+k*8)
        names.append(method(idx))
        ptr=rd(b,directory+4);assert b[ptr]==1
        assert types[u(ptr+1)[0]]=='Landroid/webkit/JavascriptInterface;'
    assert set(names)=={'ready','send','pickFile','audio','closeApp','readBlock','closeFile','openProfile'}
    assert set(x for x in ss if x.startswith('https://'))=={'https://github.com/IAMHamidrrezaa','https://t.me/hmz_ir'}
    assert 'android.intent.action.VIEW' in ss and 'startActivity' in ss
    nstatic,pos=u(pos);nfields,pos=u(pos);nd,pos=u(pos);nv,pos=u(pos)
    assert (nstatic,nfields,nd,nv)==(0,2,1,13)
    for j in range(nfields*2):_,pos=u(pos)
    blocks={}
    for n in (nd,nv):
        idx=0
        for j in range(n):
            inc,pos=u(pos);idx+=inc;flags,pos=u(pos);code,pos=u(pos)
            assert flags&1 and code%4==0
            regs,ins,outs,tries,debug,size=struct.unpack_from('<HHHHII',b,code)
            words=struct.unpack_from('<%dH'%size,b,code+16)
            assert 0<ins<=regs<=16
            boundaries=set();targets=[]
            pc=0
            while pc<size:
                boundaries.add(pc);w=words[pc];op=w&255
                length=1
                if op in [0x13,0x1a,0x1f,0x22,0x23,0x29,0x46,0x4b,0x54,0x5b,0x90,0x93,0xd8,0xda] or 0x32<=op<=0x3d:length=2
                elif op in [0x14,0x6e,0x6f,0x70,0x71]:length=3
                else: assert op in [10,12,13,14,15,17,0x21],hex(op)
                if op==0x29 or 0x32<=op<=0x3d:
                    targets.append(pc+((words[pc+1]+32768)%65536-32768))
                if 0x6e<=op<=0x71:
                    meth=methods[words[pc+1]]
                    args=rd(b,starts[3]+meth[2]*12+8)
                    assert (rd(b,args) if args else 0)+int(op!=0x71)==w>>12<=outs
                    assert all((words[pc+2]>>(4*k))&15<regs for k in range(w>>12))
                pc+=length
            assert pc==size and set(targets)<=boundaries
            if tries:
                off=code+16+((size+1)//2)*4
                for k in range(tries):
                    begin,length,handler=struct.unpack_from('<IHH',b,off+8*k)
                    assert begin in boundaries and begin+length in boundaries
                    x=off+tries*8+handler
                    assert b[x]==0 and words[u(x+1)[0]]&255==0xd
            blocks[method(idx)]=words
    print('PASS DEX checksums, tables, code boundaries, call arity, branch targets and bridge annotations',names)
if __name__=='__main__':
    data=Path(sys.argv[1]).read_bytes()
    signature(data)
    with zipfile.ZipFile(io.BytesIO(data)) as a:
        assert a.testzip() is None
        for name in ['resources.arsc','classes.dex']:
            info=a.getinfo(name);pos=info.header_offset
            assert info.compress_type==0 and (pos+30+rd(data,pos+26,'H')+rd(data,pos+28,'H'))%4==0
        manifest(a.read('AndroidManifest.xml'))
        resources(a.read('resources.arsc'),a.namelist())
        dex(a.read('classes.dex'))
        assert a.read('assets/index.html')==(Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').read_bytes()
    print('PASS bundled asset and ZIP')

