import { FILE, LETTER, PAGE, PICTURE, POST, VIDEO, type Address, type Saved, type Shape } from "./things";

/**
 * What can lie on the front page. Every one is real and was checked where it comes from (24 December 2026): the words
 * on a page, what a post says, how long a video is, how large a file is. The pictures are in the public domain.
 */

const page = (title: string, from: string, url: Address, line: string, what: string, address: string, words: string): Saved => ({ shape: "page", kind: "article", title, from, url, line, what, address, words, inDemo: false });
const video = (title: string, id: string, line: string, by: string, time: string): Saved => ({ shape: "video", kind: "video", title, from: "YouTube", url: `https://www.youtube.com/watch?v=${id}`, line, what: "A video · YouTube", by, time, inDemo: false });
const post = (title: string, by: string, path: string, when: string, line: string): Saved => ({ shape: "post", kind: "post", title, from: `${by} on X`, url: `https://x.com/${path}`, line, what: `A post · X, ${when.slice(-4)}`, by, handle: `@${path.split("/")[0]}`, when, inDemo: false });
const picture = (title: string, file: string, src: string, ratio: number, line: string, by: string): Saved => ({ shape: "picture", kind: "image", title, from: "Wikimedia Commons", url: `https://commons.wikimedia.org/wiki/File:${file}`, line, what: `A picture · ${by}`, src, ratio, inDemo: false });
const file = (title: string, from: string, url: Address, line: string, by: string): Saved => ({ shape: "file", kind: "article", title, from, url, line, what: `A PDF · ${by}`, inDemo: false });

/** A page and a video that go together, and Claude's words on why. The first is the pair in the demo (server/demo/index.ts). */
const PAIRS: { page: Saved; video: Saved; why: string }[] = [
  {
    page: PAGE,
    video: VIDEO,
    why: "Engelbart shows links between documents working, two decades before the web.",
  },
  {
    page: LETTER,
    video: video("Do You Love Me?", "fn3KWM1kuAw", "Robots dance to a song from 1962.", "Boston Dynamics, 2020", "2:55"),
    why: "Butler warned in 1863 that machines were gaining on us. Here they dance.",
  },
  {
    page: page("Sketch of the Analytical Engine", "Fourmilab", "https://www.fourmilab.ch/babbage/sketch.html", "Ada Lovelace explains a computer, a century before there was one.", "A page · Ada Lovelace, 1843", "fourmilab.ch/babbage/sketch.html", "The Analytical Engine weaves algebraical patterns just as the Jacquard-loom weaves flowers and leaves."),
    video: video("Daisy Bell", "41U78QP8nBk", "The first computer to sing.", "Bell Labs, 1961", "1:51"),
    why: "Lovelace wrote that an engine might compose music. A century later, one sings.",
  },
  {
    page: page("A Declaration of the Independence of Cyberspace", "EFF", "https://www.eff.org/cyberspace-independence", "One man, speaking for the internet, tells every government to leave it alone.", "A page · John Perry Barlow, 1996", "eff.org/cyberspace-independence", "Governments of the Industrial World, you weary giants of flesh and steel, I come from Cyberspace, the new home of Mind."),
    video: video("What is the Internet?", "UlJku_CSyNg", "Morning television tries to work out what the @ is for.", "Today Show, 1994", "1:27"),
    why: "In 1994 they ask what the internet is. Two years later it declares independence.",
  },
  {
    page: page("Frankenstein", "Project Gutenberg", "https://www.gutenberg.org/files/84/84-h/84-h.htm", "He makes something that lives, and then he runs.", "A page · Mary Shelley, 1818", "gutenberg.org/files/84/84-h/84-h.htm", "It was on a dreary night of November that I beheld the accomplishment of my toils."),
    video: video("Shakey the Robot", "7bsEN8mwUB8", "A robot that looks around the room and plans its own way through.", "SRI", "5:39"),
    why: "Both are about making something that acts by itself. Only Frankenstein runs from his.",
  },
  {
    page: page("The Story of Mel", "The Jargon File", "http://www.catb.org/jargon/html/story-of-mel.html", "A programmer whose code the next one didn’t dare touch.", "A page · Ed Nather, 1983", "catb.org/jargon/html/story-of-mel.html", "Real Programmers write in FORTRAN. Maybe they do now, in this decadent era …"),
    video: video("The Nanosecond", "9eyFDBPk4Yw", "A billionth of a second, as a piece of wire.", "Grace Hopper", "2:04"),
    why: "Hopper shows how short an instant is to a machine. Mel wrote his programs around it.",
  },
  {
    page: page("Conway’s Game of Life", "Wikipedia", "https://en.wikipedia.org/wiki/Conway%27s_Game_of_Life", "A few rules on a grid, and things start to live.", "A page · Wikipedia", "en.wikipedia.org/wiki/Conway's_Game_of_Life", "It is a zero-player game, meaning that its evolution is determined by its initial state, requiring no further input."),
    video: video("Life in life", "xP5-iIeKXE8", "The Game of Life, built out of the Game of Life.", "Phillip Bradbury", "1:30"),
    why: "The page explains the rules. The video uses them to build the same game again.",
  },
  {
    page: page("The Pale Blue Dot", "NASA", "https://science.nasa.gov/mission/voyager/voyager-1s-pale-blue-dot/", "Everyone you know, in less than a pixel.", "A page · NASA", "science.nasa.gov/mission/voyager/", "The Pale Blue Dot is a photograph of Earth taken Feb. 14, 1990, by NASA’s Voyager 1 …"),
    video: video("Powers of Ten", "0fKBhvDjuy0", "From a picnic to the edge of the universe, ten times further every ten seconds.", "Eames Office, 1977", "9:01"),
    why: "Both step back until Earth is almost nothing.",
  },
  {
    page: page("Apollo-11", "GitHub", "https://github.com/chrislgarry/Apollo-11", "The code that flew to the Moon, open for comments.", "A page · GitHub", "github.com/chrislgarry/Apollo-11", "Original Apollo 11 guidance computer (AGC) source code for Command Module (Comanche055) and Lunar Module (Luminary099)."),
    video: video("The Complete Descent", "xc1SzgGhMKc", "The last twenty minutes before the Moon.", "Apollo Flight Journal", "19:52"),
    why: "The code, and the landing it flew.",
  },
  {
    page: page("Augmenting Human Intellect", "Doug Engelbart Institute", "https://www.dougengelbart.org/content/view/138", "A plan for thinking better with a computer.", "A page · Douglas Engelbart, 1962", "dougengelbart.org/content/view/138", "By “augmenting human intellect” we mean increasing the capability of a man to approach a complex problem situation …"),
    video: VIDEO,
    why: "Engelbart wrote the plan in 1962. Six years later he shows it working.",
  },
];

