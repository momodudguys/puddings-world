// EDIT ME: all of Pudding's dialogue and every personal message in the game lives here.
// Change, add or remove lines inside the quotes. No other file needs touching.

// ---- Pudding's lines. Keys are moods (happy, curious, sleepy, playful, excited, relaxed), places (paris, fireflies, comfort), weather (rain, night) and pet.
export const LINES: Record<string, string[]> = {
  happy: ['Boing! You came back!', 'I found a very important leaf. You may hold it.', 'Walking is just falling forward, carefully. I am very good at it.', 'Today feels like a good-smells day.'],
  curious: ['Do you smell flowers? I smell flowers.', 'What is that? Can we look at it? Please?', 'I have a theory about clouds. It involves pudding.'],
  sleepy: ['*yawn* Five more minutes. Maybe ten.', 'I am slowly turning into a blanket.', 'Sleepy... but I will stay up if you do.'],
  playful: ['Chase me! No wait, I will chase you!', 'Bet I can hop higher than you. Watch!', 'Hee! I almost caught that butterfly.'],
  excited: ['Wheee!', 'Again, again, again!', 'My cherry is wobbling from happiness!'],
  relaxed: ['This is a nice spot. Let us stay a while.', 'Everything feels slow and soft right now.', 'You are good company. Just so you know.'],
  rain: ['The rain sounds like tiny drums.', 'I made a leaf umbrella. It is very serious.', 'Splash is a fun word. Splash.'],
  night: ['The stars look like sprinkles tonight.', 'Shh. The fireflies are still working.'],
  paris: ['Is the tower sparkling just for us?', 'I would like one very small croissant.', 'The lamps look like warm little moons.'],
  fireflies: ['They are fast! But so are you.', 'Catch the glowy ones. I will cheer from here.'],
  comfort: ['This room smells like cocoa and old books.', 'The fire is humming. I think it likes us.'],
  pet: ['Mmmm. Do that again.', 'My cherry is happy now.', 'Hehe. Soft hands.'],
}

// ---- Notes you can find around the world and inside the Comfort House. title + text. Write your own!
export const NOTES: {title: string; text: string}[] = [
  {title: 'On the table', text: 'If today was heavy, you do not have to carry all of it at once. Set one thing down. Pudding will sit with you.'},
  {title: 'Under the rug', text: 'You are allowed to be proud of how far you have come, even if the road still looks long.'},
  {title: 'Between the books', text: 'Reminder: you are loved on your loud days and on your quiet ones. Both count.'},
  {title: 'On the windowsill', text: 'Rain is just the sky taking a break from being so far away. Stay in, stay warm.'},
]
// ---- The mailbox outside the Little Things House
export const MAIL = {title: 'A small letter', text: 'Hello you. This is the place for little things: notes, gifts and surprises. Edit src/content.ts to write your own.'}

// ---- LITTLE THINGS HOUSE ------------------------------------------------------------------------------------------------------------------------
// Letters on the writing desk (E cycles through them).
export const LETTERS: {title: string; text: string}[] = [
  {title: 'A letter for a quiet morning', text: 'Good morning. I hope the light is soft where you are, and that something small and good happens before lunch.'},
  {title: 'A letter for a long day', text: 'You do not have to finish everything. Finishing the next small thing is enough. I am proud of you for showing up.'},
  {title: 'A letter just because', text: 'No occasion. I just wanted you to find a letter waiting for you. That is all. That is everything.'},
]
// Framed pictures on the Wall of Memories. title = label, text = the memory.
export const MEMORIES: {title: string; text: string; color: string}[] = [
  {title: 'The first hello', text: 'Write the story of how it began here.', color: '#e8a0b0'}, {title: 'A favourite day', text: 'The one you would live again, exactly as it was.', color: '#f3c56b'},
  {title: 'Something we laughed about', text: 'The joke nobody else would understand.', color: '#7ab8ff'}, {title: 'A quiet moment', text: 'Nothing happened, and it was perfect.', color: '#a0e0a0'}, {title: 'What comes next', text: 'Room left on the wall for more.', color: '#c0a0ff'},
]
// Gift boxes in the Gift Room. Each opens to reveal its message.
export const GIFTS: {title: string; text: string; color: string}[] = [
  {title: 'Gift one', text: 'A coupon: one evening of your choice. Food, film, or nothing at all.', color: '#e8453a'}, {title: 'Gift two', text: 'A promise: I will always save you the last bite of the good thing.', color: '#4a8ad8'},
  {title: 'Gift three', text: 'A reason: you make ordinary days feel like they matter.', color: '#4aa05a'}, {title: 'Gift four', text: 'A memory to keep: the way you laugh when you try not to.', color: '#f3c56b'},
]
// Messages that float in the Message Room (E reads a random one).
export const MESSAGES: string[] = ['You are doing better than you think.', 'Someone is very glad you exist.', 'Drink some water. Be kind to yourself.', 'It is okay to rest.', 'Today counts, even if it was a small one.']
// The Surprise Chest (opens after every gift has been opened).
export const SURPRISE = {title: 'The Surprise', text: 'You opened every gift, so here is the last one: a big, long, warm hug whenever you want it. Edit this text in src/content.ts.'}
