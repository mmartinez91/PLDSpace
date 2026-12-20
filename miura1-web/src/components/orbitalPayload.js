import {
  BoxGeometry, CanvasTexture, CylinderGeometry, LatheGeometry, RingGeometry,
  SRGBColorSpace, TorusGeometry, Vector2,
} from 'three';

function cellTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b6c8df';
  ctx.fillRect(0,0,512,384);
  for(let i=0;i<8;i++) {
    for(let j=0;j<6;j++) {
      ctx.fillStyle = (i+j)%3?'#143d84':'#285896';
      ctx.fillRect(i*64+1,j*64+1,62,62);
      ctx.fillStyle = '#628ec4';
      ctx.fillRect(i*64+32,j*64,1,64);
    }
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function orbitalPayload(vehicle,{part,group,tube}) {
  const alloy = 0x9caab5, graphite = 0x303743;
  const cells = cellTexture();
  const satellite = group(vehicle,0,9.8);
  tube(vehicle,8.85,.1,.52,graphite);
  part(satellite,new BoxGeometry(1.16,1.8,1.16),0xe2a13f,0);
  for (const y of [-.84,.84]) part(satellite,new BoxGeometry(1.2,.09,1.2),alloy,y);
  tube(satellite,.98,.16,.41,graphite);
  tube(satellite,1.1,.12,.35,alloy,.29);
  tube(satellite,1.165,.02,.23,0x183555);
  const halves = [];
  const wings = [];
  for (const sign of [-1,1]) {
    const face = group(satellite,0,0,.59*sign);
    part(face,new BoxGeometry(.82,1.12,.025),graphite,0);
    for(let i=0;i<7;i++) part(face,new BoxGeometry(.75,.085,.03),alloy,i*.15-.45,0,.02*sign);

    // Mirror an articulated stack. Offset the hinge so the folded leaves
    // sit alongside one another, keeping their dimensions throughout.
    const mount = group(satellite,.66*sign,-.73);
    mount.scale.x = sign;
    part(mount,new BoxGeometry(.14,.1,.12),alloy,0,-.045);
    const inner = group(mount);
    const hinge = group(inner,1.46,-.055);
    const outer = group(hinge,0,.055);
    for (const leaf of [inner,outer]) {
      part(leaf,new BoxGeometry(1.42,.056,1.12),alloy,0,.73);
      const panel = part(leaf,new BoxGeometry(1.36,.063,1.055),0xffffff,0,.73);
      panel.material.map = cells;
      panel.material.roughness = .36;
    }
    for (const joint of [inner,hinge]) {
      const pin = tube(joint,0,1.15,.048,graphite);
      pin.rotation.x = Math.PI/2;
    }
    wings.push({mount,inner,hinge});

    const half = group(vehicle);
    const profile = [[1,-1.8],[1.25,-1.4],[1.25,1.2],[1.22,1.62],[1.12,2.05],
      [.94,2.53],[.68,3.03],[.36,3.46],[.13,3.66],[0,3.7]];
    const start = sign===1 ? 0 : Math.PI;
    for(const inset of [0,.038]) {
      const curve = profile.map(([r,y])=>new Vector2(Math.max(0,r-inset),y-inset*.25));
      part(half,new LatheGeometry(curve,40,start,Math.PI),inset?0x897963:0xe9eff5,0);
    }
    part(half,new CylinderGeometry(1.254,1.254,.075,40,1,true,start,Math.PI),alloy,-1.35);
    const lip = part(half,new RingGeometry(.94,1,40,1,start-Math.PI/2,Math.PI),graphite,-1.8);
    lip.rotation.x = Math.PI/2;
    for(const y of [-1.32,-.35,.62,1.17]) {
      const rib = part(half,new TorusGeometry(1.2,.026,6,36,Math.PI),alloy,y);
      rib.rotation.x = Math.PI/2;
      rib.rotation.z = start-Math.PI/2;
    }
    for(const z of [-1.225,1.225]) part(half,new BoxGeometry(.027,2.6,.049),alloy,-.1,.015*sign,z);
    halves.push(half);
  }
  return {
    update({shell,shellHeight,shellAngle,release,attitude,shoulder,elbow,panelTurn}) {
      halves.forEach((half,i)=>{
        const sign = i?1:-1;
        half.visible = shell<40;
        half.position.set(sign*shell,10+shellHeight,0);
        half.rotation.set(.06*shellAngle,sign*.15*shellAngle,-sign*shellAngle);
      });
      satellite.position.y = 9.8+release;
      satellite.rotation.z = attitude;
      for(const wing of wings) {
        wing.mount.rotation.x = panelTurn;
        wing.inner.rotation.z = shoulder;
        wing.hinge.rotation.z = elbow;
      }
    },
    dispose() { cells.dispose(); },
  };
}
