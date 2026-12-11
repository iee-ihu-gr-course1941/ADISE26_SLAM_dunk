uniform vec3 uColor;
uniform float uTime;

varying float vDarknessRandomness;
varying float vHeightRandomness;
varying float vSpeedRandomness;
varying float vStrengthRandomness;

void main(){
  vec2 coord = gl_PointCoord;
  float influence = 1.0 - coord.y;
  float wave = sin(uTime*vSpeedRandomness)*vStrengthRandomness;
  coord.x+=wave*influence;
  float grassLine = 1.0 - (abs(0.5 - coord.x) * 4.0);
  if((1.0 - coord.y) > grassLine){
    discard;
  }
  gl_FragColor = vec4(uColor*vDarknessRandomness*influence,1.0);
  #include <colorspace_fragment>
}