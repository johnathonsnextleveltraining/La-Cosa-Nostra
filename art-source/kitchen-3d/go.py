import sys,time
_A=sys.argv[:]
exec(open(_A[1]).read());setup(int(_A[3]),int(_A[4]),int(_A[5]));out=_A[2];ts=[float(x) for x in _A[6:]]
for i,t in enumerate(ts):
    q=time.time();pose(t);S.render.filepath=f'{out}{round(t*19):02d}.png';bpy.ops.render.render(write_still=True);print('FRAME',i,t,round(time.time()-q,1),flush=True)
