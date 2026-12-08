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
