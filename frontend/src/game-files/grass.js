import grassVertexShader from '';
import grassFragmentShader from '';
import * as THREE from 'three';
console.log(THREE,grassFragmentShader,grassVertexShader);

export function createGrass(){
  const parameter = {
    count: 30000,
    areaWidth: 15,
    areaLength: 15,
    darknessRandomnessRange:[0.5,1.0],
    heightRandomnessRange:[0.7,1.0],
    speedRandomnessRange:[0,1.0],
    strengthRandomnessRange:[0.1,0.2],
    bladeThickness:1.0,
    maxHeightFactor:0.7,
    color:'#f6d17b'
  }
  const size = {
    width: window.innerWidth,
    height: window.innerHeight,
    pixelRatio: Math.min(window.devicePixelRatio,2)
  }
  size.resolution = new THREE.Vector2(size.width*size.pixelRatio,size.height*size.pixelRatio);

  const grassGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(parameter.count*3);
  let i = 0;
  for(i=0;i<parameter.count;i++){
    const x = randomBetween(-parameter.areaWidth/2,parameter.areaWidth/2);
    const z = randomBetween(-parameter.areaLength/2,parameter.areaLength/2);
    positions[i*3]=x;
    positions[i*3+1]=0;
    positions[i*3+2]=z;
  }
  grassGeometry.setAttribute("position",new THREE.BufferAttribute(positions,3));

  const grassMaterial = new THREE.ShaderMaterial({
    uniforms:{
      uSize:{value:parameter.maxHeightFactor},
      uResolution:{value:size.resolution},
      uColor:{value: new THREE.Color(parameter.color)},
      uBladeThickness:{value:parameter.bladeThickness},
      uTime:{value:0.0}
    },
    vertexShader,
    fragmentShader,
  });
  const grass = new THREE.Points(grassGeometry,grassMaterial);
  return grass;
}