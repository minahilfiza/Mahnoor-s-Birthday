/* ============================================================
   EVERYTHING YOU MIGHT WANT TO CHANGE IS IN THIS FILE.
   Keep the quotes and commas as they are.
   ============================================================ */

/* ---------- 1. YOUR PERSONAL BIRTHDAY MESSAGE ----------
   One pair of quotes for each paragraph. English or Urdu both work.
   While it is empty, the letter does not appear on the site. */
const PERSONAL_MESSAGE = [
  // "Write your first paragraph here.",
  // "Write your second paragraph here."
];
const SIGNED_BY = "Fiza";

/* ---------- 2. POETRY ----------
   One pair of quotes for each line. "" leaves a gap between verses. */
const POEMS = {
  1: ["کوئی لاکھ اچھا سہی مگر کوئی تم سا کہاں"],
  2: ["کچھ لوگ یادوں میں مثلِ بہار ہوتے ہیں"],
  3: ["تجھ کو معلوم ہے کس درجہ عقیدت ہے مجھے", "اس کی ہر بات پہ آمین کی عادت ہے مجھے", "", "وہ میری دوست ہے اور دوست بھی اچھے والی", "کیسے اظہار کروں اسے محبت ہے مجھے"],
  4: ["بارشوں کا برسنا، نئی خوشیاں ہر بوند تیرے دل سے رنگ بکھیر دے"],
  5: ["ایک دوست ہے جو میرے دل کے بہت قریب ہے،", "اور وہ مجھے میری جان سے پیارا ہے۔", "", "اتنے غور سے کیا پڑھ رہی ہو؟", "وہ تم ہی تو ہو۔"],
  6: ["کندھے پہ رکھی گئی ہر چیز بھاری ہوتی ہے، سوائے دوست کے ہاتھ کے۔"],
  7: ["تیری دوستی کی تعریف زباں پہ آنے لگی،", "تجھ سے دوستی کر کے زندگی مسکرانے لگی۔"],
  8: ["یہ میری دوستی تھی یا میری اچھائی", "کہ میرے سانس سے تیرے لیے دعا آنے لگی۔"],
  9: ["تیری آنکھوں کی سہولت ہو میسر جس کو،", "وہ بھلا چاند ستاروں کو کہاں دیکھے گا؟"],
  10: ["روبرو ہو عشق و رُخسار تیرے جیسا،", "پھر کوئی در کے خساروں کو کہاں دیکھے گا؟"],
  11: ["ایک دوست کو چاہا ہے زندگی کی طرح۔"],
  12: ["تمہاری بات ذرا مختلف ہے اوروں سے،", "تیرے واسطے دعا سیدھا دل سے نکلتی ہے۔"],
  13: ["شرط لگی تھی خوشی کو ایک لفظ میں لکھنے کی،", "لو کتابیں ڈھونڈتے رہ گئے، میں نے تیرا نام لکھ دیا۔"]
};

/* ---------- 3. PHOTOS ----------
   To add one: put photo-19.jpg in assets/photos and add a line here.
   focus = the part that stays visible when a photo fills the screen
   (left-right %, top-bottom %). */
const PHOTOS = {
  "01": { caption: "Same rock, same view.",            focus: "72% 60%" },
  "02": { caption: "Black on black." },
  "03": { caption: "Standing right under the moon.",   focus: "45% 30%" },
  "04": { caption: "It already says it for me." },
  "05": { caption: "All that light behind us." },
  "06": { caption: "Under the painted roof." },
  "07": { caption: "Same roof, better angle." },
  "08": { caption: "Night drive." },
  "09": { caption: "Facing the sun." },
  "10": { caption: "Green everywhere." },
  "11": { caption: "Brown, head to toe." },
  "12": { caption: "Auditorium, spelled backwards." },
  "13": { caption: "Under the pink flowers." },
  "14": { caption: "Both in blue." },
  "15": { caption: "Mid-laugh." },
  "16": { caption: "Golden light, tilted camera." },
  "17": { caption: "Mint and lavender.",               focus: "45% 45%" },
  "18": { caption: "Report writing, officially." }
};

