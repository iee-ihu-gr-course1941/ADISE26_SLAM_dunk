
precision highp float;

uniform vec3 uColor;
uniform float uTime;
uniform float uSelected;
uniform float uIntensity;
uniform float uHeight;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewDir;
varying float vLocalY;

void main(){
  float isTopFace = step(0.9, vNormal.y);
  float normalizedY = vLocalY / uHeight;
  float gradient = 1.0 - normalizedY;
  gradient = pow(gradient,1.5);
  float pulse = 0.8 + 0.2 * sin(uTime * 3.0);
  float glow = gradient * (1.0 - isTopFace) * uSelected * uIntensity * pulse;
  glow*=0.1;
  vec3 bottomColor = uColor;
  vec3 topColor = vec3(0.9,0.3,0.0);
  vec3 finalColor = mix(bottomColor,topColor,normalizedY) * glow;
  gl_FragColor = vec4(finalColor,glow);
}