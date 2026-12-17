"""Render a listening copy of the original in-game soundtrack (not required to play)."""
import numpy as np, json, math, subprocess, wave
from pathlib import Path
R=Path(__file__).parent;score=json.loads((R/'audio_score.json').read_text()); sr=22050; rng=np.random.default_rng(44)

def note(buf,start,midi,dur,amp,typ='triangle',hz=None,to=None):
 i=round(start*sr);n=min(round(dur*sr),len(buf)-i)
 if n<=0:return
 t=np.arange(n)/sr;f=440*2**((midi-69)/12) if hz is None else hz
 phase=2*np.pi*f*t if to is None else 2*np.pi*(f*t+(to-f)*t*t/(2*max(dur,.001)))
 if typ=='sine':waveform=np.sin(phase)
 elif typ=='triangle':waveform=2/np.pi*np.arcsin(np.sin(phase))
 elif typ=='square':waveform=.8*np.sin(phase)+.16*np.sin(3*phase)+.04*np.sin(5*phase)
 else:waveform=sum(np.sin(k*phase)/k*(-1)**(k+1) for k in range(1,5))*.7
 env=np.minimum(1,t/.012)*np.exp(-5.8*t/max(dur,.01));buf[i:i+n]+=amp*env*waveform

def hiss(buf,start,dur,amp,high=True):
 i=round(start*sr);n=min(round(dur*sr),len(buf)-i)
 if n<=0:return
 t=np.arange(n)/sr;x=rng.uniform(-1,1,n);x=np.concatenate([[0],np.diff(x)])*.6 if high else np.convolve(x,np.ones(7)/7,mode='same');buf[i:i+n]+=amp*x*np.exp(-6*t/dur)

def render(name,s):
 beat=60/s['bpm'];length=32*beat;buf=np.zeros(round((length+.25)*sr),dtype=np.float32)
 for k in range(64):
  at=k*beat/2;bar=k//8;pos=k%8;root=s['key']+s['chords'][bar];third=3 if s['chords'][bar] in ([0,5] if s['mode']=='minor' else [2,9]) else 4
  melody=s['key']+s['melody'][bar*4+pos//2];sound={'chip':'square','synth':'sawtooth'}.get(s['sound'],'triangle');lead=.042 if s['sound'] in ('synth','chip') else .065
  if pos%2==0:
   note(buf,at,melody,beat*.8,lead,sound)
   if s['sound'] in ('bell','piano'):note(buf,at,melody+12,beat*.32,lead*.18,'sine');note(buf,at,melody+7,beat*.55,lead*.10,'sine')
  if pos in (0,4):
   note(buf,at,root-24+(7 if pos==4 else 0),beat*1.6,.082)
   if pos==0:
    for d in (0,third,7):note(buf,at,root-12+d,beat*3.65,.026,'sine')
  if pos%2:note(buf,at,root-12+[0,third,7,third][(pos-1)//2],beat*.4,.029)
  if name in ['bike','studio','gym','stage','boss','park']:
   if pos in (0,4):note(buf,at,0,.12,.07,'sine',100,43)
   if pos in (2,6):hiss(buf,at,.075,.038)
   hiss(buf,at,.035,.015)
 # Soft fade in/out and gentle normalization for listening preview.
 n=min(len(buf)//3,int(.10*sr));buf[:n]*=np.linspace(0,1,n);buf[-n:]*=np.linspace(1,0,n)
 return buf

tracks=[];timestamps=[];offset=0
for name,s in score.items():
 x=render(name,s);timestamps.append({'name':s['name'],'start_seconds':round(offset/sr,2)});tracks.extend([x,np.zeros(int(.75*sr),dtype=np.float32)]);offset+=len(x)+int(.75*sr)
x=np.concatenate(tracks);x=x*(.84/max(.01,np.max(np.abs(x))));out=(np.clip(x,-1,1)*32767).astype('<i2');tmp=R/'soundtrack_temp.wav'
with wave.open(str(tmp),'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes(out.tobytes())
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(tmp),'-codec:a','libmp3lame','-b:a','96k','-metadata','title=Operation Strawberry - Original Soundtrack','-metadata','artist=Jake the Dog',str(R/'soundtrack.mp3')],check=True);tmp.unlink();(R/'SOUNDTRACK_TRACKLIST.json').write_text(json.dumps(timestamps,indent=2));print('Soundtrack seconds',len(x)/sr)