/* ---------- 4. OPENING AND QUESTIONS ---------- */
const OPENING = { line: "Some things only make sense when you know the context.", button: "Let's see" };

const QUESTIONS = [
  { dots: "................................",
    label: "Your answer",
    answers: ["NCSA"] },

  { question: "Which is our go-to place in Islamabad?",
    label: "Your answer",
    answers: ["Faisal Mosque", "Faisal Masjid", "Faisal", "Masjid", "فیصل مسجد"],
    smallTypos: true },

  { question: "That one line Fiza dedicated to you... Do you remember it?",
    label: "Write the whole line",
    answers: ["Anmol ہے وہ شخص جو آپ کو جانے نہ دے",
              "انمول ہے وہ شخص جو آپ کو جانے نہ دے",
              // so she can also type it in English letters on her phone
              "Anmol hai wo shakhs jo aap ko jane na de"],
    closeEnough: 0.72,          // 1 = must match exactly
    hint: { word: "Anmol", flower: "rose" } }
];
const TRIES_BEFORE_SKIP = 4;    // after this many wrong answers she can continue anyway

/* ---------- 5. THE JOURNAL (one entry = one page) ----------
   layout: "full" | "polaroid" | "pair" | "card" | "film" | "note" | "reveal"
   text:   "float" | "write" | "lines"  (how the poetry appears) */
const JOURNAL_INTRO = "Now, let's explore something...";

const JOURNAL = [
  { layout: "full",     photos: ["01"],             poem: 2,  text: "float" },
  { layout: "polaroid", photos: ["14"],             poem: 1,  text: "write", flower: "cosmos" },
  { layout: "pair",     photos: ["12", "16"],       poem: 12, text: "lines", flower: "sprig" },
  { layout: "card",     photos: ["13"],             poem: 3,  text: "lines", flower: "rose" },
  { layout: "full",     photos: ["17"],             poem: 4,  text: "float" },
  { layout: "film",     photos: ["02", "05", "10"], poem: 7,  text: "lines" },
  { layout: "note",     flower: "sprig",
    title: "Everything reminds me of you",
    list: ["Chai", "Poetry", "Travelling", "Photography", "Scarf", "Seeing someone studying", "Glasses", "Paintings", "Aesthetics", "Stuffed toys", "Beautiful clothes"],
    end: "and many more. Not only specific things." },
  { layout: "reveal",   photos: ["15"],             poem: 5 },
  // THE SHOULDER PHOTO: change "18" to its number when you add it
  { layout: "polaroid", photos: ["18"],             poem: 6,  text: "lines", flower: "fern" },
  { layout: "full",     photos: ["03"],             poem: 9,  text: "float" },
  { layout: "film",     photos: ["06", "08"],       poem: 8,  text: "lines" },
  { layout: "polaroid", photos: ["07"],             poem: 11, text: "write", flower: "sprig" },
  { layout: "pair",     photos: ["09", "11"],       poem: 10, text: "lines", flower: "fern" },
  { layout: "polaroid", photos: ["04"],             poem: 13, text: "lines", flower: "cosmos" }
];

/* ---------- 6. THE ENDING ---------- */
const ENDING = {
  before:  "One last thing...",
  wish:    "Make a wish.",
  button:  "I made my wish",
  title:   "HAPPY BIRTHDAY, MAHNOOR!",
  line:    "Some people make ordinary days feel special. You're one of those people.",
  photo:   "15",
  poems:   [1, 12, 7, 11, 13],      // these appear one after another
  collagePoems: [2, 6, 9],          // these sit between the photos
  replay:  "See it all again"
};

const SOUNDS = {
  correct:     "assets/sounds/chime.mp3",
  blow:        "assets/sounds/candle-blow.mp3",
  celebration: "assets/sounds/celebration.mp3"
};
