#target aftereffects
(function(){
app.beginUndoGroup("Scene 00 SVG reproduction");
try{
var c=app.project.items.addComp("S08_V3_STATIC",1920,1080,1,10,24);c.bgColor=[0,0,0];
function rgb(h){return [parseInt(h.substr(0,2),16)/255,parseInt(h.substr(2,2),16)/255,parseInt(h.substr(4,2),16)/255];}
function poly(n,pts,col){var l=c.layers.addShape();l.name=n;var tr=l.property("ADBE Transform Group");tr.property("ADBE Anchor Point").setValue([0,0]);tr.property("ADBE Position").setValue([0,0]);var g=l.property("ADBE Root Vectors Group");var p=g.addProperty("ADBE Vector Shape - Group");var sh=new Shape();sh.vertices=pts.map(function(v){return [v[0]*4,v[1]*4];});sh.closed=true;p.property("ADBE Vector Shape").setValue(sh);g.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(rgb(col));return l;}
function tower(x,y){function p(n,a,k){poly(n,a.map(function(v){return [v[0]+x,v[1]+y];}),k);}
p("Tower top",[[-20,-35],[0,-43],[20,-35],[0,-25]],"dddddd");p("Tower side",[[-20,-35],[0,-25],[0,99],[-20,87]],"858585");p("Tower front",[[0,-25],[20,-35],[20,87],[0,99]],"ffffff");p("Crown side",[[-12,-39],[-12,-62],[0,-68],[0,-45]],"858585");p("Crown front",[[0,-68],[12,-62],[12,-39],[0,-45]],"ffffff");for(var i=0;i<3;i++){var a=[-18,0,18][i],b=[-36,-29,-36][i];p("Battlement",[[a-3,b-9],[a+3,b-9],[a+3,b],[a-3,b]],"ffffff");}}
poly("Ground",[[25,200],[160,240],[295,190],[160,150]],"242424");
poly("Roof",[[60,108],[180,70],[245,100],[125,140]],"454545");
poly("Wall side",[[60,108],[125,140],[125,208],[60,176]],"858585");
poly("Wall front",[[125,140],[245,100],[245,168],[125,208]],"ffffff");
tower(95,110);tower(225,69);
var arch=[[162,195],[162,168]];for(var i=1;i<=24;i++){var t=i/24,u=1-t;arch.push([u*u*162+2*u*t*177+t*t*190,u*u*168+2*u*t*142+t*t*161]);}arch.push([190,185]);poly("Entrance light",arch,"fff0b5");
poly("Light beam",[[162,195],[190,185],[292,222],[236,241]],"ffd166");
poly("Shadow",[[175,190],[181,188],[243,221],[236,226]],"292929");
var head=[];for(var i=0;i<48;i++){var a=i*Math.PI*2/48;head.push([177+5*Math.cos(a),163+5*Math.sin(a)]);}poly("Head",head,"080808");
poly("Person",[[172,170],[182,170],[184,181],[181,183],[182,191],[177,191],[176,181],[174,193],[169,193],[172,181],[169,179]],"080808");
function txt(n,str,x,y,size,col,bold,tracking){var l=c.layers.addText(str);l.name=n;var p=l.property("ADBE Text Properties").property("ADBE Text Document");var d=p.value;d.fontSize=size*4;d.fillColor=rgb(col);d.applyFill=true;d.justification=ParagraphJustification.CENTER_JUSTIFY;d.tracking=tracking||0;try{d.font=bold?"Montserrat-Bold":"Montserrat-Regular";}catch(e){}p.setValue(d);l.property("ADBE Transform Group").property("ADBE Position").setValue([x*4,y*4]);}
txt("Beyond","BEYOND",370,108,17,"ffffff",true,118);txt("Release","RELEASE",370,135,25,"ffffff",true,0);
poly("Underline",[[325,148],[415,148],[415,150],[325,150]],"ffd166");
txt("Subtitle","A JOURNEY TOWARD REINTEGRATION",370,164,8,"aaaaaa",false,0);
c.openInViewer();c.time=0;
}catch(e){alert("V3 error: "+e.toString()+" line "+e.line);}finally{app.endUndoGroup();}
})();