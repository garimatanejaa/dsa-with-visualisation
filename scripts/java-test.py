"""Compile every lesson's full Java program and run it on the tests in scripts/java-tests/."""
import glob, gzip, json, os, subprocess, sys, tempfile

lessons = json.load(open(sys.argv[1]))
tests = {}
for f in glob.glob(os.path.join(os.path.dirname(__file__), 'java-tests', '*.json.gz')):
    tests[os.path.basename(f)[:-len('.json.gz')]] = json.load(gzip.open(f, 'rt'))
norm = lambda s: '\n'.join(line.rstrip() for line in s.strip().splitlines())
fails = 0
programs = 0
for l in lessons:
    for a in l['approaches']:
        if 'public class Main' not in a['code']:
            continue
        programs += 1
        d = tempfile.mkdtemp()
        open(os.path.join(d, 'Main.java'), 'w').write(a['code'])
        r = subprocess.run(['javac', '-nowarn', 'Main.java'], cwd=d, capture_output=True, text=True)
        if r.returncode:
            fails += 1
            print('COMPILE', l['id'], a['level'], r.stderr[-800:])
            continue
        cases = tests.get(l['id'], [])
        if not cases:
            print('NO TESTS', l['id'])
        for inp, out in cases:
            r = subprocess.run(['java', '-Xss64m', 'Main'], cwd=d, input=inp, capture_output=True, text=True, timeout=20)
            if norm(r.stdout) != norm(out):
                fails += 1
                print('WRONG', l['id'], a['level'], repr(inp[:60]), 'got', repr(r.stdout[:200]), 'want', repr(out[:200]), r.stderr[-300:])
print(f'{programs} Java programs checked, {fails} problems')
sys.exit(1 if fails else 0)
