(function(scope){
 'use strict';
 function deform(x,y,z,amount=1,contact){
  const t=Math.max(0,Math.min(1,(y-.20)/2.45));
  const weight=Math.sin(Math.PI*t)**2;
  const phi=Math.atan2(x,z),axis=contact?.angle??.12;
  const centre=Math.max(.25,Math.min(2.62,contact?.height??1.43));
  const frontAngle=Math.atan2(Math.sin(phi-axis),Math.cos(phi-axis));
  const rearAngle=Math.atan2(Math.sin(phi-axis-Math.PI),Math.cos(phi-axis-Math.PI));
  const thumb=Math.exp(-.5*((frontAngle/.43)**2+((y-centre)/.30)**2));
  const fingers=Math.exp(-.5*((rearAngle/.70)**2+((y-centre-.02)/.49)**2));
  const patchRadius=Math.hypot(frontAngle/.43,(y-centre)/.30);
  const rim=.014*Math.exp(-(((patchRadius-1.55)/.55)**2));
  const pressure=(.27*thumb-.055*fingers)*weight*amount;
  const sideBulge=.012*weight*amount*Math.sin(phi-axis)**2;
  const tangent=x*Math.cos(axis)-z*Math.sin(axis);
  return [x+Math.cos(axis)*tangent*sideBulge+Math.sin(phi)*rim*weight*amount-Math.sin(axis)*pressure,
   y,
   z-Math.sin(axis)*tangent*sideBulge+Math.cos(phi)*rim*weight*amount-Math.cos(axis)*pressure];
 }
 function weldSeamNormals(normals,columns=97){
  const rows=normals.length/3/columns;if(!Number.isInteger(rows))return;
  for(let row=0;row<rows;row++){const a=row*3,b=((columns-1)*rows+row)*3;const x=normals[a]+normals[b],y=normals[a+1]+normals[b+1],z=normals[a+2]+normals[b+2],length=Math.hypot(x,y,z)||1;for(const i of [a,b]){normals[i]=x/length;normals[i+1]=y/length;normals[i+2]=z/length;}}
 }
 class Spring{
  constructor(){this.value=0;this.velocity=0;this.target=0;}
  step(dt,reduced=false){
   dt=Math.min(.05,Math.max(0,dt));
   if(reduced){this.value+=(this.target-this.value)*(1-Math.exp(-dt*22));this.velocity=0;}
   else{const steps=Math.max(1,Math.ceil(dt/.008)),h=dt/steps;for(let i=0;i<steps;i++){this.velocity+=(180*(this.target-this.value)-19*this.velocity)*h;this.value+=this.velocity*h;}}
   this.value=Math.max(-.065,Math.min(1.065,this.value));
   if(Math.abs(this.target-this.value)<.0002&&Math.abs(this.velocity)<.002){this.value=this.target;this.velocity=0;}
   return this.value;
  }
  get moving(){return Math.abs(this.target-this.value)>.0001||Math.abs(this.velocity)>.001;}
  reset(){this.value=this.velocity=this.target=0;}
 }
 const api={deform,Spring,weldSeamNormals};if(typeof module!=='undefined'&&module.exports)module.exports=api;else scope.BibipopSqueeze=api;
})(typeof globalThis!=='undefined'?globalThis:this);


window.fitBibipopModel=function(camera,root,direction,fill=.88){
 const box=new THREE.Box3().setFromObject(root),target=box.getCenter(new THREE.Vector3());
 const ray=direction.clone().normalize();camera.position.copy(target).add(ray);camera.lookAt(target);camera.updateMatrixWorld(true);
 const inverse=camera.quaternion.clone().invert(),vertical=Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),horizontal=vertical*camera.aspect;
 let distance=0;
 for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
  const corner=new THREE.Vector3(x,y,z).sub(target).applyQuaternion(inverse);
  distance=Math.max(distance,corner.z+Math.abs(corner.x)/(horizontal*fill),corner.z+Math.abs(corner.y)/(vertical*fill));
 }
 distance=Math.max(distance,camera.near*4);camera.position.copy(target).addScaledVector(ray,distance);camera.lookAt(target);
 return {target,distance};
};

