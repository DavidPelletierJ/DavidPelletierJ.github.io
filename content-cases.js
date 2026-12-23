/* The words of the three case studies ("How it was made"). Loaded only when one of them is opened.
   js/case/ lays them out. Facts that the rest of the site also uses (versions, downloads, release status) stay in content.js. */
export const CASES = {
  "panorama": {
    title: "Panorama", sub: "What’s Using My PC?",
    line: "How an app that explained a full drive became one that can explain a slow PC.",
    facts: ["Windows app", "Version 1.0", "Official release"],
    next: "A Windows app that shows what your PC is doing, and what it was doing when it slowed down.",
    problem: { name: "The problem", big: "A full or slow PC rarely tells you why.", text: "Many cleanup tools decide for you. I wanted the opposite: show the evidence first, then leave every decision to the person using it." },
    gap: {
      name: "The missing space",
      steps: [
        ["267 GB", "An early version couldn’t account for 267 GB on my own drive."],
        ["Not on the list", "Part of it was games from the Epic launcher, which Windows doesn’t list with your other apps."],
        ["About 98%", "That is how much of the drive the first version went on to explain."],
      ],
      note: "One block for each of the 267 GB. An illustration: a few stay dark because about 2% of the drive was still unexplained.",
      alt: "267 blocks in rows. At first all of them are dark. As the page moves on they light up, all but a few.",
    },
    look: {
      name: "Where else to look", title: "Looking past the list of installed apps",
      text: "Windows’ own list doesn’t cover everything that fills a drive, so the first version put the rest next to it.",
      rows: [
        ["Games", "Including ones Windows doesn’t list."],
        ["Large files and folders", "With a reminder that size alone doesn’t make something unneeded."],
        ["The Recycle Bin", "Deleted items still take up space until they’re deleted for good."],
        ["Unused apps", "Last opened more than 90 days ago. If there’s no record, it says so instead of calling the app unused."],
        ["Windows itself", "Shown so the space is explained. What Windows needs can’t be removed there."],
      ],
    },
    evidence: {
      name: "Evidence first", title: "Evidence first, then a decision",
      text: "The first version, What’s Using My PC, asked before every change, and nothing was selected for you.",
      label: "Details from version 1.0: the dashboard, the tour and Setup. All readings are samples.",
      shots: [
        { src: "img/panorama/evidence-dashboard.webp", size: [638, 336], title: "What was measured", caption: "The latest event, with its reading and its time.", alt: "Part of Panorama’s dashboard. The latest event is a CPU event of 74.6% at 6:40:28 PM. Beside it are the processor at 27.1%, memory at 9.50 GB, an activity timeline with 2 events today, and a storage review with 2.4 GB to review" },
        { src: "img/panorama/evidence-tour.webp", size: [514, 365], title: "What’s behind it", caption: "Expand an app to see the helpers it launched.", alt: "The first step of Panorama’s tour, titled Meet Scout. It explains that a sensor on Home and an app in Running apps can be expanded, and that Ctrl+K searches Panorama" },
        { src: "img/panorama/evidence-setup.webp", size: [711, 274], title: "What you decide", caption: "Where shortcuts go, and whether Panorama starts with Windows.", alt: "Part of Panorama’s Setup. It asks where you would like shortcuts, with the Start menu selected and the desktop not, and says you can choose in Settings whether Panorama starts with Windows" },
      ],
      link: ["https://github.com/DavidPelletierJ/WhatsUsingMyPC", "The first version’s code on GitHub"],
    },
    beyond: {
      name: "Beyond storage", title: "From storage to everything running",
      text: "Storage was only part of the question. A PC can also slow down for a minute and recover before you find out why, so Panorama follows what is running as well.",
      strips: [
        { at: [227, 320, 817, 107], phone: [227, 320, 404, 107], title: "What’s busy now", text: "Processor, memory, graphics and drive use, side by side.", alt: "Four tiles from the dashboard: processor 27.1%, memory 9.50 GB, GPU engine 19.1%, drive activity 1.5 MB/s" },
        { at: [227, 437, 817, 95], phone: [227, 437, 404, 95], title: "What happened earlier", text: "The activity timeline keeps this session’s peaks. The startup review shows what opens with Windows.", alt: "Two cards from the dashboard: activity timeline with 2 events today, and startup with 2 enabled" },
        { at: [227, 543, 817, 95], phone: [227, 543, 404, 95], title: "Where the space went", text: "The question the first version was built around still has its own place.", alt: "Two cards from the dashboard: storage review with 2.4 GB to review, and the most recent installs" },
      ],
      also: "Also inside: a hardware dashboard, a mini monitor, a PC Health Report, and a Gaming Mode that scans less often.",
      note: "Cut from the version 1.0 dashboard. All readings are samples.",
    },
    scout: {
      name: "Scout", title: "Scout explains what changed",
      text: "Numbers show that something happened. Scout says what it was in a sentence, with the reading, the time and a way back to the peak.",
      more: "Scout can also flag processor or memory use that stays high. Desktop alerts are optional.",
      at: [227, 151, 817, 159], phone: [227, 151, 470, 159],
      alt: "Scout’s message on the dashboard: CPU use has settled. Usage fell from 74.6% at 6:40:28 PM to 19.5%. Scout is still watching. Review the peak.",
      note: "Scout’s message in version 1.0, with sample readings.",
    },
    peak: {
      name: "The slowdown you missed", title: "Going back to a slowdown you missed",
      text: "The activity timeline connects a recorded peak to the apps behind it, and to the helpers those apps started. Drag along six minutes of sample readings to see how one built up.",
      note: "An illustration with made-up apps and readings. Nothing on your computer is read.",
    },
    keeps: {
      name: "What it keeps", title: "What it keeps, and who decides",
      text: "Monitoring happens on your PC. This version has no online feedback and no automatic updates.",
      rows: [
        ["Detailed timeline", "This session only"],
        ["Recent alerts", "This session only"],
        ["Daily summary", "Optional. It can keep the names of the busiest apps on your PC for up to 14 days."],
        ["Desktop alerts", "Optional"],
        ["Diagnostics", "Optional"],
        ["Feedback", "Copied or saved by you"],
        ["Starting with Windows", "Optional. You choose in Settings."],
      ],
    },
    tested: {
      name: "Testing", title: "Tested where nothing could be lost",
      text: "Features that change or remove things were tested in Windows Sandbox with made-up apps and files.",
      big: "90.3 GB", said: "On my own PC, uninstalling one game through Windows freed 90.3 GB, and the app measured the difference.",
      note: "Results from the first version on one PC, mine. They aren’t a promise of what yours would free, or measurements of version 1.0.",
    },
    today: {
      name: "Today", title: "Panorama today",
      text: "Version 1.0 is the official release. The installer isn’t signed, so Windows may show an unknown publisher warning.",
      rows: [
        ["My part", "This was my idea, and I direct what it does and how it should behave."],
        ["Development", "AI-assisted. The first version was built in C# with Claude AI."],
        ["Runs on", "64-bit Windows, with about 200 MB of free space"],
        ["Setup", "Installs for one Windows account, with everything it needs"],
        ["Updates", "Installed by hand when there’s a new version"],
      ],
    },
  },

  "factory-link": {
    title: "Factory Link", sub: "A mod for Satisfactory",
    line: "Every machine and container in a factory, in one searchable list.",
    next: "A Satisfactory mod that puts a factory of thousands of buildings in one searchable list.",
    problem: { name: "The problem", big: "A big factory has thousands of buildings spread across the map." },
    trouble: {
      name: "What needs attention", title: "Hide what’s working",
      text: "Each group counts how many buildings are running, idle, paused or without power. One switch hides everything that is working fine.",
      label: "Problems only",
      note: "An illustration of about 13,400 buildings, the size of the save it was tested on. The ones that need attention are made up.",
      alt: "A dark factory floor that runs to the horizon. Thousands of machines are lit amber and a few are red. With the switch on, only the red ones stay lit.",
    },
    reach: { name: "Control from anywhere", title: "Without walking across the map", verbs: ["Open any building’s window.", "Teleport to it.", "Pause it.", "Rename it."] },
    list: {
      name: "Staying fast", title: "Only the rows on screen are drawn",
      text: "Scrolling past 500 containers costs the same as scrolling past 20. This list is built the same way: change its length, scroll it, and watch how many rows exist.",
      lengths: [20, 500, 13400], inList: "In the list", drawn: "Drawn right now",
      note: "A working copy of the idea, with made-up containers.",
    },
    quick: {
      name: "Reading the factory", title: "About 1 millisecond to read it all",
      text: "Nothing runs while the panel is closed except a check for its key. Opening it reads the whole factory in one quick pass, measured on a save with over 13,000 buildables.",
      frame: "One frame at 60 frames a second, 16.7 ms", read: "Reading the factory, about 1 ms",
    },
    versions: { name: "Versions", title: "Three versions in three days" },
    stand: { name: "Where it stands", title: "Where it stands", how: "How I work" },
  },

  "david-bot-project": {
    title: "David Bot", sub: "The assistant on this website",
    next: "The assistant on this website. It answers questions about my work using only answers I approved.",
    problem: { name: "The problem", big: "A résumé can’t answer questions, and an AI that guesses could say things about me that aren’t true.", text: "So I gave visitors an assistant they can ask about my work at any time, and limited it to answers I’ve approved myself." },
    match: {
      name: "How it answers", title: "It finds an answer. It never writes one.",
      text: "People ask the same thing in different words. Each approved answer has a list of ways to ask for it, and the closest one is shown word for word.",
      ask: "Asked as", found: "The approved answer", pairs: [["ai", 0], ["mods", 2], ["pc-app", 2]],
    },
    rounds: { name: "Writing the answers", big: "15 rounds", text: "I answered 15 rounds of interview-style questions and approved every answer before it went live.", count: "approved answers so far" },
    wrong: { name: "What went wrong", title: "What went wrong" },
    where: { name: "Where it could go", title: "Where it could go" },
    ask: "Ask David Bot",
  },
};
