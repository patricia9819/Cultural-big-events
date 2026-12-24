import sys;sys.path.insert(0,'@ROOT@/v2/b3d')
from dive import *
s=reset(200,300,1,100,True);world('#ffffff',1);ball('b',.5,pl('coral'));camera((0,-4,0),f=300,shift=(0,0));passes()
vl=s.view_layers[0];print([ (p.identifier,getattr(vl,p.identifier)) for p in vl.bl_rna.properties if p.identifier.startswith('use_pass') and getattr(vl,p.identifier)])
i=s.render.image_settings;print([p.identifier for p in i.bl_rna.properties['media_type'].enum_items],i.media_type)
out_ml('@ROOT@/v2/dbg/tp.exr');print(i.media_type,i.file_format)
print([p.identifier for p in i.bl_rna.properties if 'pass' in p.identifier or 'layer' in p.identifier],[p.identifier for p in s.render.bl_rna.properties if 'pass' in p.identifier or 'layer' in p.identifier or 'inter' in p.identifier])
