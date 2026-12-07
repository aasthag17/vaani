// Languages grouped as on the showcase. `rate` is the illustrative per-minute price multiplier for Engine 1.
export const LANGUAGES = {
  "Indian languages": ["Hindi","Hinglish","English (India)","Bengali","Tamil","Telugu","Marathi","Gujarati","Kannada","Malayalam","Punjabi","Odia","Assamese","Urdu","Nepali"],
  "European & English": ["English","Spanish","French","German","Italian","Portuguese","Dutch","Polish","Russian","Ukrainian","Turkish","Swedish","Greek","Romanian","Czech"],
  "Arabic & Middle East": ["Arabic (Modern Standard)","Arabic (Egyptian)","Arabic (Gulf)","Arabic (Levantine)","Persian (Farsi)","Hebrew"],
  "East & Southeast Asian": ["Japanese","Korean","Thai","Vietnamese","Indonesian","Malay","Filipino"],
  "Chinese": ["Mandarin Chinese","Cantonese"]
};
// Illustrative figures only (showcase): typical accuracy and $/min per engine.
export const ENGINES = [
  { id: 1, name: "Engine 1", tag: "Highest accuracy", accuracy: 0.94, price: 0.04, blurb: "Best result. Ideal for final transcripts." },
  { id: 2, name: "Engine 2", tag: "Balanced",         accuracy: 0.91, price: 0.03, blurb: "Great accuracy at a friendlier price." },
  { id: 3, name: "Engine 3", tag: "Fast & economical", accuracy: 0.84, price: 0.02, blurb: "Quick drafts and clear audio." }
];
export const HUMAN_CHECK_PER_MIN = 0.75;
export const SAMPLE = [
  "Hello everyone, and welcome to today’s meeting.",
  "Today we will review the progress we made last month.",
  "Please keep your questions for the end of the session.",
  "Thank you all, let’s get started."
];
