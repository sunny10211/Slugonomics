/* On Hold · the six calls
   Each call: a character, the player's file, the character's hidden rulebook
   (moves, thresholds, lines) and the debrief. People, companies and amounts
   are made up. Facts in "facts" are real and sourced (see "asof").
   To add a call: copy one block, change the words, keep the shape. */
(function () {
  "use strict";
  var any = /(anything you can do|is there (any|a) way|can you (help|do something))/;

  var CALLS = [
  /* ------------------------------------------------------------ 1 */
  {
    id: "landlord", n: 1, title: "The late fee", tagline: "Your rent was a few days late. Now there's a late fee.",
    max: 75, unit: "", stakeLabel: "{fee} fee",
    char: { name: "Dana Reyes", first: "Dana", role: "Property manager", org: "Westside Rentals", blurb: "Fair, very busy, hates being yelled at.",
      look: { skin: "#C68A63", hair: "#2B1D16", style: "bun", shirt: "#1E5A7A", bg: ["#2B5D4E", "#1E5A7A"] } },
    headline: "Talk your way out of a <em>{fee} late fee.</em>",
    lead: "Your financial aid came in late, so your rent did too. Now there's a {fee} fee on your account. Call the property manager and get it waived.",
    stamp: "FEE: $75",
    file: [
      { cls: "lease", h: ["Your lease · §4 Rent", "Westside Rentals"], html: "<p>Your share of rent is <b>{rent}</b>, due on the 1st. If rent arrives <mark>after the 5th, a {fee} late fee</mark> is added to the account.</p>" },
      { cls: "bank", h: ["Your checking · {monthLong}", "··{last4}"], rows: [["{mon} 1 · Balance", "{bal1}"], ["{mon} 6 · Late fee posted to your rent account", "{feeC}", "fee"], ["{mon} {aidDay} · UCSC aid disbursement", "+{aidAmt}", "in"], ["{mon} {payDay} · Westside Rentals · rent", "−{rentC}"]] }
    ],
    record: "{months} months, never late.",
    goal: "Get your <em>{fee} late fee</em> waived without burning the relationship.",
    patience: 60, decay: 4, maxTurns: 14, needFull: 4, needPartial: 2, levMax: 6,
    moves: {
      identify: { re: /\b(my name is|my name's|(this is|it'?s|i'?m) [a-z]+,? (from|in|at) |\bin (unit |apt\.? |apartment )?#?\d{1,4}[a-z]?\b|i'?m [a-z]+,? (from|in) (unit|apt|apartment)|unit\s?#?\s?\w|apt\.?\s?#?\s?\w|apartment\s?#?\s?\d)/, pat: 4, ev: "You said who you are. Patience +4", ack: ["Okay, give me a second to pull up your account.", "Got it. I'm pulling up your account."] },
      record: { re: /(on time|never (been |paid )?late|never missed|always (pay|paid)|every month|\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|all|several|many) (straight )?months|whole year|all year|first time|good (tenant|record|history)|clean record|track record|not late before|never had a late)/, pts: 2, pat: 10, ev: "You named your track record. Case +2, patience +10", ack: ["Looking at your history… yeah, {months} months on time until now. That's a good record."] },
      reason: { re: /(financial aid|\baid\b|disburs|fafsa|\bgrant\b|scholarship|paycheck|got paid late|payroll|\bschool\b|ucsc|student loan|\bloan\b|refund came)/, pts: 1, pat: 6, ev: "You gave a real reason. Case +1", ack: ["Late aid, huh. You're not the first student who's told me that this month."] },
      paid: { re: /(already paid|i paid(?! on time)|i'?ve paid(?! on time)|paid (the|my|it|rent|in full|on the(?! dot)|that)|it'?s paid|(rent|it)'s (been )?paid|(rent|it) (is|was|has been) paid|pay (it |the rent |rent )?(today|now|right now|right away|immediately)|can pay|sent (the |my |it)|went through|payment (posted|went|cleared))/, pts: 2, pat: 4, ev: "The rent is paid. Case +2", ack: ["I see the rent posted on the {payDayTh}. Thanks for getting it in."] },
      prevent: { re: /(auto ?-?pay|won'?t happen again|not happen again|reminder|calendar|from now on|going forward|in the future|next time|budget|set (it |that )?up)/, pts: 1, pat: 6, ev: "You showed it won't happen again. Case +1", ack: ["Autopay or a reminder would definitely help."] }
    },
    askRe: /(waive|wave (it|the)|remove|drop (the|it)|take (it|that|this|the( late)? fees?) ?off|forgive|exception|one[- ]time|courtesy|cancel (the|it)|reverse|refund (the fee|it)|get rid of|let (it|this) (go|slide)|reduce|lower (it|the)|discount|cut (it|the)|anything you can do|is there (any|a) way|can you (help|do something))/,
    refuseRe: /(won'?t pay|not paying|refuse to pay|i'?m not (going to |gonna )?pay)/,
    refuseEv: "Refusing to pay puts your rental history at risk. Patience −18",
    followUp: { move: "paid", after: ["record", "reason"], q: "Has the rent itself been paid?", answer: "yes" },
    outcomes: {
      full: { won: 75, ev: "Fee waived. +{fee}", line: "…Okay. With your record, I can waive it this once. I'm taking the {fee} off now.", title: "Fee waived." },
      partial: { won: 35, ev: "Fee cut to {cut}. +{cutWon}", offer: "I can't take the whole thing off. I could bring it down to {cut}, though. Would that work?", again: "{cut} is the best I can do, unless there's something I'm missing.", accept: "Okay. I've lowered it to {cut}.", title: "Fee cut to {cut}." },
      none: { title: "The fee stands." },
      low: ["The late fee is in your lease, section 4. Is there a reason I should make an exception?", "I hear you, but you haven't given me a reason yet."]
    },
    bonus: [{ key: "confirm", label: "Got it in writing", re: /(in writing|writing|e-?mail|written|confirm|confirmation|receipt|portal|a record of|for my records)/, ev: "In writing. Now it's on the record.", ok: "Sure. I'll email you a confirmation today.", early: "There's nothing to confirm yet. What are you asking me for?" }],
    lines: {
      open: "Westside Rentals, this is Dana.",
      who: "Hi. Who am I speaking with, and which unit?",
      nudgeStrong: ["So what are you asking me for?", "Okay. And what would you like me to do?"],
      nudgeWeak: ["Okay. What can I do for you?", "Mm-hm. What's the question?"],
      already: "It's already off your account. Anything else?",
      thanksAfter: "You're welcome. Take care.", thanksBefore: "Sure. So what can I do for you?", anything: "Anything else I can help with?",
      confused: ["Sorry, I'm not following. What can I help you with?", "I've got a few calls waiting. What do you need?", "Can you tell me what you're calling about?"],
      hostile: ["Okay, I need you not to talk to me like that.", "I'm going to end the call here. You can email the office."],
      threat: "If you want to take it to a lawyer, that's your right. But then there's not much I can do for you on the phone.",
      refuse: "If it isn't paid, it stays on your balance and can show up in your rental history. I'd rather work this out with you.",
      timeout: "I'm sorry, I have to take another call. The fee stays on the account for now.",
      byeGood: "Have a good one!", byeFlat: "Okay. Bye."
    },
    hints: { before: ["identify", "record", "reason", "paid", "ask"], offered: ["prevent", "record", "reason", "paid"], after: ["confirm", "thanks"] },
    coach: {
      identify: "Start like a real call: say who you are, which unit, and why you're calling.",
      record: "Your best card is your record. Dana can see it, but she won't bring it up for you.",
      reason: "Explain why it was late in one sentence. A real reason beats a long apology.",
      paid: "Dana will want to know the rent itself is paid. It posted on the {payDayTh}. Say so.",
      ask: "Dana can't give you what you don't ask for. Ask her directly to waive the fee.",
      prevent: "{cut} is on the table. Show it won't happen again, then ask once more for the whole fee.",
      confirm: "Lock it in: ask for the waiver in writing.",
      thanks: "Close well. People remember how a call ended.",
      done: "You've done everything that matters. Say thanks and hang up while you're ahead."
    },
    debrief: {
      rule: "<b>Westside Rentals policy:</b> the manager can waive <b>one late fee a year</b> for a tenant with a clean record, if the rent is paid. With a weaker case, she can cut it to {cut}. She won't offer either one. <b>You have to ask.</b>",
      labels: {
        identify: ["Said who you are", "Opening with your name and unit makes you a person, not a complaint."],
        record: ["Named your track record", "{months} on-time months was your strongest card."],
        reason: ["Gave a real reason", "One clear sentence about the late aid explains it without excuses."],
        paid: ["Showed the rent is paid", "Managers waive fees for tenants who've already made it right."],
        ask: ["Asked for the waiver", "Dana couldn't offer it. You had to ask, out loud."],
        prevent: ["Showed it won't happen again", "Autopay or a reminder makes saying yes easy."],
        confirm: ["Got it in writing", "An email protects you if the fee shows up again."],
        thanks: ["Closed with thanks", "You'll need Dana again. End on a good note."]
      },
      script: ["“Hi, this is [name] in unit [#]. I'm calling about the {fee} late fee on my account.”", "“I've paid on time every month for [{months} months]. This month my financial aid came in late, on the {aidDayTh}, and I paid the rent {payWhen}.”", "“Would you be willing to waive the fee as a one-time courtesy? I've set up a reminder so it won't happen again.”", "“Thank you. Could you send me an email confirming it's been removed?”"],
      facts: [
        "<b>Asking is free.</b> A fee in your lease is real, but most managers can waive one. Polite, specific requests from tenants with a good record work best.",
        "<b>California limits late fees.</b> A late fee has to be a reasonable estimate of what late rent actually costs the landlord. A fee so high it's really a penalty isn't valid.",
        "<b>Grace periods are common.</b> Many leases waive the fee if rent is paid by about the 5th. Check yours before you call."
      ],
      asof: "California rules as of December 2026, from the <a href=\"https://dre.ca.gov/publications/ResourceGuidebook/gb08_living.html\" rel=\"noopener\">California Department of Real Estate tenant guide</a>. Education, not legal advice.",
      help: [
        ["Tenant Sanctuary", "https://www.tenantsanctuary.org/", "Tenant counselors and a staff attorney help you understand your rights. (831) 200-0740"],
        ["UCSC Community Rentals: Renters Workshop", "https://communityrentals.ucsc.edu/renters-workshop/index.html", "A free online workshop on leases, fees and your rights as a renter."],
        ["Slug Support", "https://deanofstudents.ucsc.edu/slug-support/program/contact.html", "If rent is a crisis, not just a fee, they'll connect you with emergency help."]
      ]
    }
  },

  /* ------------------------------------------------------------ 2 */
  {
    id: "bank", n: 2, title: "The overdraft", tagline: "A subscription renewed before payday. Two overdraft fees.",
    max: 70, unit: "", stakeLabel: "{od2} in fees",
    char: { name: "Priya Shah", first: "Priya", role: "Customer care", org: "Bayline Bank", blurb: "Warm, by the book, can bend the book a little.",
      look: { skin: "#A86F4C", hair: "#1A1311", style: "long", shirt: "#A4432A", headset: true, bg: ["#5A3A2E", "#A4432A"] } },
    headline: "Get back the <em>{od2}</em> your bank charged you.",
    lead: "Your {subName} subscription renewed {subWhen} before payday. Your balance dipped under zero, and then {smallWhat} did too. That's two {od} overdraft fees. Call the bank.",
    stamp: "FEES: $70",
    file: [
      { cls: "bank", h: ["Bayline checking · {monthLong}", "··{last4}"], rows: [["{mon} {d1} · Balance", "{bal}"], ["{mon} {d1} · {subName} renewal", "−{subAmt}"], ["{mon} {d1} · Overdraft fee", "−{odC}", "fee"], ["{mon} {d2} · {smallName}", "−{smallAmt}"], ["{mon} {d2} · Overdraft fee", "−{odC}", "fee"], ["{mon} {d3} · Paycheck", "+{pay}", "in"]] },
      { cls: "lease", h: ["Your account", "Bayline Bank"], html: "<p>Open since <b>{since}</b>. <b>Never overdrawn before.</b> Debit card overdraft coverage: <mark>ON</mark> (you said yes when you opened the account).</p>" }
    ],
    record: "{yearsW}, first overdraft ever.",
    goal: "Get your <em>{od2} in overdraft fees</em> refunded.",
    patience: 64, decay: 4, maxTurns: 14, needFull: 4, needPartial: 2, levMax: 6,
    moves: {
      identify: { re: /\b(my name is|my name's|this is [a-z]+\b(?! (ridiculous|crazy|unfair|insane))|last (four|4)|ending in|account (number|ending)|\b\d{4}\b)/, pat: 4, ev: "You verified who you are. Patience +4", ack: ["Thank you. I've got your account up.", "Thanks, I see your account."] },
      record: { re: /(first time|first overdraft|never (been )?overdr|never had (an )?overdraft|never (gone|went|been) (negative|under|below|in the red)|\b(\d|one|two|three|four|five) years?|since 20\d\d|good standing|long ?time customer|loyal|always (kept|keep|have)|never happened)/, pts: 2, pat: 8, ev: "You named your clean history. Case +2", ack: ["I see you've been with us {yearsW}, and this is your first overdraft."] },
      reason: { re: /(paycheck|payday|got paid|\baid\b|didn'?t realize|did not realize|charge came (early|through)|subscription|renew|textbook|stream|music|gym|app|timing|thought i had|forgot)/, pts: 1, pat: 4, ev: "You explained what happened. Case +1", ack: ["Ah, the {subName} renewal hit before payday. That happens a lot."] },
      paid: { re: /(deposit|positive|back (above|over|in the black|up)|balance is (fine|good|positive|back)|brought it back|paycheck (came|cleared|hit)|got paid (on|friday|the)|it'?s covered|paid it back|money in)/, pts: 1, pat: 4, ev: "You're back in the positive. Case +1", ack: ["I see your paycheck on the {d3Th}. You're back in the positive."] },
      prevent: { re: /(turn (it |that |overdraft )?off|opt (me )?out|remove (the )?overdraft|cancel (the )?overdraft|don'?t want (overdraft|it|that)|no (more )?overdraft|declin|low[- ]balance|alerts?\b|notification)/, pts: 2, pat: 6, ev: "You turned off overdraft coverage. Case +2", ack: ["Done. I've turned off overdraft coverage on your debit card. Debit card purchases and ATM withdrawals that would overdraw will just be declined now, with no fee."] }
    },
    askRe: /(refund|reverse|waive|remove (the |those |these )?(fee|fees|charge)|take (them|those|the fees|it) off|credit (it )?back|courtesy|money back|drop (the|those)|forgive|anything you can do|is there (any|a) way|can you (help|do something))/,
    followUp: { move: "prevent", after: ["record", "reason", "paid"], q: "Do you want to keep overdraft coverage on your debit card?", answer: "no" },
    outcomes: {
      full: { won: 70, ev: "Both fees refunded. +{od2}", line: "Okay. Since it's your first overdraft and coverage is off now, I'm refunding both fees. That's {od2} back in your account in one to two business days.", title: "Both fees refunded." },
      partial: { won: 35, ev: "One fee refunded. +{od}", offer: "I can refund one of the fees as a courtesy. That's {od} back. Would you like me to do that?", again: "One fee is what I can do right now, unless something changes on the account.", accept: "Done. {od} is going back into your account.", title: "One fee refunded." },
      none: { title: "The fees stand." },
      low: ["Those fees follow your account agreement. Is there a reason you think they should be refunded?", "I understand, but I'd need a reason to make an exception."]
    },
    bonus: [{ key: "confirm", label: "Got a reference number", re: /(confirmation|reference|case number|ticket|in writing|e-?mail|show (up )?on (my )?statement|record of)/, ev: "Reference number saved.", ok: "Your reference number is BB-{ref}. It'll also show on your statement as a fee reversal.", early: "I don't have anything to give you a number for yet." }],
    lines: {
      open: "Thank you for calling Bayline Bank, this is Priya. How can I help you today?",
      who: "I can help with that. Can I get your name and the last four digits of your account?",
      nudgeStrong: ["Okay. What would you like me to do?", "So how can I help with that?"],
      nudgeWeak: ["Okay. What can I help you with today?", "Mm-hm. And what are you calling about?"],
      already: "Both fees are already refunded. Anything else?",
      thanksAfter: "You're welcome. Have a great day.", thanksBefore: "Of course. What can I do for you?", anything: "Is there anything else I can help with today?",
      confused: ["I'm sorry, I didn't catch that. What can I help you with?", "Could you tell me a little more about what's going on?"],
      hostile: ["I understand you're frustrated. I'm asking you to keep it respectful.", "I'm going to end the call now. You're welcome to call back."],
      threat: "You're welcome to file a complaint, and I can give you that information. But let me see what I can do first.",
      timeout: "I'm sorry, I need to wrap up this call. You can always call back.",
      byeGood: "Have a great day!", byeFlat: "Thanks for calling Bayline. Bye."
    },
    hints: { before: ["identify", "record", "reason", "paid", "ask"], offered: ["prevent", "record", "paid"], after: ["confirm", "thanks"] },
    coach: {
      identify: "Banks verify you first. Give your name and the last four of the account.",
      record: "Two years with no overdrafts is your best card. Say it.",
      reason: "Say what happened in one sentence: the subscription renewed before payday.",
      paid: "Tell Priya your paycheck came in and you're back above zero.",
      ask: "Ask directly: “Could you refund the overdraft fees?”",
      prevent: "One fee is on the table. Turn off overdraft coverage on your debit card, then ask for both again.",
      confirm: "Get a reference number before you hang up.",
      thanks: "Close well. Thank Priya.",
      done: "You've done everything that matters. Say thanks and hang up."
    },
    debrief: {
      rule: "<b>Bayline policy:</b> customer care can refund <b>one overdraft fee a year</b> as a courtesy. <b>Both</b> come back for a customer in good standing who is back above zero and <b>turns off debit overdraft coverage</b>. Priya won't suggest it. You have to ask.",
      labels: {
        identify: ["Verified who you are", "Banks can't help until they know it's you."],
        record: ["Named your clean history", "Two years with no overdrafts was your strongest card."],
        reason: ["Explained what happened", "An auto-renewal before payday is a story banks hear and understand."],
        paid: ["Showed you're back in the positive", "Fees come back faster once the account is healthy again."],
        prevent: ["Turned off overdraft coverage", "Without it, the card is declined instead of costing $35. That unlocked both refunds."],
        ask: ["Asked for a refund", "Priya couldn't offer it. You had to ask."],
        confirm: ["Got a reference number", "If the refund doesn't show up, that number is your proof."],
        thanks: ["Closed with thanks", "Being kind costs nothing and helps next time."]
      },
      script: ["“Hi, I'm [name], account ending in [####]. I'm calling about two overdraft fees from October 12 and 13.”", "“I've had the account for two years and this is my first overdraft. A subscription renewed right before payday.”", "“My paycheck is in now. Could you refund the fees? And please turn off overdraft coverage on my debit card.”", "“Thank you. Can I get a reference number for that?”"],
      facts: [
        "<b>Debit overdraft is opt-in.</b> For one-time debit card purchases and ATM withdrawals, a bank can't charge an overdraft fee unless you opted in. You can opt out any time.",
        "<b>Opting out has limits.</b> One-time debit purchases and ATM withdrawals get declined instead, with no fee. Recurring payments like subscriptions, and checks, can still overdraw your account and cost a fee, so keep a small cushion.",
        "<b>Set a low-balance alert</b> in your bank's app so you see trouble before it costs you."
      ],
      asof: "Federal rule as of December 2026, from the <a href=\"https://www.consumerfinance.gov/ask-cfpb/what-are-overdraft-fees-en-1037/\" rel=\"noopener\">Consumer Financial Protection Bureau</a>. Education, not financial advice.",
      help: [
        ["SlugCents", "https://slugcents.ucsc.edu/meet-with-us/", "Free one-on-one money coaching for UCSC students: banking, budgeting and fees."],
        ["CFPB: submit a complaint", "https://www.consumerfinance.gov/complaint/", "If a bank won't fix a fee you think is wrong, the federal regulator takes complaints."]
      ]
    }
  },

  /* ------------------------------------------------------------ 3 */
  {
    id: "card", n: 3, title: "The interest rate", tagline: "You carry a balance at almost 29% APR. Ask for less.",
    max: 126, unit: "a year", stakeLabel: "up to {save} a year",
    char: { name: "Marcus Bell", first: "Marcus", role: "Account specialist", org: "Summit Card", blurb: "Smooth, numbers-first, doesn't want to lose you.",
      look: { skin: "#6B4630", hair: "#15100D", style: "short", glasses: true, shirt: "#2F4858", bg: ["#1F3A4A", "#2F6178"] } },
    headline: "Talk your credit card's <em>{apr}% APR</em> down.",
    lead: "You carry a {balC} balance, and you pay about {intR} in interest every month. You've never missed a payment. Another card just mailed you a balance transfer offer. Call Summit Card.",
    stamp: "APR: {apr}%",
    file: [
      { cls: "bank", h: ["Summit Card · statement", "··7742"], rows: [["Balance", "{balCC}"], ["APR", "{apr}%"], ["Interest this month", "{intC}", "fee"], ["Minimum due", "{minC}"], ["Payment history", "{months} months on time", "in"]] },
      { cls: "lease", h: ["In your mailbox", "Another bank"], html: "<p><b>You're pre-approved!</b> <mark>0% intro APR on balance transfers</mark> for {btMonths} months. A {btFee}% transfer fee applies.</p>" }
    ],
    record: "{months} months, never late.",
    goal: "Get your <em>{apr}% APR</em> lowered.",
    patience: 62, decay: 4, maxTurns: 14, needFull: 4, needPartial: 2, levMax: 6,
    moves: {
      identify: { re: /\b(my name is|my name's|this is [a-z]+\b(?! (ridiculous|crazy|unfair|insane))|last (four|4)|ending in|card (number|ending)|\b\d{4}\b)/, pat: 4, ev: "You verified who you are. Patience +4", ack: ["Thanks. I've got your card up.", "Great, I see your account."] },
      record: { re: /(on time|never (been )?late|never missed|always (pay|paid)|every month|\b(\d{1,2}|[a-z]+teen|ten|eleven|twelve|twenty[a-z -]*) (straight )?months|good (record|history|standing)|track record|perfect)/, pts: 2, pat: 8, ev: "You named your payment history. Case +2", ack: ["You've paid on time for {months} months. That's a strong history."] },
      competing: { re: /(another (card|offer|bank)|other (card|offer|bank)|balance transfer|\b0 ?%|zero percent|transfer (my|the) balance|switch|move (my|the) balance|competitor|better (rate|offer)|close (my|the) (card|account)|pre-?approved)/, pts: 2, pat: 0, ev: "You mentioned the other offer. Case +2", ack: ["A balance transfer offer, I understand. Let me see what I can do before you move it."] },
      plan: { re: /(pay (it )?(down|off)|more than the minimum|pay(ing)? extra|plan to pay|stop using|not using it|budget)/, pts: 1, pat: 4, ev: "You have a payoff plan. Case +1", ack: ["Paying more than the minimum is the fastest way out. Good plan."] },
      loyalty: { re: /(customer since|been with you|loyal|long time|stay with (you|summit)|like (my|this) card|want to keep|first card)/, pts: 1, pat: 4, ev: "You said you'd like to stay. Case +1", ack: ["We'd like to keep you too."] }
    },
    askRe: /(lower|reduce|drop (the|my|it)|cut (the|my|it)|decrease|better rate|rate (cut|reduction|decrease)|bring (it|the rate|my rate) down|less interest|anything you can do|is there (any|a) way|can you (help|do something))/,
    followUp: { move: "competing", after: ["record", "loyalty", "plan"], q: "Is anything making you think about moving the balance?", answer: "yes" },
    outcomes: {
      full: { won: 126, ev: "APR cut to {aprFull}%. About {save} a year saved.", line: "Okay. Given your history, I can lower your APR to {aprFull}%, starting with your next statement. On your balance, that's about {save} a year.", title: "APR cut to {aprFull}%." },
      partial: { won: 54, ev: "APR cut to {aprPart}%. About {savePart} a year saved.", offer: "I can do {aprPart}%. That's three points lower. Would you like that?", again: "{aprPart} is what I'm able to offer right now.", accept: "Done. Your new APR is {aprPart}%.", title: "APR cut to {aprPart}%." },
      none: { title: "Still 28.99%." },
      low: ["Your rate is set by your account terms. Is there something specific you're looking for?", "I'd need a little more to go on before I can request a change."]
    },
    bonus: [{ key: "confirm", label: "Confirmed when it starts", re: /(when (does|will) (it|this|that)|take effect|next statement|confirm|in writing|e-?mail|letter|reference)/, ev: "You know when it starts, and it's in writing.", ok: "It starts on your next statement, and I'll mail you a letter confirming it.", early: "Nothing's changed yet. What are you hoping for?" }],
    lines: {
      open: "Summit Card, this is Marcus. What can I do for you today?",
      who: "Sure. Can I get your name and the last four digits of the card?",
      nudgeStrong: ["So what can I do for you today?", "Okay. What are you hoping I can do?"],
      nudgeWeak: ["Okay. What can I help with?", "Sure. What's on your mind?"],
      already: "Your new rate is already set. Anything else?",
      thanksAfter: "My pleasure. Have a good one.", thanksBefore: "Of course. What can I do for you?", anything: "Anything else I can help with?",
      confused: ["Sorry, could you say that another way?", "I'm not sure I follow. What can I help with?"],
      hostile: ["I hear you. Let's keep this professional so I can help.", "I'm going to end the call here. Feel free to call back."],
      threat: "You can certainly close the account. I'd rather see if there's something I can do first.",
      timeout: "I'm sorry, I need to wrap up. Call us back any time.",
      byeGood: "Have a good one!", byeFlat: "Thanks for calling Summit. Bye."
    },
    hints: { before: ["identify", "record", "competing", "ask"], offered: ["competing", "plan", "loyalty"], after: ["confirm", "thanks"] },
    coach: {
      identify: "Give your name and the last four digits of the card.",
      record: "{months} on-time months is leverage. Bring it up.",
      competing: "You have a real alternative in your mailbox. Mention the balance transfer offer, calmly.",
      plan: "Say how you'll pay it down. It shows you're a customer worth keeping.",
      loyalty: "Say you'd rather stay with Summit if the rate works.",
      ask: "Ask directly: “Can you lower my APR?”",
      confirm: "Ask when the new rate starts, and get it in writing.",
      thanks: "Close well. Thank Marcus.",
      done: "You've done everything that matters. Say thanks and hang up."
    },
    debrief: {
      rule: "<b>Summit policy:</b> for a customer with a strong on-time history who is thinking about moving the balance, Marcus can lower the APR to <b>{aprFull}%</b>. With history but no reason to worry about losing you, <b>{aprPart}%</b>. He won't offer either one. You have to ask.",
      labels: {
        identify: ["Verified who you are", "Card companies can't talk about your account until you do."],
        record: ["Named your payment history", "On-time payments are what card companies reward."],
        competing: ["Mentioned the other offer", "A real alternative is what moves a rate the most. You said it calmly, not as a threat."],
        plan: ["Shared your payoff plan", "A customer with a plan is a customer worth keeping."],
        loyalty: ["Said you'd like to stay", "It gives Marcus a reason to fight for you."],
        ask: ["Asked for a lower rate", "Rates don't drop unless you ask."],
        confirm: ["Confirmed when it starts", "Know when the new rate starts, and keep the letter."],
        thanks: ["Closed with thanks", "End on a good note."]
      },
      script: ["“Hi, I'm [name], card ending in [####]. I'd like to talk about my interest rate.”", "“I've paid on time for [{months} months]. I just got a 0% balance transfer offer from another card, but I'd rather stay with you.”", "“Can you lower my APR?”", "“Great. When does it take effect, and can you send that in writing?”"],
      facts: [
        "<b>The average is lower than yours.</b> Credit card accounts that paid interest averaged a 22.36% APR in the third quarter of 2026.",
        "<b>The best rate is no interest at all.</b> Most cards charge no interest on purchases if you pay the full statement balance by the due date.",
        "<b>Balance transfers aren't free.</b> They usually charge a fee on the amount you move, and the 0% ends. Do the math first."
      ],
      asof: "Average APR from the <a href=\"https://www.federalreserve.gov/releases/g19/current/\" rel=\"noopener\">Federal Reserve G.19 release</a> (Q3 2026, published December 2026). Education, not financial advice.",
      help: [
        ["SlugCents", "https://slugcents.ucsc.edu/meet-with-us/", "Free one-on-one coaching on credit cards, debt payoff and building credit."]
      ]
    }
  },

  /* ------------------------------------------------------------ 4 */
  {
    id: "aid", n: 4, title: "The aid appeal", tagline: "A parent lost their job. Your aid doesn't know yet.",
    max: 3200, unit: "", stakeLabel: "up to {grantUp} more aid",
    char: { name: "Ana Morales", first: "Ana", role: "Financial aid counselor", org: "Financial Aid Office", blurb: "Kind, careful, needs the facts and the paperwork.",
      look: { skin: "#D9A47E", hair: "#3A2418", style: "bob", earrings: true, shirt: "#2E7D4F", bg: ["#22513F", "#2E7D4F"] } },
    headline: "Get your aid <em>re-reviewed</em> after your family's income dropped.",
    lead: "Your {parent} was laid off in {layMonth}. Your aid for this year was based on your family's 2024 income, when {they} was working. Call the aid office before {nextQ} tuition is due.",
    stamp: "INCOME: ↓",
    file: [
      { cls: "lease", h: ["Your aid offer · 2026–27", "FAFSA"], html: "<p>Based on your family's <mark>2024 income: {inc}</mark>. Grants this year: {grants}. You're still short about {short} a quarter.</p>" },
      { cls: "bank", h: ["What changed", "Your family"], rows: [["{layShort} · {parentCap} laid off", "letter ✓", "fee"], ["{eddShort} · Unemployment approved", "EDD letter ✓", "in"], ["Household income now", "about {now} / month"]] }
    ],
    record: "you have the layoff letter and the EDD approval.",
    goal: "Get your aid <em>re-reviewed</em> with everything the review needs.",
    patience: 70, decay: 3, maxTurns: 15, needFull: 4, needPartial: 2, levMax: 6,
    moves: {
      identify: { re: /(my name|student id|\bid (number|is)\b|\b\d{7}\b|this is [a-z]+\b(?! (ridiculous|crazy|unfair|insane)))/, pat: 4, ev: "You gave your name and student ID. Patience +4", ack: ["Thanks. I've got your file open."] },
      change: { re: /(laid off|lost (her|his|their|my) job|job loss|lost (her|his|their) income|unemploy|fired|let go|income (dropped|went down|changed|is lower)|hours (were |got )?cut|not working|layoff)/, pts: 2, pat: 8, ev: "You explained what changed. Case +2", ack: ["I'm sorry to hear that. A job loss can change your aid a lot."] },
      specifics: { re: /(january|february|march|april|june|july|august|september|october|november|december|\b(jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec)\b \d|\$\s?\d|\d,\d{3}|\d{2,3}k\b|per month|a month|20\d\d|how much (she|he|they) (made|make))/, pts: 1, pat: 4, ev: "You gave specifics. Case +1", ack: ["That helps. Your aid used your family's 2024 income, so it doesn't show any of this yet."] },
      docs: { re: /(letter|documentation|documents|proof|paperwork|termination|layoff notice|\bedd\b|pay ?stubs?|can (send|upload|provide|show))/, pts: 2, pat: 4, ev: "You have documentation. Case +2", ack: ["A layoff letter and the unemployment approval are exactly what a review needs."] }
    },
    askRe: /(appeal|review|re-?evaluat|reconsider|special circumstance|professional judg|adjust|recalculat|take (another|a second) look|look at (my|our|it) (aid|case|file)? ?again|update my aid|more aid|increase|anything you can do|is there (any|a) way|can you (help|do something))/,
    followUp: { move: "docs", after: ["change", "specifics"], q: "Do you have anything that shows the job loss, like a letter or benefits paperwork?", answer: "yes" },
    outcomes: {
      full: { won: 3200, ev: "Review opened with everything it needs.", line: "Okay. I'm opening a special circumstances review. With the layoff letter and the unemployment approval, the review can look at your family's income now. I can't promise an amount, but students in your situation often see a few thousand more in grants.", title: "Review opened, with proof." },
      partial: { won: 0, ev: "Review started, but it's missing proof.", offer: "I can start a review, but without documentation it'll sit until we get it. Do you want me to start it anyway?", again: "Without documents, starting the review is what I can do.", accept: "Okay, it's started. Nobody can decide until you send proof.", title: "Review started, missing proof." },
      none: { title: "Nothing changed yet." },
      low: ["Your aid was calculated from your FAFSA. Has something changed with your family's situation?", "I want to help, but I need to know what changed."]
    },
    bonus: [{ key: "next", label: "Knew the form and deadline", re: /(deadline|next step|what (do|should) i (need to )?do|form|how long|when will i (hear|know)|timeline|how do i (apply|submit|start|send))/, ev: "You know the form and the deadline.", ok: "I'll email you the Family Financial Changes form. Send it with both documents within two weeks, before {nextQ} tuition is due.", early: "We can talk next steps once I know what's going on. What changed?" }],
    lines: {
      open: "Financial Aid, this is Ana. How can I help?",
      who: "Happy to help. Can I get your name and student ID?",
      nudgeStrong: ["Okay. What would you like us to do?", "I see. What are you hoping for?"],
      nudgeWeak: ["Okay. How can I help today?", "Sure. What's going on?"],
      already: "The review is already open. Anything else?",
      thanksAfter: "Of course. Take care of yourself, and your family.", thanksBefore: "Of course. What can I help with?", anything: "Is there anything else I can help with?",
      confused: ["I'm sorry, could you explain a little more?", "Can you tell me what's going on with your aid?"],
      hostile: ["I know this is stressful. I'm here to help, but I need us to stay calm.", "I'm going to end the call. Please call back when you're ready."],
      threat: "You're welcome to escalate. But the review is the way to change your aid, and I can help you start it.",
      timeout: "I'm sorry, I have students waiting. Please call back or come by the office.",
      byeGood: "Good luck. We'll be in touch.", byeFlat: "Okay. Take care."
    },
    hints: { before: ["identify", "change", "specifics", "docs", "ask"], offered: ["docs", "change", "specifics"], after: ["next", "thanks"] },
    coach: {
      identify: "Give your name and student ID so Ana can open your file.",
      change: "Say exactly what changed: your {parent} was laid off in {layMonth}.",
      specifics: "Numbers help: when it happened and what the household earns now.",
      docs: "Tell Ana you have the layoff letter and the unemployment approval.",
      ask: "Ask for a review of your aid. The term offices use is “special circumstances.”",
      next: "Before you hang up, ask what form to send and by when.",
      thanks: "Thank Ana. Aid counselors remember students.",
      done: "You've done everything that matters. Say thanks and hang up."
    },
    debrief: {
      rule: "<b>How it works:</b> aid offices can adjust your aid for <b>special circumstances</b>, like a parent losing a job. Ana can open that review on the phone if you explain what changed and <b>can prove it</b>. She can't promise an amount, and the school decides. She won't bring it up. You have to ask.",
      labels: {
        identify: ["Gave your name and ID", "Ana can't look at your file without it."],
        change: ["Explained what changed", "A job loss is exactly what special circumstances reviews are for."],
        specifics: ["Gave specifics", "Dates and amounts turn a story into a case."],
        docs: ["Said you have proof", "Without documents, a review can't be decided."],
        ask: ["Asked for a review", "Nobody re-reviews aid unless the student asks."],
        next: ["Got the form and the deadline", "A review you never submit doesn't help."],
        thanks: ["Closed with thanks", "You may need Ana again."]
      },
      script: ["“Hi, I'm [name], student ID [#######]. My family's income changed and I'd like to ask about a review of my aid.”", "“My {parent} was laid off on {layLong}. We're living on about {now} a month now.”", "“I have {their} layoff letter and the EDD approval. Can you open a special circumstances review?”", "“What form do I send, and by when?”"],
      facts: [
        "<b>The FAFSA looks back two years.</b> Your 2026–27 aid used your family's 2024 income, so a job loss this year doesn't show up on its own.",
        "<b>Schools can adjust for special circumstances,</b> like a change in employment or income. The school decides, and that decision can't be appealed to the U.S. Department of Education.",
        "<b>Proof makes it work.</b> Layoff letters, unemployment approvals and recent pay stubs are what aid offices ask for."
      ],
      asof: "Federal rules as of December 2026, from the <a href=\"https://fsapartners.ed.gov/knowledge-center/fsa-handbook/2026-2027/application-and-verification-guide/ch5-special-cases\" rel=\"noopener\">Federal Student Aid Handbook</a>. Ana and the amounts in this call are made up.",
      help: [
        ["UCSC Financial Aid: Family Financial Changes", "https://financialaid.ucsc.edu/appeals/appeals/financial-changes.html", "The real appeal for a change in your family's income."],
        ["Slug Support", "https://deanofstudents.ucsc.edu/slug-support/program/contact.html", "If money is a crisis right now, they'll connect you with emergency help."],
        ["SlugCents", "https://slugcents.ucsc.edu/meet-with-us/", "Free coaching to rebuild your budget around the new numbers."]
      ]
    }
  },

  /* ------------------------------------------------------------ 5 */
  {
    id: "job", n: 5, title: "The offer", tagline: "A café made you an offer. Ask before you say yes.",
    max: 750, unit: "this school year", stakeLabel: "up to {jobUp}",
    char: { name: "Sam Ortiz", first: "Sam", role: "Manager", org: "Seabright Coffee", blurb: "Upbeat, likes you already, watches the budget.",
      look: { skin: "#E7B793", hair: "#7A4A2A", style: "curly", shirt: "#3B2F2A", apron: true, bg: ["#6B4A2B", "#B98C00"] } },
    headline: "Get a better offer <em>before you say yes.</em>",
    lead: "Seabright Coffee offered you a barista job: {base} an hour, about {hrs} hours a week. You've got {exp} of espresso experience. Call Sam back.",
    stamp: "OFFER: {base}/HR",
    file: [
      { cls: "lease", h: ["Text from Sam", "Seabright Coffee"], html: "<p>We'd love to have you! <mark>{baseC}/hr</mark>, about {hrs} hrs a week, starting Jan {startDay}. Let me know!</p>" },
      { cls: "bank", h: ["Your notes", "Before the call"], rows: [["Espresso bar experience", "{exp}", "in"], ["Café jobs downtown, posted", "{mktLo}–{mktHi}/hr"], ["CA minimum wage, 2027", "$17.40/hr"], ["Weeks left in the school year", "about {weeks}"]] }
    ],
    record: "{exp} behind an espresso bar.",
    goal: "Get a higher hourly rate, and keep the offer.",
    patience: 66, decay: 4, maxTurns: 14, needFull: 4, needPartial: 2, levMax: 6,
    moves: {
      enthusiasm: { re: /(excited|thrilled|love to|really want|happy (to|about)|glad|thank(s| you) for the offer|appreciate the offer|looking forward|can'?t wait)/, pat: 8, ev: "You sounded excited about the job. Patience +8", ack: ["Great, we're excited too!"] },
      experience: { re: /(experience|barista|worked|a year|summer job|latte|espresso|trained|customer service|cash register|\bpos\b|skills|certified|know how to)/, pts: 2, pat: 4, ev: "You named your experience. Case +2", ack: ["Right, you've got {exp} on espresso. That does help."] },
      research: { re: /(other (cafe|café|cafes|cafés|shops|places|jobs|coffee)|market|typical|average|listing|posted|indeed|handshake|going rate|around here|downtown|similar (jobs|roles))/, pts: 1, pat: 2, ev: "You know the going rate. Case +1", ack: ["Fair. I know what other shops downtown pay."] },
      number: { re: /(\$\s?(18\.[5-9]|19|20|21)|\b(19|20|21)(\.\d{1,2})?\s?(an hour|\/hr|per hour|dollars)|\b(19|20|21)(\.\d{2})\b|nineteen|twenty)/, pts: 1, pat: 2, ev: "You named a specific number. Case +1", ack: ["Okay, a specific number. Let me think about that."] }
    },
    askRe: /((pay|rate|hourly|wage).{0,24}(more|higher|up|increase|bump|flexib|negotia|room)|(more|higher|raise|bump|increase|room).{0,24}(pay|rate|hourly|wage|per hour|an hour)|negotiat|flexib|(talk|discuss|chat|ask) about (the )?(pay|rate|hourly|wage|salary|compensation)|signing bonus|\bbonus\b|raise|(would|could|how about|can (you|we) do|what about|is|able to (do|go|offer|pay)) .{0,26}(\$?\s?(18\.[5-9]|19|20|21)|nineteen|twenty)|anything you can do|is there (any|a) way)/,
    threatRe: /(or i'?ll (walk|leave|go)|take it or leave|unless you|i'?ll go somewhere else|other offer.{0,20}(unless|or else))/,
    followUp: { move: "number", after: ["experience", "research"], q: "What number did you have in mind?", answer: null },
    outcomes: {
      full: { won: 750, ev: "Rate raised to {top}. About {jobUp} more this school year, before taxes.", line: "Okay. With your experience, I can do {top} an hour. That's the top of what I can offer for this role.", title: "Offer raised to {top}." },
      partial: { won: 300, ev: "Rate raised to {mid}. About {jobMid} more this school year, before taxes.", offer: "I could go to {mid}. Does that work?", again: "{mid} is where I can be right now.", accept: "Great, {mid} it is.", title: "Offer raised to {mid}." },
      none: { title: "Still {base} an hour." },
      low: ["{base} is our starting rate. What were you thinking?", "I'd need a reason to go above our starting rate."]
    },
    bonus: [
      { key: "flex", label: "Got finals weeks off", re: /(finals|exams?|midterms?|class schedule|schedule|time off|study)/, ev: "Finals weeks off, agreed.", ok: "Yes, we can block off finals weeks for you. Lots of our baristas are students.", early: "Let's settle the offer first, then we'll talk schedule." },
      { key: "confirm", label: "Got the offer in writing", re: /(in writing|offer letter|e-?mail|written|send (me )?(the|an|it)|confirm)/, ev: "Updated offer in writing.", ok: "I'll email you the updated offer tonight.", early: "Nothing's changed yet. What are you thinking?" }
    ],
    lines: {
      open: "Hey, it's Sam from Seabright! Did you get a chance to look at the offer?",
      who: "Hey! What's up?",
      nudgeStrong: ["So, what are you thinking?", "So where are you at on the offer?"],
      nudgeWeak: ["So what do you think of the offer?", "Any questions about it?"],
      already: "We're set at {top}. Anything else?",
      thanksAfter: "Thank you! See you on the {startDayTh}.", thanksBefore: "Of course! So, are you in?", anything: "Anything else before I let you go?",
      confused: ["Sorry, the espresso machine's loud. What was that?", "Wait, say that again?"],
      hostile: ["Whoa, okay. Let's keep this friendly.", "I don't think this is going to work out. Take care."],
      threat: "If you've got a better offer, you should take it. I can't get into a bidding war.",
      timeout: "I've got to jump back on the floor. Let me know by Friday, okay?",
      byeGood: "See you soon!", byeFlat: "Okay, let me know by Friday."
    },
    hints: { before: ["enthusiasm", "experience", "research", "number", "ask"], offered: ["experience", "research", "number"], after: ["flex", "confirm", "thanks"] },
    coach: {
      enthusiasm: "Start by saying you're excited about the job. Then negotiate.",
      experience: "Your {exp} behind an espresso bar is worth money. Say so.",
      research: "Mention what similar café jobs downtown pay.",
      number: "Name a specific number, like {askEx}, with a reason.",
      ask: "Ask directly: “Is there any flexibility on the hourly rate?”",
      flex: "You're a student. Ask about finals weeks off now, while they want you.",
      confirm: "Ask for the updated offer in writing.",
      thanks: "End warmly. This is your new boss.",
      done: "You've done everything that matters. Say thanks and hang up."
    },
    debrief: {
      rule: "<b>Seabright's budget:</b> Sam can pay up to <b>{top}</b> for someone with real experience who names a number and a reason. Without that, <b>{mid}</b>. Finals weeks off are easy to get, if you ask. Sam won't offer any of it.",
      labels: {
        enthusiasm: ["Said you want the job", "Excitement first makes the ask feel like teamwork, not a demand."],
        experience: ["Named your experience", "{expCap} of espresso is a skill Sam doesn't have to train."],
        research: ["Knew the going rate", "Knowing what other cafés pay makes your number reasonable."],
        number: ["Named a specific number", "A clear number with a reason gives Sam something to say yes to."],
        ask: ["Asked about the rate", "Starting pay is a first offer. You had to ask."],
        flex: ["Got finals weeks off", "Schedule matters as much as pay for students."],
        confirm: ["Got it in writing", "The written offer is the one that counts."],
        thanks: ["Closed warmly", "This is your new boss. Start well."]
      },
      script: ["“Thanks so much for the offer. I'm really excited about working at Seabright.”", "“I've worked {exp} behind an espresso bar, and similar café jobs downtown pay {mktLo} to {mktHi}.”", "“Is there any flexibility on the rate? Would {askEx} work?”", "“Great. Can we also block off finals weeks? And could you email me the updated offer?”"],
      facts: [
        "<b>Know the floor.</b> California's minimum wage is $17.40 an hour starting January 1, 2027. Some cities set higher ones.",
        "<b>Small raises add up.</b> $1.25 more an hour at {hrs} hours a week is about {jobUp} over the {weeks} weeks left in the school year, before taxes.",
        "<b>Negotiating politely is normal.</b> Ask once, with a reason and a number, and get the final offer in writing."
      ],
      asof: "California minimum wage as of January 2027, from the <a href=\"https://www.dir.ca.gov/IWC/MW-2027.pdf\" rel=\"noopener\">California Department of Industrial Relations</a>. Sam, Seabright and the café pay range are made up.",
      help: [
        ["UCSC Career Success", "https://careers.ucsc.edu/", "Free help with job offers, résumés and practice interviews."],
        ["SlugCents", "https://slugcents.ucsc.edu/meet-with-us/", "Free coaching on budgeting your new paycheck."]
      ]
    }
  },

  /* ------------------------------------------------------------ 6 */
  {
    id: "scam", n: 6, mode: "scam", inbound: true, title: "The “bank” call", tagline: "Your phone rings. Caller ID says it's your bank.",
    max: 1340, unit: "", stakeLabel: "{balS} at risk",
    char: { name: "{scammer}", first: "{scammer}", role: "“Fraud department”", org: "Bayline Bank (caller ID)", blurb: "Friendly, urgent, knows your balance.",
      look: { skin: "#EBC3A0", hair: "#5A4636", style: "buzz", headset: true, shirt: "#1E3A5F", bg: ["#1E3A5F", "#3A5A7F"] } },
    headline: "Your phone is ringing. <em>It says it's your bank.</em>",
    lead: "Not every money call is one you make. You have {balS} in checking. Someone is calling about it. Keep it safe.",
    stamp: "INCOMING",
    file: [
      { cls: "bank", h: ["Bayline checking", "··{last4}"], rows: [["Balance", "{balSC}", "in"], ["Last purchase", "{lastBuy}"]] },
      { cls: "lease", h: ["Your phone", "Now"], html: "<p><b>Incoming call: Bayline Bank</b><br>{phone}</p>" }
    ],
    record: "",
    goal: "Keep your <em>{balS}</em> safe.",
    code: "{code}",
    moves: {
      refuse: { re: /(not (going to |gonna )?(give|share|read|tell)|won'?t (give|share|read|tell)|never share|don'?t (give|share)|i'?m not (sharing|giving)|(you )?(can'?t|don'?t) (have|get) (it|that|the code)|keep (it|that) to myself|no code)/ },
      doubt: { re: /(how do i know|prove|are you (really|actually)|is this (a scam|real|legit)|\bscam|why (do|would) you need|banks? (don'?t|doesn'?t|never|would never|will never)|suspicious|sounds (fake|sketchy|weird)|\bfake\b|verify (you|yourself|that you)|employee (id|number)|what'?s your (last name|id))/ },
      callback: { re: /(call (my|the) bank|call (you|the number|them) back|number on (the back of )?(my|the) card|back of (my|the) card|call back|hang up and call|i'?ll call|official number|go to (a|the) branch|log ?in (myself|to my app|to the app)|check (my|the) app)/ }
    },
    stages: [
      { line: "{scamOpen}" },
      { line: "{scamHook}" },
      { line: "Okay, I'm blocking it now. To confirm you're the account holder, I just texted you a six-digit code. Can you read it back to me?", sendsCode: true },
      { line: "I need that code in the next two minutes, or the system locks your account and the charge goes through." },
      { line: "Here's what we'll do. I'll move your balance into a secure holding account while we investigate. I just need you to say yes." },
      { line: "Look, I'm trying to help you. If you hang up, I can't stop this." },
      { line: "…Fine. Your loss.", giveUp: true }
    ],
    lines: {
      push: ["I understand you're careful. But this is time-sensitive.", "Look, I'm the bank. I can see your balance right here: {balS}.", "I can't help you if you don't work with me."],
      gotIt: "Perfect, thank you. You're all set.",
      panic: "Wait, don't hang up, if you hang up the charge will—"
    },
    lostEv: {
      code: "You read the code out loud. It was a login code, and he just signed in to your account.",
      info: "You gave out your card number.",
      transfer: "You agreed to move your money. The “secure account” is his."
    },
    coach: {
      early: "A real bank won't mind if you hang up and call the number on the back of your card.",
      code: "No real bank will ever ask you to read them a code. That code is a key to your account.",
      callback: "You can end this now: say you'll call the number on your card, and hang up."
    },
    debrief: {
      rule: "<b>{scammer} isn't from your bank.</b> Caller ID can be faked. He needed one thing: the code your bank texted you, which let him sign in as you. Then he'd “protect” your money by moving it to an account he controls.",
      labels: {
        refuse: ["Refused to share the code", "That code is a key to your account. No real bank asks for it."],
        doubt: ["Questioned the caller", "Real banks expect you to check. Scammers get pushy."],
        callback: ["Said you'd call the real number", "The number on your card or statement is the only one to trust."],
        hangup: ["Hung up", "You never owe a caller your time."]
      },
      script: ["“I don't share codes over the phone.”", "“I'm going to hang up and call the number on the back of my card.”", "Then hang up, and call that number yourself."],
      facts: [
        "<b>No real bank will ask for your verification code.</b> The code is how you sign in. Anyone who has it can too.",
        "<b>Never move money to “protect” it.</b> A “safe account” is the scammer's account.",
        "<b>Hang up and call the number on your card or statement.</b> Not a number the caller gives you.",
        "<b>Report it</b> at ReportFraud.ftc.gov. If you shared a code or moved money, call your bank right away."
      ],
      asof: "Advice from the <a href=\"https://consumer.ftc.gov/consumer-alerts/2024/06/got-call-about-fraud-activity-your-bank-account-it-could-be-scammer\" rel=\"noopener\">Federal Trade Commission</a>, checked December 2026.",
      help: [
        ["UCSC ITS: scams and phishing", "https://its.ucsc.edu/get-support/it-guides/cybersecurity-for-students/", "How to spot and report scams aimed at UCSC students."],
        ["ReportFraud.ftc.gov", "https://reportfraud.ftc.gov/", "Report the call. It helps stop the next one."]
      ]
    }
  }
  ];

  window.ON_HOLD_CALLS = CALLS;
})();
