"""SDK-independent packaging for this particular project (Android 5+, V1 + V2).
Use the Gradle project for a normal Android Studio build. Keep keys private."""
import struct,io,zipfile,datetime,os,sys,hashlib
from pathlib import Path
from cryptography import x509
from cryptography.x509.oid import NameOID
from cryptography.hazmat.primitives import serialization as ser,hashes
from cryptography.hazmat.primitives.asymmetric import padding,rsa
from dalvik import i,h,pad
from native import dex
from bundle import root,bundle
def q(n):return struct.pack('<Q',n)
def chunk(k,header,body=b''):
    return h(k,len(header)+8)+i(8+len(header)+len(body))+header+body
def pool(strings):
    offsets=raw=b''
    for s in strings:
        offsets+=i(len(raw));raw+=h(len(s))+s.encode('utf-16le')+h(0)
    return chunk(1,i(len(strings),0,0,28+len(offsets),0),offsets+raw+pad(len(raw)))
pkg='ir.hmz.remote'
def manifest():
    ns='http://schemas.android.com/apk/res/android'
    ids={'theme':0x10000,'label':0x10001,'icon':0x10002,'name':0x10003,'exported':0x10010,'configChanges':0x1001f,'minSdkVersion':0x1020c,'versionCode':0x1021b,'versionName':0x1021c,'targetSdkVersion':0x10270,'allowBackup':0x10280,'required':0x1028e}
    ids={k:v+0x1000000 for k,v in ids.items()}
    ss=list(ids)
    def s(x):
        if x not in ss:ss.append(x)
        return ss.index(x)
    node=i(1,-1)
    def nsChunk(typ):return chunk(typ,node,i(s('android'),s(ns)))
    def tag(name,attrs,children=b''):
        fields=b''
        for k,value in sorted(attrs.items(),key=lambda z:ids.get(z[0],0xffffffff)):
            if type(value)==str:ty,val=3,s(value)
            elif type(value)==bool:ty,val=18,(-1 if value else 0)
            elif type(value)==tuple:ty,val=value
            else:ty,val=16,value
            fields+=i(s(ns) if k in ids else -1,s(k),val if ty==3 else -1)+h(8,ty<<8)+i(val)
        front=i(-1,s(name))
        return chunk(0x102,node,front+h(20,20,len(attrs),0,0,0)+fields)+children+chunk(0x103,node,front)
    data=nsChunk(0x100)
    sdk=tag('uses-sdk',dict(minSdkVersion=21,targetSdkVersion=34))
    perms=tag('uses-permission',dict(name='android.permission.TRANSMIT_IR'))
    feat=tag('uses-feature',dict(name='android.hardware.consumerir',required=False))
    filt=tag('intent-filter',{},tag('action',dict(name='android.intent.action.MAIN'))+tag('category',dict(name='android.intent.category.LAUNCHER')))
    activity=tag('activity',dict(name=pkg+'.MainActivity',exported=True,configChanges=(17,0x4a0)),filt)
    app=tag('application',dict(allowBackup=False,label='HMZ Remote',icon=(1,0x7f010000),theme=(1,0x0103022e)),activity)
    data+=tag('manifest',dict(package=pkg,versionCode=3,versionName='1.2'),sdk+perms+feat+app)+nsChunk(0x101)
    return chunk(3,b'',pool(ss)+chunk(0x180,b'',i(*ids.values()))+data)
icon_path='res/drawable-nodpi/icon.png'
def resources():
    types=pool(['drawable']);keys=pool(['icon'])
    ph=i(127)+pkg.encode('utf-16le').ljust(256,b'\0')+i(288,1,288+len(types),1,0)
    spec=chunk(0x202,i(1,1),i(0))
    cfg=(i(64,0,0)+h(0,0xffff)).ljust(64,b'\0')
    ent=h(8,0)+i(0)+h(8,0x300)+i(0)
    typ=chunk(0x201,i(1,1,20+len(cfg)+4)+cfg,i(0)+ent)
    return chunk(2,i(1),pool([icon_path])+chunk(0x200,ph,types+keys+spec+typ))
def add_v1(files,entry,key,cert):
    """JAR signature for Android 5 and 6. The SHA-256 digest lines fit in 72 bytes."""
    from base64 import b64encode
    from cryptography.hazmat.primitives.serialization import pkcs7
    sha=lambda data:b64encode(hashlib.sha256(data).digest())
    def member(name,data):
        return b'Name: '+name.encode()+b'\r\nSHA-256-Digest: '+sha(data)+b'\r\n\r\n'
    sections={n:member(n,b) for n,b,_ in files}
    mf=b'Manifest-Version: 1.0\r\nCreated-By: HMZ\r\n\r\n'+b''.join(sections.values())
    sf=(b'Signature-Version: 1.0\r\nCreated-By: HMZ\r\nX-Android-APK-Signed: 2\r\n'
        b'SHA-256-Digest-Manifest: '+sha(mf)+b'\r\n\r\n'+b''.join(member(n,s) for n,s in sections.items()))
    flags=pkcs7.PKCS7Options
    sig=pkcs7.PKCS7SignatureBuilder().set_data(sf).add_signer(cert,key,hashes.SHA256()).sign(
        ser.Encoding.DER,[flags.Binary,flags.DetachedSignature,flags.NoAttributes])
    entry('META-INF/MANIFEST.MF',mf,True)
    entry('META-INF/HMZ.SF',sf,True)
    entry('META-INF/HMZ.RSA',sig,True)