const POSTS: Saved[] = [
  POST,
  post("Are you ready to celebrate? Well, get ready: We have ICE!!!!! …", "MarsPhoenix", "MarsPhoenix/status/839088619", "20 June 2008", "A robot finds water on Mars and posts about it."),
  post("I'm safely on the surface of Mars. GALE CRATER I AM IN YOU!!! #MSL", "Curiosity Rover", "MarsCuriosity/status/232348380431544320", "6 August 2012", "A car-sized robot, just landed."),
  post("We can neither confirm nor deny that this is our first tweet.", "CIA", "CIA/status/474971393852182528", "6 June 2014", "The CIA joins Twitter."),
  post("There's a plane in the Hudson. I'm on the ferry going to pick up the people. Crazy.", "Janis Krums", "jkrums/status/1121915133", "15 January 2009", "A passenger on a ferry breaks the news."),
  post("Everything happens so much", "Horse ebooks", "Horse_ebooks/status/218439593240956928", "28 June 2012", "An account everyone took for a spam bot."),
  post("This is for everyone #london2012 #oneweb #openingceremony …", "Tim Berners-Lee", "timberners_lee/status/228960085672599552", "27 July 2012", "The man who made the web, live from the Olympics."),
  post("Touchdown! My new address: 67P! #CometLanding", "Philae Lander", "Philae2014/status/532564514051735552", "12 November 2014", "The first landing on a comet."),
];

