/* Slugonomics site settings.
   Leave a value empty ("") to keep that feature switched off.
   Setup steps: see SETUP-RESULTS.md */
window.SLUGO_CONFIG = {
  // Firebase project (Project settings → General → Your apps → Web app)
  firebaseApiKey: "",      // e.g. "AIzaSy..."
  firebaseProjectId: "",   // e.g. "slugonomics-1234"

  // GoatCounter site code for privacy-friendly page counts (no cookies)
  // e.g. "slugonomics" if your dashboard is slugonomics.goatcounter.com
  goatcounterCode: "",

  // Contact email shown on the Privacy Policy and Terms (for questions and
  // deletion requests). Use a project inbox, not a personal one, e.g.
  // "slugonomics.help@gmail.com". Empty = the LinkedIn link is shown instead.
  contactEmail: "slugonomics@gmail.com",

  // On Hold live characters (AI). Empty = scripted characters, nothing sent.
  // After deploying workers/on-hold (see its README), paste its address, e.g.
  // "https://on-hold.your-name.workers.dev". Update the Privacy Policy first, and add
  // that exact address to connect-src in on-hold.html's Content-Security-Policy.
  onHoldEndpoint: ""
};
