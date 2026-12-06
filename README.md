[<img width="1280" height="320" alt="gdroundlang-banner-transparent" src="https://github.com/user-attachments/assets/f875bee8-3814-40d1-a3db-0fa2242ffc9c" />](https://gdroundlang.vercel.app/)

**what is [gdroundlang](https://gdroundlang.vercel.app/)?**

gdroundlang is a web based game project, made using vanilla HTML canvas,CSS,JS (helped with alpine.js). in essence, there's a player that you can control to move around the playable area and interact with the three different NPCs that i've kept. each one asks you one question for a single interaction to be completed, either you pass or fail the test depends on whether you answered their riddle correctly. each riddle is generated on-the-go using the groq api, and checked with the same. to ensure riddles stay different over many iterations, i've kept a corpus of hardcoded tags that are randomly chosen and used to generate questions. the interesting part is you don't need to type the character to character answer, it could be something totally else and still make sense! [try it here](https://gdroundlang.vercel.app/)

**tech stack**

this is the list of technologies i used to build gdroundlang:
* HTML, CSS, JS: the canvas api in html, vanilla css and alpine js for reactivity.
* [Groq](https://groq.com/): for API calls
* [Github Pages](https://docs.github.com/en/pages): for hosting the demo site

**how it works?**

these are the steps explaining how it works when a player tries to move:
* it calculates the accurate next x,y coordinate position to place the animated sprite, as well as the suited frame animation to make it seem as if the player's actually moving whenever the user hits a (w/a/s/d) key.
* every frame update, the system checks for collision using x-y bounds that we gave to the player, the walls (at the boundary) as well as the npcs. whenever there is, an if-statement is triggered depending on whether the player hit it from x/y direction.
* on a hit condition match, it checks for 'id', which only each of the npcs have. if there is no id, the collision is ignored and only forces the player to not move further, else it triggers a whole new block which freezes player movement and starts the riddle. it sends a generation request to a hosted worker, which in-turn calls the groq api to generate a pair of question and answer! after the player submits their own answer, there is a similarity match request between the expected result and actual entry.
* finally, the whole function wraps up and it unbounds player movement to let it freely interact with another npc again

<img width="1316" height="677" alt="image" src="https://github.com/user-attachments/assets/799ec058-6e1d-4dda-8fc6-ba4cae6bce9f" />


**how to set it up yourself?**

* git clone https://github.com/shreykx/gdroundlang && cd gdroundlang
* python -m http.server 8000
* open http://localhost:8000 and start the game!

**to run the worker:**

* cd worker
* get your free api key at [groq console](console.groq.com)
* npx wrangler secret put GROQ_API_KEY and paste it
* set ALLOWED_ORIGINS in wrangler toml to your site URL
* npx wrangler deploy
* replace the original worker in static js files.

**ai declaration**

i've used AI to generate javascript, where there were collision logic and also to do a final bugs review (during which it ensured that there are no loopholes and helped me patch) no part of the ideation, design, or readme is generated.
