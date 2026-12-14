(function(){
app.beginUndoGroup("Pre-release mixed media");
try{
if(!app.project)app.newProject();
var root="C:/Users/Nyaw/Desktop/nccw AVP/Segment 8", folder=new Folder(root+"/PRE R");
if(!folder.exists)folder=Folder.selectDialog("Select PRE R media folder");
if(!folder)throw Error("Media folder not selected");
var files=folder.getFiles(), slots=[],i,j;
for(i=0;i<files.length;i++){var m=files[i].name.match(/^(0[1-9])\.(jpg|jpeg|png|mp4|mov)$/i);if(m){j=parseInt(m[1],10)-1;if(slots[j])throw Error("Duplicate media number "+m[1]);slots[j]=files[i];}}
for(i=0;i<9;i++)if(!slots[i])throw Error("Missing media "+(i+1));
var af=new File(root+"/Audio/01.mp3");if(!af.exists)af=File.openDialog("Select 01.mp3");if(!af||af.name.toLowerCase()!=="01.mp3")throw Error("Select exactly 01.mp3");
var audio=app.project.importFile(new ImportOptions(af)),fps=24,d=Math.max(18,Math.ceil(audio.duration*fps)/fps);
var c=app.project.items.addComp("S08_PRE_RELEASE_MIXED_V6",1920,1080,1,d,fps);
var al=c.layers.add(audio);al.name="NARRATION — 01.mp3";al.startTime=0;al.moveToEnd();
var titles=["BEYOND RELEASE","PRE-RELEASE ORIENTATION","INITIAL INTERVIEW","HEALTH AND WELFARE","LIFE SKILLS DEVELOPMENT","LIVELIHOOD AND SKILLS TRAINING","LIFE COACHING AND RECOLLECTION","EXIT INTERVIEW","LIFE BEYOND INCARCERATION"];
var subs=["A journey toward freedom","Preparing for reintegration","Understanding individual needs","Supporting well-being","Preparing for everyday life","Building practical skills","Reflection and personal growth","Preparing for release","A new beginning"];
var green=[.027,.231,.141],white=[.957,.953,.922],gold=[.839,.706,.247];
function tr(l,n){return l.property("ADBE Transform Group").property(n);}
function key(p,t,v){p.setValueAtTime(t,v);var k=p.nearestKeyIndex(t);p.setInterpolationTypeAtKey(k,KeyframeInterpolationType.BEZIER,KeyframeInterpolationType.BEZIER);}
function poly(comp,n,pts,col,op,rev){var l=comp.layers.addShape();l.name=n;tr(l,"ADBE Anchor Point").setValue([0,0]);tr(l,"ADBE Position").setValue([0,0]);var g=l.property("ADBE Root Vectors Group"),p=g.addProperty("ADBE Vector Shape - Group"),s=new Shape(),v=[],z=[];for(var k=0;k<pts.length;k++){v.push([rev?1920-pts[k][0]:pts[k][0],pts[k][1]]);z.push([0,0]);}s.vertices=v;s.inTangents=z;s.outTangents=z;s.closed=true;p.property("ADBE Vector Shape").setValue(s);var f=g.addProperty("ADBE Vector Graphic - Fill");f.property("ADBE Vector Fill Color").setValue(col);f.property("ADBE Vector Fill Opacity").setValue(op);return l;}
function txt(comp,n,str,x,y,size,col,bold){var l=comp.layers.addText(str);l.name=n;var p=l.property("ADBE Text Properties").property("ADBE Text Document"),v=p.value;v.fontSize=size;v.applyFill=true;v.applyStroke=false;try{v.tracking=0;v.autoLeading=true;}catch(e){}v.fillColor=col;v.justification=ParagraphJustification.CENTER_JUSTIFY;try{v.font=bold?"Montserrat-Bold":"Montserrat-Regular";}catch(e){}p.setValue(v);var maxW=x===204?280:440;var rect=l.sourceRectAtTime(0,false);while(rect.width>maxW && v.fontSize>12){v.fontSize-=1;p.setValue(v);rect=l.sourceRectAtTime(0,false);}tr(l,"ADBE Anchor Point").setValue([rect.left+rect.width/2,rect.top+rect.height/2]);tr(l,"ADBE Position").setValue([x,y]);return l;}
var seg=2,trans=.2;
var ctrl=c.layers.addNull(d);ctrl.name="TRANSITION CONTROLS";
function slider(n,v){var e=ctrl.property("ADBE Effect Parade").addProperty("ADBE Slider Control");e.name=n;e.property(1).setValue(v);}
for(i=1;i<9;i++){slider("Cut "+("0"+(i+1)).slice(-2)+" (sec)",i*seg);slider("Wipe "+("0"+(i+1)).slice(-2)+" (sec)",2*trans);}
var base='var C=thisComp.layer("TRANSITION CONTROLS");var D=thisComp.duration;var F=thisComp.frameDuration;var B=[0];for(var j=2;j<=9;j++){var n=("0"+j).slice(-2);B.push(Math.max(B[B.length-1]+F,Math.min(D-(10-j)*F,Math.round(C.effect("Cut "+n+" (sec)")(1)/F)*F)));}B.push(D);';

for(i=0;i<9;i++){
var start=i*seg,end=(i+1)*seg,rev=i%2===1,foot=app.project.importFile(new ImportOptions(slots[i])),shot=app.project.items.addComp("PRE_"+("0"+(i+1)).slice(-2),1920,1080,1,d,fps);
var l=shot.layers.add(foot),video=/\.(mp4|mov)$/i.test(slots[i].name);if(l.hasAudio)l.audioEnabled=false;var cover=Math.max(1920/foot.width,1080/foot.height)*100,sc=tr(l,"ADBE Scale"),pos=tr(l,"ADBE Position");
if(video){sc.setValue([cover,cover]);if(foot.duration<shot.duration){l.timeRemapEnabled=true;var rem=l.property("ADBE Time Remapping");var last=Math.max(0,foot.duration-foot.frameDuration);rem.expression="Math.min(Math.max(time,0),"+last+");";}l.outPoint=shot.duration;}
else{var a=[1.05,1.12,1.15,1.12][i%4],b=[1.15,1.12,1.05,1.12][i%4],dx=[0,-65,0,65][i%4];key(sc,0,[cover*a,cover*a]);key(sc,i===8?d-16:seg,[cover*b,cover*b]);key(pos,0,[960+dx,540]);key(pos,i===8?d-16:seg,[960-dx,540]);}
var panel=app.project.items.addComp("PRE_GRAPHICS_"+(i+1),1920,1080,1,shot.duration,fps);
poly(panel,"Main panel",[[1350,0],[1920,0],[1920,1080],[1350,1080],[1020,540]],rev?white:green,100,rev);
poly(panel,"White diagonal",[[1150,0],[1350,0],[1020,540],[820,540]],white,100,rev);
poly(panel,"Gold diagonal",[[820,540],[1020,540],[1350,1080],[1150,1080]],gold,78,rev);
poly(panel,"Gold highlight",[[1020,540],[1350,0],[1430,0],[1100,540],[1430,1080],[1350,1080]],[.91,.84,.55],35,rev);
poly(panel,"Glass accent",[[680,540],[1020,540],[1080,600],[740,600]],[1,1,1],16,rev);
if(i===7){for(var k=1;k<=panel.numLayers;k++){var g=panel.layer(k);tr(g,"ADBE Scale").setValue([60,100]);}} var x=i===7?204:rev?340:1580,col=rev?green:[1,1,1];txt(panel,"Agency","BUREAU OF CORRECTIONS",x,370,22,col,false);var displayTitle=titles[i];if(i===1)displayTitle="PRE-RELEASE\rORIENTATION";if(i===4)displayTitle="LIFE SKILLS\rDEVELOPMENT";if(i===5)displayTitle="LIVELIHOOD AND\rSKILLS TRAINING";if(i===6)displayTitle="LIFE COACHING\rAND RECOLLECTION";if(i===8)displayTitle="LIFE BEYOND\rINCARCERATION";txt(panel,"Title",displayTitle,x,465,i===7?36:44,col,true);txt(panel,"Subtitle",subs[i],x,530,26,rev?[.46,.38,.12]:[.88,.77,.37],false);poly(panel,"Rule",[[x-120,565],[x+120,565],[x+120,569],[x-120,569]],gold,100,false);
var pl=shot.layers.add(panel),pp=tr(pl,"ADBE Position");pp.setValue([960,540]);pl.motionBlur=true;shot.motionBlur=true;
var sl=c.layers.add(shot);sl.startTime=0;sl.inPoint=0;sl.outPoint=d;sl.timeRemapEnabled=true;sl.property("ADBE Time Remapping").expression=base+'var a=B['+i+'],b=B['+(i+1)+']; clamp(time-a,0,Math.max(0,b-a-F));';tr(sl,"ADBE Opacity").expression=base+'(time>=B['+i+'] && time<B['+(i+1)+'])?100:0;';
}
 
var wc=app.project.items.addComp("PRE_DIRECTIONAL_WIPE",1920,1080,1,d,fps);
poly(wc,"Opaque green sweep",[[-2800,0],[2400,0],[2730,540],[2400,1080],[-2800,1080]],green,100,false);
poly(wc,"White edge",[[2260,0],[2400,0],[2730,540],[2590,540]],white,100,false);
poly(wc,"Gold edge",[[2590,540],[2730,540],[2400,1080],[2260,1080]],gold,100,false);
for(i=1;i<9;i++){var w=c.layers.add(wc);w.collapseTransformation=true;w.name="Wipe into "+("0"+(i+1)).slice(-2);var ex=base+'var j='+i+';var n=("0"+(j+1)).slice(-2);var half=Math.max(F,Math.min(C.effect("Wipe "+n+" (sec)")(1)/2,(B[j]-B[j-1])/2,(B[j+1]-B[j])/2));var t=B[j];';tr(w,"ADBE Position").expression=ex+'var x=time<t?ease(time,t-half,t,-2800,0):ease(time,t,t+half,0,3200);[960+x,540];';tr(w,"ADBE Opacity").expression=ex+'Math.abs(time-t)<=half?100:0;';}
ctrl.moveToBeginning();for(var k=1;k<=c.numLayers;k++)c.layer(k).selected=false;ctrl.selected=true;
al.moveToEnd();
c.openInViewer();var rq=app.project.renderQueue.items.add(c);rq.render=false;alert("Complete: 9 media scenes, 8 wipes, 01.mp3 only. Composition added to Render Queue (enable when ready).");
}catch(e){alert("Pre-release failed at scene "+(i+1)+": "+e.toString()+" line "+e.line);}finally{app.endUndoGroup();}
})();