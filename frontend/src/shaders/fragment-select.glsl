uniform vec3 uColor;
uniform float uIntensity;
uniform float uPower;
uniform float uSelected;
uniform float uTime;

varying vec3 vNormal;
varying vec3 vViewDir;

void main(){
  float ndv = max(dot(normalize(vNormal),normalize(vViewDir)),0.0);
  float fresnel = pow(1.0 - ndv, uPower);
  float pulse = 1.0 + 0.3 * sin(uTime * 4.0);
  vec3 col = uColor * fresnel * uIntensity * uSelected * pulse;
  gl_FragColor = vec4(col,fresnel*uSelected);
}