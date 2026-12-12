"""Copy _site to preview-site/ with relative links so it can be opened by double-clicking (file://)."""
import os, re, shutil, posixpath, sys
src, dst = '_site', sys.argv[1] if len(sys.argv) > 1 else 'preview-site'
shutil.rmtree(dst, ignore_errors=True); shutil.copytree(src, dst)
def rel(target, here_dir):
    path, _, frag = target.partition('#')
    if path.endswith('/'): path += 'index.html'
    r = posixpath.relpath(path, here_dir) if path else ''
    return r + ('#' + frag if frag else '')
for root, _, files in os.walk(dst):
    for f in files:
        p = os.path.join(root, f)
        here = '/' + os.path.relpath(root, dst).replace(os.sep, '/')
        here = '/' if here == '/.' else here
        if f.endswith('.html'):
            s = open(p, encoding='utf-8').read()
            s = re.sub(r'(href|src|poster|action|data-abstracts)="(/(?!/)[^"]*)"', lambda m: f'{m.group(1)}="{rel(m.group(2), here)}"', s)
            open(p, 'w', encoding='utf-8').write(s)
        elif f.endswith('.css'):
            s = open(p, encoding='utf-8').read()
            s = re.sub(r'url\("(/[^"]+)"\)', lambda m: f'url("{rel(m.group(1), here)}")', s)
            open(p, 'w', encoding='utf-8').write(s)
