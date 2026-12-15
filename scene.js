import * as T from "./assets/build/three.module.min.js";
export {T};
export const pi = Math.PI;
export const clamp = T.MathUtils.clamp;

export function environment(sky) {
  const scene = new T.Scene();
  scene.background = new T.Color(sky);
  const camera = new T.PerspectiveCamera(60,1,.06,380);
  const sun = new T.DirectionalLight(0xfff0d8,2.1);
  sun.position.set(-6,12,6);
  scene.add(sun,new T.HemisphereLight(0xfffaff,0xffdbc7,1.72));
  const resources = new Set();
  const materials = new Map();
  function keep(asset) {
    resources.add(asset);
    return asset;
  }
  function material(color) {
    if (color.isMaterial) return keep(color);
    if (!materials.has(color)) materials.set(color,keep(new T.MeshStandardMaterial({color,roughness:.52})));
    return materials.get(color);
  }
  function place(parent,obj,x,y,z) {
    parent.add(obj);
    obj.position.set(x,y,z);
    return obj;
  }
  function group(parent=scene,x=0,y=0,z=0) {
    return place(parent,new T.Group(),x,y,z);
  }
  function mesh(parent,geo,color,x,y,z) {
    return place(parent,new T.Mesh(keep(geo),material(color)),x,y,z);
  }
  const cube = new T.BoxGeometry();
  const sphere = new T.SphereGeometry(1,16,12);
  const tube = new T.CylinderGeometry(1,1,1,18);
  const ring = new T.TorusGeometry(1,.29,12,32);
  function shape(geo) {
    return (parent,color,x,y,z,w,h=w,d=w) => {
      const obj = mesh(parent,geo,color,x,y,z);
      obj.scale.set(w,h,d);
      return obj;
    };
  }
  const box = shape(cube), ball = shape(sphere), cylinder = shape(tube), donut = shape(ring);
  const shade = new T.MeshBasicMaterial({color:0x271332,transparent:true,opacity:.22,depthWrite:false});
  const shadow = (parent,x,y,z,w,d) => ball(parent,shade,x,y,z,w,.009,d);
  // Batch scenery by geometry and material, preserving the parent transform.
  function batch(parent) {
    parent.updateMatrixWorld(true);
    const inverse = parent.matrixWorld.clone().invert();
    const sets = new Map();
    parent.traverse(child => {
      if (!child.isMesh) return;
      const key = child.geometry.id + ":" + child.material.id;
      if (!sets.has(key)) sets.set(key,[]);
      sets.get(key).push(child);
    });
    parent.clear();
    sets.forEach(items => {
      const {geometry,material} = items[0];
      const inst = keep(new T.InstancedMesh(geometry,material,items.length));
      items.forEach((item,i) => inst.setMatrixAt(i,item.matrixWorld.premultiply(inverse)));
      parent.add(inst);
    });
  }
  return {scene,camera,group,mesh,box,ball,cylinder,donut,shadow,batch,keep,sun,
    dispose() { resources.forEach(resource => resource.dispose()); }};
}
