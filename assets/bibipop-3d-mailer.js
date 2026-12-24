// Both editions use the same scored mailer, with independent inks and inserts.
(function(scope){
'use strict';
scope.createBibipopMailer=function(renderer,scene,space,images){
  const T=THREE, pi=Math.PI, W=4,D=space?2.9:2.6,H=space?.89:1,B=.044;
  const compact=renderer.domElement.parentElement?.clientWidth<600 || navigator.deviceMemory<=4;
  const anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const root=new T.Group(); scene.add(root);
  const group=(parent,name,x,y,z)=>{
    const obj=new T.Group();obj.name=name;obj.position.set(x,y,z);parent.add(obj);return obj;
  };
  let seed=53281;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const paper=space?'#151d4a':'#ee6a55', liner=space?'#171d48':'#ce996d';
  const ivory='#fff1ce',gold='#ffcc56',leaf='#186347',mint='#a7d9ac';
  function ctx(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d');g.imageSmoothingQuality='high';return g;
  }
  function tex(g){
    const m=new T.CanvasTexture(g.canvas);m.anisotropy=anisotropy;m.colorSpace=T.SRGBColorSpace;return m;
  }
  // One seamless tile for both fibre colour and relief. Keep its physical
  // size constant across the lid, long walls and narrow folds.
  const size=512,grain=ctx(size,size),noise=grain.createImageData(size,size);
  function pulp(n){
    const grid=Float32Array.from({length:n*n},()=>rand()-.5);
    return (x,y)=>{
      const u=x*n/size,v=y*n/size,i=Math.floor(u),j=Math.floor(v);
      const a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b);
      const row=k=>grid[k*n+i]*(1-s)+grid[k*n+(i+1)%n]*s;
      return row(j)*(1-t)+row((j+1)%n)*t;
    };
  }
  const mottle=pulp(10),pulpClumps=pulp(47),fibre=pulp(140);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=(y*size+x)*4;
    // A shallow, slightly irregular impression of the fluting below the liner.
    const ripple=Math.sin(2*pi*23*x/size+.52*mottle(x,y));
    const value=128+16*mottle(x,y)+38*pulpClumps(x,y)+58*fibre(x,y)
      +85*(rand()+rand()-1)+11*ripple;
    noise.data.fill(value,i,i+3);noise.data[i+3]=255;
  }
  grain.putImageData(noise,0,0);
  for(let i=0;i<11500;i++){
    const x=rand()*size,y=rand()*size,len=2+rand()**3*13,angle=(rand()-.5)*2.9;
    grain.strokeStyle=rand()>.50?'#fff6d996':'#271c118f';
    grain.lineWidth=.45+rand()*1.12;grain.beginPath();grain.moveTo(x,y);
    grain.lineTo(x+len*Math.cos(angle),y+len*Math.sin(angle));grain.stroke();
  }
  const stock=new T.CanvasTexture(grain.canvas);
  stock.wrapS=stock.wrapT=T.RepeatWrapping;stock.anisotropy=anisotropy;
  const lidShade={value:1};

  function dot(g,x,y,r,col){
    g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,pi*2);g.fill();
  }
  function sparkle(g,x,y,r,col){
    g.save();g.translate(x,y);g.fillStyle=col;g.beginPath();g.moveTo(0,-r);
    for(let i=0;i<4;i++){g.quadraticCurveTo(.15*r,-.15*r,r,0);g.rotate(pi/2)}
    g.fill();g.restore();
  }
  function petal(g,x,y,r,a,c){
    g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-r*.48,-r*.38,-r*.18,-r*.94,0,-r);
    g.bezierCurveTo(r*.25,-r*.95,r*.44,-r*.4,0,0);g.fill();g.restore();
  }
  function sprig(g,x,y,r,a){
    g.save();g.translate(x,y);g.rotate(a);
    for(const [length,tilt,c] of [[1.4,-.54,leaf],[1.26,.32,mint],[.93,1.2,leaf],[.93,-1.41,'#79b594']])
      petal(g,0,0,length*r,tilt,c);
    for(let i=0;i<6;i++)petal(g,0,0,r*.53,i*pi/3,ivory);
    dot(g,0,0,r*.17,gold);g.restore();
  }
  function citrus(g,x,y,r){
    g.save();g.translate(x,y);g.rotate(.3);
    dot(g,0,0,r,gold);dot(g,0,0,r*.88,ivory);
    for(let i=0;i<8;i++){
      g.rotate(pi/4);g.beginPath();g.moveTo(0,0);g.arc(0,0,r*.8,.062,pi/4-.06);
      g.closePath();g.fillStyle=i%2?'#ffa53e':'#ffba41';g.fill();
    }
    g.restore();
  }
  function grove(g,w,h,r,front=false){
    for(const side of [1,-1]){
      g.save();if(side<0){g.translate(w,0);g.scale(-1,1)}
      g.translate(0,h);g.scale(r,r);
      g.fillStyle='#ff9662';g.beginPath();g.moveTo(0,-1.96);g.bezierCurveTo(.55,-1.86,1.01,-.22,2.85,0);g.lineTo(0,0);g.fill();
      citrus(g,.14,-.16,.93);
      sprig(g,1.08,-.44,.66,.75);sprig(g,.33,-1.25,.56,.12);
      sparkle(g,1.23,-1.45,.18,ivory);dot(g,1.58,-1.15,.061,gold);
      if(!front){
        sprig(g,.28,-h/r+.34,.74,2.6);
        sparkle(g,1.44,-h/r+.64,.16,gold);dot(g,1.1,-h/r+.32,.06,ivory);
        petal(g,1.95,-.28,.47,1.1,leaf);
      }
      g.restore()
    }
  }
  // Leave small areas of the navy stock unprinted around the wordmark.
  // Locations are in the original artwork's design coordinates.
  function reserve(g,w,h,artWidth,artHeight,spots){
    g.save();g.scale(w/artWidth,h/artHeight);
    for(const [x,y,r] of spots){
      const fade=g.createRadialGradient(x,y,r,x,y,1.5*r);
      fade.addColorStop(0,'#1d284f');fade.addColorStop(1,'#1d284f00');
      g.fillStyle=fade;g.fillRect(x-1.5*r,y-1.5*r,3*r,3*r);
    }
    g.restore();
  }

  function moonPhases(g,w,h){
    const r=Math.min(h*.21,w*.027);
    for(let j=-2;j<=2;j++){
      const x=w/2+j*r*4.35;
      dot(g,x,h/2,r,'#ffe699');
      if(j)dot(g,x+Math.sign(j)*r*(1.92-Math.abs(j)*.70),h/2-r*.12,r*.99,paper);
    }
  }
  function print(name,width,height,base,artwork,edges=0){
    const unit=compact?294:384;
    const w=Math.round(unit*width),h=Math.round(unit*height);
    const g=ctx(w,h);
    g.fillStyle=base;g.fillRect(0,0,w,h);
    if(artwork)artwork(g,w,h);
    for(let i=0;i<4;i++){
      const range=Math.min((i%2?w:h)*.34,unit*(edges===2?.42:edges?.19:.048));
      g.save();g.translate([0,w,w,0][i],[0,0,h,h][i]);g.rotate(i*pi/2);
      const grad=g.createLinearGradient(0,0,0,range);
      const c=space?'10,6,30':'71,32,12',v=edges===2?.46:edges?.26:.14;
      grad.addColorStop(0,'rgba('+c+','+v+')');grad.addColorStop(.22,'rgba('+c+','+(v*.44)+')');grad.addColorStop(1,'rgba('+c+',0)');
      g.fillStyle=grad;g.fillRect(0,0,i%2?h:w,range);g.restore();
    }
    // The die presses a narrow highlight into each fold.
    for(let i=0;i<4;i++){
      const breadth=unit*.026;
      g.save();g.translate([0,w,w,0][i],[0,0,h,h][i]);g.rotate(i*pi/2);
      const lip=g.createLinearGradient(0,0,0,breadth);
      lip.addColorStop(0,'#431b0f55');lip.addColorStop(.28,'#ffedc540');
      lip.addColorStop(.58,'#ffeed309');lip.addColorStop(1,'#ffeed300');
      g.fillStyle=lip;g.fillRect(0,0,i%2?h:w,breadth);g.restore();
    }
    const relief=stock.clone();
    relief.repeat.set(width/1.68,height/1.68);
    const mat=new T.MeshStandardMaterial({map:tex(g),roughness:edges?.98:.91,
      bumpMap:relief,bumpScale:edges?.0036:.003});
    const wall=name==='Front branding'||name==='Wraparound print'||name==='Rear panel';
    const inside=edges===2;
    // Varnish catches a broad reflection while the uncoated paper stays matte.
    mat.onBeforeCompile=s=>{
      s.uniforms.board={value:new T.Vector3(wall?1:0,inside?1:0,H)};
      s.uniforms.lidShade=lidShade;
      s.vertexShader='varying vec3 boardPos;\n'+s.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\n boardPos=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader='varying vec3 boardPos; uniform vec3 board; uniform float lidShade;\n'+s.fragmentShader
        .replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          float coat=smoothstep(.42,.82,diffuseColor.r)*smoothstep(.22,.65,diffuseColor.g);
          float grain=texture2D(bumpMap,vBumpMapUv).r-.5;
          diffuseColor.rgb*=1.+grain*mix(.84,.38,coat);
          roughnessFactor=clamp(mix(roughnessFactor,.46,coat)+.24*grain,.32,1.);
        `)
        .replace('#include <opaque_fragment>',`
          float height=max(0.,boardPos.y);
          float seam=max(0.,board.z-height);
          float occlusion=1.-board.x*(.24*exp(-height*7.)+.39*lidShade*exp(-seam*19.));
          occlusion*=1.-board.y*(.22*exp(-height*3.)+.38*lidShade);
          outgoingLight*=occlusion;
          #include <opaque_fragment>
        `);
    };
    mat.name=name;return mat;
  }

  const spread=img=>(g,w,h)=>g.drawImage(img,0,0,w,h);
  function exclamation(g,x,y,unit){
    g.save();g.translate(x,y);g.rotate(.08);
    g.strokeStyle='#ffcf51';g.lineCap='round';g.lineWidth=unit*.27;
    g.beginPath();g.moveTo(0,-unit*.42);g.lineTo(0,unit*.06);g.stroke();
    dot(g,0,unit*.44,unit*.14,'#ffcf51');g.restore();
  }
  const cover=print('Outer lid',W,D,paper,(g,w,h)=>{
    g.drawImage(images.cover,0,0,w,h);
    if(space){
      reserve(g,w,h,768,512,[
        [30,13,9],[176,30,11],[254,113,7],[480,27,12],[535,137,6],[734,174,12],
        [23,292,10],[607,272,10],[219,389,15],[494,407,10],[579,422,11],
        [726,402,8],[29,461,7],[705,449,14]
      ]);
      exclamation(g,w*.837,h*.352,h*.141)}else grove(g,w,h,h*.167);
  });
  const message=print('Inside greeting',W,D,liner,(g,w,h)=>{
    if(space){
      g.drawImage(images.inside,0,0,images.inside.width,images.inside.height*.986,0,0,w,h);
    }else{
      g.fillStyle='#efc59e';g.fillRect(0,0,w,h);
      g.drawImage(images.inside,w*.07,-h*.06,w*.86,h*.86);
      g.fillStyle='rgba(122,66,25,.24)';g.globalCompositeOperation='multiply';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';
      grove(g,w,h,h*.128);
    }
  },1);
  const front=print('Front branding',W,H,paper,(g,w,h)=>{
    if(space){
      g.drawImage(images.front,0,6,images.front.width,images.front.height-9,0,0,w,h);
      reserve(g,w,h,610,118,[[123,41,7],[55,98,8],[469,21,7],[521,16,6],[477,61,10],[528,97,5]]);
      exclamation(g,w*.735,h*.343,h*.31)}
    else{g.drawImage(images.front,w*.061,h*.097,w*.878,h*.89);
      // Print the low-contrast first B using the same dark ink as the rest of the name.
      const x=Math.floor(w*.46),y=Math.floor(h*.36);
      const glyph=g.getImageData(x,y,Math.ceil(w*.046),Math.ceil(h*.22));
      for(let i=0;i<glyph.data.length;i+=4){
        const coverage=T.MathUtils.smoothstep(glyph.data[i+1],111,140);
        for(const [j,value] of [33,79,62].entries())glyph.data[i+j]+=(value-glyph.data[i+j])*coverage;
      }
      g.putImageData(glyph,x,y);grove(g,w,h,h*.365,true)}
  });
  const side=print('Wraparound print',D,H,paper,(g,w,h)=>{
    if(space)moonPhases(g,w,h);
    else{
      grove(g,w,h,h*.38,true);
      const mark=ctx(Math.round(w*.47),Math.round(h*.4));
      mark.drawImage(images.logo,0,0,mark.canvas.width,mark.canvas.height);
      mark.globalCompositeOperation='source-in';mark.fillStyle=ivory;mark.fillRect(0,0,w,h);
      g.drawImage(mark.canvas,w*.265,h*.3);
      for(let i=0;i<5;i++)sparkle(g,w*(.23+.134*i),h*(i%2?.84:.16),h*.042,ivory);
    }
  });
  const reverse=print('Rear panel',W,H,paper,space?moonPhases:(g,w,h)=>{
    g.drawImage(images.rear,0,0,w,h);grove(g,w,h,h*.32,true);
  });
  const underside=print('Base print',W,D,paper,space?moonPhases:spread(images.bottom));
  const floor=print('Tray lining',W,D,liner,space?spread(images.floor):(g,w,h)=>{
    g.drawImage(images.floor,0,0,w,h);g.fillStyle='#7e350e30';g.fillRect(0,0,w,h);
  },2);
  const lining=print('Folded sides',D,H,liner,space?spread(images.lining):null,2);
  const inner=print('Inner front',W,H,liner,space?spread(images.lining):(g,w,h)=>{
    g.drawImage(images.inner,0,0,w,h);g.fillStyle='#7e350e30';g.fillRect(0,0,w,h)
  },2);
  const plain=print('Fold stock',1,.65,paper);
  const tuckInk=print('Tuck decoration',W,.48,liner,(g,w,h)=>{
    if(space)moonPhases(g,w,h);
    else for(let i=-6;i<=6;i++){
      const x=w*.5+i*h*.51;
      if(i%2)petal(g,x-h*.06,h*.63,h*.33,.62,leaf);
      else sparkle(g,x,h*.52,h*(i?.11:.21),ivory)
    }
  },1);
  // Corrugated core between two paper liners and the printed wrap.
  const flute=ctx(512,48);
  flute.fillStyle='#694325';flute.fillRect(0,0,512,48);
  for(let i=0;i<2;i++){
    flute.fillStyle=i?'#dcb689':'#efcfab';flute.fillRect(0,i?37:2,512,9);
    flute.fillStyle=paper;flute.fillRect(0,i?46:0,512,2);
  }
  flute.strokeStyle='#edc498';flute.lineWidth=5;flute.beginPath();
  for(let i=0;i<=512;i++)flute.lineTo(i,24+12*Math.sin(i*pi/32));
  flute.stroke();
  const flutes=tex(flute);flutes.wrapS=T.RepeatWrapping;
  const rim=new T.MeshStandardMaterial({map:flutes,roughness:.98});
  const fold=new T.MeshStandardMaterial({color:space?0x242a59:0xe76450,roughness:.89});
  const score=new T.MeshStandardMaterial({color:space?0x10132e:0x915935,roughness:1});
  function add(parent,name,geometry,surface,x,y,z){
    const piece=new T.Mesh(geometry,surface);
    piece.position.set(x,y,z);piece.name=name;piece.castShadow=true;piece.receiveShadow=true;
    parent.add(piece);return piece;
  }
  // XY is the print area. Extrusion provides two faces and a bevelled cut edge.
  function panel(parent,name,w,h,frontInk,backInk,at,rotation,options={}){
    const {radius=.018,inset=0,notch=false,depth=B,edge=rim,flip=false}=options;
    const a=w/2,b=h/2,r=radius,p=new T.Shape();
    p.moveTo(-a+r,-b);p.lineTo(a-r,-b);p.quadraticCurveTo(a,-b,a,-b+r);
    p.lineTo(a-inset,b-r);p.quadraticCurveTo(a-inset,b,a-inset-r,b);
    if(notch){
      p.lineTo(.224,b);p.bezierCurveTo(.15,b,.156,b-.094,0,b-.094);
      p.bezierCurveTo(-.156,b-.094,-.15,b,-.224,b);
    }
    p.lineTo(-a+inset+r,b);p.quadraticCurveTo(-a+inset,b,-a+inset,b-r);
    p.lineTo(-a,-b+r);p.quadraticCurveTo(-a,-b,-a+r,-b);
    p.closePath();
    const bevel=Math.min(.006,depth*.18);
    const geo=new T.ExtrudeGeometry(p,{depth:depth-2*bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:7});
    geo.translate(0,0,-depth/2+bevel);
    const {position:pos,uv}=geo.attributes;
    const n=geo.groups[0].count/2;
    for(let i=0;i<2*n;i++){
      const u=pos.getX(i)/w+.5,v=pos.getY(i)/h+.5;
      uv.setXY(i,i<n&&!flip?1-u:u,i<n&&flip?1-v:v);
    }
    for(let i=2*n;i<pos.count;i++)uv.setXY(i,(pos.getX(i)+pos.getY(i))*2.5,pos.getZ(i)/depth+.5);
    geo.clearGroups();geo.addGroup(0,n,0);geo.addGroup(n,n,1);geo.addGroup(n*2,pos.count-2*n,2);
    const m=add(parent,name,geo,[backInk,frontInk,edge],...at);
    m.rotation.set(...rotation);return m;
  }
  const flat=[-pi/2,0,0];
  panel(root,'Tray floor',W-.016,D-.016,floor,underside,[0,B/2,0],flat,{flip:true,edge:fold});
  panel(root,'Front wall',W-.008,H-B,front,inner,[0,(H+B)/2,D/2-B/2],[0,0,0],{notch:true});
  panel(root,'Rear wall',W-.008,H-B,reverse,inner,[0,(H+B)/2,-D/2+B/2],[0,pi,0]);
  for(const s of [-1,1]){
    const half=s*(W-B)/2;
    panel(root,'Side wall',D-2*B-.006,H-B,side,lining,[half,(H+B)/2,0],[0,s*pi/2,0],{edge:fold});
    panel(root,'Side return',D-2*B-.02,H-2*B,lining,lining,[half-s*B,H/2,0],[0,s*pi/2,0],{depth:B*.72,edge:fold});
    const rail=add(root,'Rolled top edge',new T.CylinderGeometry(B*.85,B*.85,D-2*B-.026,14),fold,half-s*B*.45,H-.027,0);
    rail.rotation.x=pi/2;
    for(const end of [-1,1]){
      const tab=panel(root,'End tabs',.32,H-2*B,lining,lining,[s*(W/2-.23),H/2,end*(D/2-1.43*B)],[0,0,0],{depth:B*.55,radius:.035,inset:.04});
      tab.castShadow=false;
      add(root,'Lock slot',new T.BoxGeometry(.024,.009,.41),score,half-s*.069,B+.007,end*.68);
    }
  }
  const lid=group(root,'Lid hinge',0,H+B*.73,-D/2+B*.5);
  panel(lid,'Printed lid',W-.008,D-.008,cover,message,[0,0,D/2-B*.5],flat,{radius:.04,flip:true});
  const length=space?.47:.52;
  const tuck=group(lid,'Front fold',0,-B*.5,D-2.15*B);
  panel(tuck,'Locking flap',W-6*B,length,tuckInk,plain,[0,0,length/2],[pi/2,0,0],{radius:.102,inset:.06,flip:true});
  const earInk=space?print('Dust flap liner',D-.26,.44,paper,null,1):lining;
  const wings=[-1,1].map(s=>{
    const wing=group(lid,'Dust flap',s*(W/2-2.9*B),-B*.61,(D-B)/2);
    const wingFace=panel(wing,'Folding ear',D-.26,.44,earInk,plain,[s*.22,0,0],[pi/2,0,0],{radius:.094,inset:.21,flip:true});
    wingFace.rotateZ(-s*pi/2);
    return wing;
  });
  for(const z of [.018,D-.106]){
    const line=add(lid,'Compressed hinge',new T.BoxGeometry(W-.20,.007,.012),score,0,-B*.59,z);
    line.castShadow=false;
  }
  renderer.toneMapping=T.NoToneMapping;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  // Warm key, broad cool bounce and a smaller lamp grazing the paper.
  const key=new T.DirectionalLight(0xfff2e3,1.58);
  key.position.set(-4.9,6.9,4.7);key.castShadow=true;
  key.shadow.mapSize.setScalar(compact?768:1536);
  Object.assign(key.shadow.camera,{left:-3.65,right:3.65,top:5.35,bottom:-2.85,near:.3,far:17});
  key.shadow.normalBias=.007;key.shadow.bias=-.00028;key.shadow.radius=compact?3:5;
  const fill=new T.DirectionalLight(0xe6efff,.79);fill.position.set(4.2,2.5,5.5);
  const kicker=new T.DirectionalLight(0xfff6e8,1.04);kicker.position.set(2.8,4,-5);
  const softbox=new T.PointLight(0xfff7eb,20);
  softbox.position.set(-2.48,4.65,2.65);
  scene.add(key,fill,kicker,softbox,new T.HemisphereLight(0xfffaff,0xffcfbc,.81));
  // Tight contact at the hem, with a much softer cast extending behind it.
  const shadowArt=ctx(512,512);
  for(const [blur,opacity,x,y,pad] of [[24,.26,37,-30,1],[15,.27,10,-7,4],[6,.36,2,0,2],[2,.32,0,0,1]]){
    shadowArt.filter='blur('+blur+'px)';
    shadowArt.fillStyle='rgba('+(space?'33,21,52,':'66,32,15,')+opacity+')';
    shadowArt.fillRect(128+x-pad,256-D*32+y-pad,256+pad*2,D*64+pad*2);
  }
  const shadow=add(scene,'Contact shadow',new T.PlaneGeometry(8,8),new T.MeshBasicMaterial({
    map:tex(shadowArt),transparent:true,depthWrite:false,toneMapped:false
  }),0,-.009,0);
  shadow.rotation.x=-pi/2;shadow.castShadow=shadow.receiveShadow=false;

  function pose(amount){
    lidShade.value=1-T.MathUtils.smoothstep(amount,0,.24);
    const q=T.MathUtils.smoothstep(amount,.18,.7);
    lid.rotation.x=-(space?1.90:1.94)*amount;
    tuck.rotation.x=T.MathUtils.lerp(pi/2,.37,q);
    wings.forEach((wing,i)=>wing.rotation.z=(i===0?1:-1)*T.MathUtils.lerp(pi/2,.78,q));
  }
  // Fit the actual moving panels, excluding the vacant space above the tray.
  const hull=[];
  root.traverse(m=>{if(m.isMesh){
    m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;
    for(let i=0;i<8;i++)hull.push([m,new T.Vector3(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z)]);
  }});
  const v=new T.Vector3(),target=new T.Vector3(),inv=new T.Quaternion();
  function frame(camera,dir,zoom=1){
    shadow.visible=dir.y>.005;
    root.updateMatrixWorld(true);
    camera.position.copy(dir);camera.lookAt(0,0,0);inv.copy(camera.quaternion).invert();
    const ty=Math.tan(T.MathUtils.degToRad(camera.fov/2))*.885,tx=ty*camera.aspect;
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity,zMax=-Infinity;
    for(const [obj,corner] of hull){
      v.copy(corner).applyMatrix4(obj.matrixWorld).applyQuaternion(inv);
      x0=Math.min(x0,v.x-v.z*tx);x1=Math.max(x1,v.x+v.z*tx);
      y0=Math.min(y0,v.y-v.z*ty);y1=Math.max(y1,v.y+v.z*ty);zMax=Math.max(zMax,v.z);
    }
    const distance=Math.max((x1-x0)/(2*tx),(y1-y0)/(2*ty),zMax+1.5);
    target.set((x1+x0)/2,(y1+y0)/2,0).applyQuaternion(camera.quaternion);
    camera.position.copy(target).addScaledVector(dir,distance*zoom);
    camera.lookAt(target);
  }
  return {root,lid,pose,frame};
};
})(window);
