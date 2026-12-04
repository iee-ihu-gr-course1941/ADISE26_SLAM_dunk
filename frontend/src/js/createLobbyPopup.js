const createLobbyPopup ={
  open(options){
    if(document.querySelector(".popup")){
      return;
    }
    options = Object.assign({},{title: "", message: "", okText: "", cancelText: "", onOk: function(){}, onCancel: function(){}}, options);
    const html = `
            <div class="popup">
              <div class="popup__window">
                <div class="popup__titlebar">
                  <span class="popup__title">${options.title}</span>
                  <button class="popup__close">&times;</button>
                </div>
                <div class="popup__content">${options.message}</div>
                <div class="popup__buttons">
                  <button class="popup__button popup__button--ok popup__button--fill">${options.okText}</button>
                  <button class="popup__button popup__button--cancel">${options.cancelText}</button>
                </div>
              </div>
            </div>
        `;
    const template = document.createElement("template");
    template.innerHTML = html;
    const popupEl = template.content.querySelector(".popup");
    const btnClose = template.content.querySelector(".popup__close");
    const btnOk = template.content.querySelector(".popup__button--ok");
    const btnCancel = template.content.querySelector(
        ".popup__button--cancel",
    );

    //Function gia na kleisoume to confirm an pathsoume ektos ton koumpion
    popupEl.addEventListener("click", (event) => {
          if (event.target === popupEl) {
              options.onCancel();
              this._close(popupEl);
          }
      });
    //Function gia to button ok gia na fugoume apo to game
      btnOk.addEventListener("click", () => {
            options.onOk();
            this._close(popupEl);
      });

    //Function gia otan patame to cancel h to close
      [btnClose, btnCancel].forEach((element) => {
            element.addEventListener("click", () => {
                options.onCancel();
                this._close(popupEl);
            });
        });
        document.body.appendChild(template.content);
        console.log(options);
  },
  _close(popupEl) {
        popupEl.classList.add("popup--close");
        popupEl.addEventListener("animationend", () => {
            document.body.removeChild(popupEl);
        });
    }
}

export function returnCreateLobbyPopup(){
  return createLobbyPopup;
}
