from corpo import *
import json

r = lambda a: [round(float(x), 5) for x in a]
Mz = lambda m: [round(float(x), 6) for x in m.T.ravel()]
o = {'q': r(j('upperleg01.R')), 'k': r(j('lowerleg01.R'))}
for s in 'RL':
    o['o' + s] = r(j('upperarm01.' + s))
    o['c' + s] = r(j('lowerarm01.' + s))
    o['p' + s] = r(j('wrist.' + s))
    o['m' + s] = Mz(bind(5 if s == 'R' else 8))
json.dump(o, open(AQUI + 'out/juntas.json', 'w'))
print(o)
