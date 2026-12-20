"""Dalvik implementation of the small Android bridge. See MainActivity.java."""
from dalvik import Code,build
A='Lir/hmz/remote/MainActivity;'
ACT='Landroid/app/Activity;'
WEB='Landroid/webkit/WebView;'
JS='Landroid/webkit/WebSettings;'
S='Ljava/lang/String;'
O='Ljava/lang/Object;'
R='Ljava/lang/Runnable;'
V='V'; I='I'; Z='Z'
B='Landroid/os/Bundle;'
W='Landroid/view/Window;'
C='Landroid/content/Context;'
AM='Landroid/media/AudioManager;'
IR='Landroid/hardware/ConsumerIrManager;'
KEY='Landroid/view/KeyEvent;'
INT='Landroid/content/Intent;'
URI='Landroid/net/Uri;'
BUF='Ljava/lang/StringBuilder;'
CR='Landroid/content/ContentResolver;'
READ='Ljava/io/InputStreamReader;'
IS='Ljava/io/InputStream;'
page=(A,'page',WEB)
methods=[]
def method(n,r,p,loc,js=False):
    m=Code(A,n,r,p,loc,js)
    methods.append(m);return m
def evaljs(m,reg):
    m.field(False,0,m.this,page);m.const(2,0)
    m.call('v',WEB,'evaluateJavascript',V,[S,'Landroid/webkit/ValueCallback;'],[0,reg,2])
def service(m,name,typ):
    m.string(0,name);m.call('v',ACT,'getSystemService',O,[S],[m.this,0],0);m.cast(0,typ)
def failed(m,val=0):
    m.label('end');m.exc();m.label('fail');m.const(0,val);m.ret(0);m.catch('begin','end','end')
def fileError(m):
    m.label('error');m.exc();m.label('badfile')
    m.string(1,'importContent(null)');evaljs(m,1);m.ret()
m=method('<init>',V,[],0)
m.call('d',ACT,'<init>',V,[],[0]);m.ret()

m=method('onCreate',V,[B],4)
m.call('super',ACT,'onCreate',V,[B],[4,5])
m.call('v',ACT,'getWindow',W,[],[4],0)
m.const(1,0xff0a0d11)
for n in ['setStatusBarColor','setNavigationBarColor']:m.call('v',W,n,V,[I],[0,1])
m.obj(0,WEB);m.call('d',WEB,'<init>',V,[C],[0,4])
m.field(True,0,4,page)
m.call('v',WEB,'setBackgroundColor',V,[I],[0,1])
m.call('v',WEB,'getSettings',JS,[],[0],1)
for name,value in [('AllowFileAccess',0),('AllowContentAccess',0),('BlockNetworkLoads',1),('DomStorageEnabled',1),('JavaScriptEnabled',1)]:
    m.const(2,value);m.call('v',JS,'set'+name,V,[Z],[1,2])
m.string(2,'Handset')
m.call('v',WEB,'addJavascriptInterface',V,[O,S],[0,4,2])
m.call('v',ACT,'setContentView',V,['Landroid/view/View;'],[4,0])
m.string(2,'file:///android_asset/index.html')
m.call('v',WEB,'loadUrl',V,[S],[0,2]);m.ret()

m=method('ready',Z,[],2,True)
m.label('begin');service(m,'consumer_ir',IR);m.branch('eq',0,None,'fail')
m.call('v',IR,'hasIrEmitter',Z,[],[0],1)
m.ret(1);failed(m)

m=method('send',Z,[I,S],10,True)
m.label('begin')
m.const(0,20000);m.branch('lt',11,0,'fail')
m.const(0,60000);m.branch('gt',11,0,'fail')
m.call('v',S,'length',I,[],[12],1);m.const(0,16000);m.branch('gt',1,0,'fail')
m.string(0,',');m.call('v',S,'split','['+S,[S],[12,0],1)
m.add(0x21|2<<8|1<<12) # length v2,v1
m.const(0,3);m.branch('lt',2,0,'fail');m.const(0,1500);m.branch('gt',2,0,'fail')
m.add(0x23|3<<8|2<<12,('t','[I')) # int[] v3
m.const(4,0);m.const(5,0)
m.label('loop');m.branch('ge',4,2,'done')
m.add(0x46|6<<8,1|4<<8)
m.call('s','Ljava/lang/Integer;','parseInt',I,[S],[6],7)
m.branch('le',7,None,'fail')
m.const(8,1000000);m.branch('gt',7,8,'fail')
m.add(0x90|5<<8,5|7<<8)
m.const(8,1700000);m.branch('gt',5,8,'fail')
m.add(0x4b|7<<8,3|4<<8) # aput v7,v3,v4
m.add(0xd8|4<<8,4|1<<8);m.go('loop')
m.label('done');service(m,'consumer_ir',IR)
m.branch('eq',0,None,'fail');m.call('v',IR,'hasIrEmitter',Z,[],[0],1)
m.branch('eq',1,None,'fail');m.call('v',IR,'transmit',V,[I,'[I'],[0,11,3])
m.const(0,1);m.ret(0);failed(m)

