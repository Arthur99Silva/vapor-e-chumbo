import bpy, numpy as np, sys
import os; AQUI=os.path.dirname(os.path.abspath(__file__))+'/'
sys.path.insert(0,AQUI)
from kit import *; from mats import *; from ver import *
def acerta_ob(ob,SL):
    import bmesh
    b=bmesh.new(); b.from_mesh(ob.data); b.faces.ensure_lookup_table(); assert len(b.faces)==len(SL),(len(b.faces),len(SL)); bmesh.ops.recalc_face_normals(b,faces=[f for f,s in zip(b.faces,SL) if s]); b.to_mesh(ob.data); b.free(); ob.data.update()
def para_blender(lst,nome,suave=.6,marcos=None):
    """junta as partes em um objeto com um material por nome"""
    V_=[];F_=[];MI=[];mats=[];o=0;OS=[]
    for v,f,m,l,b in lst:
        if m not in mats: mats.append(m)
        k=mats.index(m); V_.append(v); F_+= [tuple(i+o for i in q) for q in f]; MI+=[k]*len(f); o+=len(v); OS+=[b]*len(v)
    v=np.concatenate(V_); m=bpy.data.meshes.new(nome); m.from_pydata(v.tolist(),[],F_); 
    for n in mats: m.materials.append(material(n))
    SL=[]
    for v2_,f2_,m2,l2_,b2_ in lst: SL+=[acertar(v2_,f2_,m2)]*len(f2_)
    m.polygons.foreach_set('material_index',MI); m.polygons.foreach_set('use_smooth',[True]*len(m.polygons)); m.update()
    ob=bpy.data.objects.new(nome,m); bpy.context.scene.collection.objects.link(ob); pass
    bpy.context.view_layer.objects.active=ob; ob.select_set(True)
    with bpy.context.temp_override(object=ob,active_object=ob,selected_objects=[ob],selected_editable_objects=[ob]):
        acerta_ob(ob,SL); m.validate()
        bpy.ops.object.shade_auto_smooth(angle=suave)
    if marcos and any(n.startswith('pele') for n in mats):
        co=v; g=lambda c,r:np.exp(-(((co-np.array(c))/np.array(r))**2).sum(1)); M=marcos
        rub=.9*g(M['nariz'],(.016,.018,.03))+.55*g(M['bocE'],(.03,.022,.03))+.55*g(M['bocD'],(.03,.022,.03))+.8*g(M['orE'],(.02,.03,.03))+.8*g(M['orD'],(.02,.03,.03))+.8*g(M['boca'],(.022,.007,.03))
        sb=np.zeros(len(co)); bx=np.clip((M['nariz'][1]-.012-co[:,1])/.012,0,1)*np.clip((co[:,1]-M['queixo'][1]+.04)/.03,0,1)*np.clip((M['orE'][2]-.012-co[:,2])/.02,0,1)*(1-.95*g(M['boca'],(.024,.006,.05))); 
        for P,r in M.get('sob',[]): d=np.min(np.linalg.norm(co[:,None]-P[None],axis=2),axis=1) if len(co)<4000 else np.concatenate([np.min(np.linalg.norm(x[:,None]-P[None],axis=2),axis=1) for x in np.array_split(co,max(1,len(co)//4000))]); sb=np.maximum(sb,M.get('sobk',.7)*np.exp(-(d/r)**2))
        suj=np.clip(np.sin(co[:,0]*61+2)*np.sin(co[:,1]*47)*np.sin(co[:,2]*39+1),0,1)*.6+M.get('sujo',.1)
        a=m.color_attributes.new('pele','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.stack([np.clip(rub,0,1),np.clip(np.maximum(bx*M.get('barba',0),sb),0,1),np.clip(suj,0,1),np.ones(len(co))],1).astype(np.float32).ravel())
    return ob