// The two bottle viewers use the same lighting rig and camera pivot.
// All dimensions are in model units. The main body is 2 units across.
window.bibipopBottleStudio = function (T, renderer, scene, root, space) {
  renderer.toneMappingExposure = 1.055;
  const constrained = navigator.connection?.saveData || navigator.deviceMemory <= 4;
  renderer.setPixelRatio(Math.min(constrained ? 1.25 : 2,
    Math.max(devicePixelRatio, constrained ? 1 : 1.5)));
  scene.add(new T.HemisphereLight(0xfff9ee, 0xffddca, .94));
  function light(colour, power, x, y, z) {
    const lamp = new T.DirectionalLight(colour, power);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  }
  light(0xfff6e9, 2.44, -4, 5, 4.6);
  light(0xe4efff, .56, 4, 1, 4);
  light(0xfff7ed, 2.55, 3, 3, -4);
  light(0xe2edff, 1.06, -4, 1, -3);

  // Analytic studio panels give curved plastic and jewellery moving reflections
  // without a cubemap, an HDR download or per-frame shadow passes.
  const panelShader = `
    vec3 eye = normalize(vViewPosition);
    vec3 ray = reflect(-eye, normal);
    float grazing = 1.0 - clamp(dot(eye, normal), 0.0, 1.0);
    float fresnel = grazing*grazing*grazing;
    float blur = roughnessFactor * roughnessFactor + .10*metalnessFactor;
    vec2 keyDelta = abs(ray.xy - vec2(-.76,.29));
    float keyPanel = (1.0-smoothstep(.065,.095+blur*1.3,keyDelta.x))
      * (1.0-smoothstep(.41,.48+blur,keyDelta.y)) * smoothstep(-.14,.35,ray.z);
    float strip = (1.0-smoothstep(.025,.065+blur,abs(ray.x-.82)))
      * (1.0-smoothstep(.56,.66+blur,abs(ray.y))) * smoothstep(-.1,.42,ray.z);
    float ceiling = smoothstep(.56,.98,ray.y);
    float bounce = smoothstep(.42,.93,-ray.y);
    float rim = smoothstep(.24,.90,-ray.z);
    vec3 studio = vec3(1.,.965,.90) * (keyPanel*1.05+ceiling*.66+bounce*.38)
                + vec3(.85,.93,1.) * (strip*.62+rim*.62);
    vec3 dielectric = studio * (.105+.12*fresnel) * (1.0-.89*roughnessFactor);
    vec3 polished = diffuseColor.rgb * (studio*1.39 + .09 + .48*smoothstep(-.18,.08,ray.y+.26*ray.x));
    outgoingLight += mix(dielectric, polished, metalnessFactor);
  `;
  function finish(shader) {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>',
      panelShader + '\n#include <opaque_fragment>');
  }

  // Keep the fine moulded texture locked to the print, even during a squeeze.
  function grain(material) {
    const size = 256, pixels = new Uint8Array(size*size*4);
    let seed = 80;
    for (let i=0; i<pixels.length; i+=4) {
      seed = (1664525*seed+1013904223) >>> 0;
      pixels[i] = seed >>> 24;
      pixels[i+1] = pixels[i+2] = pixels[i];
      pixels[i+3] = 255;
    }
    const texture = new T.DataTexture(pixels,size,size);
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.repeat.set(5,2.5);
    texture.generateMipmaps = true;
    texture.minFilter = T.LinearMipmapLinearFilter;
    texture.magFilter = T.LinearFilter;
    texture.needsUpdate = true;
    material.bumpMap = texture;
    material.bumpScale = .0012;
  }

  // Soft contact shading in the shoulder bevel, under the cap and around the foot.
  function shade(mesh, factor) {
    const g = mesh.geometry, p = g.attributes.position;
    const colours = new Float32Array(3*p.count);
    for (let i=0;i<p.count;i++) {
      const level = factor(p.getY(i), p.getX(i), p.getZ(i));
      colours.fill(level,3*i,3*i+3);
    }
    g.setAttribute('color',new T.BufferAttribute(colours,3));
    mesh.material.vertexColors = true;
  }
  const body = root.getObjectByName('Rounded squishy bottle');
  body.material.roughness = .61;
  if (space) body.material.normalScale.setScalar(.14);
  else grain(body.material);
  shade(body, y=>1-.33*Math.exp(-Math.max(0,2.94-y)*9)-.42*Math.exp(-y*12));
  shade(root.getObjectByName('Neck and gasket'),
    y=>.94-.57*Math.exp(-Math.max(0,3.04-y)*22)-.24*Math.exp(-Math.abs(y-2.94)*34));
  const cap = root.getObjectByName(space ? 'Fixed galaxy lid sides' : 'Forest green molded cap');
  cap.material.roughness = space ? .33 : .415;
  if (!space) {
    // Sharpen the existing moulded grip flutes without changing the lid profile.
    const g=cap.geometry, p=g.attributes.position;
    for (let i=0;i<p.count;i++) {
      const x=p.getX(i), z=p.getZ(i), y=p.getY(i);
      if (y<3.165 || y>3.55) continue;
      const depth = Math.sin(Math.PI*(y-3.165)/.385);
      const k = 1 - .009 * depth * (.5+.5*Math.cos(52*Math.atan2(x,z)))**2;
      p.setXYZ(i,x*k,y,z*k);
    }
    g.computeVertexNormals();
    BibipopSqueeze.weldSeamNormals(g.attributes.normal.array,313);
    shade(cap,y=>y<3.11 ? .65 : 1);
  }
  function trim(name,r,t,y,colour,roughness,metalness) {
    const material = new T.MeshStandardMaterial({color:colour,roughness,metalness});
    const ring = new T.Mesh(new T.TorusGeometry(r,t,10,128),material);
    ring.name=name;
    ring.position.y=y;
    ring.rotation.x=Math.PI/2;
    root.add(ring);
  }
  if (space) {
    trim('Lid rim',.754,.012,3.58,0x53539d,.26,.55);
    trim('Lower retaining rim',.751,.013,3.086,0x373974,.29,.42);
  } else {
    trim('Moulded lid crown',.556,.008,3.698,0x285841,.39,0);
  }
  trim('Recessed cap seal',.714,.013,3.032,space?0x10122d:0x193d2d,.62,0);

  // The pendants pivot on their jump rings. Keep the chain and eyelets fixed.
  // Rotate the astronaut towards the viewer, keeping its helmet clear of the bottle.
  const pendants=[];
  function hinge(parts, axis, rest) {
    const pivot = new T.Group();
    pivot.position.copy(axis);
    root.add(pivot);
    for(const part of parts) pivot.attach(part);
    pivot.rotation.y=rest;
    pendants.push({pivot,rest});
  }
  if(space) {
    const star = root.getObjectByName('Puffy silver star charm');
    const suit = root.children.filter(n=>n.userData.part==='charm' && n!==star && n.name!=='Silver star loop');
    // Slight convexity on the faces of the stamped silver star.
    const {normal,position}=star.geometry.attributes;
    const n=new T.Vector3(),delta=new T.Vector3(),centre=new T.Vector3(-1.12,2.015,.51);
    for(let i=0;i<normal.count;i++){
      n.fromBufferAttribute(normal,i);
      delta.fromBufferAttribute(position,i).sub(centre);
      if(Math.abs(n.x*.644-n.z*.765)>.96) {
        n.addScaledVector(delta,1.45).normalize();
        normal.setXYZ(i,n.x,n.y,n.z);
      }
    }
    hinge([root.getObjectByName('Silver star loop'),star],new T.Vector3(-1.12,2.26,.51),.25);
    hinge(suit,new T.Vector3(1.15,2.26,.64),-.57);
  } else {
    for (const charm of root.children.filter(n=>n.isGroup)) {
      const clasp=charm.getObjectByName('Silver lobster clasp');
      if (!clasp) continue;
      hinge([charm],clasp.localToWorld(new T.Vector3(.007,.120,0)),0);
    }
  }
  let swing=0, velocity=0, previous=0;
  function settle(angle,dt,reduced) {
    const turn=angle-previous;
    previous=angle;
    if(reduced || !dt || Math.abs(turn)>.8) {
      swing=velocity=0;
    } else {
      velocity-=turn*2.8;
      velocity-=swing*90*dt;
      velocity*=Math.exp(-8*dt);
      swing=T.MathUtils.clamp(swing+velocity*dt,-.14,.14);
      if(Math.abs(swing)+Math.abs(velocity)<.001) swing=velocity=0;
    }
    for (const {pivot,rest} of pendants) pivot.rotation.y=rest+swing;
    return swing!==0 || velocity!==0;
  }


  root.traverse(node=>{
    const mat=node.material;
    if (!mat?.isMeshStandardMaterial) return;
    if (mat.name==='Polished silver') {mat.metalness=.92;mat.roughness=.19;}
    if (mat.name==='green' || mat.name==='pupil') mat.roughness=.29;
    mat.onBeforeCompile=finish;
  });

  // A translucent contact patch fades away as the user tips the model up.
  const shadow = new T.Mesh(new T.PlaneGeometry(4.8,1.1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{strength:{value:1}},
    vertexShader:`varying vec2 xy;
      void main(){xy=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 xy;
      uniform float strength;
      void main(){
        vec2 contact=xy/vec2(.97,.205);
        vec2 penumbra=(xy-vec2(.3,-.008))/vec2(1.32,.28);
        float a=.39*exp(-1.4*dot(contact,contact))+.19*exp(-1.5*dot(penumbra,penumbra));
        gl_FragColor=vec4(.27,.15,.10,a*strength);
      }`
  }));
  shadow.name='Bottle contact shadow';
  shadow.position.y=-.065;
  scene.add(shadow);
  const centre=1.85;
  return {
    settle,
    pose(tilt,angle) {
      root.rotation.set(tilt,angle,0);
      root.position.set(0,centre*(1-Math.cos(tilt)),-centre*Math.sin(tilt));
      shadow.material.uniforms.strength.value = Math.max(0,1-Math.abs(tilt)*6);
    },
    dispose() {
      shadow.geometry.dispose();
      shadow.material.dispose();
    }
  };
};