const PICTURES: Saved[] = [
  PICTURE,
  picture("ARPANET, March 1977", "Arpanet_logical_map,_march_1977.png", "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Arpanet_logical_map%2C_march_1977.png/500px-Arpanet_logical_map%2C_march_1977.png", 1.4, "The internet’s ancestor, when it still fitted on one page.", "1977"),
  picture("View from the Window at Le Gras", "View_from_the_Window_at_Le_Gras,_Joseph_Nic%C3%A9phore_Ni%C3%A9pce.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/View_from_the_Window_at_Le_Gras%2C_Joseph_Nic%C3%A9phore_Ni%C3%A9pce.jpg/500px-View_from_the_Window_at_Le_Gras%2C_Joseph_Nic%C3%A9phore_Ni%C3%A9pce.jpg", 1.44, "The oldest photograph from a camera that we still have.", "Nicéphore Niépce, about 1827"),
  picture("Earthrise", "NASA-Apollo8-Dec24-Earthrise.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/NASA-Apollo8-Dec24-Earthrise.jpg/500px-NASA-Apollo8-Dec24-Earthrise.jpg", 1.27, "They went to look at the Moon and photographed us.", "Bill Anders, 1968"),
  picture("The Horse in Motion", "The_Horse_in_Motion.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/The_Horse_in_Motion.jpg/500px-The_Horse_in_Motion.jpg", 1.61, "Does a galloping horse ever leave the ground? It does.", "Eadweard Muybridge, 1878"),
  picture("Boulevard du Temple", "Boulevard_du_Temple_by_Daguerre.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Boulevard_du_Temple_by_Daguerre.jpg/500px-Boulevard_du_Temple_by_Daguerre.jpg", 1.39, "The street was busy. Only someone who stood still shows up.", "Louis Daguerre, 1838"),
  picture("Diagram for Bernoulli numbers", "Diagram_for_the_computation_of_Bernoulli_numbers.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Diagram_for_the_computation_of_Bernoulli_numbers.jpg/500px-Diagram_for_the_computation_of_Bernoulli_numbers.jpg", 1.43, "Often called the first computer program.", "Ada Lovelace, 1843"),
  picture("First ARPANET log", "First-arpanet-imp-log.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/First-arpanet-imp-log.jpg/500px-First-arpanet-imp-log.jpg", 1.79, "The night one computer first logged in to another.", "1969"),
  picture("Programming ENIAC", "Two_women_operating_ENIAC_(full_resolution).jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Two_women_operating_ENIAC_%28full_resolution%29.jpg/500px-Two_women_operating_ENIAC_%28full_resolution%29.jpg", 1.46, "Two of its programmers get ENIAC ready to be shown.", "1946"),
  picture("The Wow! signal", "Wow_signal.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Wow_signal.jpg/500px-Wow_signal.jpg", 1.77, "A radio signal from space. Someone wrote “Wow!” beside it.", "1977"),
  picture("First flight", "Wright_First_Flight_1903Dec17_(full_restore_115).jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Wright_First_Flight_1903Dec17_%28full_restore_115%29.jpg/500px-Wright_First_Flight_1903Dec17_%28full_restore_115%29.jpg", 1.38, "The first powered flight, just off the ground.", "1903"),
  picture("Cells of a chick’s cerebellum", "CajalCerebellum.jpg", "https://upload.wikimedia.org/wikipedia/commons/6/6f/CajalCerebellum.jpg", 1.71, "Brain cells, drawn by hand.", "Santiago Ramón y Cajal"),
  picture("Bootprint", "Apollo_11_bootprint.jpg", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Apollo_11_bootprint.jpg/500px-Apollo_11_bootprint.jpg", 1.27, "An hour into the first walk on the Moon.", "Buzz Aldrin, 1969"),
];

const FILES: Saved[] = [
  FILE,
  file("bitcoin.pdf", "184 KB", "https://bitcoin.org/bitcoin.pdf", "Nine pages by someone nobody has found.", "Satoshi Nakamoto, 2008"),
  file("entropy.pdf", "366 KB", "https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf", "The paper that made information something you can measure.", "Claude Shannon, 1948"),
  file("Turing_Paper_1936.pdf", "2.2 MB", "https://www.cs.virginia.edu/~robins/Turing_Paper_1936.pdf", "A machine that can run any program, imagined on paper.", "Alan Turing, 1936"),
  file("EWD1036.PDF", "918 KB", "https://www.cs.utexas.edu/~EWD/ewd10xx/EWD1036.PDF", "“On the cruelty of really teaching computing science.”", "Edsger Dijkstra, 1988"),
  file("1706.03762.pdf", "2.2 MB", "https://arxiv.org/pdf/1706.03762", "“Attention Is All You Need”: what Claude and the others grew out of.", "Google, 2017"),
];

/** One of each shape. */
export type Hand = Record<Shape, Saved> & { why: string };

const any = <T,>(from: T[], not: (one: T) => boolean): T => {
  const rest = from.filter((one) => !not(one));
  return rest[Math.floor(Math.random() * rest.length)];
};

/** Five at random, all of them other than the last five. */
export function deal(last?: Hand): Hand {
  return {
    ...any(PAIRS, (p) => p.page === last?.page || p.video === last?.video),
    post: any(POSTS, (p) => p === last?.post),
    picture: any(PICTURES, (p) => p === last?.picture),
    file: any(FILES, (f) => f === last?.file),
  };
}
