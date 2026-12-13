import { playClickSound } from "../js/clickSound.js"; //click sound effect στα κουμπια του confirm

const Confirm = {
  open(options){
    if(document.querySelector(".confirm")){
      return;
    }
    options = Object.assign({},{title: "", message: "", okText: "", cancelText: "", onOk: function(){}, onCancel: function(){}}, options);
    const html = `
            <div class="confirm">
              <div class="confirm__window">
                <div class="confirm__titlebar">
                  <span class="confirm__title">${options.title}</span>
                  <button class="confirm__close">&times;</button>
                </div>
                <div class="confirm__content">${options.message}</div>
                <div class="confirm__buttons">
                  <button class="confirm__button confirm__button--ok confirm__button--fill">${options.okText}</button>
                  <button class="confirm__button confirm__button--cancel">${options.cancelText}</button>
                </div>
              </div>
            </div>
        `;
      const template = document.createElement("template");
      template.innerHTML = html;
      const confirmEl = template.content.querySelector(".confirm");
      const btnClose = template.content.querySelector(".confirm__close");
      const btnOk = template.content.querySelector(".confirm__button--ok");
      const btnCancel = template.content.querySelector(
          ".confirm__button--cancel",
      );

      //Function gia na kleisoume to confirm an pathsoume ektos ton koumpion
      confirmEl.addEventListener("click", (event) => {
            if (event.target === confirmEl) {
                options.onCancel();
                this._close(confirmEl);
            }
      });

      //Function gia to button ok gia na fugoume apo to game
      btnOk.addEventListener("click", () => {
            playClickSound(); //click sound effect στο ok
            options.onOk();
            this._close(confirmEl);
      });

      //Function gia otan patame to cancel h to close
      [btnClose, btnCancel].forEach((element) => {
            element.addEventListener("click", () => {
                playClickSound(); //click sound effect στο cancel και το x
                options.onCancel();
                this._close(confirmEl);
            });
        });
        document.body.appendChild(template.content);
  },
  _close(confirmEl) {
        confirmEl.classList.add("confirm--close");
        confirmEl.addEventListener("animationend", () => {
          if(confirmEl.parentNode){
            confirmEl.parentNode.removeChild(confirmEl);
          }
        });
    },
  };

export function returnConfirm(){
  return Confirm;
}