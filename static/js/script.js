function gdroundlang() {
    return {
        logs: [
            'loaded gameplay'
        ],
        started: false,
        over: false,
        score: 0,
        timeLeft: 30,
        timerId: null,
        canvas: null,
        ctx: null,
        player : {
            x: 100,
            y: 100,
            speed: 1,
            framesPNG: '/static/character.png',
            moving: false,
            dirRow: 0,
            frame: 0,
            frameTimer: 0,
            img: null,
            w: 16,
            h: 20,
            score: 0
        },
        staticBodies : [
            { x: 0, y: 0, width: 800, height: 20, color: "blueviolet", ref: "The wall at top", sx: 369, sy: 13, sw: 23, sh: 23},
            { x: 0, y: 150, width: 800, height: 10, color: "blueviolet", ref: "The bottom boundary collider"},
            { x: 300, y: 0, width: 10, height: 800, color: "blueviolet", ref: "The right boundary collider"},
            { x: -10, y: 0, width: 10, height: 800, color: "blueviolet", ref: "The left boundary collider"},

        ],
        npcs : [
            {id: 'witch', x: 20, y: 22, intro: [
                ["I was here before this cave had a name!", "Ready for a question with a little potion in it?"],
                ["Careful, that cauldron isn't soup.", "Answer my riddle before something crawls out."],
                ["The bats say you're clever.", "Personally, I'd like some proof."]
            ], pass: [''], fail: [''], row: 0, width: 24, height: 24, frame: 0, frameTimer: 0 },
            {id: 'golem', x: 125, y: 22, intro:  [
                ["I've guarded this passage for a thousand years.", "Give me something worth thinking about."],
                ["Muscles won't move this mountain.", "Let's see what your mind can do."],
                ["Another tiny visitor.", "Perhaps you carry a large answer?"]
            ], pass: [''], fail: [''], row: 2, width: 24, height: 24, frame: 0, frameTimer: 0 },
            {id: 'turtle', x: 270, y: 22, intro:  [
                ["You're in quite a hurry.", "Let's see if your thoughts can keep up."],
                ["I learned this riddle three hundred years ago.", "Don't worry, you won't need that long."],
                ["Come closer. My hearing isn't what it was.", "My questions, however, are excellent."]
            ], pass: [''], fail: [''], row: 4, width: 24, height: 24, frame: 0, frameTimer: 0 }
        ],
        keys: {},
        activeMsger: {
            isVisible: false,
            isWritingAreaVisible: false,
            placeholderText: "answer me?",
            text: null,
            answer: '',
            correct: 'test answer',
            CTAs: [
            ] // have dict shaped buttons
        },
        keywords: {
            witch: ['potion', 'moon', 'spell', 'shadow', 'cauldron', 'curse', 'broom'],
            golem: ['stone', 'mountain', 'iron', 'earth', 'crystal', 'weight', 'strength'],
            turtle: ['shell', 'ocean', 'patience', 'tide', 'sand', 'island', 'time']
        },
        init () {
            this.canvas = this.$refs.game
            this.ctx = this.canvas.getContext("2d")

            // character.png (for the player)

            this.player.img = new Image()
            this.player.img.src = this.player.framesPNG

            // overworld.png (for tiles and other setup props)

            this.overworldImg = new Image()
            this.overworldImg.src = '/static/Overworld.png'
            this.staticBodies[0].img = this.overworldImg
            
            // cave.png
            this.caveImg = new Image()
            this.caveImg.src = '/static/cave.png'


            // this.torchImg = new Image()
            // this.torchImg.src = '/static/torch.png'

            // npc.image frame sheet
            this.npcImg = new Image()
            this.npcImg.src = '/static/npcs.png'

            
            window.addEventListener("keydown", (e) => {
                if (e.target.matches('input, textarea, [contenteditable]')) return
                this.keys[e.key.toLowerCase()] = true
            })
            window.addEventListener("keyup", (e) => {
                this.keys[e.key.toLowerCase()] = false;
            })
            this.gameLoop()
        },
        startGame() {
            if (this.started) return
            this.started = true
            this.over = false
            this.score = 0
            this.timeLeft = 30
            this.log("game started")
            this.timerId = setInterval(() => {
                this.timeLeft--
                if (this.timeLeft <= 0) this.endGame()
            }, 1000)
        },
        endGame() {
            // clear old timeId
            clearInterval(this.timerId)
            this.started = false
            this.over = true
            // game's over
            const m = this.activeMsger
            m.isVisible = false
            m.isWritingAreaVisible = false
            m.CTAs = []
            m.text = null
            this.log("Time's up! Your final score: " + this.score) // showing players' final score
        },
        gameLoop() {
            this.update();
            this.draw()
            requestAnimationFrame(() => this.gameLoop())
        },
        update () {
            if (this.keys['button_a'] && !this.started) this.startGame()
            this.player.moving = false
            let oldY = this.player.y;


            // vertical movement
            if (this.keys["w"] && !this.activeMsger.isVisible) { 
                this.player.y -= this.player.speed;
                this.player.dirRow = 2; 
                this.player.moving = true
            }
            if (this.keys["s"] && !this.activeMsger.isVisible) {
                this.player.y += this.player.speed;
                this.player.dirRow = 0; 
                this.player.moving = true
            }
            const hitY = this.staticBodies.concat(this.npcs).find(b => this.checkCollision(this.player, b))
            if (hitY) {
                this.player.y = oldY
                this.log('bumped ' + (hitY.id || hitY.ref) + ' @ ' + Math.round(this.player.x) + ',' + Math.round(this.player.y))
                if (hitY.id && !this.activeMsger.isVisible && !(hitY.cooldownUntil > Date.now())) {
                    this.startRiddle(hitY)
                }
            }
            let oldX = this.player.x;
            // horizontal movement
            if (this.keys["a"] && !this.activeMsger.isVisible) {
                this.player.x -= this.player.speed;
                this.player.dirRow = 3
                this.player.moving = true
            }
            if (this.keys["d"] && !this.activeMsger.isVisible) {
                this.player.x += this.player.speed;
                this.player.dirRow = 1;
                this.player.moving = true
            }
            const hitX = this.staticBodies.concat(this.npcs).find(b => this.checkCollision(this.player, b))
            if (hitX) {
                this.player.x = oldX
                this.log('bumped ' + (hitX.id || hitX.ref) + ' @ ' + Math.round(this.player.x) + ',' + Math.round(this.player.y))
                if (hitX.id && !this.activeMsger.isVisible && !(hitX.cooldownUntil > Date.now())) {
                    this.startRiddle(hitX)
                }
            }

            if (this.keys["x"]) {
                // X button action
            }
            if (this.keys["button_a"]) {
                // A button action
            }
            if (this.keys["b"]) {
                // B button action
            }
            if (this.keys["y"]) {
                // Y button action
            }

            this.npcs.forEach(n => this.animate(n, 8, 30))
            if (this.player.moving) this.animate(this.player, 4, 10)
            
            else this.player.frame = 0
        },
        draw () {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)

            this.ctx.fillStyle = '#151017'
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
                        
            const p = this.player
            if (p.img.complete && p.img.naturalWidth > 0) {
                this.ctx.drawImage(p.img, p.frame*16, p.dirRow*32, 16, 32, p.x, p.y, 16, 32)
            } else {
                this.ctx.fillStyle = "black"
                this.ctx.fillRect(p.x, p.y, 16, 32)
            }

            this.staticBodies.forEach(body => {
                if (body.img?.complete && body.img.naturalWidth > 0) {
                    this.drawTiledStatic(body.img, body.sx, body.sy, body.sw, body.sh, body.x, body.y, body.width, body.height)
                } else {
                    this.ctx.fillStyle = body.color || "gray";
                    this.ctx.fillRect(body.x, body.y, body.width, body.height);
                }
            });
            if (this.npcImg?.complete && this.npcImg.naturalWidth > 0) {
                this.npcs.forEach(n => {
                    this.ctx.drawImage(this.npcImg, n.frame*128, n.row*128, 128, 128, n.x, n.y, 20, 20)
                })
            }
        },
        press(key) {
            this.keys[key] = true;
        },
        
        release(key) {
            this.keys[key] = false;
        },
        checkCollision(a, b) {
            const left = a.x + (16 - a.w) / 2
            const top = a.y + (32 - a.h) / 2
            return (
                left < b.x + b.width &&
                left + a.w > b.x &&
                top < b.y + b.height &&
                top + a.h > b.y
            )
        },
        animate(obj, n, ticks) {
            if (++obj.frameTimer >= ticks) {
                obj.frameTimer = 0
                obj.frame = (obj.frame + 1) % n
            }
        },
        drawTiles () {

        },
        drawTiledStatic(img, sx, sy, sw, sh, x, y, w, h) {
            for (let ty = y; ty < y + h; ty += sh) {
                for (let tx = x; tx < x + w; tx += sw) {
                    this.ctx.drawImage(img, sx, sy, sw, sh, tx, ty, sw, sh)
                }
            }
        },
        
        log (msg) {
            this.logs.push(msg)
            this.$nextTick(() => {
            this.$refs.loglist.scrollTop = this.$refs.loglist.scrollHeight
        })
        },
        async fetchRiddle(npcId, tag) {
            const r = await fetch('https://gdroundlang-api.shreykumar-me.workers.dev/riddle', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({npc: npcId, tag})
            })
            if (!r.ok) throw new Error('riddle ' + r.status)
            return r.json()
        },
        getQuestion (character, prev) {
            const words = this.keywords[character.id]
            const word = words[Math.floor(Math.random() * words.length)]
            return this.fetchRiddle(character.id, word) // {question, answer}
        },
        confetti() {
            const colors = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93']
            for (let i = 0; i < 60; i++) {
                const p = document.createElement('div')
                p.style.cssText = 'position:fixed;top:0;pointer-events:none;z-index:9999;width:8px;height:12px;background:' + colors[i % colors.length] + ';left:' + (Math.random() * 100) + 'vw'
                document.body.appendChild(p)
                const drift = (Math.random() - 0.5) * 200
                p.animate([
                    { transform: 'translate(0,-20px) rotate(0deg)', opacity: 1 },
                    { transform: 'translate(' + drift + 'px,100vh) rotate(' + (Math.random() * 720) + 'deg)', opacity: 0.8 }
                ], { duration: 1500 + Math.random() * 1500, easing: 'ease-in' }).onfinish = () => p.remove()
            }
        },
        endDialog (npc) {
            const m = this.activeMsger
            m.isVisible = false
            m.isWritingAreaVisible = false
            m.CTAs = []
            m.text = null
            m.answer = ''
            m.correct = '' // empties the correct answer filling
            npc.cooldownUntil = Date.now() + 5000
        },
        startRiddle (hit, prev) {
            if (!this.started) return // returns if start is not toggled yet!
            const intros = hit.intro
            this.activeMsger.lines = intros[Math.floor(Math.random() * intros.length)]
            this.activeMsger.lineIndex = 0
            this.activeMsger.text = this.activeMsger.lines[0]
            this.activeMsger.isVisible = true

            
            this.activeMsger.CTAs = [
                { label: 'continue', action: () => {
                    const m = this.activeMsger
                    if (m.lineIndex < m.lines.length - 1) {
                        m.lineIndex++
                        m.text = m.lines[m.lineIndex]
                    }
                    if (m.lineIndex === m.lines.length - 1) {
                        m.CTAs = [
                            {
                                label: "let's go",
                                action: async () => {
                                    const m = this.activeMsger
                                    const riddle = await this.getQuestion(hit)
                                    m.text = riddle.question
                                    m.correct = riddle.answer
                                    m.answer= ''
                                    m.isWritingAreaVisible = true
                                    m.CTAs = [{
                                        label: 'Submit',
                                        action: async () => {
                                            if (!m.answer.trim()) return
                                            const typed = m.answer
                                            const question = m.text
                                            m.CTAs = []
                                            m.text = 'Hmm...'
                                            let ok
                                            try {
                                                const r = await fetch('https://gdroundlang-api.shreykumar-me.workers.dev/judge', {
                                                    method: 'POST',
                                                    headers: { 'Content-Type': 'application/json' },
                                                    body: JSON.stringify({ question, correct: m.correct, given: typed })
                                                })
                                                if (!r.ok) throw new Error('judge ' + r.status)
                                                ok = (await r.json()).correct === true
                                            } catch (e) {
                                                ok = typed.trim().toLowerCase() === m.correct.trim().toLowerCase()
                                            }
                                            this.log(ok ? 'passed' : 'failed')
                                            if (ok) this.score++ // increase score by 1
                                            if (ok) this.confetti() // then confetti
                                            m.isWritingAreaVisible = false
                                            m.text = ok ? 'Correct!' : 'Wrong!'
                                            m.CTAs = [{ label: 'leave', action: () => this.endDialog(hit) }]                         
                                        }
                                    }]
                                }
                            }
                        ]
                    }
                } }
            ]
        }
    }
}