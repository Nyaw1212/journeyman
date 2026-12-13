#target aftereffects
(function(){
var c=app.project.activeItem;if(!(c instanceof CompItem)){alert("Select the generated Scene 00 composition first.");return;}
var out=["COMP "+c.name+" "+c.width+"x"+c.height+" duration="+c.duration+" time="+c.time];
function val(p,t){try{return String(p.valueAtTime(t,false));}catch(e){return "N/A";}}
var times=[c.time,c.duration*.9];
for(var i=1;i<=c.numLayers;i++){var l=c.layer(i),g=l.property("ADBE Transform Group");out.push("\n"+i+" "+l.name+" parent="+(l.parent?l.parent.name:"none")+" enabled="+l.enabled+" in="+l.inPoint+" out="+l.outPoint);
for(var j=0;j<times.length;j++){var t=times[j];out.push(" t="+t+" pos="+val(g.property("ADBE Position"),t)+" anchor="+val(g.property("ADBE Anchor Point"),t)+" scale="+val(g.property("ADBE Scale"),t)+" opacity="+val(g.property("ADBE Opacity"),t));}
try{var b=l.sourceRectAtTime(times[1],false);out.push(" bounds="+[b.left,b.top,b.width,b.height]);}catch(e){}
function scan(p){if(!p)return;for(var k=1;k<=p.numProperties;k++){var q=p.property(k);if(q.matchName==="ADBE Vector Fill Color")out.push(" fill="+val(q,times[1]));if(q.numProperties)scan(q);}}
scan(l.property("ADBE Root Vectors Group"));
}
var f=new File(Folder.desktop.fsName+"/Scene_00_Debug.txt");f.encoding="UTF-8";if(!f.open("w")){alert("Cannot write report");return;}f.write(out.join("\n"));f.close();alert("Report saved: "+f.fsName);
})();