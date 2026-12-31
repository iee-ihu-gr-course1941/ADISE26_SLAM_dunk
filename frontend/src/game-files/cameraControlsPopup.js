const controlsGuide ={
  open(options){
    if(document.querySelector(".camera-guide")){
      return;
    }
    options = Object.assign({},{title: "", message: "", okText: "", onOk: function(){}}, options);
    const guideWindow = document.createElement("div");
    guideWindow.className = "camera-guide";

    const leftMouseInfo = document.createElement("div");
    leftMouseInfo.className = "guide-row";
    const RightMouseInfo = document.createElement("div");
    RightMouseInfo.className = "guide-row";
    const MiddleMouseInfo = document.createElement("div");
    MiddleMouseInfo.className = "guide-row";

    const leftMouseText = document.createElement("span");
    leftMouseText.textContent = "You can move the camera angel with left mouse held down and dragging the mouse";
    const RightMouseText = document.createElement("span");
    RightMouseText.textContent = "You can pan the camera with right mouse held down and dragging the mouse";
    const MiddleMouseText = document.createElement("span");
    MiddleMouseText.textContent = "You can zoom in and out with middle mouse";

    const imageLeftMouse = document.createElement("img");
    imageLeftMouse.className = "guide-icon";
    imageLeftMouse.src = "/css/images/leftmouse.png";

    const imageMiddleMouse = document.createElement("img");
    imageMiddleMouse.className = "guide-icon";
    imageMiddleMouse.src = "/css/images/middlemouse.png";

    const imageRightMouse = document.createElement("img");
    imageRightMouse.className = "guide-icon";
    imageRightMouse.src = "/css/images/rightmouse.png";

    const moveAngelImage = document.createElement("img");
    moveAngelImage.className = "camera-icon";
    moveAngelImage.src = "/css/images/rotate.png";

    const moveCameraImage = document.createElement("img");
    moveCameraImage.className = "camera-icon";
    moveCameraImage.src = "/css/images/pan.png";

    const zoomImage = document.createElement("img");
    zoomImage.className = "camera-icon";
    zoomImage.src = "/css/images/zoom.png";

    leftMouseInfo.append(imageLeftMouse,leftMouseText,moveAngelImage);
    RightMouseInfo.append(imageRightMouse,RightMouseText,moveCameraImage);
    MiddleMouseInfo.append(imageMiddleMouse,MiddleMouseText,zoomImage);

    const okButton = document.createElement("button");
    okButton.className = "guide-ok-button";
    okButton.textContent = options.okText;

     okButton.addEventListener("click", () => {
      guideWindow.remove(); 
    });

    guideWindow.append(leftMouseInfo,RightMouseInfo,MiddleMouseInfo,okButton);
    document.body.appendChild(guideWindow);
  }
}

export function returnCameraGuide(){
   return controlsGuide;
}