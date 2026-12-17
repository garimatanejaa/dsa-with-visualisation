"""Compile every lesson's full Java program and run it on the tests in scripts/java-tests/.

Set ONLY=cses-2121,cses-2129 to test just those lessons. Programs run in parallel.
"""
import glob, gzip, json, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

lessons = json.load(open(sys.argv[1]))
only = set(filter(None, os.environ.get('ONLY', '').split(',')))
tests = {}
for f in glob.glob(os.path.join(os.path.dirname(__file__), 'java-tests', '*.json.gz')):
    tests[os.path.basename(f)[:-len('.json.gz')]] = f
norm = lambda s: '\n'.join(line.rstrip() for line in s.strip().splitlines())

jobs = [(l['id'], a) for l in lessons if not only or l['id'] in only
        for a in l['approaches'] if 'public class Main' in a['code']]


def run(job):
    lid, a = job
    out = []
    d = tempfile.mkdtemp()
    open(os.path.join(d, 'Main.java'), 'w').write(a['code'])
    r = subprocess.run(['javac', '-nowarn', 'Main.java'], cwd=d, capture_output=True, text=True)
    if r.returncode:
        return ['COMPILE %s %s %s' % (lid, a['level'], r.stderr[-800:])]
    if lid not in tests:
        return ['NO TESTS ' + lid]
    for inp, want in json.load(gzip.open(tests[lid], 'rt')):
        try:
            r = subprocess.run(['java', '-Xss64m', 'Main'], cwd=d, input=inp, capture_output=True, text=True, timeout=20)
        except subprocess.TimeoutExpired:
            out.append('TIME %s %s %r' % (lid, a['level'], inp[:60]))
            continue
        if norm(r.stdout) != norm(want):
            out.append('WRONG %s %s %r got %r want %r %s' % (lid, a['level'], inp[:60], r.stdout[:200], want[:200], r.stderr[-300:]))
    return out


with ThreadPoolExecutor(max_workers=os.cpu_count() or 2) as ex:
    results = list(ex.map(run, jobs))
fails = 0
for res in results:
    for line in res:
        print(line)
        if not line.startswith('NO TESTS'):
            fails += 1
print(f'{len(jobs)} Java programs checked, {fails} problems')
sys.exit(1 if fails else 0)