def jar(key,cert):
    stream=io.BytesIO()
    with zipfile.ZipFile(stream,'w') as archive:
        def write(n,b,compress=False):
            z=zipfile.ZipInfo(n,(2026,1,1,0,0,0));z.create_system=0;z.external_attr=0x20
            z.compress_type=zipfile.ZIP_DEFLATED if compress else zipfile.ZIP_STORED
            if not compress:
                delta=-(stream.tell()+30+len(n))%4
                if delta:z.extra=h(0xeeee,delta)+bytes(delta)
            archive.writestr(z,b)
        files=[]
        def entry(n,b,compress=False):files.append((n,b,compress))
        entry('AndroidManifest.xml',manifest(),True)
        entry('resources.arsc',resources())
        entry(icon_path,(root/'app/src/main'/icon_path).read_bytes())
        entry('classes.dex',dex())
        entry('assets/index.html',bundle(),True)
        entry('assets/devices.json',(root/'app/src/main/assets/devices.json').read_bytes(),True)
        entry('assets/LICENSE.txt',(root/'LICENSE').read_bytes(),True)
        entry('assets/Flipper-LICENSE.txt',(root/'data/Flipper-LICENSE.txt').read_bytes(),True)
        entry('assets/NOTICE.txt',(root/'CREDITS.md').read_bytes()+(root/'NOTICE-fonts').read_bytes(),True)
        add_v1(files,write,key,cert)
        for args in files:write(*args)
    return stream.getvalue()
def lp(s):return i(len(s))+s
def hashparts(sections):
    blocks=[]
    for b in sections:
        for j in range(0,len(b),1048576):
            v=b[j:j+1048576]
            blocks.append(hashlib.sha256(b'\xa5'+lp(v)).digest())
    return hashlib.sha256(b'\x5a'+i(len(blocks))+b''.join(blocks)).digest()
def sign(blob,key,cert):
    pos=blob.rindex(b'PK\x05\x06')
    central=struct.unpack_from('<I',blob,pos+16)[0]
    a,b,c=blob[:central],blob[central:pos],blob[pos:]
    digest=hashparts([a,b,c])
    algo=i(0x103)
    signed=lp(lp(algo+lp(digest)))+lp(lp(cert.public_bytes(ser.Encoding.DER)))+lp(b'')
    signature=key.sign(signed,padding.PKCS1v15(),hashes.SHA256())
    pub=key.public_key().public_bytes(ser.Encoding.DER,ser.PublicFormat.SubjectPublicKeyInfo)
    signer=lp(signed)+lp(lp(algo+lp(signature)))+lp(pub)
    pair=i(0x7109871a)+lp(lp(signer))
    size=8+len(pair)+8+16
    block=q(size)+q(len(pair))+pair+q(size)+b'APK Sig Block 42'
    return a+block+b+c[:16]+i(central+len(block))+c[20:]
def credentials(folder):
    folder.mkdir(mode=0o700,parents=True,exist_ok=True)
    file=folder/'signer.pem';crt=folder/'cert.der'
    if file.exists():
        return ser.load_pem_private_key(file.read_bytes(),None),x509.load_der_x509_certificate(crt.read_bytes())
    key=rsa.generate_private_key(public_exponent=65537,key_size=3072)
    name=x509.Name([x509.NameAttribute(NameOID.COMMON_NAME,'HMZ Remote Android')])
    cert=(x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key())
        .serial_number(x509.random_serial_number()).not_valid_before(datetime.datetime(2025,1,1,tzinfo=datetime.timezone.utc))
        .not_valid_after(datetime.datetime(2056,1,1,tzinfo=datetime.timezone.utc)).sign(key,hashes.SHA256()))
    with os.fdopen(os.open(file,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600),'wb') as f:
        f.write(key.private_bytes(ser.Encoding.PEM,ser.PrivateFormat.PKCS8,ser.NoEncryption()))
    crt.write_bytes(cert.public_bytes(ser.Encoding.DER))
    return key,cert
if __name__=='__main__':
    out=Path(sys.argv[1]) if len(sys.argv)>1 else root/'build/HMZ-Remote-1.2.apk'
    folder=Path(sys.argv[2]) if len(sys.argv)>2 else Path.home()/'.hmzremote-key'
    out.parent.mkdir(parents=True,exist_ok=True)
    pair=credentials(folder)
    out.write_bytes(sign(jar(*pair),*pair))
    print(out,out.stat().st_size,'bytes')
