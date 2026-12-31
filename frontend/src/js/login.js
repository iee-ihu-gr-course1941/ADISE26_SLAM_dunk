//Code for the IEE Login to 1st fetch the user code through the redirect url with a GET request to the apps-login endpoint in the
//Backend -> Routes -> api/v1/apps/login
//Non Authenticated Users cannot see the websites data being returned
import { playClickSound } from "./clickSound.js";
const APPS_LOGIN_ENDPOINT = "/api/v1/apps-login";
const APPS_USER_INFORMATION_ENDPOINT = "/api/v1/profile";
let loginButton;
let errorMessage;
let info;
let username;
let iee_id;
let users_name;
window.onload = getLoginReady;
//Poly sos na kanoume initialize ta pragmata mas me to window on load
//να μπορει να την καλει ο router οταν φορτωνει την αρχικη
//EN comments: Call the router
window.getLoginReady = getLoginReady;

//EN comments: Init the login page
export function getLoginReady() {
  loginButton = document.getElementById("test-iee-login-button");
  //αν ο router δεν εχει βαλει ακομα την σελιδα το κουμπι πρακτικα δεν υπαρχει και σταματαμε (θα την καλεσει ο router στην ουσια)
  //EN comments: Stop init if the page isnt loaded
  if (!loginButton) return;
  errorMessage = document.getElementById("error-message");
  info = document.getElementById("info");
  username = document.getElementById("username");
  iee_id = document.getElementById("iee_id");
  users_name = document.getElementById("name");
  loginButton.addEventListener("click", loginAppsRedirect);
  document.getElementById("dev-login-button").addEventListener("click",dev_login);
  getUserInfo();
}

//To fetch einai mia function ths javascript pou mas epitrepei na kanoume request se ena endpoint
//gia plhrofories json,images, files klp, einai asychrono data fetching, kai mas epitrepei na epikoinomoume me alla web APIs.
//Pairnei san parametro to API endpoint pou theloume na xtuphsoume kai options, synithos mesa se auta einai kai h methodos, px POST,PUT,DELETE
//h GET einai proairetikh

//EN comments: Redirect to apps login page
function loginAppsRedirect() {
  playClickSound(); //click sound effect
  setTimeout(() => { //περιμενουμε λιγο για να ακουστει ο ηχος πριν φυγουμε απο τη σελιδα
    window.location.href = APPS_LOGIN_ENDPOINT; //Redirect prokalei to page genika na kanei reload kai den krataei ta data kai den kalei ta functions
  }, 200);
}


//EN comments: Fetch function
export async function getUserInfo() {
  try {
    const response = await fetch(APPS_USER_INFORMATION_ENDPOINT, {
      method: "GET",
      credentials: 'include',
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json"
      },
      
    });
    if (!response.ok) {
      throw new Error("Could not fetch data");
    }
    const data = await readResponse(response);
  } catch (error) {
    showError(error);
  }
}

//Dev login mono gia testing
//Tha bgei meta apo to testing
//EN Comments: Dev login for testing
function dev_login(){
  const name = document.getElementById("dev-login").value;
  let data = {username:name};
  $.ajax({
    url: '/api/v1/dev-login',
    accepts: "application/json",
    method: 'POST',
    data: data,
    error: showError
  });
}

//anti na kanoume 3 then, exoume extra functions
//EN comments: instead of 3 thens in the response
export function readResponse(response) {
  if (!response.ok) {
    throw new Error("Http " + response.status);
  }
  return response.json();
}

function showUserInfo(me) {
  info.innerHTML = me.username;
  users_name.innerHTML = me.full_name;
  username.innerHTML = me.username;
  iee_id.innerHTML = me.iee_id;
  //to data einai ena object, json, to opoio exei ola ta stoixeia pou me epistrefei to laravel backend, opos to username, id,
  // pragmatiko onoma foithth klp, gia na ta emfanisoume prepei na poume data.x opou x to
  //onoma tou xarakthristikou pou theloume, genika sto json etsi exoume probasi
  //to data.x => opou x prepei na einai idio akrivos me to xarakthristiko pou theloume na paroume apo to json
}

//EN Comments: Error handling
export function showError(error) {
  console.log(error);
  //errorMessage.textContent = "Error from server: " + error;
}
