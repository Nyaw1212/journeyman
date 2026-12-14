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
var af=new File(root+"/Audio/01.mp3");if(!af.exists)af=File.openDialog("Select 01.mp3");if(!af)throw Error("Narration missing");
var audio=app.project.importFile(new ImportOptions(af)),fps=24,d=Math.ceil(audio.duration*fps)/fps;
var c=app.project.items.addComp("S08_PRE_RELEASE_MIXED_V2",1920,1080,1,d,fps);
var titles=["BEYOND RELEASE","PRE-RELEASE ORIENTATION","INITIAL INTERVIEW","HEALTH AND WELFARE","LIFE SKILLS DEVELOPMENT","LIVELIHOOD AND SKILLS TRAINING","LIFE COACHING AND RECOLLECTION","EXIT INTERVIEW","LIFE BEYOND INCARCERATION"];
var subs=["A journey toward freedom","Preparing for reintegration","Understanding individual needs","Supporting well-being","Preparing for everyday life","Building practical skills","Reflection and personal growth","Preparing for release","A new beginning"];
var green=[.027,.231,.141],white=[.957,.953,.922],gold=[.839,.706,.247];
function tr(l,n){return l.property("ADBE Transform Group").property(n);}
function key(p,t,v){p.setValueAtTime(t,v);var k=p.nearestKeyIndex(t);p.setInterpolationTypeAtKey(k,KeyframeInterpolationType.BEZIER,KeyframeInterpolationType.BEZIER);}
function poly(comp,n,pts,col,op,rev){var l=comp.layers.addShape();l.name=n;tr(l,"ADBE Anchor Point").setValue([0,0]);tr(l,"ADBE Position").setValue([0,0]);var g=l.property("ADBE Root Vectors Group"),p=g.addProperty("ADBE Vector Shape - Group"),s=new Shape(),v=[],z=[];for(var k=0;k<pts.length;k++){v.push([rev?1920-pts[k][0]:pts[k][0],pts[k][1]]);z.push([0,0]);}s.vertices=v;s.inTangents=z;s.outTangents=z;s.closed=true;p.property("ADBE Vector Shape").setValue(s);var f=g.addProperty("ADBE Vector Graphic - Fill");f.property("ADBE Vector Fill Color").setValue(col);f.property("ADBE Vector Fill Opacity").setValue(op);return l;}
function txt(comp,n,str,x,y,size,col,bold){var l=comp.layers.addText(str);l.name=n;var p=l.property("ADBE Text Properties").property("ADBE Text Document"),v=p.value;v.fontSize=size;v.fillColor=col;v.justification=ParagraphJustification.CENTER_JUSTIFY;try{v.font=bold?"Montserrat-Bold":"Montserrat-Regular";}catch(e){}p.setValue(v);tr(l,"ADBE Position").setValue([x,y]);return l;}
var seg=d/9,trans=Math.min(.65,seg*.22);
var ctrl=c.layers.addNull(d);ctrl.name="TRANSITION CONTROLS";
function slider(n,v){var e=ctrl.property("ADBE Effect Parade").addProperty("ADBE Slider Control");e.name=n;e.property(1).setValue(v);}
for(i=1;i<9;i++){slider("Cut "+("0"+(i+1)).slice(-2)+" (sec)",i*seg);slider("Wipe "+("0"+(i+1)).slice(-2)+" (sec)",2*trans);}
var base='var C=thisComp.layer("TRANSITION CONTROLS");var D=thisComp.duration;var F=thisComp.frameDuration;var B=[0];for(var j=2;j<=9;j++){var n=("0"+j).slice(-2);B.push(Math.max(B[B.length-1]+F,Math.min(D-(10-j)*F,Math.round(C.effect("Cut "+n+" (sec)")(1)/F)*F)));}B.push(D);';