m=method('audio',I,[I],6,True)
m.label('begin');service(m,'audio',AM);m.const(1,3)
for k in [1,-1,101]:
    m.const(2,k);m.branch('eq',7,2,'volume')
for k in [85,86,87,88]:
    m.const(2,k);m.branch('eq',7,2,'keys')
m.go('level')
m.label('volume');m.const(2,0)
m.call('v',AM,'adjustStreamVolume',V,[I,I,I],[0,1,7,2]);m.go('level')
m.label('keys')
for x in [0,1]:
    m.obj(3,KEY);m.const(2,x);m.call('d',KEY,'<init>',V,[I,I],[3,2,7])
    m.call('v',AM,'dispatchMediaKeyEvent',V,[KEY],[0,3])
m.label('level');m.call('v',AM,'getStreamVolume',I,[I],[0,1],2)
m.call('v',AM,'getStreamMaxVolume',I,[I],[0,1],3)
m.add(0xda|2<<8,2|100<<8);m.add(0x93|2<<8,2|3<<8)
m.ret(2);failed(m,-1)

# Only the two destinations shown in the UI can leave the offline WebView.
m=method('openProfile',Z,[I],3,True)
m.const(0,1);m.branch('eq',4,0,'github')
m.const(0,2);m.branch('ne',4,0,'fail')
m.string(0,'https://t.me/hmz_ir');m.go('begin')
m.label('github');m.string(0,'https://github.com/IAMHamidrrezaa')
m.label('begin')
m.call('s',URI,'parse',URI,[S],[0],0)
m.string(1,'android.intent.action.VIEW');m.obj(2,INT)
m.call('d',INT,'<init>',V,[S,URI],[2,1,0])
m.call('v',ACT,'startActivity',V,[INT],[3,2])
m.const(0,1);m.ret(0);failed(m)

m=method('pickFile',V,[],0,True)
m.call('v',ACT,'runOnUiThread',V,[R],[0,0]);m.ret()

m=method('run',V,[],3)
m.label('start')
m.obj(0,INT);m.string(1,'android.intent.action.OPEN_DOCUMENT')
m.call('d',INT,'<init>',V,[S],[0,1])
m.string(1,'android.intent.category.OPENABLE')
m.call('v',INT,'addCategory',INT,[S],[0,1])
m.string(1,'*/*');m.call('v',INT,'setType',INT,[S],[0,1])
m.const(1,71);m.call('v',ACT,'startActivityForResult',V,[INT,I],[3,0,1]);m.ret()
fileError(m);m.catch('start','error','error')

picked=(A,'picked',IS)
m=method('onActivityResult',V,[I,I,INT],4)
m.call('super',ACT,'onActivityResult',V,[I,I,INT],[4,5,6,7])
m.const(0,71);m.branch('ne',5,0,'exit')
m.const(0,-1);m.branch('ne',6,0,'exit');m.branch('eq',7,None,'exit')
m.label('start')
m.call('v',A,'closeFile',V,[],[4])
m.call('v',INT,'getData',URI,[],[7],0)
m.call('v',URI,'getScheme',S,[],[0],1)
m.string(2,'content');m.call('v',S,'equals',Z,[O],[2,1],1)
m.branch('eq',1,None,'badfile')
m.call('v',ACT,'getContentResolver',CR,[],[4],1)
m.call('v',CR,'openInputStream',IS,[URI],[1,0],1)
m.field(True,1,4,picked);m.string(1,'importPicked()');evaljs(m,1)
m.label('exit');m.ret();fileError(m);m.catch('start','error','error')

m=method('closeFile',V,[],2,True)
m.label('start');m.field(False,0,2,picked);m.branch('eq',0,None,'clear')
m.call('v',IS,'close',V,[],[0]);m.go('clear')
m.label('error');m.exc();m.label('clear');m.const(0,0);m.field(True,0,2,picked);m.ret()
m.catch('start','error','error')

m=method('readBlock',S,[],5,True)
m.label('start');m.field(False,0,5,picked)
m.const(1,98304);m.add(0x23|2<<8|1<<12,('t','[B'))
m.call('v',IS,'read',I,['[B'],[0,2],3)
m.branch('le',3,None,'empty')
m.const(0,0);m.const(4,2)
m.call('s','Landroid/util/Base64;','encodeToString',S,['[B',I,I,I],[2,0,3,4],0)
m.add(0x11);m.label('empty');m.string(0,'');m.add(0x11)
m.label('error');m.exc();m.string(0,'!');m.add(0x11)
m.catch('start','error','error')

m=method('onDestroy',V,[],0)
m.call('v',A,'closeFile',V,[],[0]);m.call('super',ACT,'onDestroy',V,[],[0]);m.ret()

m=method('onBackPressed',V,[],3);m.string(1,'backApp()');evaljs(m,1);m.ret()
m=method('closeApp',V,[],1,True);m.const(0,1);m.call('v',ACT,'moveTaskToBack',Z,[Z],[1,0]);m.ret()
def dex():return build(A,ACT,[R],methods,[page,picked])
if __name__=='__main__':print('classes.dex:',len(dex()),'bytes')

