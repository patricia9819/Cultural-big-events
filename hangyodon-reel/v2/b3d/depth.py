# height maps of the office still (for the flood) : m_rain geometry with and without piles
import sys;sys.path.insert(0,'@ROOT@/v2/b3d');from plates import *
def one(name,small,pil,pct=100):
    s=reset(100,100,1,pct,False);c=s.cycles;c.use_denoising=False;c.use_adaptive_sampling=False;c.max_bounces=0;c.pixel_filter_type='BOX';c.filter_width=.01;world('#ffffff',0);build('rain',stacks=False,small=small)
    if pil:piles(6)
    cam(MF,MW,MH,MY,fs=1e6);vl=s.view_layers[0];vl.use_pass_z=True;i=s.render.image_settings;i.media_type='MULTI_LAYER_IMAGE';i.file_format='OPEN_EXR_MULTILAYER';i.color_depth='32';i.exr_codec='ZIPS';s.render.filepath=OUT+name+'.exr';bpy.ops.render.render(write_still=True);print('D',name,flush=True)
one('z_rain',True,True);one('z_rainE',False,False)
