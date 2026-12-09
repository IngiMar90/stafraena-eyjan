"""Verify the standalone build without any networking or global packages."""
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
import json, subprocess

ROOT = Path(__file__).resolve().parent

class Scanner(HTMLParser):
    def __init__(self):
        super().__init__()
        self.references, self.inline = [], []
        self.inside_script, self.lang = False, ''
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'html':
            self.lang = attrs.get('lang', '')
        if tag == 'script':
            self.inside_script = True
        for key in ('src', 'href', 'action', 'srcset', 'poster'):
            if key in attrs:
                self.references.append((tag, key, attrs[key]))
    def handle_endtag(self, tag):
        if tag == 'script':
            self.inside_script = False
    def handle_data(self, data):
        if self.inside_script:
            self.inline.append(data)

def verify():
    path = ROOT / 'dist' / 'index.html'
    b = path.read_bytes()
    s = Scanner()
    s.feed(b.decode('utf-8'))
    assert s.lang == 'is', s.lang
    assert not [e for e in s.references if not e[2].startswith(('#', 'data:'))], s.references
    assert len(s.inline) == 2, len(s.inline)
    assert b'/*GAME*/' not in b and b'/*SPRITES*/' not in b
    forbidden = ('fetch(', 'XMLHttpRequest', 'sendBeacon(', 'WebSocket(', 'serviceWorker.register(')
    for token in forbidden:
        assert all(token not in script for script in s.inline), token
    subprocess.run(['node','check.js'],cwd=ROOT,check=True)
    print(json.dumps({'bytes':len(b),'sha256':sha256(b).hexdigest(),'offline':True}))

if __name__ == '__main__':
    verify()
