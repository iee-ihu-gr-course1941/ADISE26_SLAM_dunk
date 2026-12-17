import * as THREE from 'three';
import grassFragmentShader from '../shaders/fragment-grass.glsl?raw';
import grassVertexShader from '../shaders/vertex-grass.glsl?raw';

export const uTime ={value:0.0};
export function createGrass(){
  const parameter = {
    count: 30000, //<------------posothta trigonon
    areaWidth: 10, //<----------width tou pediou
    areaLength: 10, //<---------platos tou pediou
    darknessRandomnessRange:[0.5,1.0], //<---------------tuxaia apoxrosh
    heightRandomnessRange:[0.7,1.0], //<----------------tuxaio upsos
    speedRandomnessRange:[0,1.0], //<-------------me ti taxuthta tha kounaei o aeras
    strengthRandomnessRange:[0.1,0.2], //<--------------------poso dunata tha kounaei o aeras
    bladeThickness:0.5, //<------------POSO PAXU THA EINAI ENA TRIGONO
    maxHeightFactor:0.2, //<-----------UPSOS GRASIDIOU
    color:'#77cc7d' //<------------GIA ALLAGH XROMATOS GRASIDIOU
  }
  const size = {
    width: window.innerWidth,
    height: window.innerHeight,
    pixelRatio: Math.min(window.devicePixelRatio,2)
  }
  size.resolution = new THREE.Vector2(size.width*size.pixelRatio,size.height*size.pixelRatio);

  const grassGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(parameter.count*3);
  const darknessRandomness = new Float32Array(parameter.count);
  const heightRandomness = new Float32Array(parameter.count);
  const speedRandomness = new Float32Array(parameter.count);
  const strengthRandomness = new Float32Array(parameter.count);
  let i = 0;
  for(i=0;i<parameter.count;i++){
    const x = randomBetween(-parameter.areaWidth/2,parameter.areaWidth/2);
    const z = randomBetween(-parameter.areaLength/2,parameter.areaLength/2);
    const positionsOfGrass = {
      x: x+2,
      y: -0.91,
      z: z+2
    }
    positions[i*3]=positionsOfGrass.x;
    positions[i*3+1]=positionsOfGrass.y;
    positions[i*3+2]=positionsOfGrass.z;
    darknessRandomness[i]=randomBetween(parameter.darknessRandomnessRange[0],parameter.darknessRandomnessRange[1]);
    heightRandomness[i]=randomBetween(parameter.heightRandomnessRange[0],parameter.heightRandomnessRange[1]);
    speedRandomness[i]=randomBetween(parameter.speedRandomnessRange[0],parameter.speedRandomnessRange[1]);
    strengthRandomness[i]=randomBetween(parameter.strengthRandomnessRange[0],parameter.strengthRandomnessRange[1]);
  }
  grassGeometry.setAttribute("position",new THREE.BufferAttribute(positions,3));
  grassGeometry.setAttribute("darknessRandomness",new THREE.BufferAttribute(darknessRandomness,1));
  grassGeometry.setAttribute("heightRandomness",new THREE.BufferAttribute(heightRandomness,1));
  grassGeometry.setAttribute("speedRandomness",new THREE.BufferAttribute(speedRandomness,1));
  grassGeometry.setAttribute("strengthRandomness",new THREE.BufferAttribute(strengthRandomness,1));

  const grassMaterial = new THREE.ShaderMaterial({
    uniforms:{
      uSize:{value:parameter.maxHeightFactor},
      uResolution:{value:size.resolution},
      uColor:{value: new THREE.Color(parameter.color)},
      uBladeThickness:{value:parameter.bladeThickness},
      uTime: uTime
    },
    vertexShader: grassVertexShader,
    fragmentShader: grassFragmentShader,
  });
  const grass = new THREE.Points(grassGeometry,grassMaterial);
  return grass;
}

function randomBetween(min,max){
  return Math.random()*(max-min)+min;
}