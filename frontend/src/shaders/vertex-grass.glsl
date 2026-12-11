uniform float uSize;
uniform vec2 uResolution;

attribute float darknessRandomness;
attribute float heightRandomness;
attribute float speedRandomness;
attribute float strengthRandomness;

varying float vDarknessRandomness;
varying float vHeightRandomness;
varying float vSpeedRandomness;
varying float vStrengthRandomness;

void main(){
  vDarknessRandomness = darknessRandomness;
  vHeightRandomness = heightRandomness;
  vSpeedRandomness = speedRandomness;
  vStrengthRandomness = strengthRandomness;
  vec4 modelPosition = modelMatrix * vec4(position,1.0);
  vec4 viewPosition = viewMatrix * modelPosition;
  gl_Position = projectionMatrix * viewPosition;
  gl_PointSize = uSize*uResolution.y;
  gl_PointSize *= (1.0/-viewPosition.z);
}