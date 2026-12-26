# Two Hearts

## Put it online (Render.com)
1. Create a GitHub repository and upload `index.html`, `server.js` and `package.json` to its top level.
2. On render.com choose New > Web Service and connect that repository.
3. Runtime: Node. Build command: `npm install`. Start command: `npm start`.
4. Open the https address Render gives you on both phones. One creates a room, the other enters the code.

A free instance may sleep when idle, so the first load can be slow. Rooms live in memory and are lost if the server restarts.

## Run on a computer
`npm install && npm start`, then open http://localhost:3000.

## Roadmap
1. Test on two phones and tune controls and camera (sensitivity setting, wall avoidance).
2. Saved progress (database), collectibles, checkpoints screen, tutorial.
3. Better character models (glTF) and animation, recorded music and sound, volume sliders.
4. Toy Factory, Cloud Kingdom, Underwater Kingdom, Forgotten Castle, each as its own level file.
