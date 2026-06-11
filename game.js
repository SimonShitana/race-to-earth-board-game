/**
 * =========================================================================
 * RACE TO EARTH - GALAXY COMMAND DESK INTERACTIVE ENGINE
 * =========================================================================
 * Core Application Scripting Matrix
 * Architecture: Symmetrical multi-quadrant vector tracking system
 * UPDATE: Wheel spin duration increased to 5 seconds with fast continuous rotation
 */

document.addEventListener("DOMContentLoaded", () => {
    
    // =========================================================================
    // AUDIO ENGINE SYSTEM ARCHITECTURE
    // =========================================================================
    const gameAudio = {
        welcome: document.getElementById("audio-welcome"),
        decisionTime: document.getElementById("audio-decision-time"),
        correct: document.getElementById("audio-correct"),
        wrong: document.getElementById("audio-wrong"),
        penalty: document.getElementById("audio-penalty"),
        meteor: document.getElementById("audio-meteor"),
        victory: document.getElementById("audio-victory"),
        victoryVoice: document.getElementById("audio-victory-voice")
    };

    function playAudio(soundKey, loop = false) {
        const audioEl = gameAudio[soundKey];
        if (audioEl) {
            try {
                audioEl.currentTime = 0; 
                audioEl.loop = loop;
                audioEl.play().catch(e => console.log("Audio playback prevented:", e));
            } catch (error) {
                console.error(`Error executing audio stream [${soundKey}]:`, error);
            }
        }
    }

    function stopAudio(soundKey) {
        const audioEl = gameAudio[soundKey];
        if (audioEl) {
            audioEl.pause();
            audioEl.currentTime = 0;
        }
    }

    // Fire welcome sequence
    playAudio("welcome");

    // =========================================================================
    // Core Game Mechanics State Data Model
    // =========================================================================
    const gameSessionState = {
        players: [
            { id: 1, defaultLabel: "Blue Team", tokenClass: "token-p1", icon: "fa-planet-ringed", color: "#0000FF", currentPos: 0, pathLength: 12 },
            { id: 2, defaultLabel: "Red Team", tokenClass: "token-p2", icon: "fa-rocket", color: "#FF0000", currentPos: 0, pathLength: 12 },
            { id: 3, defaultLabel: "Green Team", tokenClass: "token-p3", icon: "fa-star", color: "#22B573", currentPos: 0, pathLength: 12 },
            { id: 4, defaultLabel: "Yellow Team", tokenClass: "token-p4", icon: "fa-moon", color: "#FFD700", currentPos: 0, pathLength: 12 }
        ],
        activeTurnIndex: 0,
        wheelIsSpinning: false,
        currentSelectedCategory: null,
        skipNextTurnPlayers: {} 
    };

    // Load custom configurations submitted inside registration modal
    const parsedCache = sessionStorage.getItem("raceToEarthPlayers");
    if (parsedCache) {
        const structuralNames = JSON.parse(parsedCache);
        gameSessionState.players.forEach((player, idx) => {
            const customNameInput = structuralNames[idx];
            if (customNameInput) {
                player.label = customNameInput;
                const nameNode = document.getElementById(`name-p${player.id}`);
                if (nameNode) nameNode.innerText = customNameInput.toUpperCase();
            } else {
                player.inactive = true;
                const quadNode = document.getElementById(`quad-container-${player.id}`);
                if (quadNode) quadNode.style.opacity = "0.15"; 
            }
        });
    } else {
        gameSessionState.players.forEach(p => p.label = p.defaultLabel);
    }

    // Filter active players
    gameSessionState.activePlayerQueue = gameSessionState.players.filter(p => !p.inactive);
    if (gameSessionState.activePlayerQueue.length === 0) {
        gameSessionState.activePlayerQueue = gameSessionState.players;
    }

    // Integrated Complete Question Bank
    const triviaRepository = [
        // 🔬 SCIENCE
        { category: "SCIENCE", q: "What is the chemical symbol for Oxygen?", options: ["O", "Ox", "Om", "Au"], correct: 0 },
        { category: "SCIENCE", q: "Which part of the plant conducts photosynthesis?", options: ["Root", "Stem", "Leaf", "Flower"], correct: 2 },
        { category: "SCIENCE", q: "What is the hardest known natural material?", options: ["Iron", "Diamond", "Gold", "Platinum"], correct: 1 },
        { category: "SCIENCE", q: "Which organ pumps blood through the human body?", options: ["Brain", "Liver", "Heart", "Kidney"], correct: 2 },
        { category: "SCIENCE", q: "What gas do humans exhale?", options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], correct: 2 },
        { category: "SCIENCE", q: "What is the pH value of pure water?", options: ["5", "6", "7", "8"], correct: 2 },
        { category: "SCIENCE", q: "Which vitamin is produced when skin is exposed to sunlight?", options: ["A", "C", "D", "B12"], correct: 2 },
        { category: "SCIENCE", q: "What is the main component of the Earth's atmosphere?", options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Argon"], correct: 1 },
        { category: "SCIENCE", q: "Which scientist developed the theory of relativity?", options: ["Newton", "Galileo", "Einstein", "Curie"], correct: 2 },
        { category: "SCIENCE", q: "What type of energy is stored in a battery?", options: ["Kinetic", "Thermal", "Chemical", "Nuclear"], correct: 2 },
        { category: "SCIENCE", q: "What is the SI unit of electric current?", options: ["Volt", "Ohm", "Ampere", "Watt"], correct: 2 },
        { category: "SCIENCE", q: "Which process do plants use to release energy from glucose?", options: ["Photosynthesis", "Respiration", "Fermentation", "Transpiration"], correct: 1 },
        { category: "SCIENCE", q: "What is the name of the supercontinent that existed 300 million years ago?", options: ["Gondwana", "Pangaea", "Laurasia", "Rodinia"], correct: 1 },
        { category: "SCIENCE", q: "Which organelle is known as the 'powerhouse of the cell'?", options: ["Nucleus", "Ribosome", "Mitochondria", "Chloroplast"], correct: 2 },
        { category: "SCIENCE", q: "What is the chemical formula for methane?", options: ["CH₄", "CO₂", "H₂O", "C₂H₆"], correct: 0 },

        // 🪐 SPACE
        { category: "SPACE", q: "Which planet is known as the Red Planet?", options: ["Mars", "Jupiter", "Venus", "Saturn"], correct: 0 },
        { category: "SPACE", q: "What is the closest star to Earth?", options: ["Proxima Centauri", "Sirius", "The Sun", "Alpha Centauri"], correct: 2 },
        { category: "SPACE", q: "Which planet has the most prominent ring system?", options: ["Jupiter", "Saturn", "Uranus", "Neptune"], correct: 1 },
        { category: "SPACE", q: "What is the name of the first satellite launched into space?", options: ["Sputnik 1", "Apollo 11", "Voyager 1", "Hubble"], correct: 0 },
        { category: "SPACE", q: "Who was the first person to walk on the moon?", options: ["Buzz Aldrin", "Neil Armstrong", "Yuri Gagarin", "Michael Collins"], correct: 1 },
        { category: "SPACE", q: "What is a light‑year a measure of?", options: ["Time", "Speed", "Distance", "Brightness"], correct: 2 },
        { category: "SPACE", q: "Which planet is known as the 'Morning Star'?", options: ["Mars", "Venus", "Mercury", "Jupiter"], correct: 1 },
        { category: "SPACE", q: "What is the largest volcano in the solar system?", options: ["Mauna Loa", "Olympus Mons", "Mt. Everest", "Etna"], correct: 1 },
        { category: "SPACE", q: "Which space telescope is named after a famous astronomer?", options: ["Hubble", "Kepler", "James Webb", "All of the above"], correct: 3 },
        { category: "SPACE", q: "What is the name of the galaxy that contains our solar system?", options: ["Andromeda", "Sombrero", "Milky Way", "Triangulum"], correct: 2 },
        { category: "SPACE", q: "What is a supernova?", options: ["A new star", "A dying star explosion", "A black hole", "A comet"], correct: 1 },
        { category: "SPACE", q: "Which spacecraft first reached interstellar space?", options: ["Voyager 1", "Pioneer 10", "New Horizons", "Cassini"], correct: 0 },
        { category: "SPACE", q: "What is the event horizon of a black hole?", options: ["The centre", "The point of no return", "The accretion disk", "The magnetic pole"], correct: 1 },
        { category: "SPACE", q: "Which element is most abundant in the universe?", options: ["Oxygen", "Carbon", "Hydrogen", "Helium"], correct: 2 },
        { category: "SPACE", q: "How many moons does Jupiter have (approximately)?", options: ["4", "16", "79", "100+"], correct: 2 },

        // 💻 COMPUTING
        { category: "COMPUTING", q: "What does CPU stand for?", options: ["Central Processing Unit", "Computer Personal Unit", "Core Program Utility", "Central Program Unit"], correct: 0 },
        { category: "COMPUTING", q: "Which company created the Windows operating system?", options: ["Apple", "Microsoft", "IBM", "Google"], correct: 1 },
        { category: "COMPUTING", q: "What does RAM stand for?", options: ["Readily Accessed Memory", "Random Access Memory", "Run Access Memory", "Read Access Memory"], correct: 1 },
        { category: "COMPUTING", q: "Who is known as the father of modern computing?", options: ["Alan Turing", "Charles Babbage", "Bill Gates", "Steve Jobs"], correct: 1 },
        { category: "COMPUTING", q: "What does 'HTTP' stand for?", options: ["HyperText Transfer Protocol", "High Transfer Text Protocol", "Hyper Transfer Text Protocol", "HyperText Transmission Protocol"], correct: 0 },
        { category: "COMPUTING", q: "Which programming language is known for artificial intelligence?", options: ["Java", "Python", "C++", "Swift"], correct: 1 },
        { category: "COMPUTING", q: "What is the name of the first computer virus?", options: ["Creeper", "ILOVEYOU", "Melissa", "Blaster"], correct: 0 },
        { category: "COMPUTING", q: "What does 'URL' stand for?", options: ["Uniform Resource Locator", "Universal Resource Link", "Uniform Retrieval Location", "Universal Retrieval Link"], correct: 0 },
        { category: "COMPUTING", q: "Which of these is a search engine?", options: ["Google", "Yahoo", "Bing", "All of the above"], correct: 3 },
        { category: "COMPUTING", q: "How many bits are in a byte?", options: ["4", "8", "16", "32"], correct: 1 },
        { category: "COMPUTING", q: "What is the time complexity of binary search?", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], correct: 1 },
        { category: "COMPUTING", q: "Who cracked the Enigma code during WWII?", options: ["Alan Turing", "Ada Lovelace", "Dennis Ritchie", "Linus Torvalds"], correct: 0 },
        { category: "COMPUTING", q: "Which protocol is used for secure web browsing?", options: ["HTTP", "FTP", "HTTPS", "SSH"], correct: 2 },
        { category: "COMPUTING", q: "What does 'AI' stand for in technology?", options: ["Automated Intelligence", "Artificial Intelligence", "Algorithmic Input", "Augmented Intelligence"], correct: 1 },
        { category: "COMPUTING", q: "What is the name of the first computer bug?", options: ["Moth", "Beetle", "Cricket", "Ant"], correct: 0 },

        // 🌍 GENERAL KNOWLEDGE (Namibia)
        { category: "GENERAL KNOWLEDGE", q: "What is the capital city of Namibia?", options: ["Walvis Bay", "Swakopmund", "Windhoek", "Oshakati"], correct: 2 },
        { category: "GENERAL KNOWLEDGE", q: "What is the national animal of Namibia?", options: ["Lion", "Oryx", "Elephant", "Springbok"], correct: 1 },
        { category: "GENERAL KNOWLEDGE", q: "Which river forms the northern border of Namibia?", options: ["Orange", "Fish", "Kunene", "Zambezi"], correct: 2 },
        { category: "GENERAL KNOWLEDGE", q: "What is the official currency of Namibia?", options: ["Rand", "Dollar", "Namibian Dollar", "Pula"], correct: 2 },
        { category: "GENERAL KNOWLEDGE", q: "Which coastal town is famous for its lagoon and flamingos?", options: ["Lüderitz", "Henties Bay", "Walvis Bay", "Swakopmund"], correct: 2 },
        { category: "GENERAL KNOWLEDGE", q: "Who was the first President of Namibia?", options: ["Hifikepunye Pohamba", "Sam Nujoma", "Hage Geingob", "Nangolo Mbumba"], correct: 1 },
        { category: "GENERAL KNOWLEDGE", q: "Which desert covers much of western Namibia?", options: ["Kalahari", "Namib", "Sahara", "Mojave"], correct: 1 },
        { category: "GENERAL KNOWLEDGE", q: "What is the name of the canyon in southern Namibia?", options: ["Grand Canyon", "Fish River Canyon", "Blyde River Canyon", "Skeleton Coast"], correct: 1 },
        { category: "GENERAL KNOWLEDGE", q: "What is the largest ethnic group in Namibia?", options: ["Herero", "Owambo", "Damara", "Nama"], correct: 1 },
        { category: "GENERAL KNOWLEDGE", q: "In which year did Namibia gain independence?", options: ["1989", "1990", "1991", "1988"], correct: 1 },
        { category: "GENERAL KNOWLEDGE", q: "Which Namibian athlete won silver medals in the 1996 Olympics?", options: ["Frankie Fredericks", "Christine Mboma", "Helalia Johannes", "Lukas"], correct: 0 },
        { category: "GENERAL KNOWLEDGE", q: "What is the name of the ghost town in the Namib desert?", options: ["Kolmanskop", "Pomona", "Elizabeth Bay", "All of the above"], correct: 3 },
        { category: "GENERAL KNOWLEDGE", q: "Who composed the Namibian national anthem?", options: ["Axali Doëseb", "Nangolo Mbumba", "Sam Nujoma", "Peter Mweshihange"], correct: 0 },
        { category: "GENERAL KNOWLEDGE", q: "What is the highest court in Namibia?", options: ["High Court", "Supreme Court", "Magistrate Court", "Labour Court"], correct: 1 },
        { category: "GENERAL KNOWLEDGE", q: "Which is the deepest canyon in Africa, located in Namibia?", options: ["Fish River Canyon", "Blyde River", "Victoria Falls", "Augrabies"], correct: 0 },

        // 📐 MATHS
        { category: "MATHS", q: "What is 25 + 37?", options: ["52", "62", "72", "82"], correct: 1 },
        { category: "MATHS", q: "What is 9 × 6?", options: ["54", "56", "58", "60"], correct: 0 },
        { category: "MATHS", q: "What is the square root of 81?", options: ["7", "8", "9", "10"], correct: 2 },
        { category: "MATHS", q: "If a triangle has angles 30° and 60°, what is the third angle?", options: ["60°", "70°", "80°", "90°"], correct: 3 },
        { category: "MATHS", q: "What is 100 ÷ 5?", options: ["15", "20", "25", "30"], correct: 1 },
        { category: "MATHS", q: "Solve for x: 2x + 3 = 11", options: ["3", "4", "5", "6"], correct: 1 },
        { category: "MATHS", q: "What is the area of a rectangle 6 cm by 9 cm?", options: ["54 cm²", "48 cm²", "63 cm²", "72 cm²"], correct: 0 },
        { category: "MATHS", q: "What is 15% of 200?", options: ["20", "25", "30", "35"], correct: 2 },
        { category: "MATHS", q: "What is the probability of rolling a 4 on a fair die?", options: ["1/6", "1/5", "1/4", "1/3"], correct: 0 },
        { category: "MATHS", q: "How many sides does an octagon have?", options: ["6", "7", "8", "9"], correct: 2 },
        { category: "MATHS", q: "What is the derivative of x³?", options: ["3x²", "2x²", "x²", "3x"], correct: 0 },
        { category: "MATHS", q: "If log₁₀(1000) = ?", options: ["2", "3", "4", "10"], correct: 1 },
        { category: "MATHS", q: "What is the next prime number after 19?", options: ["21", "23", "22", "24"], correct: 1 },
        { category: "MATHS", q: "A circle has a radius of 5 cm. What is its area (π≈3.14)?", options: ["78.5 cm²", "78 cm²", "79 cm²", "80 cm²"], correct: 0 },
        { category: "MATHS", q: "Solve for x: 3x/4 = 9", options: ["9", "10", "11", "12"], correct: 3 },

        // 🎲 WILD/RANDOM (Namibia mix)
        { category: "WILD/RANDOM", q: "What is the national bird of Namibia?", options: ["African Fish Eagle", "Crimson-breasted Shrike", "Ostrich", "Flamingo"], correct: 1 },
        { category: "WILD/RANDOM", q: "Which is the largest living land animal in Namibia?", options: ["Elephant", "Rhino", "Giraffe", "Lion"], correct: 0 },
        { category: "WILD/RANDOM", q: "Which Namibian beer brand is internationally known?", options: ["Windhoek Lager", "Tafel", "Both", "Hansa"], correct: 2 },
        { category: "WILD/RANDOM", q: "The famous red dunes of Sossusvlei are located in which national park?", options: ["Etosha", "Namib-Naukluft", "Bwabwata", "Waterberg"], correct: 1 },
        { category: "WILD/RANDOM", q: "Which animal appears on the Namibian coat of arms?", options: ["Oryx", "Lion", "Eagle", "Elephant"], correct: 0 },
        { category: "WILD/RANDOM", q: "What is the name of the shipwreck‑strewn coastline in northern Namibia?", options: ["Skeleton Coast", "Diamond Coast", "Shipwreck Coast", "Mist Coast"], correct: 0 },
        { category: "WILD/RANDOM", q: "Which fruit is Namibia a major exporter of?", options: ["Dates", "Grapes", "Apples", "Oranges"], correct: 1 },
        { category: "WILD/RANDOM", q: "Which town is known as the 'Gateway to the North'?", options: ["Oshakati", "Ondangwa", "Rundu", "Otjiwarongo"], correct: 0 },
        { category: "WILD/RANDOM", q: "What is the highest mountain in Namibia?", options: ["Brandberg", "Spitzkoppe", "Gamsberg", "Moltke"], correct: 0 },
        { category: "WILD/RANDOM", q: "Which famous meteorite landed in Namibia and is the largest known?", options: ["Hoba", "Gibeon", "Meteor", "Kalahari"], correct: 0 },
        { category: "WILD/RANDOM", q: "Who was the traditional king of the Owambo people who resisted German colonialism?", options: ["King Mandume", "King Kauluma", "King Immanuel", "King Nangolo"], correct: 0 },
        { category: "WILD/RANDOM", q: "Which German general led the colonial forces during the Herero and Nama genocide?", options: ["Von Trotha", "Von Lettow", "Rommel", "Hindenburg"], correct: 0 },
        { category: "WILD/RANDOM", q: "In which year was the University of Namibia (UNAM) founded?", options: ["1992", "1990", "1989", "1995"], correct: 0 },
        { category: "WILD/RANDOM", q: "What was the name of the 1904 battle where the Herero were defeated?", options: ["Waterberg", "Omugulugwombashe", "Cassinga", "Heckmair"], correct: 0 },
        { category: "WILD/RANDOM", q: "Who composed the melody of Namibia's national anthem?", options: ["Axali Doëseb", "Sam Nujoma", "Hidipo Hamutenya", "Pieter du Plessis"], correct: 0 },

        // 🎬 ENTERTAINMENT
        { category: "ENTERTAINMENT", q: "Who played Black Panther in the Marvel Cinematic Universe?", options: ["Chadwick Boseman", "Michael B. Jordan", "Lupita Nyong'o", "Winston Duke"], correct: 0 },
        { category: "ENTERTAINMENT", q: "Which Namibian actor starred in the film \"Megan Leavey\"?", options: ["Nambitha Mpumlwana", "Oros Mampofu", "Geraldine Chaplin", "Kate del Castillo"], correct: 0 },
        { category: "ENTERTAINMENT", q: "Which popular video game features a character named Lara Croft?", options: ["Tomb Raider", "Uncharted", "Resident Evil", "Assassin's Creed"], correct: 0 },
        { category: "ENTERTAINMENT", q: "Who sang the hit song \"Shape of You\"?", options: ["Ed Sheeran", "Justin Bieber", "Bruno Mars", "The Weeknd"], correct: 0 },
        { category: "ENTERTAINMENT", q: "Which animated film features the song \"Let It Go\"?", options: ["Frozen", "Moana", "Tangled", "The Little Mermaid"], correct: 0 },
        { category: "ENTERTAINMENT", q: "Which actress won an Oscar for her role in \"Black Swan\"?", options: ["Natalie Portman", "Mila Kunis", "Barbara Hershey", "Winona Ryder"], correct: 0 },
        { category: "ENTERTAINMENT", q: "What is the name of the fictional school in the Harry Potter series?", options: ["Hogwarts", "Beauxbatons", "Durmstrang", "Ilvermorny"], correct: 0 },
        { category: "ENTERTAINMENT", q: "Which singer is known as the \"Queen of Pop\"?", options: ["Madonna", "Britney Spears", "Lady Gaga", "Beyoncé"], correct: 0 },
        { category: "ENTERTAINMENT", q: "Who directed the movie \"Titanic\"?", options: ["James Cameron", "Steven Spielberg", "Christopher Nolan", "Peter Jackson"], correct: 0 },
        { category: "ENTERTAINMENT", q: "Which platform is known for short videos and viral dances?", options: ["TikTok", "Instagram", "Snapchat", "YouTube"], correct: 0 },
        { category: "ENTERTAINMENT", q: "Which Namibian musician released the album \"The Black Child\"?", options: ["Gazza", "The Dogz", "KP Illest", "Nianell"], correct: 2 },
        { category: "ENTERTAINMENT", q: "Who won the Academy Award for Best Actor in 2023 (for \"The Whale\")?", options: ["Brendan Fraser", "Austin Butler", "Colin Farrell", "Paul Mescal"], correct: 0 },
        { category: "ENTERTAINMENT", q: "Which streaming service produced the series \"The Crown\"?", options: ["Netflix", "Amazon Prime", "Hulu", "Disney+"], correct: 0 },
        { category: "ENTERTAINMENT", q: "What is the name of the annual Namibian music awards?", options: ["Namibia Music Awards", "Namibian Annual Music Awards (NAMA)", "NAMAs", "NAMIA"], correct: 2 },
        { category: "ENTERTAINMENT", q: "Which legendary guitarist was known as \"Slowhand\"?", options: ["Eric Clapton", "Jimmy Page", "Jimi Hendrix", "David Gilmour"], correct: 0 },

        // 🏆 SPORTS
        { category: "SPORTS", q: "Which Namibian athlete is known as the \"Namibian Express\"?", options: ["Frankie Fredericks", "Christine Mboma", "Helalia Johannes", "Ananias Shikongo"], correct: 0 },
        { category: "SPORTS", q: "What is the national sport of Namibia?", options: ["Rugby", "Football", "Cricket", "Netball"], correct: 0 },
        { category: "SPORTS", q: "How many players are on a football (soccer) team on the field?", options: ["10", "11", "12", "9"], correct: 1 },
        { category: "SPORTS", q: "Which country won the FIFA World Cup in 2018?", options: ["France", "Croatia", "Belgium", "England"], correct: 0 },
        { category: "SPORTS", q: "What is the name of the Namibian rugby union team?", options: ["Welwitschias", "Namibia Wildcats", "Desert Rhinos", "Brave Warriors"], correct: 0 },
        { category: "SPORTS", q: "Which Namibian boxer won a bronze medal at the 2016 Olympics?", options: ["Jonas Junias", "Mathias Hamunyela", "Wilberforce Mwedzi", "Tobias Nashongo"], correct: 0 },
        { category: "SPORTS", q: "How many Grand Slam singles titles did Roger Federer win?", options: ["20", "18", "21", "19"], correct: 0 },
        { category: "SPORTS", q: "Which cricket team did Namibia defeat to qualify for the 2021 T20 World Cup?", options: ["Ireland", "Zimbabwe", "Scotland", "Netherlands"], correct: 0 },
        { category: "SPORTS", q: "Who holds the record for the fastest 100m sprint?", options: ["Usain Bolt", "Tyson Gay", "Yohan Blake", "Justin Gatlin"], correct: 0 },
        { category: "SPORTS", q: "In which year did Namibia first participate in the Olympic Games?", options: ["1992", "1996", "2000", "1988"], correct: 0 },
        { category: "SPORTS", q: "Which Namibian sprinter won silver in both 100m and 200m at the 1992 Olympics?", options: ["Frankie Fredericks", "Christine Mboma", "Helalia Johannes", "Ananias Shikongo"], correct: 0 },
        { category: "SPORTS", q: "Which Namibian football club has won the most Premier League titles?", options: ["Black Africa", "Civics", "Orlando Pirates", "African Stars"], correct: 0 },
        { category: "SPORTS", q: "Who won the 2022 FIFA World Cup?", options: ["Argentina", "France", "Morocco", "Croatia"], correct: 0 },
        { category: "SPORTS", q: "Which Namibian cyclist completed the Tour de France in 2015?", options: ["Dan Craven", "Tilman von der Schulenburg", "Martin Freyer", "Dirk Coetzee"], correct: 0 }
    ];

    generateSynchronizedBoardTracks();
    deployTokenPawnsToLaunchBases();
    updateActivePlayerHUD();

    function generateSynchronizedBoardTracks() {
        gameSessionState.players.forEach(player => {
            const trackContainer = document.getElementById(`track-p${player.id}`);
            const approachContainer = document.getElementById(`approach-p${player.id}`);
            
            if (!trackContainer) return;

            for (let blockIndex = 1; blockIndex <= 10; blockIndex++) {
                const node = document.createElement("div");
                node.className = "track-node";
                node.id = `quad-${player.id}-node-${blockIndex}`;

                const numberLabel = document.createElement("span");
                numberLabel.className = "node-num";
                numberLabel.innerText = blockIndex;
                node.appendChild(numberLabel);

                if (blockIndex === 3) {
                    node.classList.add("node-hazard");
                    node.style.borderColor = "#8A2BE2"; 
                    node.innerHTML += `
                        <span class="node-icon"><i class="fas fa-user-ninja" style="color: #A855F7;"></i></span>
                        <span class="node-text-label" style="font-size: 7px; opacity: 0.85; text-transform: uppercase; margin-top: 2px; letter-spacing: 0.5px; color: #A855F7;">Alien</span>
                    `;
                } else if (blockIndex === 5) {
                    node.classList.add("node-boost");
                    node.innerHTML += `
                        <span class="node-icon"><i class="fas fa-rocket"></i></span>
                        <span class="node-text-label" style="font-size: 7px; opacity: 0.85; text-transform: uppercase; margin-top: 2px; letter-spacing: 0.5px;">Boost +4</span>
                    `;
                } else if (blockIndex === 7) {
                    node.classList.add("node-hazard");
                    node.innerHTML += `
                        <span class="node-icon"><i class="fas fa-meteor"></i></span>
                        <span class="node-text-label" style="font-size: 7px; opacity: 0.85; text-transform: uppercase; margin-top: 2px; letter-spacing: 0.5px;">Rock -2</span>
                    `;
                } else if (blockIndex === 9) {
                    node.classList.add("node-boost");
                    node.style.borderColor = "#00FFFF"; 
                    node.innerHTML += `
                        <span class="node-icon"><i class="fas fa-angles-right" style="color: #00FFFF;"></i></span>
                        <span class="node-text-label" style="font-size: 7px; opacity: 0.85; text-transform: uppercase; margin-top: 2px; letter-spacing: 0.5px; color: #00FFFF;">Extra Move</span>
                    `;
                } else {
                    node.innerHTML += `
                        <span class="node-icon"><i class="fas fa-space-shuttle" style="opacity: 0.15"></i></span>
                        <span class="node-text-label" style="font-size: 6.5px; opacity: 0.3; text-transform: uppercase; margin-top: 2px;">Standard</span>
                    `;
                }
                trackContainer.appendChild(node);
            }

            for (let approachIndex = 11; approachIndex <= 12; approachIndex++) {
                const appNode = document.createElement("div");
                appNode.className = "approach-node";
                appNode.id = `quad-${player.id}-node-${approachIndex}`;
                appNode.innerText = approachIndex === 12 ? "FINAL" : "ALIGN";
                approachContainer.appendChild(appNode);
            }
        });
    }

    function deployTokenPawnsToLaunchBases() {
        gameSessionState.activePlayerQueue.forEach(player => {
            const pawn = document.createElement("div");
            pawn.className = `token-pawn ${player.tokenClass}`;
            pawn.id = `token-component-p${player.id}`;
            pawn.innerHTML = `<i class="fas ${getPawnIcon(player.id)}"></i>`;
            
            const launchBase = document.getElementById(`p${player.id}-launch`);
            if (launchBase) launchBase.appendChild(pawn);
        });
    }

    function getPawnIcon(playerId) {
        const icons = { 1: "fa-globe", 2: "fa-rocket", 3: "fa-star", 4: "fa-moon" };
        return icons[playerId] || "fa-user-astronaut";
    }

    function updateActivePlayerHUD() {
        const currentPilot = gameSessionState.activePlayerQueue[gameSessionState.activeTurnIndex];
        const displayField = document.getElementById("activePlayerDisplay");
        
        if (displayField) {
            displayField.innerText = currentPilot.label.toUpperCase();
            displayField.style.color = currentPilot.color;
        }

        if (gameSessionState.skipNextTurnPlayers[currentPilot.id]) {
            setTimeout(() => {
                showSystemModal(
                    "Alien Containment Protocol", 
                    `ALIEN DEBUSH PROTOCOL: ${currentPilot.label.toUpperCase()} must resolve custom containment operations this round to clean out matrix lockouts.`, 
                    "warning"
                );
                delete gameSessionState.skipNextTurnPlayers[currentPilot.id];
                advanceToNextPlayerTurn();
            }, 600);
        }
    }

    const spinBtn = document.getElementById("spinBtn");
    const spinningWheel = document.getElementById("spinningWheel");

    if (spinBtn && spinningWheel) {
        spinBtn.addEventListener("click", () => {
            if (gameSessionState.wheelIsSpinning) return;

            gameSessionState.wheelIsSpinning = true;
            spinBtn.disabled = true;

            playAudio("decisionTime");

            // UPDATED: 5-second spin with many rotations for dramatic effect
            const longSpin = Math.floor(Math.random() * 1440) + 3600; // 3600 to 5040 degrees (10-14 full spins)
            spinningWheel.style.transform = `rotate(${longSpin}deg)`;
            spinningWheel.style.transition = "transform 5s cubic-bezier(0.1, 0.95, 0.3, 1.05)"; // Smooth 5-second animation

            setTimeout(() => {
                stopAudio("decisionTime");
                gameSessionState.wheelIsSpinning = false;
                spinBtn.disabled = false;
                
                const absoluteFinalHeading = longSpin % 360;
                evaluateWheelOutcome(absoluteFinalHeading);
                
                // reset transition to default after spin completes
                spinningWheel.style.transition = "";
            }, 5000); // 5 seconds duration
        });
    }

    function evaluateWheelOutcome(degrees) {
        const targetSegmentIndex = Math.floor(((360 - degrees) % 360) / 45) + 1;
        let selectedDeckCategory = "SCIENCE";

        switch(targetSegmentIndex) {
            case 1: selectedDeckCategory = "SCIENCE"; break;
            case 2: selectedDeckCategory = "SPACE"; break;
            case 3: selectedDeckCategory = "COMPUTING"; break;
            case 4: selectedDeckCategory = "GENERAL KNOWLEDGE"; break;
            case 5: selectedDeckCategory = "MATHS"; break;
            case 6: selectedDeckCategory = "WILD/RANDOM"; break;
            case 7: selectedDeckCategory = "ENTERTAINMENT"; break;
            case 8: selectedDeckCategory = "SPORTS"; break;
        }

        gameSessionState.currentSelectedCategory = selectedDeckCategory;
        triggerTriviaQuestionDeployment(selectedDeckCategory);
    }

    function triggerTriviaQuestionDeployment(category) {
        const filteredPool = triviaRepository.filter(q => q.category === category);
        if (filteredPool.length === 0) {
            advanceToNextPlayerTurn();
            return;
        }

        const randomQuestion = filteredPool[Math.floor(Math.random() * filteredPool.length)];
        
        const catTitle = document.getElementById("categoryTag");
        const qText = document.getElementById("questionText");
        const optionBoxWrapper = document.getElementById("optionsContainer");
        const triviaBox = document.getElementById("triviaBox");

        // Fallback layout check: matching both side panel and modal anchors
        if (catTitle && qText && optionBoxWrapper && triviaBox) {
            catTitle.innerText = randomQuestion.category;
            qText.innerText = randomQuestion.q;
            optionBoxWrapper.innerHTML = ""; 

            randomQuestion.options.forEach((option, idx) => {
                const btn = document.createElement("button");
                btn.className = "trivia-option-btn";
                btn.style.margin = "5px";
                btn.style.padding = "10px";
                btn.style.display = "block";
                btn.style.width = "100%";
                btn.innerText = option;
                btn.addEventListener("click", () => {
                    triviaBox.classList.add("hidden");
                    processedUserAnswerSelection(idx, randomQuestion.correct);
                });
                optionBoxWrapper.appendChild(btn);
            });

            triviaBox.classList.remove("hidden");
        } else {
            // Backup fallback to look for the modal layout elements in your HTML file
            const customModal = document.getElementById("customModal");
            const modalTitle = document.getElementById("modalTitle");
            const modalMessage = document.getElementById("modalMessage");
            const modalFooter = document.querySelector(".modal-footer");

            if (customModal && modalTitle && modalMessage && modalFooter) {
                modalTitle.innerText = randomQuestion.category;
                modalMessage.innerText = randomQuestion.q;
                modalFooter.innerHTML = ""; // Wipe standard confirm buttons

                randomQuestion.options.forEach((option, idx) => {
                    const btn = document.createElement("button");
                    btn.className = "action-btn";
                    btn.style.margin = "5px";
                    btn.innerText = option;
                    btn.addEventListener("click", () => {
                        customModal.classList.add("hidden");
                        processedUserAnswerSelection(idx, randomQuestion.correct);
                    });
                    modalFooter.appendChild(btn);
                });
                customModal.classList.remove("hidden");
            }
        }
    }

    function processedUserAnswerSelection(selectedIndex, correctIndex) {
        const activePilot = gameSessionState.activePlayerQueue[gameSessionState.activeTurnIndex];

        if (selectedIndex === correctIndex) {
            playAudio("correct");
            executePawnMovementVector(activePilot, 1);
        } else {
            playAudio("wrong");
            showSystemModal("Transmission Interrupted", `INCORRECT: ${activePilot.label.toUpperCase()} missed tracking parameters. Turn handed over.`, "error");
            advanceToNextPlayerTurn();
        }
    }

    function executePawnMovementVector(player, stepsToTake) {
        let proposedPosition = player.currentPos + stepsToTake;
        if (proposedPosition < 0) proposedPosition = 0;
        player.currentPos = proposedPosition;

        if (player.currentPos >= player.pathLength) {
            player.currentPos = player.pathLength;
            renderVisualPawnDisplacement(player);
            triggerVictorySequence(player);
            return;
        }

        renderVisualPawnDisplacement(player);

        setTimeout(() => {
            evaluateNodeLandingRules(player);
        }, 600);
    }

    function evaluateNodeLandingRules(player) {
        const positionKey = player.currentPos;

        if (positionKey === 3) {
            playAudio("penalty");
            gameSessionState.skipNextTurnPlayers[player.id] = true;
            showSystemModal("Alien Net Trap Active", `ALIEN AMBUSH PROTOCOL: ${player.label.toUpperCase()} caught. Operational freeze set for next round.`, "warning");
            advanceToNextPlayerTurn();
        } else if (positionKey === 5) {
            playAudio("welcome");
            showSystemModal("Hyperdrive Initialized", `BOOST DETECTED: ${player.label.toUpperCase()} moves ahead +4 nodes!`, "success");
            executePawnMovementVector(player, 4);
        } else if (positionKey === 7) {
            playAudio("meteor");
            showSystemModal("Meteor Impact Strike", `CRITICAL IMPACT: ${player.label.toUpperCase()} hit by debris. Falling back -2 spaces.`, "error");
            executePawnMovementVector(player, -2);
        } else if (positionKey === 9) {
            playAudio("correct");
            showSystemModal("Quantum Distortion Bonus", `EXTRA MOVE TRIGGERED: ${player.label.toUpperCase()} advances +1 slot.`, "success");
            executePawnMovementVector(player, 1);
        } else {
            advanceToNextPlayerTurn();
        }
    }

    function renderVisualPawnDisplacement(player) {
        const pawnComponent = document.getElementById(`token-component-p${player.id}`);
        if (!pawnComponent) return;

        pawnComponent.remove();

        if (player.currentPos === 0) {
            const baseNode = document.getElementById(`p${player.id}-launch`);
            if (baseNode) baseNode.appendChild(pawnComponent);
        } else {
            const targetGridSpace = document.getElementById(`quad-${player.id}-node-${player.currentPos}`);
            if (targetGridSpace) targetGridSpace.appendChild(pawnComponent);
        }
    }

    function advanceToNextPlayerTurn() {
        gameSessionState.activeTurnIndex = (gameSessionState.activeTurnIndex + 1) % gameSessionState.activePlayerQueue.length;
        updateActivePlayerHUD();
    }

    function triggerVictorySequence(championPlayer) {
        // Disengage the selection wheel controls
        if(spinBtn) {
            spinBtn.disabled = true;
            spinBtn.innerText = "MISSION COMPLETED";
        }
        
        // Update top-center initiative banner layout
        const displayField = document.getElementById("activePlayerDisplay");
        if (displayField) {
            displayField.innerText = `${championPlayer.label.toUpperCase()} WINS!`;
            displayField.style.color = championPlayer.color;
        }
        
        // Execute system audio tracks
        playAudio("victory");
        playAudio("victoryVoice");

        // Target your HTML's custom modal components
        const customModal = document.getElementById("customModal");
        const modalTitle = document.getElementById("modalTitle");
        const modalMessage = document.getElementById("modalMessage");
        const modalFooter = document.querySelector(".modal-footer");
        const modalIcon = document.getElementById("modalIcon");

        if (customModal && modalTitle && modalMessage && modalFooter) {
            // Apply victorious visual theme parameters
            modalTitle.innerText = "CELESTIAL ORBIT ATTAINED!";
            modalTitle.style.color = championPlayer.color;
            
            modalMessage.innerHTML = `
                <strong>CONGRATULATIONS, PILOT!</strong><br><br>
                The <span style="color: ${championPlayer.color}; font-weight: bold;">${championPlayer.label.toUpperCase()}</span> 
                has successfully navigated all orbital quadrants and arrived safely back at Earth Base Station.
            `;
            
            // Swap standard warning/info icon to a golden victory crown
            if (modalIcon) {
                modalIcon.className = "fas fa-crown";
                modalIcon.style.color = "#FFD700";
                modalIcon.style.textShadow = "0 0 20px rgba(255, 215, 0, 0.6)";
            }

            // Provide custom refresh/restart button choice within the footer matrix
            modalFooter.innerHTML = `
                <button id="modalActionBtn" class="action-btn modal-confirm-btn" style="background: linear-gradient(135deg, #00FF00, #009900);">
                    RE-INITIALIZE SIMULATION
                </button>
            `;
            
            // Setup page reload logic when they accept the matrix confirmation
            document.getElementById("modalActionBtn").addEventListener("click", () => {
                customModal.classList.add("hidden");
                window.location.reload();
            });

            const closeX = document.getElementById("modalCloseX");
            if (closeX) {
                closeX.addEventListener("click", () => {
                    customModal.classList.add("hidden");
                });
            }

            // Expose the modal window container safely
            customModal.classList.remove("hidden");
        } else {
            // Absolute native fallback statement if document structures are missing
            alert(`MISSION ACCOMPLISHED!\n\nPilot ${championPlayer.label.toUpperCase()} arrived back at Earth!`);
        }
    }

    function showSystemModal(title, text, styleMode) {
        // Wire into your HTML's customModal structure smoothly
        const customModal = document.getElementById("customModal");
        const modalTitle = document.getElementById("modalTitle");
        const modalMessage = document.getElementById("modalMessage");
        const modalFooter = document.querySelector(".modal-footer");
        const modalIcon = document.getElementById("modalIcon");

        if (customModal && modalTitle && modalMessage && modalFooter) {
            modalTitle.innerText = title.toUpperCase();
            modalMessage.innerText = text;
            
            // Set style context
            if (modalIcon) {
                modalIcon.className = styleMode === "success" ? "fas fa-check-circle" : 
                                      styleMode === "error" ? "fas fa-times-circle" : "fas fa-exclamation-triangle";
            }

            modalFooter.innerHTML = `<button id="modalActionBtn" class="action-btn modal-confirm-btn">ACKNOWLEDGE MATRIX</button>`;
            
            const closeFn = () => customModal.classList.add("hidden");
            document.getElementById("modalActionBtn").addEventListener("click", closeFn);
            
            const closeX = document.getElementById("modalCloseX");
            if (closeX) closeX.addEventListener("click", closeFn);

            customModal.classList.remove("hidden");
        } else {
            // Fallback to absolute viewport overlay banner if DOM layout isn't ready
            const alertBox = document.createElement("div");
            alertBox.className = `system-alert-banner ${styleMode}`;
            alertBox.innerHTML = `
                <div class="alert-content-box">
                    <h4>${title.toUpperCase()}</h4>
                    <p>${text}</p>
                    <button class="alert-close-btn">DISMISS</button>
                </div>
            `;
            document.body.appendChild(alertBox);
            const closeFn = () => { if (alertBox.parentNode) alertBox.parentNode.removeChild(alertBox); };
            alertBox.querySelector(".alert-close-btn").addEventListener("click", closeFn);
            setTimeout(closeFn, 4000); 
        }
    }
});