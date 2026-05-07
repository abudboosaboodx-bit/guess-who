import { Celebrity } from "../types";

export const CELEBRITIES: Celebrity[] = [
  {
    id: "mf",
    name: "Morgan Freeman",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Morgan_Freeman_at_The_Great_Lego_Race_premiere.jpg/440px-Morgan_Freeman_at_The_Great_Lego_Race_premiere.jpg",
    traits: { gender: "male", hair: "grey", industry: "acting", hasGlasses: false, hasFacialHair: true, hasAwards: true, era: "classic" }
  },
  {
    id: "ts",
    name: "Taylor Swift",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Taylor_Swift_at_the_2023_MTV_Video_Music_Awards_4.png/440px-Taylor_Swift_at_the_2023_MTV_Video_Music_Awards_4.png",
    traits: { gender: "female", hair: "blonde", industry: "music", hasGlasses: false, hasFacialHair: false, hasAwards: true, era: "modern" }
  },
  {
    id: "tc",
    name: "Tom Cruise",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Tom_Cruise_by_Gage_Skidmore_2.jpg/440px-Tom_Cruise_by_Gage_Skidmore_2.jpg",
    traits: { gender: "male", hair: "brown", industry: "acting", hasGlasses: false, hasFacialHair: false, hasAwards: true, era: "classic" }
  },
  {
    id: "zd",
    name: "Zendaya",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Zendaya_at_the_2019_Spider-Man_Far_From_Home_premiere_01.jpg/440px-Zendaya_at_the_2019_Spider-Man_Far_From_Home_premiere_01.jpg",
    traits: { gender: "female", hair: "brown", industry: "acting", hasGlasses: false, hasFacialHair: false, hasAwards: true, era: "modern" }
  },
  {
    id: "rdj",
    name: "Robert Downey Jr.",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Robert_Downey_Jr_2014_Comic_Con_%28cropped%29.jpg/440px-Robert_Downey_Jr_2014_Comic_Con_%28cropped%29.jpg",
    traits: { gender: "male", hair: "brown", industry: "acting", hasGlasses: true, hasFacialHair: true, hasAwards: true, era: "modern" }
  },
  {
    id: "ja",
    name: "Jennifer Aniston",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/JenniferAnistonHWoFFeb2012.jpg/440px-JenniferAnistonHWoFFeb2012.jpg",
    traits: { gender: "female", hair: "blonde", industry: "acting", hasGlasses: false, hasFacialHair: false, hasAwards: true, era: "classic" }
  },
  {
    id: "bp",
    name: "Brad Pitt",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Brad_Pitt_2019_by_Glenn_Francis.jpg/440px-Brad_Pitt_2019_by_Glenn_Francis.jpg",
    traits: { gender: "male", hair: "blonde", industry: "acting", hasGlasses: false, hasFacialHair: true, hasAwards: true, era: "classic" }
  },
  {
    id: "sj",
    name: "Scarlett Johansson",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Scarlett_Johansson_by_Gage_Skidmore_2_%28cropped%29.jpg/440px-Scarlett_Johansson_by_Gage_Skidmore_2_%28cropped%29.jpg",
    traits: { gender: "female", hair: "blonde", industry: "acting", hasGlasses: false, hasFacialHair: false, hasAwards: true, era: "modern" }
  },
  {
    id: "ws",
    name: "Will Smith",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Will_Smith_2011.jpg/440px-Will_Smith_2011.jpg",
    traits: { gender: "male", hair: "black", industry: "acting", hasGlasses: false, hasFacialHair: true, hasAwards: true, era: "classic" }
  },
  {
    id: "ms",
    name: "Meryl Streep",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Meryl_Streep_by_Jack_Mitchell.jpg/440px-Meryl_Streep_by_Jack_Mitchell.jpg",
    traits: { gender: "female", hair: "grey", industry: "acting", hasGlasses: true, hasFacialHair: false, hasAwards: true, era: "classic" }
  },
  {
    id: "ldc",
    name: "Leonardo DiCaprio",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Leonardo_DiCaprio_2014.jpg/440px-Leonardo_DiCaprio_2014.jpg",
    traits: { gender: "male", hair: "brown", industry: "acting", hasGlasses: false, hasFacialHair: true, hasAwards: true, era: "classic" }
  },
  {
    id: "aj",
    name: "Angelina Jolie",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Angelina_Jolie_2_2014.jpg/440px-Angelina_Jolie_2_2014.jpg",
    traits: { gender: "female", hair: "brown", industry: "acting", hasGlasses: false, hasFacialHair: false, hasAwards: true, era: "classic" }
  },
  {
    id: "dj",
    name: "Dwayne Johnson",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Dwayne_Johnson_2014_%28cropped%29.jpg/440px-Dwayne_Johnson_2014_%28cropped%29.jpg",
    traits: { gender: "male", hair: "bald", industry: "acting", hasGlasses: false, hasFacialHair: false, hasAwards: false, era: "modern" }
  },
  {
    id: "ew",
    name: "Emma Watson",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Emma_Watson_2013.jpg/440px-Emma_Watson_2013.jpg",
    traits: { gender: "female", hair: "brown", industry: "acting", hasGlasses: false, hasFacialHair: false, hasAwards: false, era: "modern" }
  },
  {
    id: "em",
    name: "Elon Musk",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Elon_Musk_Royal_Society.jpg/440px-Elon_Musk_Royal_Society.jpg",
    traits: { gender: "male", hair: "brown", industry: "tech", hasGlasses: false, hasFacialHair: false, hasAwards: false, era: "modern" }
  },
  {
    id: "rh",
    name: "Rihanna",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Rihanna_Fenty_2018.png/440px-Rihanna_Fenty_2018.png",
    traits: { gender: "female", hair: "black", industry: "music", hasGlasses: false, hasFacialHair: false, hasAwards: true, era: "modern" }
  },
  {
    id: "cr",
    name: "Cristiano Ronaldo",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Cristiano_Ronaldo_2018.jpg/440px-Cristiano_Ronaldo_2018.jpg",
    traits: { gender: "male", hair: "black", industry: "sports", hasGlasses: false, hasFacialHair: false, hasAwards: true, era: "modern" }
  },
  {
    id: "sw",
    name: "Serena Williams",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Serena_Williams_at_the_2013_US_Open_04.jpg/440px-Serena_Williams_at_the_2013_US_Open_04.jpg",
    traits: { gender: "female", hair: "black", industry: "sports", hasGlasses: false, hasFacialHair: false, hasAwards: true, era: "modern" }
  },
  {
    id: "jb",
    name: "Justin Bieber",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/Justin_Bieber_in_2015.jpg/440px-Justin_Bieber_in_2015.jpg",
    traits: { gender: "male", hair: "blonde", industry: "music", hasGlasses: false, hasFacialHair: true, hasAwards: true, era: "modern" }
  },
  {
    id: "be",
    name: "Billie Eilish",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Billie_Eilish_2019_by_Glenn_Francis.jpg/440px-Billie_Eilish_2019_by_Glenn_Francis.jpg",
    traits: { gender: "female", hair: "black", industry: "music", hasGlasses: false, hasFacialHair: false, hasAwards: true, era: "modern" }
  },
  {
    id: "lj",
    name: "LeBron James",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/LeBron_James_v_Grizzlies.jpg/440px-LeBron_James_v_Grizzlies.jpg",
    traits: { gender: "male", hair: "black", industry: "sports", hasGlasses: false, hasFacialHair: true, hasAwards: true, era: "modern" }
  },
  {
    id: "by",
    name: "Beyoncé",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Beyoncé_at_The_Lion_King_European_Premiere_2019.png/440px-Beyoncé_at_The_Lion_King_European_Premiere_2019.png",
    traits: { gender: "female", hair: "brown", industry: "music", hasGlasses: false, hasFacialHair: false, hasAwards: true, era: "modern" }
  },
  {
    id: "ag",
    name: "Ariana Grande",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Ariana_Grande_at_the_2020_Grammy_Awards.png/440px-Ariana_Grande_at_the_2020_Grammy_Awards.png",
    traits: { gender: "female", hair: "brown", industry: "music", hasGlasses: false, hasFacialHair: false, hasAwards: true, era: "modern" }
  },
  {
    id: "bc",
    name: "Benedict Cumberbatch",
    imageUrl: "https://images.weserv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Benedict_Cumberbatch_by_Gage_Skidmore.jpg/440px-Benedict_Cumberbatch_by_Gage_Skidmore.jpg",
    traits: { gender: "male", hair: "brown", industry: "acting", hasGlasses: false, hasFacialHair: false, hasAwards: true, era: "modern" }
  }
];
