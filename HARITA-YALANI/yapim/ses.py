# Hafif efektler (numpy ile üretilir) ; anlatıcı sesinin ~25 dB altında kalır
import numpy as np,wave
SR=48000;T0,SON=.18,38.36;n=int((SON-T0)*SR);y=np.zeros(n);r=np.random.default_rng(1)
def koy(t,s,g):
    i=int((t-T0)*SR);s=s[:max(0,n-i)];y[i:i+len(s)]+=s*g
def suz(x,f0,f1):                    # frekansı kayan yumuşak bant geçiren gürültü
    o=np.zeros_like(x);lo=bp=0.;f=np.linspace(f0,f1,len(x));k=2*np.sin(np.pi*f/SR)
    for i in range(len(x)):hp=x[i]-lo-.9*bp;bp+=k[i]*hp;lo+=k[i]*bp;o[i]=bp
    return o
def hus(s,f0,f1):m=int(s*SR);e=np.sin(np.pi*np.linspace(0,1,m)**.8)**2;return suz(r.normal(0,.3,m),f0,f1)*e
def tok(f=90,s=.22):t=np.arange(int(s*SR))/SR;return np.sin(2*np.pi*(f*t+f*.05*(1-np.exp(-t*30))))*np.exp(-t*20)*np.minimum(1,t*400)
def tin(f=880,s=.7):t=np.arange(int(s*SR))/SR;return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*2*t)*np.exp(-t*6))*np.exp(-t*7)*np.minimum(1,t*300)
def tik():t=np.arange(int(.03*SR))/SR;return np.sin(2*np.pi*1500*t)*np.exp(-t*160)*np.minimum(1,t*2000)
for t in(1.28,1.9,2.68):koy(t,tok(150),.10)
koy(4.4,tok(70,.35),.16);koy(5.6,hus(1.4,300,900),.16);koy(7.72,tin(784),.05);koy(9.7,hus(1.3,250,1100),.18);koy(14.25,hus(1.05,300,1200),.15)
koy(16.4,hus(2.,350,800),.15);koy(18.85,tok(85),.16);koy(21.1,hus(1.8,350,800),.15);koy(23.1,tok(75,.3),.16);koy(24.02,tin(784),.05)
for t in(25.7,26.25,26.6):koy(t,tok(95),.13)
koy(30.4,hus(.9,400,1000),.14)
for i in range(0,38,2):koy(31.3+i/37*1.12,tik(),.045)
koy(32.42,tin(880),.055);koy(35.8,hus(1.6,1100,260),.17)
w=wave.open('/tmp/efekt.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());w.close()
