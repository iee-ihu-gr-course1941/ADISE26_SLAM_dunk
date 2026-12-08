const controlsGuide ={
  open(options){
    if(document.querySelector(".camera-guide")){
      return;
    }
    options = Object.assign({},{title: "", message: "", okText: "", onOk: function(){}}, options);
    const guideWindow = document.createElement("div");
    guideWindow.className = "camera-guide";

    const leftMouseInfo = document.createElement("div");
    const RightMouseInfo = document.createElement("div");
    const MiddleMouseInfo = document.createElement("div");

    const leftMouseText = document.createElement("span");
    leftMouseText.textContent = "You can move the camera angel with left mouse held down and dragging the mouse";
    const RightMouseText = document.createElement("span");
    RightMouseText.textContent = "You can pan the camera with right mouse held down and dragging the mouse";
    const MiddleMouseText = document.createElement("span");
    MiddleMouseText.textContent = "You can zoom in and out with middle mouse";

    const imageLeftMouse = document.createElement("img");
    imageLeftMouse.className = "winner_image";
    imageLeftMouse.src = "/css/images/leftmouse.png";

    const imageMiddleMouse = document.createElement("img");
    imageMiddleMouse.className = "winner_image";
    imageMiddleMouse.src = "/css/images/middlemouse.png";

    const imageRightMouse = document.createElement("img");
    imageRightMouse.className = "winner_image";
    imageRightMouse.src = "/css/images/rightmouse.png";

    leftMouseInfo.append(imageLeftMouse,leftMouseText);
    RightMouseInfo.append(imageRightMouse,leftMouseText);
    MiddleMouseInfo.append(imageLeftMouse,leftMouseText);

    const okButton = document.createElement("button");
    okButton.addEventListener("click",close);

    guideWindow.append(leftMouseInfo,RightMouseInfo,MiddleMouseInfo,okButton);

  }
}
function close(guideWindow){
  guideWindow.classList.add("confirm--close");
  confirmEl.addEventListener("animationend", () => {
      if(confirmEl.parentNode){
        confirmEl.parentNode.removeChild(confirmEl);
      }
  });
}

export function returnCameraGuide(){
   return controlsGuide;
}