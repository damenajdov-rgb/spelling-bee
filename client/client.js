import { DiscordSDK } from "@discord/embedded-app-sdk";
import rocketLogo from './icon.png';

const client_id = '1574910078807707769';


// Skip the discord stuff for local testing.
console.log('import.meta.env');
if (import.meta.env.DEV) {
    console.log('local');
}

// Authenticate with discord
else {
    const discordSdk = new DiscordSDK(client_id);

    setupDiscordSdk().then((auth) => {
      appendVoiceChannelName(auth);
      appendUserName(auth);
    });

    async function setupDiscordSdk() {

      await discordSdk.ready();
      console.log("Discord SDK is ready");

      // Get oauth code from client
      const { code } = await discordSdk.commands.authorize({
        client_id: client_id,
        response_type: "code",
        state: "",
        prompt: "none",
        scope: [
          "identify",
          "guilds",
          "applications.commands"
        ],
      });
      console.log('Code fetched.');

      // Exchange code for access_token from the cloudflare worker
      const response = await fetch("/api/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
      });
      const { access_token } = await response.json();
      console.log('Token fetched.');

      // Authenticate with Discord client (using the access_token)
      return await discordSdk.commands.authenticate({ access_token });
    }

    async function appendVoiceChannelName(auth) {
      const app = document.querySelector('#app');
      const channel = await discordSdk.commands.getChannel({channel_id: discordSdk.channelId});
    }

    async function appendUserName(auth) {
      const name = auth.user.global_name;
    }
}


// ~~~~~~~~~~~~~~~~~

const create_hexagon = (position, letter) => `
  <button
    class="hexagon"
    style="position: absolute; top:${position[1]}px; left:${position[0]}px;"
    data-action="handle_letter_clicked"
    data-value="${letter}"
  >
    <span style="color: white"><b>${letter}</b></span>
  </button>
`;

const hexagons_count = 6; // without the central one
const hexagon_index_array = [...Array(hexagons_count).keys()];
const hexagon_positions = hexagon_index_array.map(key => [
  105 + Math.cos(2*Math.PI*(key + 0.5)/hexagons_count)*105,
  105 + Math.sin(2*Math.PI*(key + 0.5)/hexagons_count)*105
]);
const hexagon_letters = ['B', 'C', 'D', 'E', 'F', 'G'];
const hexagon_elements = hexagon_index_array.map(key => create_hexagon(hexagon_positions[key], hexagon_letters[key]));

let letters = '';

const handle_letter_clicked = letter => {
  letters = letters + letter;
  update_input();
}

const handle_save_clicked = () => {
  console.log('todo save');
}

const handle_reorder_clicked = () => {
  console.log('todo reorder');
}

const handle_delete_clicked = () => { 
  if (letters.length > 0) {
    letters = letters.slice(0, -1);
  }
  update_input();
}

const update_input = () => {
  const text = letters
    .split("")
    .map(letter => letter === "A" ? `<span style='color: yellow'>${letter.toUpperCase()}</span>` : letter.toUpperCase())
    .join("");

  input = document.getElementById("text");
  input.innerHTML = text;
}

document.querySelector('#app').innerHTML = `
  <div id="header">
    <span><b>Spelling Bee🐝</b></span>
    <span>December 7th</span>
    <button>🐝</button>
    <button>🥭</button>
  </div>
  <div id="subheader">
    <span><b>Beginner</b></span>
    <span>3 to Good Start</span>
  </div>
  <div id="progress_bar_container">
    <div></div>
    <div id="progress_bar_circle"></div>
    <div id="progress_bar_circle"></div>
    <div id="progress_bar_circle"></div>
    <div id="progress_bar_circle"></div>
    <div id="progress_bar_circle"></div>
    <div id="progress_bar_circle"></div>
    <div id="progress_bar_circle"></div>
  </div>
  <div id="input"><span id="text"></span><span id="bar">|</span></div>
  <div id="hexagon_container">
    ${create_hexagon([105, 105], 'A')} 
    ${hexagon_elements.join('')}
  </div>
  <div id="buttons_container">
    <button class="button" data-action="handle_delete_clicked">Delete</button>
    <button class="button" data-action="handle_reorder_clicked">🗘</button>
    <button class="button" data-action="handle_save_clicked">Enter</button>
  </div>
`;

document.querySelector('#app').addEventListener('click', event => {
  const target = event.target.closest('[data-action]');
  const action = target?.dataset?.action;
  const value = target?.dataset.value;

  const action_map = {
    "handle_letter_clicked": handle_letter_clicked,
    "handle_save_clicked": handle_save_clicked,
    "handle_reorder_clicked": handle_reorder_clicked,
    "handle_delete_clicked": handle_delete_clicked
  }

  if (action) {
    action_map[action](value);
  }
});
