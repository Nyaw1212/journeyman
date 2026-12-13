#target aftereffects
(function(){
var root=new Folder("C:/Users/Nyaw/Desktop/nccw AVP/Segment 8");if(!root.exists || !(new File(root.fsName+"/Audio/00.mp3")).exists)root=Folder.selectDialog("Select segment 8 folder");if(!root)return;
var f=new File(root.fsName+"/Audio/00.mp3");if(!f.exists){alert("Missing Audio/00.mp3");return;}
app.beginUndoGroup("Segment 8 V2 opening");
try{
if(!app.project)app.newProject();
var a=app.project.importFile(new ImportOptions(f)), d=Math.ceil(a.duration*24)/24;
var c=app.project.items.addComp("S08_V2_SCENE_00",1920,1080,1,d,24);
c.bgColor=[0,0,0];c.layers.add(a);
var bg=c.layers.addSolid([0,0,0],"Background - editable",1920,1080,1,d);bg.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([960,540]);bg.property("ADBE Transform Group").property("ADBE Position").setValue([960,540]);bg.moveToEnd();
var ink=[.07,.16,.19],cream=[.91,.88,.80],side=[.65,.70,.69],roof=[.10,.31,.26],gold=[.88,.69,.36],white=[.97,.95,.89];
function ease(p,t,v){p.setValueAtTime(t,v);var k=p.nearestKeyIndex(t);try{var n=p.isSpatial?1:(v instanceof Array?v.length:1),e=[];for(var i=0;i<n;i++)e.push(new KeyframeEase(0,65));p.setTemporalEaseAtKey(k,e,e);}catch(x){}}
function reveal(l,s,e){var p=l.property("ADBE Transform Group").property("ADBE Opacity");ease(p,d*s,0);ease(p,d*e,100);}
var world=c.layers.addNull();world.name="Illustration control";world.property("ADBE Transform Group").property("ADBE Position").setValue([0,0]);world.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([0,0]);
function gray(col){var y=.2126*col[0]+.7152*col[1]+.0722*col[2];y=y>=.85?1:(y>=.60?133/255:y*.65);return [y,y,y];}
function poly(n,pts,col,s,e){col=n==="Golden approach" || n==="Title underline"?[1,209/255,102/255]:n==="Entrance light"?[1,240/255,181/255]:n==="Cast shadow"?[.12,.12,.12]:/^(Head|Torso|Left arm|Right arm|Legs)$/.test(n)?[.015,.015,.015]:gray(col);var l=c.layers.addShape();l.name=n;var g=l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");var v=g.property("ADBE Vectors Group");var p=v.addProperty("ADBE Vector Shape - Group");var sh=new Shape();sh.vertices=pts;sh.closed=true;var z=[];for(var i=0;i<pts.length;i++)z.push([0,0]);sh.inTangents=z;sh.outTangents=z;p.property("ADBE Vector Shape").setValue(sh);v.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(col);l.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([0,0]);l.property("ADBE Transform Group").property("ADBE Position").setValue([0,0]);l.setParentWithJump(world);if(s!==undefined)reveal(l,s,e);return l;}
function P(x,y,z){return [820+x*.88-y*.68,800-x*.28-y*.38-z];}
function face(n,pts,col,s,e){var q=[];for(var i=0;i<pts.length;i++)q.push(P(pts[i][0],pts[i][1],pts[i][2]));return poly(n,q,col,s,e);}
function block(n,x,y,z,w,b,h,fc,sc,tc,s,e){face(n+" left",[[x,y,z],[x,y+b,z],[x,y+b,z+h],[x,y,z+h]],sc,s,e);face(n+" front",[[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],fc,s,e);face(n+" top",[[x,y,z+h],[x+w,y,z+h],[x+w,y+b,z+h],[x,y+b,z+h]],tc,s,e);}
function front(n,x,z,w,h,col,s,e){return face(n,[[x,-2,z],[x+w,-2,z],[x+w,-2,z+h],[x,-2,z+h]],col,s,e);}
function tower(n,x){block(n+" base",x,-30,0,165,190,420,cream,side,roof,.05,.20);block(n+" cornice",x-10,-40,370,185,210,38,cream,side,cream,.12,.23);block(n+" upper",x+30,5,408,105,120,100,cream,side,ink,.15,.26);for(var j=0;j<4;j++){block(n+" upper battlement "+j,x+25+j*30,-1,508,17,16,23,cream,side,white,.18,.29);block(n+" lower battlement "+j,x-5+j*48,-43,408,23,18,25,cream,side,white,.18,.29);}face(n+" slit",[[x+72,-31,185],[x+94,-31,185],[x+94,-31,258],[x+72,-31,258]],ink,.20,.30);face(n+" upper slit",[[x+72,4,440],[x+88,4,440],[x+88,4,480],[x+72,4,480]],ink,.20,.30);}
poly("Ground",[[300,800],[890,1020],[1570,680],[1000,460]],[.13,.24,.25]);
face("Golden approach",[[335,-5,1],[435,-5,1],[640,-490,1],[390,-490,1]],gold,.36,.48);
block("Rear wing",0,100,0,780,300,235,cream,side,roof,.02,.14);
block("Main facade",135,0,0,510,185,300,cream,side,roof,.04,.18);
for(var j=0;j<9;j++)block("Facade crenellation "+j,145+j*54,-5,300,28,22,22,cream,side,white,.14,.25);
for(var j=0;j<5;j++){front("Upper window "+j,205+j*80,195,45,48,ink,.18,.30);face("Green awning "+j,[[200+j*80,-3,250],[255+j*80,-3,250],[255+j*80,-24,225],[200+j*80,-24,225]],roof,.20,.32);}
tower("Right tower",610);tower("Left tower",-10);
var arch=[];arch.push([315,-4,0],[465,-4,0],[465,-4,88]);for(var i=0;i<=16;i++){var t=i*Math.PI/16;arch.push([390+75*Math.cos(t),-4,88+75*Math.sin(t)]);}arch.push([315,-4,0]);face("Arched entrance",arch,ink,.22,.34);
var aw=[];for(var i=0;i<=16;i++){var t=i*Math.PI/16;aw.push([390+92*Math.cos(t),-25,105+75*Math.sin(t)]);}aw.push([298,-25,105]);face("Green entrance canopy",aw,roof,.24,.36);
var light=face("Entrance light",arch,gold,.36,.48);light.moveToBeginning();
var door=front("Gate opening",340,0,100,85,[.42,.35,.24],.24,.35);var op=door.property("ADBE Transform Group").property("ADBE Opacity");ease(op,d*.36,100);ease(op,d*.48,0);
function txt(n,str,x,y,size,col,s,e,parent){var l=c.layers.addText(str);l.name=n;var p=l.property("ADBE Text Properties").property("ADBE Text Document"),v=p.value;v.fontSize=size;v.fillColor=gray(col);v.applyFill=true;try{v.font="Montserrat-SemiBold";}catch(err){}p.setValue(v);l.property("ADBE Transform Group").property("ADBE Position").setValue([x,y]);if(parent)l.setParentWithJump(world);reveal(l,s,e);return l;}
var sign=P(390,-6,178);var label=txt("Facade signage","BUREAU OF CORRECTIONS",sign[0]-100,sign[1],14,ink,.25,.36,true);label.property("ADBE Transform Group").property("ADBE Rotation").setValue(-17.65);
var person= c.layers.addNull();person.name="Released individual control";person.setParentWithJump(world);person.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([0,0]);var start=P(390,-12,0),end=start;var pp=person.property("ADBE Transform Group").property("ADBE Position");ease(pp,d*.38,start);ease(pp,d*.85,start);person.property("ADBE Transform Group").property("ADBE Scale").setValue([125,125]);
function part(n,pts,col){col=[.025,.025,.025];var l=poly(n,pts,col,.48,.54);l.setParentWithJump(person);l.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([0,0]);l.property("ADBE Transform Group").property("ADBE Position").setValue([0,0]);l.moveToBeginning();}
part("Cast shadow",[[-7,0],[7,0],[220,68],[205,78]],ink);
var head=[];for(var i=0;i<20;i++){var t=i*Math.PI/10;head.push([10*Math.cos(t),-73+10*Math.sin(t)]);}part("Head",head,[.69,.48,.34]);part("Torso",[[-12,-60],[12,-60],[16,-28],[-14,-28]],gold);part("Left arm",[[-12,-57],[-20,-52],[-23,-30],[-16,-28],[-10,-47]],ink);part("Right arm",[[12,-57],[20,-52],[23,-30],[16,-28],[10,-47]],ink);part("Legs",[[-13,-28],[13,-28],[16,0],[5,0],[0,-19],[-5,0],[-16,0]],ink);
function centered(n,str,x,y,size,col,s,e){var l=txt(n,str,x,y,size,col,s,e,false);var p=l.property("ADBE Text Properties").property("ADBE Text Document"),v=p.value;v.justification=ParagraphJustification.CENTER_JUSTIFY;p.setValue(v);return l;}
centered("Title first line","BEYOND",1480,430,72,white,.28,.44);
centered("Title second line","RELEASE",1480,535,108,white,.32,.48);
var rule=poly("Title underline",[[1300,580],[1660,580],[1660,586],[1300,586]],gold,.40,.55);rule.parent=null;rule.property("ADBE Transform Group").property("ADBE Position").setValue([0,0]);
centered("Subtitle","A JOURNEY TOWARD REINTEGRATION",1480,650,25,[.72,.72,.72],.43,.58);
var m=new MarkerValue("Scene 00 - Beyond Release");c.markerProperty.setValueAtTime(0,m);world.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([0,0]);world.property("ADBE Transform Group").property("ADBE Scale").setValue([78,78]);world.property("ADBE Transform Group").property("ADBE Position").setValue([-90,120]);for(var k=1;k<=c.numLayers;k++)c.layer(k).selected=false;c.time=Math.min(d-1/24,d*.90);c.openInViewer();
}catch(e){alert(e.toString()+" line "+e.line);}finally{app.endUndoGroup();}
})();