for(i=0;i<9;i++){
var start=i*seg,end=(i+1)*seg,rev=i%2===1,foot=app.project.importFile(new ImportOptions(slots[i])),shot=app.project.items.addComp("PRE_"+("0"+(i+1)).slice(-2),1920,1080,1,d,fps);
var l=shot.layers.add(foot),video=/\.(mp4|mov)$/i.test(slots[i].name);l.audioEnabled=false;var cover=Math.max(1920/foot.width,1080/foot.height)*100,sc=tr(l,"ADBE Scale"),pos=tr(l,"ADBE Position");
if(video){sc.setValue([cover,cover]);if(foot.duration<shot.duration){l.timeRemapEnabled=true;var rem=l.property("ADBE Time Remapping");while(rem.numKeys)rem.removeKey(rem.numKeys);rem.setValueAtTime(0,0);var last=Math.max(0,foot.duration-foot.frameDuration);rem.setValueAtTime(last,last);rem.setValueAtTime(shot.duration,last);}l.outPoint=shot.duration;}
else{var a=[1.05,1.12,1.15,1.12][i%4],b=[1.15,1.12,1.05,1.12][i%4],dx=[0,-65,0,65][i%4];key(sc,0,[cover*a,cover*a]);key(sc,seg,[cover*b,cover*b]);key(pos,0,[960+dx,540]);key(pos,seg,[960-dx,540]);}
var panel=app.project.items.addComp("PRE_GRAPHICS_"+(i+1),1920,1080,1,shot.duration,fps);
poly(panel,"Main panel",[[1350,0],[1920,0],[1920,1080],[1350,1080],[1020,540]],rev?white:green,100,rev);
poly(panel,"White diagonal",[[1150,0],[1350,0],[1020,540],[820,540]],white,100,rev);
poly(panel,"Gold diagonal",[[820,540],[1020,540],[1350,1080],[1150,1080]],gold,78,rev);
poly(panel,"Gold highlight",[[1020,540],[1350,0],[1430,0],[1100,540],[1430,1080],[1350,1080]],[.91,.84,.55],35,rev);
poly(panel,"Glass accent",[[680,540],[1020,540],[1080,600],[740,600]],[1,1,1],16,rev);
if(i===7){for(var k=1;k<=panel.numLayers;k++){var g=panel.layer(k);tr(g,"ADBE Scale").setValue([60,100]);}} var x=i===7?204:rev?340:1580,col=rev?green:[1,1,1];txt(panel,"Agency","BUREAU OF CORRECTIONS",x,370,22,col,false);txt(panel,"Title",titles[i],x,470,titles[i].length>24?27:titles[i].length>18?34:44,col,true);txt(panel,"Subtitle",subs[i],x,530,26,rev?[.46,.38,.12]:[.88,.77,.37],false);poly(panel,"Rule",[[1430,565],[1730,565],[1730,569],[1430,569]],gold,100,rev);
var pl=shot.layers.add(panel),pp=tr(pl,"ADBE Position");if(i===8){key(pp,0,[960,540]);key(pp,Math.min(seg,1.5),[2880,540]);}pl.motionBlur=true;shot.motionBlur=true;
var sl=c.layers.add(shot);sl.startTime=0;sl.inPoint=0;sl.outPoint=d;sl.timeRemapEnabled=true;sl.property("ADBE Time Remapping").expression=base+'var a=B['+i+'],b=B['+(i+1)+']; clamp(time-a,0,Math.max(0,b-a-F));';tr(sl,"ADBE Opacity").expression=base+'(time>=B['+i+'] && time<B['+(i+1)+'])?100:0;';
}
 
var wc=app.project.items.addComp("PRE_DIRECTIONAL_WIPE",1920,1080,1,d,fps);
poly(wc,"Opaque green sweep",[[-2800,0],[2400,0],[2730,540],[2400,1080],[-2800,1080]],green,100,false);
poly(wc,"White edge",[[2260,0],[2400,0],[2730,540],[2590,540]],white,100,false);
poly(wc,"Gold edge",[[2590,540],[2730,540],[2400,1080],[2260,1080]],gold,100,false);
for(i=1;i<9;i++){var w=c.layers.add(wc);w.collapseTransformation=true;w.name="Wipe into "+("0"+(i+1)).slice(-2);var ex=base+'var j='+i+';var n=("0"+(j+1)).slice(-2);var half=Math.max(F,Math.min(C.effect("Wipe "+n+" (sec)")(1)/2,(B[j]-B[j-1])/2,(B[j+1]-B[j])/2));var t=B[j];';tr(w,"ADBE Position").expression=ex+'var x=time<t?ease(time,t-half,t,-2800,0):ease(time,t,t+half,0,3200);[960+x,540];';tr(w,"ADBE Opacity").expression=ex+'Math.abs(time-t)<=half?100:0;';}
ctrl.moveToBeginning();
var al=c.layers.add(audio);al.moveToEnd();
var intro=null;for(i=1;i<=app.project.numItems;i++){var it=app.project.item(i);if(it instanceof CompItem&&it.name==="S08_V7_IMMEDIATE_BUILD")intro=it;}
if(intro){var master=app.project.items.addComp("S08_PART_01_BEYOND_RELEASE_V2",1920,1080,1,intro.duration+d,fps);var il=master.layers.add(intro);il.startTime=0;var pr=master.layers.add(c);pr.startTime=intro.duration;master.openInViewer();}else{c.openInViewer();alert("Pre-release created. Run original V7 castle generator first to create combined Part 01.");}
}catch(e){alert("Pre-release: "+e.toString()+" line "+e.line);}finally{app.endUndoGroup();}
})();