"""Regenerate the local gallery from checkpoints, without launching a browser."""
import csv, json, re
from collections import Counter,defaultdict
from sweep import AUDIT as OUT,HERE,SIZES,batches,save

def build():
    data=[]
    verified=set()
    counts=[]
    checks={}
    failures=[]
    captures=Counter()
    capture_errors=[]
    errors=[]
    controls=defaultdict(set)
    attempted=defaultdict(set)
    actions=Counter()
    for w,h in SIZES:
        size=f'{w}x{h}'
        folder=OUT/size
        progress=folder/'progress.json'
        done=json.loads(progress.read_text('utf8')) if progress.exists() else {}
        missing=[n for n,_ in batches(w) if n not in done]
        checks[size]=dict(completed=list(done),pending=missing)
        start=len(data)
        for name in done:
            path=folder/name/'trace.json'
            trace=json.loads(path.read_text('utf8'))
            errors.extend((size,name,e) for e in trace['errors'])
            before=''
            for j,row in enumerate(trace['rows']):
                s=row.get('action','startup')
                image=row.get('image','')
                failure=row.get('failure','')
                if image and image not in verified and (not (OUT/image).is_file() or not (OUT/'thumbs'/image.split('/')[-1]).is_file()):
                    raise FileNotFoundError(image)
                if image:
                    verified.add(image)
                    captures[row.get('capture','layout')]+=1
                if row.get('capture_error'):
                    capture_errors.append([size,name,s,row['capture_error']])
                flags=[]
                for x in row.get('flags',[]):
                    if x[1]=='clr-close' or x[0]=='contrast' and max(x[-1])<=1:continue
                    flags.append(' · '.join(map(str,x)))
                if row.get('width',0)>w+1:flags.append('Document width '+str(row['width']))
                if row.get('capture_error'):flags.append('Capture unavailable: '+row['capture_error'])
                if failure:failures.append([size,name,s,failure.splitlines()[0],before,image])
                for label,typ,disabled,state,cls,key in row.get('controls',[]):
                    if key:controls[(size,key,typ)].add(name)
                if s!='-':
                    kind='local fixture' if s.startswith('fixture ') else 'hover' if s.startswith('~') else 'key' if s=='esc' else s.split('=')[-1] if s.endswith(('=select','=right','=fill','=key')) else 'select' if '=>' in s else 'pointer'
                    actions[(kind,'failed' if failure else 'sent')]+=1
                    if not failure:
                        match=re.fullmatch(r'[~]?#([\w-]+)(?:=(?:>.+|select|right|key|fill))?',s)
                        if match:attempted[(size,match[1])].add(kind)
                data.append([size,name,j,s,image,before,failure,flags])
                if image:before=image
        subset=data[start:]
        counts.append([size,len(done),len(missing),sum(r[3]!='-' for r in subset),sum(bool(r[6]) for r in subset),len(set(r[4] for r in subset if r[4])),sum(e[0]==size for e in errors)])
    if not data:raise SystemExit('Run sweep.py before generating the report.')
    save(OUT/'progress.json',checks)
    def table(file,header,lines):
        with (OUT/file).open('w',encoding='utf-8-sig',newline='') as f:
            writer=csv.writer(f)
            writer.writerow(header.split())
            writer.writerows(lines)
    table('interactions.csv','viewport route step action after before failure flags',data)
    table('controls.csv','viewport id type direct_actions observed_in',([v,k,t,','.join(sorted(attempted[v,k])),','.join(sorted(names))] for (v,k,t),names in sorted(controls.items())))
    table('failures.csv','viewport route action reason before failure_image',failures)
    table('capture-errors.csv','viewport route action reason',capture_errors)
    table('errors.csv','viewport route message',errors)
    page=(HERE/'gallery.html').read_text('utf8').replace('__DATA__',json.dumps(data,ensure_ascii=False).replace('</','<\\/'))
    (OUT/'index.html').write_text(page,'utf8')
    text=['# Interaction coverage','',f"Offline Chromium {trace['browser']} · isolated disposable projects · reduced motion · touch emulation through 768 px",'',
          '| Viewport | Routes run | Pending | Steps attempted | Failed | Unique frames | Console or page errors |','|---|---:|---:|---:|---:|---:|---:|']
    for row in counts+[['Total',*[sum(r[i] for r in counts) for i in range(1,7)]]]:
        text.append('| '+' | '.join(map(str,row))+' |')
    text.extend(['',f"Layout captures {captures['layout']} | Failure captures {captures['failure']} | "
                 f"Distinct images {len(verified)} | Capture errors {len(capture_errors)}",
                 '','## Interaction types','','| Action | Sent | Failed |','|---|---:|---:|'])
    for kind in sorted(set(k for k,_ in actions)):text.append(f"| {kind} | {actions[kind,'sent']} | {actions[kind,'failed']} |")
    text.extend(['','## Reading the results','',
      'Open the [gallery](index.html) and select All steps for the complete functional trace, including steps without images. The previous capture may be several steps earlier. Failed steps have their own image when available. See [capture errors](capture-errors.csv) for missing evidence. Raw trace.json files contain the action, DOM inventory, geometry, hit tests and errors. A successful action means Playwright delivered the interaction. It does not establish that the application performed the intended operation.',
      '', '[Interactions](interactions.csv) lists the full sequence. [Control inventory](controls.csv) records visible IDs and directly matched actions. Blank action cells include indirect targeting, disabled controls and untested items. Anonymous controls are in the route traces. [Failures](failures.csv) includes hidden responsive variants, timing and targeting misses. [Console log](errors.csv) contains page exceptions and console errors. [Progress](progress.json) lists outstanding batches.',
      '', 'Measurements are screening signals. Covered controls can be underneath an open overlay or inside a scroller. Small targets may have a larger associated label. Contrast checks only estimate solid backgrounds. The gallery excludes an embedded colour-picker proxy and unsupported colour-space readings from the initial run. See the [reviewed backlog](../../../../BUG_BACKLOG.md) for confirmed findings.',
      '', 'Scope includes the default example project, selected disposable edits and empty libraries. Native OS pickers, select popups outside the page, external actions, real file access, clipboard operations and final downloads are outside the capture set. Option combinations, generated cards, repeated preset buttons, conditional controls and destructive paths are not exhaustively exercised. English is the main pass. Japanese and theme checks sample Create at 390 and 1440. Measurements run independently of screenshot capture. Visual review uses batches and targeted full-size checks.',
      '', '## How to interpret retries','',
      'The fields routes first enumerated controls on entry. Changing a parent option can hide another field. See seal-conditional, card-conditional and proof-before for the independent checks. Studio-tools covers the advanced control in its visible tab. Phone-return tests a section directly after entering its tab. Failed steps remain visible in their original sequences.',
      '', '## Failed steps by route',''])
    for (n,s),num in Counter((f[1],f[2]) for f in failures).most_common():text.append(f'- {n} · `{s}` ({num})')
    if not failures:text.append('No failed actions recorded.')
    (OUT/'COVERAGE.md').write_text('\n'.join(text)+'\n','utf8')
    print('\n'.join(text[:14]))
if __name__=='__main__':build()

