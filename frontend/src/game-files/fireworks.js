export function launchFireworks(){
const backgroundForFireworks = document.createElement("canvas");
const ctx = backgroundForFireworks.getContext("2d");
backgroundForFireworks.classList.add('fireworksBackground');
document.body.appendChild(backgroundForFireworks);

function resize(){
  backgroundForFireworks.width = innerWidth;
  backgroundForFireworks.height = innerHeight;
}
resize();
backgroundForFireworks.addEventListener("resize",resize);
let bits = [];
let rockets = [];

class Spark {
  constructor(x,y,hue,angle,speed){
    this.x = x;
    this.y = y;
    this.hue = hue;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.life = 1;
  }
  update(){
    this.vx *= 0.98;
    this.vy = this.vy * 0.98 + 0.04;
    this.x += this.vx;
    this.y += this.vy;
    this.life -= 0.012;
  }
  draw(){
    const a = this.life;
    ctx.fillStyle = `hsla(${this.hue},100%,60%,${a})`;
    ctx.beginPath();
    ctx.arc(this.x,this.y,2.2,0,7);
    ctx.fill();
  }
}

function loop(){
  requestAnimationFrame(loop);
  const gradient = ctx.createLinearGradient(0, 0, 0, backgroundForFireworks.height);
  gradient.addColorStop(0,"rgba(204, 125, 0, 1)");
  gradient.addColorStop(1,"rgba(255, 240, 152, 1)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0,0,backgroundForFireworks.width,backgroundForFireworks.height);
  bits.forEach((bit) => bit.update());
  bits.forEach((bit) => bit.draw());
  bits = bits.filter((bit) => bit.life > 0);

  rockets = rockets.filter((rocket) => {
  rocket.draw();
  if(!rocket.update()) return true;
  burst(rocket.x,rocket.y,rocket.hue);
  return false;
});
}
loop();

function burst(x,y,h){
  const hue = h ?? Math.random() * 360;
  for(let i = 0;i<80;i++){
    const a = Math.random() * Math.PI * 2;
    const s = Math.random() * 5 + 1;
    bits.push(new Spark(x,y,hue,a,s));
  }
}

class Rocket {
  constructor(tx,ty){
    this.x = tx;
    this.y = backgroundForFireworks.height;
    this.ty = ty;
    this.hue = Math.random() * 360;
  }
    update(){
      this.y -= (this.y - this.ty) * 0.06 + 2;
      return this.y <= this.ty + 4;
    }
    draw(){
      const h = this.hue;
      ctx.fillStyle = `hsl(${h},100%,75%)`;
      ctx.fillRect(this.x,this.y,3,10);
    }
  }

  function launch(){
    const x = Math.random() * backgroundForFireworks.width;
    const y = Math.random() * backgroundForFireworks.height * 0.5;
    rockets.push(new Rocket(x,y));
  }

  let timer = null;
  if(timer){
    clearInterval(timer);
    timer = null;
  }
  timer = setInterval(launch,500);
}


