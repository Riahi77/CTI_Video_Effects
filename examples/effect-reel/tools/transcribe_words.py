import sys,json,os,wave
import numpy as np
os.environ["HF_HUB_OFFLINE"]="1"
from faster_whisper import WhisperModel
wf=wave.open(sys.argv[1]); audio=np.frombuffer(wf.readframes(wf.getnframes()),np.int16).astype(np.float32)/32768
m=WhisperModel(sys.argv[3],device="cpu",compute_type="int8",cpu_threads=8)
seg,_=m.transcribe(audio,language="fr",word_timestamps=True,vad_filter=False,beam_size=5,condition_on_previous_text=False,initial_prompt="Claude, CapCut, Premiere, reels, montage, sous-titres, storyboard.")
out=[]
for s in seg:
    print(round(s.start,2),s.text,flush=True)
    for w in s.words: out.append({"w":w.word.strip(),"s":round(w.start,2),"e":round(w.end,2)})
json.dump(out,open(sys.argv[2],"w",encoding="utf8"),ensure_ascii=False)
print(len(out))
