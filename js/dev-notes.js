// The words of Developer Mode. Each note is about something on this page, and each says only what is true of it.
// {name} is filled with a number the page measured or counted itself.
export const TITLE = 'How this works';
export const SECTIONS = {
  home: { name: 'The sculpture', notes: [
    ['Two strands', 'The D and the P are two solid strands that really pass over and under each other. The P leans back in depth between the two places they cross. In the first model that lean followed the curve of the letter, which left faint streaks of shading on the arch. It is now one smooth, straight-ruled bend, and the streaks are gone.'],
    ['Baked light and live light', 'Light through a window is slow to work out, so Blender did it once and saved it as pictures: window light, room light and contact shade, each on its own. Your browser adds what changes while you look: reflections, highlights, the cube’s light and the air. Use “Light” to see one at a time.'],
    ['The reflection', 'An early version looked like water. It was drawn at half size and pushed around by noise. Now the sculpture is drawn a second time, upside down, with smooth edges, and it blurs more the higher the reflected point is. Polished stone does the same.'],
    ['One room, every screen', 'The page measures where its own words end, and the camera frames the sculpture in the space that is left. Tall screens get a different view, with the words above the sculpture instead of beside it.'],
    ['Keeping it quick', 'When nothing moves, nothing is drawn. The scene times itself before you see it, picks one of five quality levels, and lowers it only while you are not touching anything.'],
  ] },
  work: { name: 'Panorama', notes: [['One set of readings', 'The mountain in front of the display is a made-up set of readings: six app groups over six minutes, typed into one file. The mountain, the time under it, the list beside it and the chart in the case study are all drawn from that set, so they always agree. Nothing on your computer is read.'],
    ['A real screen in a drawn room', 'The dashboard is the app’s own screenshot, shown by the page itself so it stays sharp. The room around it is drawn in 3D on a clear layer over the top, with an opening where the screen is. That is how the mountain can stand in front of a picture that isn’t in the 3D scene at all.']] },
  'david-bot': { name: 'David Bot', notes: [['How it finds an answer', 'No AI answers here. Your words are trimmed to their stems and compared with {blocks} approved questions and answers. Each answer gets a score: 2 for a word found in its question, a half for a word found only in the answer itself. The question that shares the most words wins, and its answer is shown word for word. If two are too close, it asks which one you meant. The blocks light up by the same scores.']] },
  mods: { name: 'The machines', notes: [['Built for this page', 'These machines are original models that show what each mod does. They are not taken from the game. Choose a mod and its machine is built from simple parts in your browser.']] },
  about: { name: 'The computer', notes: [['Taken apart by numbers', 'Every part knows two places: where it sits in the case, and where it goes when the computer is open. Opening it moves each part along the straight line between them, the outer parts first. The models are original and show the kind of part, not an exact copy of the product.']] },
  contact: { name: 'The whole page', notes: [['What it is made of', 'HTML, CSS and JavaScript, with no framework and no template. Three.js draws the 3D. The room was modelled and lit in Blender. The typeface is Manrope. Made with Claude Code.'],
    ['The same room again', 'This is the opening’s room, not a second one. The picture is moved here and the camera walks round to the front. The 27 blocks that left the cube at the top come back and close into it.']] },
};
export const HONEST = 'Measured in your browser as you watch, and sent nowhere. Processor and graphics card times are for one picture. A lower level number means a finer picture.';
export const NOTIMER = 'Measured in your browser as you watch, and sent nowhere. This browser does not share the graphics card’s own time.';
export const STILL = 'This device is showing a finished picture instead of the live scene, so there is nothing to adjust here.';
