"""Thu câu bình luận bằng ZeroTTS (giọng Tiến Đạt, giọng do AI tạo).
Cách dùng: node tools/giong/cau.mjs > cau.json
           uv venv tts && uv pip install --python tts/bin/python zerotts==0.2.0
           tts/bin/python tools/giong/thu.py cau.json src/giong [thư mục model] [phần/tổng]
Câu đã có file thì bỏ qua. Mỗi câu thu năm bản (còn hiền quá thì tới mười hai), giữ bản sôi nổi nhất trong số bản đọc đúng nhịp. Nén bằng afconvert của macOS."""
import json,os,subprocess,sys,tempfile
import numpy as np,soundfile as sf
from scipy.signal import resample_poly
from zerotts import ZeroTTS
src,out=sys.argv[1:3];model=sys.argv[3] if len(sys.argv)>3 else 'zeroweight-ai/ZeroTTS';a,n=map(int,(sys.argv[4] if len(sys.argv)>4 else '0/1').split('/'))
C=json.load(open(src,encoding='utf8'));todo=[k for i,k in enumerate(sorted(C)) if i%n==a and not any(os.path.exists(f'{out}/{k}{x}.m4a') for x in ('','0'))]
tts=ZeroTTS.from_pretrained(model,local_files_only=os.path.isdir(model),intra_op_num_threads=2,codec_intra_op_num_threads=1)
def trim(w,r):
    w=np.asarray(w,np.float32).reshape(-1);w=resample_poly(w,1,r//24000) if r!=24000 else w
    h=240;m=len(w)//h;e=20*np.log10(np.sqrt((w[:m*h].reshape(m,h)**2).mean(1))+1e-7);on=np.where(e>e.max()-38)[0]
    w=w[max(0,on[0]*h-720):min(len(w),on[-1]*h+2400)].copy();w[:240]*=np.linspace(0,1,240);w[-960:]*=np.linspace(1,0,960)
    w*=10**((-17-20*np.log10(np.sqrt((w**2).mean())))/20);p=abs(w).max();return (w*.97/p if p>.97 else w),len(w)/24000,float(np.diff(on).max()*.01 if len(on)>1 else 9)
def tone(w):
    '''cao độ giữa và độ lên xuống (nửa cung) của câu'''
    F=[]
    for i in range(0,len(w)-960,480):
        x=w[i:i+960];x=x-x.mean()
        if (x**2).mean()<2e-3:continue
        c=np.correlate(x,x,'full')[959:];k=60+np.argmax(c[60:300])
        if c[k]>.5*c[0]:F.append(24000/k)
    return (float(np.median(F)),float(12*np.log2(np.percentile(F,90)/np.percentile(F,10)))) if len(F)>8 else (120.,0.)
def hold(w):
    '''tiếng ngân liền hơi dài nhất, tính bằng giây'''
    best=run=0;last=0
    for i in range(0,len(w)-960,240):
        x=w[i:i+960];x=x-x.mean();f=0
        if (x**2).mean()>1e-3:
            c=np.correlate(x,x,'full')[959:];j=48+np.argmax(c[48:340]);f=24000/j if c[j]>.5*c[0] else 0
        run=run+1 if f and (not last or abs(np.log2(f/last))<.12) else int(f>0);last=f;best=max(best,run)
    return best*.01
def save(w,k):
    with tempfile.TemporaryDirectory() as t:
        sf.write(t+'/a.wav',w,24000);subprocess.run(['/usr/bin/afconvert',t+'/a.wav',f'{out}/{k}.m4a','-f','m4af','-d','aac@24000','-c','1','-b','32000','-s','0'],check=True)
for k in todo:
    if 'ho' in C[k]:# tiếng hô: thu nhiều bản, giữ những bản ngân dài và cao giọng nhất
        T=[]
        for x in C[k]['ho']:
            for i in range(C[k]['ban']):
                np.random.seed(1000+len(T));w,d,g=trim(tts.synthesize(x,voice='tiendat',max_frames=80),tts.sample_rate);f,q=tone(w);h=hold(w);T.append((min(h,2.8)*5+12*np.log2(f/170)-max(0,d-C[k]['dai'])*20-max(0,g-.35)*20,len(T),w,d,h,f,x))
        for j,(_,i,w,d,h,f,x) in enumerate(sorted(T,key=lambda x:-x[0])[:C[k]['giu']]):
            n=k+(str(j) if C[k]['giu']>1 else '');save(w,n);print(json.dumps(dict(k=n,doc=x,dai=round(d,2),ngan=round(h,2),f0=round(f)),ensure_ascii=False),flush=True)
        continue
    s=C[k]['doc'];syl=len([x for x in s.split() if any(c.isalpha() for c in x)]);want=syl/3.8+.12*sum(s[:-1].count(c) for c in '!?.,:')
    T=[]
    for i in range(12):
        if i>4 and max(T,key=lambda x:x[0])[5]>=175:break # năm bản đầu còn hiền quá thì thu thêm
        np.random.seed(int(k,16)%100000+i);w,d,g=trim(tts.synthesize(s.rstrip('.')+'!' if s[-1]=='.' else s,voice='tiendat'),tts.sample_rate);f,q=tone(w)
        # sai nhịp nhiều thường là đọc sót hoặc lặp chữ: trừ nặng
        T.append((12*np.log2(f/170)+min(q,14)*.35-max(0,abs(np.log(d/want))-.25)*30-max(0,g-.35)*20,i,w,d,g,f,q))
    _,i,w,d,g,f,q=max(T,key=lambda x:x[0])
    save(w,k)
    print(json.dumps(dict(k=k,nhom=C[k]['nhom'],doc=s,dai=round(d,2),mong=round(want,2),lang=round(g,2),f0=round(f),quang=round(q,1),f0s=[round(x[5]) for x in T],dais=[round(x[3],2) for x in T]),ensure_ascii=False),flush=True)
