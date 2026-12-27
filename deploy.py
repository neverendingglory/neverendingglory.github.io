"""Build a clean static GitHub Pages tree and ZIP without touching the source."""
from pathlib import Path
import argparse, shutil, tempfile, subprocess, zipfile
from hashlib import sha256

ROOT = Path(__file__).resolve().parent
def digest(path):
    return sha256(path.read_bytes()).hexdigest()
def main():
    import check_studio
    check_studio.run_checks(ROOT)
    cli = argparse.ArgumentParser()
    cli.add_argument('--esbuild',help='Optional esbuild binary to compact the website assets')
    args=cli.parse_args()
    dest=ROOT/'dist'
    previous=ROOT/'.dist-hashes'
    files=['index.html','styles.css','css','og-preview.png','favicon.svg','apple-touch-icon.png','icon-192.png','icon-512.png','manifest.webmanifest','sw.js','js','fonts','vendor']
    if dest.exists() and any(dest.iterdir()):
        allowed=set(previous.read_text().splitlines()) if previous.exists() else set()
        if any(f'{digest(p)}  {p.relative_to(dest)}' not in allowed for p in dest.rglob('*') if p.is_file()):
            cli.error('Move your edited dist folder before rebuilding.')
    with tempfile.TemporaryDirectory(dir=ROOT) as tmp:
        stage=Path(tmp)/'site'
        stage.mkdir()
        for name in files:
            src=ROOT/name
            if src.is_dir():
                shutil.copytree(src,stage/name,ignore=shutil.ignore_patterns('.*','__pycache__','*.map','b64'))
            else:
                shutil.copy2(src,stage/name)
        (stage/'.nojekyll').touch()
        if args.esbuild:
            for f in [stage/'styles.css',*sorted((stage/'css').glob('*.css')),*sorted((stage/'js').glob('*.js'))]:
                if f.name in ['colour-engine.js','crest-paths.js','creatures.js']:continue
                subprocess.run([args.esbuild,str(ROOT/f.relative_to(stage)),'--charset=utf8','--target=es2022','--minify-whitespace','--minify-syntax','--minify-identifiers','--log-level=error','--outfile='+str(f)],check=True)
        ver_file=ROOT/'VERSION'
        ver=ver_file.read_text(encoding='utf-8').strip() if ver_file.is_file() else '40.93'
        worker=stage/'sw.js'
        revision=sha256(''.join(digest(p) for p in sorted(stage.rglob('*')) if p.is_file()).encode()).hexdigest()[:12]
        worker.write_text(worker.read_text().replace(f"prefix + '{ver}'", f"prefix + '{ver}-{revision}'"))
        if dest.exists():shutil.rmtree(dest)
        stage.rename(dest)
    pages_zip=f'Haku_Press_Pages_v{ver}.zip'
    with zipfile.ZipFile(ROOT/pages_zip,'w',zipfile.ZIP_DEFLATED) as z:
        lines=[]
        for p in sorted(dest.rglob('*')):
            if p.is_file():
                z.write(p,p.relative_to(dest))
                lines.append(f'{digest(p)}  {p.relative_to(dest)}')
    previous.write_text('\n'.join(lines))
    print(f'Built dist/ and {pages_zip}')
if __name__=='__main__':
    main()
