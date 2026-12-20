"""Small, single-class Dalvik assembler used by the SDK-free build.
The instruction lists in native.py implement the MainActivity.java interface.
There are no third party dex files in the package."""
import struct,hashlib,zlib
def h(*x):return struct.pack('<'+'H'*len(x),*(n&65535 for n in x))
def i(*x):return struct.pack('<'+'I'*len(x),*(n&0xffffffff for n in x))
def u(n):
    assert n>=0
    return bytes([n]) if n<128 else bytes([128|n&127])+u(n>>7)
def pad(offs):return b'\0'*(-offs%4)
def short(desc):return 'L' if len(desc)>1 else desc
def proto(ret,args):return (ret,tuple(args))
class Code:
    def __init__(self,owner,name,ret,args,locals,js=False):
        self.ref=(owner,name,proto(ret,args))
        self.js=js
        self.ins=1+len(args)
        self.n=locals+self.ins
        assert self.n<=16
        self.this=locals
        self.ops=[];self.labels={};self.catches=[];self.pos=0;self.out=0
    def add(self,*a):
        self.pos+=len(a);self.ops.extend(a)
    def label(self,n):self.labels[n]=self.pos
    def catch(self,a,b,t):self.catches.append((a,b,t))
    def const(self,r,v):
        if -32768<=v<32768:self.add(0x13|r<<8,v)
        else:self.add(0x14|r<<8,v,v>>16)
    def string(self,r,s):self.add(0x1a|r<<8,('s',s))
    def obj(self,r,t):self.add(0x22|r<<8,('t',t))
    def cast(self,r,t):self.add(0x1f|r<<8,('t',t))
    def call(self,kind,owner,name,ret,args,rs,to=None):
        op={'v':0x6e,'super':0x6f,'d':0x70,'s':0x71}[kind]
        assert len(rs)==len(args)+(kind!='s') and len(rs)<=5 and all(0<=r<self.n for r in rs)
        self.out=max(self.out,len(rs))
        v=list(rs)+[0]*5
        self.add(op|len(rs)<<12|v[4]<<8,('m',(owner,name,proto(ret,args))),sum(v[j]<<(j*4) for j in range(4)))
        if to is not None:
            assert ret!='V'
            self.add((0xc if short(ret)=='L' else 0xa)|to<<8)
    def field(self,put,r,t,ref):self.add((0x5b if put else 0x54)|r<<8|t<<12,('f',ref))
    def branch(self,op,r,s,t):self.add(0x32+['eq','ne','lt','ge','gt','le'].index(op)+(6 if s==None else 0)|r<<8|(s or 0)<<12,('b',t,self.pos))
    def go(self,t):self.add(0x29,('b',t,self.pos))
    def ret(self,r=None):self.add(0x0e if r==None else (0x0f|r<<8))
    def exc(self,r=0):self.add(0x0d|r<<8)
    def pack(self,idx):
        def resolve(op):
            if type(op)==int:return op
            if op[0]=='b':
                delta=self.labels[op[1]]-op[2]
                assert delta and -32768<=delta<=32767
                return delta
            return idx[op[0]][op[1]]
        body=h(self.n,self.ins,self.out,len(self.catches))+i(0,self.pos)+h(*map(resolve,self.ops))
        if self.catches:
            body+=pad(len(body));handlers=u(len(self.catches))
            for a,b,t in self.catches:
                body+=i(self.labels[a])+h(self.labels[b]-self.labels[a],len(handlers))
                handlers+=u(0)+u(self.labels[t])
            body+=handlers
        return body
def build(owner,base,interfaces,methods,fields):
    anno='Landroid/webkit/JavascriptInterface;'
    strings=set();types={owner,base,anno,*interfaces}
    refs={m.ref for m in methods}
    for m in methods:
        for x in m.ops:
            if type(x)==tuple:
                if x[0]=='s':strings.add(x[1])
                if x[0]=='t':types.add(x[1])
                if x[0]=='m':refs.add(x[1])
    for c,n,f in fields:
        types.update([c,f]);strings.add(n)
    for c,n,(r,params) in refs:
        types.update([c,r,*params]);strings.add(n)
    protos={p for c,n,p in refs}
    shorty=lambda p:''.join(short(x) for x in (p[0],*p[1]))
    strings.update(types);strings.update(map(shorty,protos))
    strings=sorted(strings);types=sorted(types);protos=sorted(protos)
    fields=sorted(fields);refs=sorted(refs)
    tables=[strings,types,protos,fields,refs]
    idx={k:{v:j for j,v in enumerate(t)} for k,t in zip('stpfm',tables)}
    s,t,pt,ft,mt=(idx[k] for k in 'stpfm')
    header=112;start=header;maplist=[(0,1,0)];ids=b''
    for kind,(table,w) in enumerate(zip(tables,[4,4,12,8,8]),1):
        ids+=i(len(table),start if table else 0)
        if table:maplist.append((kind,len(table),start))
        start+=len(table)*w
    ids+=i(1,start);maplist.append((6,1,start));start+=32
    data=bytearray()
    def emit(kind,payload,aligned=False):
        if aligned:data.extend(pad(len(data)))
        off=start+len(data)
        if maplist[-1][0]==kind:
            _,count,where=maplist.pop();maplist.append((kind,count+1,where))
        else:maplist.append((kind,1,off))
        data.extend(payload);return off
    st=b''
    for x in strings:
        assert x.isascii() and '\0' not in x
        st+=i(emit(0x2002,u(len(x))+x.encode()+b'\0'))
    type_lists={():0}
    for l in [tuple(interfaces)]+[p[1] for p in protos]:
        if l not in type_lists:type_lists[l]=emit(0x1001,i(len(l))+h(*(t[x] for x in l)),True)
    at=emit(0x2004,b'\1'+u(t[anno])+u(0))
    aset=emit(0x1003,i(1,at),True)
    js=sorted(mt[m.ref] for m in methods if m.js)
    directory=emit(0x2006,i(0,0,len(js),0)+b''.join(i(n,aset) for n in js),True)
    offs={m.ref:emit(0x2001,m.pack(idx),True) for m in methods}
    direct=[m for m in methods if m.ref[1]=='<init>']
    virtual=[m for m in methods if m not in direct]
    cls=u(0)+u(len(fields))+u(len(direct))+u(len(virtual))
    for j in range(len(fields)):cls+=u(1 if j else 0)+u(2)
    for group,flags in [(direct,0x10001),(virtual,1)]:
        last=0
        for m in sorted(group,key=lambda m:mt[m.ref]):
            j=mt[m.ref];cls+=u(j-last)+u(flags)+u(offs[m.ref]);last=j
    cls_off=emit(0x2000,cls)
    data.extend(pad(len(data)))
    map_off=start+len(data);maplist.append((0x1000,1,map_off))
    data+=i(len(maplist))+b''.join(h(k,0)+i(n,off) for k,n,off in maplist)
    section=st+b''.join(i(s[x]) for x in types)
    section+=b''.join(i(s[shorty(p)],t[p[0]],type_lists[p[1]]) for p in protos)
    section+=b''.join(h(t[c],t[f])+i(s[n]) for c,n,f in fields)
    section+=b''.join(h(t[c],pt[p])+i(s[n]) for c,n,p in refs)
    section+=i(t[owner],17,t[base],type_lists[tuple(interfaces)],-1,directory,cls_off,0)
    assert len(section)+112==start
    rest=i(start+len(data),112,0x12345678,0,0,map_off)+ids+i(len(data),start)+section+data
    rest=hashlib.sha1(rest).digest()+rest
    return b'dex\n035\0'+i(zlib.adler32(rest))+rest
