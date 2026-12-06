const createLobby = {
  open(options){
    if(document.querySelector(".create-lobby-window")){
      return;
    }
    options = Object.assign({},{title: "", message: "", okText: "", cancelText: "", onOk: function(){}, onCancel: function(){}}, options);
    const createLobbyDiv = document.createElement("div");
    createLobbyDiv.className = "create-lobby-window";

    const title = document.createElement("span");
    title.className = "title";
    title.textContent = options.tile;

    const message = document.createElement("span");
    message.className = "message";
    message.textContent = options.message;

    const textField = document.createElement("input");
    textField.type = "text";
    textField.placeholder = "turn time";

    const okButton = document.createElement("button");
    okButton.className = "ok-button";
    okButton.textContent = options.okText;

    const cancelButton = document.createElement("button");
    cancelButton.className = "cancel-button";
    cancelButton.textContent = options.cancelText;

    createLobbyDiv.append(title,message,okButton,cancelButton);
    document.body.appendChild(createLobbyDiv);
  }
}

export function returnCreateLobby(){
  return createLobby;
}