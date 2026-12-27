/* itsAllaboutJESUS - content_v1.3.0.js
 * All teaching content (data only, no logic). VERSION must match app_v1.3.0.js,
 * styles_v1.3.0.css, sw.js, manifest.webmanifest, README.md and CHANGELOG.md.
 * Scripture quotations are from the King James Version (public domain).
 * Verses with a "t" field show text; others link out to the passage.
 */
  // NEW v1.3.0: the Gospel in brief + why knowing, loving and following Jesus leads to faith in Jesus alone
  var gospel = {
    headline: 'Saved by grace, through faith, in Jesus alone',
    short: 'We cannot earn heaven. Jesus lived the perfect life we could not, died in our place, and rose again. Salvation is God\u2019s free gift, received by trusting Jesus alone, not our good works.',
    verse: { ref: 'Ephesians 2:8\u20139', t: 'For by grace are ye saved through faith; and that not of yourselves: it is the gift of God: Not of works, lest any man should boast.' },
    steps: [
      ['God is holy and we have sinned', 'God\u2019s Law shows His perfect standard. Every one of us has fallen short, so we are guilty and cannot fix it ourselves (Romans 3:23; 6:23).'],
      ['God loved us and sent Jesus', 'Jesus, God the Son, lived without sin and died on the cross in our place, taking the punishment we deserved (Romans 5:8).'],
      ['Jesus rose from the dead', 'His resurrection proves His claims and defeats death. The good news is that He is alive (1 Corinthians 15:3\u20134).'],
      ['It is a gift, received by faith', 'Grace means undeserved favour. We are saved by trusting Jesus, not by being good enough, religious enough, or doing enough (Ephesians 2:8\u20139).'],
      ['Jesus alone, nothing added', 'Jesus said He is the only way to the Father. Faith adds nothing to His work; good works are the fruit of salvation, never its price (John 14:6; Acts 4:12).']
    ],
    why: {
      title: 'Why know, love and follow Jesus?',
      intro: 'Faith in Jesus alone is not a bare idea. It grows as you get to know Him, love Him, and follow Him. Each step helps you see why He alone can save.',
      cards: [
        { h: 'Know Him', p: 'Faith needs an object. Trusting Jesus starts with knowing who He is: the eternal Son of God who claimed to be the only way. The more you see His identity and what He did, the clearer it is why nobody and nothing else can save you.', v: { ref: 'John 17:3', t: 'And this is life eternal, that they might know thee the only true God, and Jesus Christ, whom thou hast sent.' } },
        { h: 'Love Him', p: 'Knowing about Jesus becomes trust when you see how much He loves you. We do not love Him to earn salvation. We love Him because He first loved us. Love is the proof that faith is alive, and it turns trust from duty into joy.', v: { ref: '1 John 4:19', t: 'We love him, because he first loved us.' } },
        { h: 'Follow Him', p: 'Following Jesus is how saving faith lives. We obey because we are saved, not to get saved. Walking with Him daily teaches you to rely on His grace, not your own performance, which is what \u201cJesus alone\u201d means in real life.', v: { ref: 'John 14:15', t: 'If ye love me, keep my commandments.' } }
      ],
      close: 'Know Him and you will trust Him. Love Him and you will stay with Him. Follow Him and you will show that your faith is real. All of it rests on Jesus alone, never on you.'
    },
    pray: 'Lord Jesus, I know I cannot save myself. I trust You alone: Your death for my sins and Your resurrection. Thank You for the gift of grace. Help me to know You, love You and follow You. Amen.'
  };
window.CONTENT = (function () {
  'use strict';
  var V = function (ref, t) { return t ? { ref: ref, t: t } : { ref: ref }; };

  var modules = [
    {
      id: 1, icon: '⚖️', title: 'The Human Condition & God’s Law',
      sub: 'Why we need a Savior',
      objective: 'Understand the holiness of God, sin as breaking His Law, why self-salvation fails, and the need for true repentance before spiritual rebirth.',
      lessons: [
        { id: '1.1', title: 'God’s Moral Standard',
          summary: 'The Ten Commandments show what God requires. Jesus then shows in the Sermon on the Mount that the Law reaches past outward actions to the heart.',
          points: [
            'The Ten Commandments (Exodus 20) are God’s moral standard, not a menu of suggestions.',
            'Jesus teaches that murder begins in hatred and adultery begins in lust (Matthew 5:21–28).',
            'If the standard is the heart, then no one can claim a clean record by outward behavior alone.',
            'The Law works like a mirror: it shows the problem but cannot wash the face.'],
          verses: [V('Exodus 20:3', 'Thou shalt have no other gods before me.'),
                   V('Matthew 5:28', 'But I say unto you, That whosoever looketh on a woman to lust after her hath committed adultery with her already in his heart.'),
                   V('Matthew 5:21-22')],
          reflect: 'Which commandment, read the way Jesus reads it, presses hardest on you today?' },
        { id: '1.2', title: 'Breaking God’s Law & Spiritual Death',
          summary: 'Sin is more than mistakes. It is rebellion against a holy God, and a just Judge cannot simply ignore it.',
          points: [
            'Romans 3:23 says all have sinned; there is no exception clause.',
            'Romans 6:23 names the wage: death, meaning separation from the God who is life.',
            'A good judge does not wave away a crime. Mercy that ignores justice is not goodness.',
            'The same verse that gives the wage also announces a free gift in Christ.'],
          verses: [V('Romans 3:23', 'For all have sinned, and come short of the glory of God;'),
                   V('Romans 6:23', 'For the wages of sin is death; but the gift of God is eternal life through Jesus Christ our Lord.')],
          reflect: 'Why does it matter that the verse ends with a gift rather than a wage?' },
        { id: '1.3', title: 'True Repentance (Metanoia)',
          summary: 'Repentance is a change of mind that turns a person away from sin and surrenders self-rule to God. It is more than feeling bad.',
          points: [
            'The Greek word metanoia means a change of mind that changes direction.',
            'Worldly sorrow regrets getting caught or hurt; godly sorrow grieves that God was wronged (2 Corinthians 7:10).',
            'Repentance and faith travel together: turn from sin, trust in Christ (Mark 1:15).',
            'Repentance is not earning forgiveness; it is receiving it with open hands.'],
          verses: [V('Acts 3:19', 'Repent ye therefore, and be converted, that your sins may be blotted out, when the times of refreshing shall come from the presence of the Lord;'),
                   V('2 Corinthians 7:10', 'For godly sorrow worketh repentance to salvation not to be repented of: but the sorrow of the world worketh death.'),
                   V('Mark 1:15')],
          reflect: 'Is there an area where you feel regret but have not yet turned?' },
        { id: '1.4', title: 'Being “Born Again”',
          summary: 'Jesus told Nicodemus, a moral and religious teacher, that he needed new birth. Reformation is not regeneration.',
          points: [
            'Nicodemus had everything religion could offer, yet Jesus said he must be born again (John 3).',
            'New birth is the Spirit’s work, like wind: unseen but unmistakable in its effects.',
            'We receive it through repentance and faith, not through effort or heritage.',
            'John 3:16 follows directly: God’s love provides the way.'],
          verses: [V('John 3:3', 'Verily, verily, I say unto thee, Except a man be born again, he cannot see the kingdom of God.'),
                   V('John 3:16', 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.'),
                   V('Titus 3:5')],
          reflect: 'What would it mean to stop trying to improve yourself and ask to be made new?' }
      ]
    },
    {
      id: 2, icon: '✨', title: 'Who Is Jesus?',
      sub: 'The identity of God & the seven “I AM” statements',
      objective: 'Examine Jesus’ own claims to deity through the seven “I AM” (ego eimi) declarations in the Gospel of John.',
      lessons: [
        { id: '2.1', title: 'The Absolute “I AM”',
          summary: 'When Jesus said “Before Abraham was, I am,” He used the divine name God gave Moses at the burning bush.',
          points: [
            'Exodus 3:14: God revealed Himself to Moses as “I AM THAT I AM.”',
            'In John 8:58 Jesus does not say “I was” but “I am,” claiming eternal existence.',
            'His hearers understood the claim at once and picked up stones (John 8:59).',
            'C. S. Lewis argued that a man making such claims could not be merely a good teacher: he is a liar, a lunatic, or Lord. Critics reply that this assumes the Gospel accounts are accurate, which is why Modules 4 and 5 examine the evidence.'],
          verses: [V('John 8:58', 'Jesus said unto them, Verily, verily, I say unto you, Before Abraham was, I am.'),
                   V('Exodus 3:14', 'And God said unto Moses, I AM THAT I AM: and he said, Thus shalt thou say unto the children of Israel, I AM hath sent me unto you.')],
          reflect: 'Why would Jesus’ audience react so strongly to two small words?',
          tool: { to: '#/iam', label: 'Open the Seven I AMs' } },
        { id: '2.2', title: 'Sustenance & Guidance',
          summary: 'Bread of Life and Light of the World: Jesus claims to meet our deepest hunger and to dispel our darkness.',
          points: [
            'Bread of Life (John 6:35): the sole source of lasting spiritual satisfaction, echoing manna in the wilderness.',
            'Light of the World (John 8:12): He dispels spiritual darkness and moral blindness.',
            'Both statements are offers: “he that cometh to me,” “he that followeth me.”'],
          verses: [V('John 6:35', 'And Jesus said unto them, I am the bread of life: he that cometh to me shall never hunger; and he that believeth on me shall never thirst.'),
                   V('John 8:12', 'Then spake Jesus again unto them, saying, I am the light of the world: he that followeth me shall not walk in darkness, but shall have the light of life.')],
          reflect: 'What are you tempted to feed on that never really satisfies?',
          tool: { to: '#/iam/1', label: 'Explore Bread & Light' } },
        { id: '2.3', title: 'Salvation & Protection',
          summary: 'The Door and the Good Shepherd: Jesus is the one way into God’s fold and the one who dies for His sheep.',
          points: [
            'The Door (John 10:9): the exclusive entrance to salvation and safe pasture.',
            'The Good Shepherd (John 10:11): He lays down His life, unlike a hired hand who flees.',
            'Both draw on Psalm 23 and Ezekiel 34, where God Himself promises to shepherd His people.'],
          verses: [V('John 10:9', 'I am the door: by me if any man enter in, he shall be saved, and shall go in and out, and find pasture.'),
                   V('John 10:11', 'I am the good shepherd: the good shepherd giveth his life for the sheep.')],
          reflect: 'What does it mean to you that the Shepherd gives His life rather than protects Himself?',
          tool: { to: '#/iam/3', label: 'Explore Door & Shepherd' } },
        { id: '2.4', title: 'Victory, Truth & Fruitfulness',
          summary: 'Resurrection and Life, the Way, the Truth and the Life, and the True Vine.',
          points: [
            'John 11:25: power over death, spoken minutes before He raised Lazarus.',
            'John 14:6: a claim to exclusivity that cannot be softened; He is the bridge to the Father.',
            'John 15:1, 5: apart from Him believers can do nothing of eternal fruit; abiding is the source.'],
          verses: [V('John 11:25', 'Jesus said unto her, I am the resurrection, and the life: he that believeth in me, though he were dead, yet shall he live:'),
                   V('John 14:6', 'Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me.'),
                   V('John 15:5', 'I am the vine, ye are the branches: He that abideth in me, and I in him, the same bringeth forth much fruit: for without me ye can do nothing.')],
          reflect: 'Which of these three do you most need to hear today?',
          tool: { to: '#/iam/5', label: 'Explore these three' } },
        { id: '2.5', title: 'Fulfilled Messianic Prophecy',
          summary: 'Hundreds of years before Christ, Hebrew Scripture pointed to a coming King and suffering Servant. Christians see the pattern fulfilled in Jesus.',
          points: [
            'Examples: birthplace (Micah 5:2), the suffering Servant (Isaiah 53), the pierced hands and feet (Psalm 22).',
            'The Isaiah scroll found among the Dead Sea Scrolls predates Jesus’ birth by roughly a century or more, so the text was not written after the fact.',
            'Counts of fulfilled prophecies vary (often cited as 300+) depending on how a “prophecy” is defined. Famous probability calculations are debated, so the stronger case is the specific, convergent details rather than one big number.'],
          verses: [V('Micah 5:2', 'But thou, Beth-lehem Ephratah, though thou be little among the thousands of Judah, yet out of thee shall he come forth unto me that is to be ruler in Israel; whose goings forth have been from of old, from everlasting.'),
                   V('Psalm 22:16', '…they pierced my hands and my feet.'),
                   V('Isaiah 53')],
          reflect: 'Read Isaiah 53 slowly. Who does it describe?' }
      ]
    },
    {
      id: 3, icon: '🌊', title: 'What Jesus Did',
      sub: 'Ministry & miracles',
      objective: 'Study the miracles as historical claims and as signs that Jesus has authority over creation, disease, darkness, death and sin.',
      lessons: [
        { id: '3.1', title: 'Authority Over Nature',
          summary: 'Calming a storm and walking on water: acts the Old Testament attributes to Yahweh alone.',
          points: [
            'Job 9:8 and Psalm 107:29 describe God treading the waves and stilling the storm.',
            'In Mark 4 Jesus speaks and the sea obeys; the disciples’ fear shifts from the storm to Him.',
            'In Matthew 14 He walks on the sea, and the disciples worship Him.'],
          verses: [V('Mark 4:39', 'And he arose, and rebuked the wind, and said unto the sea, Peace, be still. And the wind ceased, and there was a great calm.'),
                   V('Matthew 14:22-33'), V('Psalm 107:29')],
          reflect: 'What storm are you facing that you are trying to calm yourself?' },
        { id: '3.2', title: 'Authority Over Sickness & Darkness',
          summary: 'Healing the blind, lepers and paralytics, and casting out demons: signs of the curse being reversed.',
          points: [
            'Healings were public and specific: a man born blind (John 9), ten lepers (Luke 17).',
            'Casting out demons shows authority over spiritual forces (Mark 5:1–20).',
            'Each healing foreshadows the day when Revelation 21 removes all pain.'],
          verses: [V('John 9:25', '…one thing I know, that, whereas I was blind, now I see.'),
                   V('Luke 17:11-19'), V('Mark 5:1-20')],
          reflect: 'What does it say about Jesus’ heart that He touched lepers?' },
        { id: '3.3', title: 'Authority Over Death',
          summary: 'Jairus’s daughter, the widow of Nain’s son, and Lazarus after four days in the tomb.',
          points: [
            'Three cases show escalating difficulty: just died, on the way to burial, four days dead.',
            'At Lazarus’s tomb Jesus both wept and commanded, showing compassion and power together.',
            'These raisings point to His own resurrection, where He defeats death for good.'],
          verses: [V('John 11:43', '…he cried with a loud voice, Lazarus, come forth.'),
                   V('Mark 5:35-43'), V('Luke 7:11-17')],
          reflect: 'Why do you think Jesus wept before He raised Lazarus?' },
        { id: '3.4', title: 'Authority Over Sin',
          summary: 'When Jesus forgave a paralytic’s sins, He claimed a right that belongs only to God, then healed him to prove it.',
          points: [
            'The scribes reasoned correctly: only God can forgive sins (Mark 2:7).',
            'Jesus accepted their premise and demonstrated His authority with a visible miracle.',
            'The deeper miracle is forgiveness; the physical healing is the sign.'],
          verses: [V('Mark 2:7', 'Why doth this man thus speak blasphemies? who can forgive sins but God only?'),
                   V('Mark 2:10', '…that ye may know that the Son of man hath power on earth to forgive sins…'),
                   V('Mark 2:1-12')],
          reflect: 'Which do you need more: a visible miracle, or forgiveness?' }
      ]
    },
    {
      id: 4, icon: '✝️', title: 'The Cross & The Empty Tomb',
      sub: 'Death & resurrection',
      objective: 'Grasp how the Cross satisfies God’s justice and mercy, and weigh the historical case for the bodily resurrection.',
      lessons: [
        { id: '4.1', title: 'The Great Exchange',
          summary: 'Substitutionary atonement: Jesus bore the penalty for sin so that repentant sinners can be declared righteous.',
          points: [
            'Justice is satisfied: sin is punished, not ignored.',
            'Mercy is given: the Judge Himself steps in to pay.',
            'Our sin is counted to Christ; His righteousness is counted to those who trust Him (2 Corinthians 5:21).'],
          verses: [V('2 Corinthians 5:21', 'For he hath made him to be sin for us, who knew no sin; that we might be made the righteousness of God in him.'),
                   V('Isaiah 53:5', 'But he was wounded for our transgressions, he was bruised for our iniquities: the chastisement of our peace was upon him; and with his stripes we are healed.'),
                   V('Romans 3:25-26')],
          reflect: 'What changes if the Cross is not only an example but a substitution for you?' },
        { id: '4.2', title: 'The Reality of the Crucifixion',
          summary: 'Roman scourging and crucifixion were brutal and carefully carried out, which is why the “swoon theory” fails.',
          points: [
            'Roman soldiers were experienced executioners; confirming death was part of their job.',
            'John 19:34 records a spear thrust bringing blood and water, which medical writers have discussed as consistent with death.',
            'A half-dead man could not have rolled the stone, overpowered guards and convinced disciples he had conquered death.',
            'Even skeptical historians accept that Jesus died by crucifixion.'],
          verses: [V('John 19:34', 'But one of the soldiers with a spear pierced his side, and forthwith came there out blood and water.'),
                   V('John 19:1-18')],
          reflect: 'Why does it matter that the Gospels describe His death so plainly?' },
        { id: '4.3', title: 'The Minimal Facts Case',
          summary: 'A few historical facts, accepted by most critical scholars, must be explained by any theory of what happened after the crucifixion.',
          points: [
            'Jesus died by crucifixion.',
            'His disciples sincerely believed they saw Him risen.',
            'Paul, a persecutor, and James, a skeptic, changed completely.',
            'The tomb was found empty (accepted by a majority of scholars, though not all).',
            'Paul passes on an early creed (1 Corinthians 15:3–8) that many scholars date to within a few years of the event.'],
          verses: [V('1 Corinthians 15:3-4', 'For I delivered unto you first of all that which I also received, how that Christ died for our sins according to the scriptures; And that he was buried, and that he rose again the third day according to the scriptures:'),
                   V('1 Corinthians 15:5-8')],
          reflect: 'Which explanation best fits all the facts together?' },
        { id: '4.4', title: 'The Conversion of Skeptics',
          summary: 'The brother who doubted and the persecutor who hunted Christians both staked their lives on a risen Christ.',
          points: [
            'John 7:5 says His brothers did not believe in Him during His ministry.',
            'First Corinthians 15:7 records a personal appearance to James, who became a leader in Jerusalem.',
            'Saul of Tarsus, a violent persecutor, became Paul the apostle (Acts 9).',
            'Early writers, including Josephus on James, report that these men suffered for their faith.'],
          verses: [V('John 7:5', 'For neither did his brethren believe in him.'),
                   V('1 Corinthians 15:7'), V('Acts 9:1-22')],
          reflect: 'What would it take to change your mind about something you opposed?' }
      ]
    },
    {
      id: 5, icon: '🏺', title: 'Physical & Historical Evidence',
      sub: 'Why He is real',
      objective: 'Equip the learner with extra-biblical, archaeological and manuscript evidence for the reliability of the New Testament.',
      lessons: [
        { id: '5.1', title: 'Non-Christian Historians',
          summary: 'Ancient writers who were not followers of Jesus still mention Him and the movement He began.',
          points: [
            'Tacitus (Annals 15.44): Christ was executed under Pontius Pilate during Tiberius’s reign.',
            'Josephus (Antiquities 18 and 20): mentions Jesus and James; the longer passage in book 18 shows signs of later editing, but most scholars think a core mention is authentic.',
            'Pliny the Younger (Letter 10.96): Christians sang to Christ “as to a god.”',
            'Suetonius and Lucian also refer to Christ and Christians; Lucian mocks a crucified founder whom they worshiped.'],
          verses: [V('Luke 3:1-2')],
          reflect: 'What does it mean that critics, not just fans, record the same outline?' },
        { id: '5.2', title: 'Archaeological Confirmations',
          summary: 'Discoveries have confirmed people, places and details in the Gospels.',
          points: [
            'The Pilate Stone (Caesarea) names Pontius Pilate as prefect of Judea.',
            'The Caiaphas ossuary (Jerusalem) is widely attributed to the high priest’s family.',
            'The Pool of Bethesda (John 5) and Pool of Siloam (John 9) were once doubted and have been excavated.',
            'Excavations in Nazareth show a small first-century village, matching the Gospels.',
            'Archaeology confirms the setting; it cannot prove miracles, which rest on testimony.'],
          verses: [V('John 5:2'), V('John 9:7')],
          reflect: 'Why do small, incidental details matter for trusting a document?' },
        { id: '5.3', title: 'Manuscript Reliability',
          summary: 'The New Testament is the best-attested ancient text by a wide margin.',
          points: [
            'About 5,800+ Greek manuscripts, 10,000+ Latin and 9,300+ other early translations are commonly cited.',
            'Copies exist within decades to a few centuries of the originals; for many classical authors the gap is about 1,000 years.',
            'Differences among manuscripts are mostly spelling and word order; none changes a core Christian teaching.',
            'Counts are updated as catalogues grow, so treat the figures as approximate.'],
          verses: [V('2 Peter 1:16', 'For we have not followed cunningly devised fables, when we made known unto you the power and coming of our Lord Jesus Christ, but were eyewitnesses of his majesty.')],
          reflect: 'How does a large number of early copies protect a text from tampering?' },
        { id: '5.4', title: 'Undesigned Coincidences',
          summary: 'Small, interlocking details across Gospels fit together without sign of collusion.',
          points: [
            'John 6:5 has Jesus ask Philip where to buy bread. Luke 9:10 places the scene near Bethsaida, and John 1:44 says Philip was from Bethsaida: a natural question to ask him.',
            'Matthew 14:1–2 has Herod speak to “his servants,” and Luke 8:3 mentions Joanna, wife of Herod’s steward, among Jesus’ followers: a likely source of court news.',
            'Such fit suggests independent eyewitness memory rather than coordinated invention.'],
          verses: [V('John 6:5-7'), V('Luke 9:10'), V('Luke 8:3')],
          reflect: 'Can you spot another place where one Gospel explains a detail in another?' }
      ]
    },
    {
      id: 6, icon: '👑', title: 'Following the King',
      sub: 'The Beatitudes & Revelation, now and forever',
      objective: 'Live out the values of Christ’s kingdom today while anchoring hope in His promised return, final judgment and eternal reign.',
      lessons: [
        { id: '6.1', title: 'The Beatitudes: Character of the Kingdom',
          summary: 'Eight blessings that portray the born-again believer and turn the world’s values upside down.',
          points: [
            'Poor in spirit, mourning over sin, meek, hungry for righteousness, merciful, pure in heart, peacemaking, persecuted.',
            'They are a portrait of character, not a ladder to earn the kingdom.',
            'Each blessing comes with a promise that begins now and is completed later.'],
          verses: [V('Matthew 5:3', 'Blessed are the poor in spirit: for theirs is the kingdom of heaven.'),
                   V('Matthew 5:8', 'Blessed are the pure in heart: for they shall see God.'),
                   V('Matthew 5:3-12')],
          reflect: 'Which beatitude seems least like you? Why?',
          tool: { to: '#/beat', label: 'Take the Heart-Check' } },
        { id: '6.2', title: 'Walking With Christ Daily',
          summary: 'Grace-driven obedience, prayer, reading Scripture in context, and sharing the gospel with gentleness.',
          points: [
            'We are saved by grace through faith, then walk in good works as the fruit, not the root.',
            'Obedience flows from love: “If ye love me, keep my commandments.”',
            'Pray, read Scripture in context, belong to a local church, and speak of Christ with gentleness and respect (1 Peter 3:15).'],
          verses: [V('Ephesians 2:8-9', 'For by grace are ye saved through faith; and that not of yourselves: it is the gift of God: Not of works, lest any man should boast.'),
                   V('John 14:15', 'If ye love me, keep my commandments.'),
                   V('1 Peter 3:15')],
          reflect: 'What is one small daily habit that would keep you close to Him?' },
        { id: '6.3', title: 'Revelation: The Return of the King & Final Judgment',
          summary: 'Scripture teaches that Christ will return as conquering King, defeat evil and judge justly.',
          points: [
            'Revelation 19 shows Christ returning as King of kings and Lord of lords.',
            'Satan is defeated, and the Great White Throne judgment follows (Revelation 20).',
            'Christians differ on timing details such as the tribulation and millennium; the central hope of His return is shared.'],
          verses: [V('Revelation 19:16', 'And he hath on his vesture and on his thigh a name written, KING OF KINGS, AND LORD OF LORDS.'),
                   V('Revelation 20:11-15'), V('Acts 1:11')],
          reflect: 'How does knowing the ending change the way you live now?',
          tool: { to: '#/rev', label: 'Open the Revelation Explorer' } },
        { id: '6.4', title: 'All Things Made New',
          summary: 'The New Heaven and New Earth: no more sin, death, mourning or pain, and life face to face with God.',
          points: [
            'God dwells with His people, and every tear is wiped away (Revelation 21:3–4).',
            'Creation is renewed, not discarded.',
            'The deepest joy is seeing His face (Revelation 22:4).'],
          verses: [V('Revelation 21:4', 'And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying, neither shall there be any more pain: for the former things are passed away.'),
                   V('Revelation 22:4', 'And they shall see his face; and his name shall be in their foreheads.')],
          reflect: 'What are you most looking forward to?' }
      ]
    }
  ];

  var iams = [
    { n: 1, en: 'I AM the Bread of Life', ref: 'John 6:35', gr: 'ἐγώ εἰμι ὁ ἄρτος τῆς ζωῆς', tr: 'egō eimi ho artos tēs zōēs',
      ot: 'Manna in the wilderness (Exodus 16): God fed Israel daily. Jesus says He Himself is the food that lasts.',
      need: 'Hunger for meaning and satisfaction', pic: '🍞',
      body: 'People can be full and still empty. Jesus offers Himself as the sole source of eternal spiritual satisfaction.',
      ask: 'What do you keep going back to that never fills you?' },
    { n: 2, en: 'I AM the Light of the World', ref: 'John 8:12', gr: 'ἐγώ εἰμι τὸ φῶς τοῦ κόσμου', tr: 'egō eimi to phōs tou kosmou',
      ot: 'The pillar of fire (Exodus 13:21), Psalm 27:1 “The LORD is my light,” and Isaiah 9:2. Said during the Feast of Tabernacles, when great lamps were lit in the temple.',
      need: 'Direction and moral clarity', pic: '💡',
      body: 'He dispels spiritual darkness and moral blindness, and promises “the light of life” to those who follow.',
      ask: 'Where do you feel you are walking in the dark?' },
    { n: 3, en: 'I AM the Door', ref: 'John 10:9', gr: 'ἐγώ εἰμι ἡ θύρα', tr: 'egō eimi hē thura',
      ot: 'Psalm 118:20: “This gate of the LORD, into which the righteous shall enter.”',
      need: 'Access and security', pic: '🚪',
      body: 'The exclusive entrance into God’s fold: salvation, safety and pasture come through Him.',
      ask: 'Are you trying to get in by another way?' },
    { n: 4, en: 'I AM the Good Shepherd', ref: 'John 10:11', gr: 'ἐγώ εἰμι ὁ ποιμὴν ὁ καλός', tr: 'egō eimi ho poimēn ho kalos',
      ot: 'Psalm 23, Isaiah 40:11 and Ezekiel 34, where God promises to shepherd His scattered flock Himself.',
      need: 'Care, guidance and rescue', pic: '🐑',
      body: 'He lays down His life for the sheep rather than abandoning them when danger comes.',
      ask: 'What would it look like to let Him lead you?' },
    { n: 5, en: 'I AM the Resurrection and the Life', ref: 'John 11:25', gr: 'ἐγώ εἰμι ἡ ἀνάστασις καὶ ἡ ζωή', tr: 'egō eimi hē anastasis kai hē zōē',
      ot: 'Job 19:25–26, Isaiah 26:19 and Daniel 12:2 anticipate resurrection from the dead.',
      need: 'Hope in the face of death', pic: '🌅',
      body: 'Spoken to a grieving Martha, then proved at Lazarus’s tomb: sovereign power over physical and spiritual death.',
      ask: 'Do you believe this? (John 11:26)' },
    { n: 6, en: 'I AM the Way, the Truth, and the Life', ref: 'John 14:6', gr: 'ἐγώ εἰμι ἡ ὁδὸς καὶ ἡ ἀλήθεια καὶ ἡ ζωή', tr: 'egō eimi hē hodos kai hē alētheia kai hē zōē',
      ot: 'Psalm 86:11: “Teach me thy way, O LORD; I will walk in thy truth.”',
      need: 'A path to God', pic: '🧭',
      body: 'The exclusive bridge to the Father. This claim is either the heart of the gospel or an offense; Jesus allows no middle reading.',
      ask: 'How do you respond to a claim this specific?' },
    { n: 7, en: 'I AM the True Vine', ref: 'John 15:1, 5', gr: 'ἐγώ εἰμι ἡ ἄμπελος ἡ ἀληθινή', tr: 'egō eimi hē ampelos hē alēthinē',
      ot: 'Israel as God’s vine (Psalm 80:8–16, Isaiah 5:1–7), which failed to bear fruit. Jesus is the faithful vine.',
      need: 'Life, purpose and fruitfulness', pic: '🍇',
      body: 'He is the source of all spiritual vitality. Branches do not strain to produce fruit; they abide.',
      ask: 'Where are you trying to bear fruit on your own?' }
  ];

  var beatitudes = [
    { n: 1, name: 'Poor in spirit', ref: 'Matthew 5:3', promise: 'theirs is the kingdom of heaven',
      worldly: 'Self-sufficiency and pride', kingdom: 'Admitting spiritual bankruptcy before God',
      ask: 'Where do I act as though I do not need God?', practice: 'Begin one prayer today with “I cannot, but You can.”' },
    { n: 2, name: 'Those who mourn', ref: 'Matthew 5:4', promise: 'they shall be comforted',
      worldly: 'Excusing or hiding sin', kingdom: 'Grieving over sin, mine and the world’s',
      ask: 'What sin have I treated lightly?', practice: 'Confess one specific sin to God without excuses.' },
    { n: 3, name: 'The meek', ref: 'Matthew 5:5', promise: 'they shall inherit the earth',
      worldly: 'Asserting myself, winning at all costs', kingdom: 'Strength under control, yielded to God',
      ask: 'Where do I need to stop defending myself?', practice: 'Let one small slight go today.' },
    { n: 4, name: 'Hunger & thirst for righteousness', ref: 'Matthew 5:6', promise: 'they shall be filled',
      worldly: 'Craving status, comfort and pleasure', kingdom: 'Longing to be right with God and to live rightly',
      ask: 'What do I crave most?', practice: 'Read a Gospel passage before you check your phone.' },
    { n: 5, name: 'The merciful', ref: 'Matthew 5:7', promise: 'they shall obtain mercy',
      worldly: 'Retaliation and keeping score', kingdom: 'Forgiving as I have been forgiven',
      ask: 'Who do I owe forgiveness?', practice: 'Pray for the person who hurt you most.' },
    { n: 6, name: 'Pure in heart', ref: 'Matthew 5:8', promise: 'they shall see God',
      worldly: 'Divided loyalties, hidden motives', kingdom: 'Undivided devotion and honest motives',
      ask: 'What do I hide?', practice: 'Remove one thing that feeds a hidden sin.' },
    { n: 7, name: 'Peacemakers', ref: 'Matthew 5:9', promise: 'they shall be called the children of God',
      worldly: 'Stirring conflict or avoiding it', kingdom: 'Actively seeking reconciliation',
      ask: 'Which relationship needs the first step from me?', practice: 'Send one message of peace.' },
    { n: 8, name: 'The persecuted', ref: 'Matthew 5:10', promise: 'theirs is the kingdom of heaven',
      worldly: 'Avoiding any cost for faith', kingdom: 'Standing for Christ even when it costs',
      ask: 'What would I stop doing if it were unpopular?', practice: 'Pray for believers who face real persecution.' }
  ];

  var revelation = [
    { ref: 'Rev 1–3', title: 'The Seven Churches', jesus: 'Walks among the lampstands: He knows, commends, corrects and calls to repent.',
      note: 'Ephesus, Smyrna, Pergamum, Thyatira, Sardis, Philadelphia, Laodicea.' },
    { ref: 'Rev 4–5', title: 'The Throne & the Lamb', jesus: 'The slain Lamb alone is worthy to open the scroll of history.',
      note: 'All heaven worships Him.' },
    { ref: 'Rev 6–8', title: 'The Seven Seals', jesus: 'Opens each seal, showing that judgment is under His authority.',
      note: 'Often read as conflict, famine, death and persecution, then silence in heaven.' },
    { ref: 'Rev 8–11', title: 'The Seven Trumpets', jesus: 'Warns the world through judgments meant to call people to repent.',
      note: 'Interpreted literally, symbolically or both, depending on the tradition.' },
    { ref: 'Rev 12–14', title: 'The Conflict', jesus: 'Defeats the dragon by the blood of the Lamb; His people overcome by faithful witness.',
      note: 'The woman, the dragon and the beasts show the cosmic conflict behind history.' },
    { ref: 'Rev 15–16', title: 'The Seven Bowls', jesus: 'Pours out God’s final judgment on persistent rebellion.',
      note: 'Judgment is just and follows long warning.' },
    { ref: 'Rev 17–18', title: 'The Fall of Babylon', jesus: 'Vindicates His people by overthrowing the corrupt world system.',
      note: 'A symbol of power, wealth and idolatry opposed to God.' },
    { ref: 'Rev 19', title: 'The Return of the King', jesus: 'Returns as conquering King of kings and Lord of lords.',
      note: 'The Second Coming is the hinge of the book.' },
    { ref: 'Rev 20:1-10', title: 'The Millennium & Satan’s Defeat', jesus: 'Reigns, and Satan is bound, then finally destroyed.',
      note: 'Views differ: premillennial, amillennial and postmillennial believers read this passage differently.' },
    { ref: 'Rev 20:11-15', title: 'The Great White Throne', jesus: 'Judges the dead with perfect justice; death and Hades are destroyed.',
      note: 'Names in the Book of Life are the decisive record.' },
    { ref: 'Rev 21–22', title: 'The New Heaven & New Earth', jesus: 'Makes all things new, dwells with His people and wipes away every tear.',
      note: 'The New Jerusalem; the Tree of Life; “Surely I come quickly” (22:20).' }
  ];

  var cats = ['Sin, Law & Salvation', 'Jesus’s Claims & Ethics', 'End Times & Justice'];

  var qa = [
    { c: 0, q: 'Why can’t good people just go to heaven without Jesus?',
      a: ['The Bible’s standard is perfection, not “better than most.” Romans 3:23 says all have fallen short, and James 2:10 says breaking one point makes us accountable for the whole.',
          'If good deeds could earn heaven, the Cross would be unnecessary (Galatians 2:21). The good news is that Jesus offers His righteousness as a gift to those who trust Him.'],
      v: ['Romans 3:23', 'Ephesians 2:8-9', 'Galatians 2:21'] },
    { c: 0, q: 'What is the difference between feeling sorry and true repentance?',
      a: ['Regret focuses on consequences; repentance turns toward God and away from sin. Paul contrasts “godly sorrow” with “the sorrow of the world” (2 Corinthians 7:10).',
          'True repentance bears fruit: changed direction, confession, and reliance on Christ, not on our own resolve.'],
      v: ['2 Corinthians 7:10', 'Acts 3:19', 'Luke 3:8'] },
    { c: 0, q: 'What does “born again” actually mean?',
      a: ['It means a spiritual new beginning that God Himself gives. Jesus told Nicodemus that no one can see the kingdom of God without it (John 3:3).',
          'It is not a self-help program or joining a religion. It is the Holy Spirit giving new life to those who repent and believe.'],
      v: ['John 3:3-8', 'Titus 3:5', '2 Corinthians 5:17'] },
    { c: 1, q: 'Did Jesus actually claim to be God, or did His followers make that up later?',
      a: ['The “I AM” statements, especially John 8:58, are strong in John. Other Gospels also show Jesus forgiving sins (Mark 2:5–7), accepting worship, and answering the high priest in a way that led to a blasphemy charge (Mark 14:61–64).',
          'Opponents understood the claims clearly: they tried to stone Him for blasphemy (John 10:33). Scholars debate dating and how the claims were expressed, but the Gospel evidence shows His contemporaries took Him to claim divinity.'],
      v: ['John 8:58', 'John 10:30-33', 'Mark 14:61-64'] },
    { c: 1, q: 'Are the Beatitudes practical in the real world?',
      a: ['They are not tips for success but a description of the kingdom’s character. They cut against pride, revenge and image, which is why they feel impractical.',
          'Many see them as lived out in forgiveness, reconciliation and integrity. They are practical for living with God and others, but not a formula for worldly advantage.'],
      v: ['Matthew 5:3-12'] },
    { c: 2, q: 'Why hasn’t Jesus returned yet?',
      a: ['Peter answers that the Lord is not slow but patient, not wanting any to perish but all to come to repentance (2 Peter 3:9).',
          'Jesus said no one knows the day or hour (Matthew 24:36), so the call is to be ready and keep telling others.'],
      v: ['2 Peter 3:9', 'Matthew 24:36', 'Acts 1:7-11'] },
    { c: 2, q: 'How is eternal judgment fair?',
      a: ['Scripture presents a Judge who knows every heart and judges with perfect justice (Genesis 18:25, Revelation 20:12). Judgment is not arbitrary.',
          'Many Christians also note that God provided the way of escape at great cost (John 3:16–18). Interpretations of what judgment is like differ across Christian traditions, and honest believers wrestle with this question.'],
      v: ['Genesis 18:25', 'John 3:16-18', 'Revelation 20:11-15'] },
    { c: 2, q: 'What will life actually be like in the New Heaven and New Earth?',
      a: ['The Bible describes a renewed creation, not a vague cloud. God dwells with His people; death, mourning, crying and pain are gone (Revelation 21:3–4).',
          'We are told few details, but the heart of it is being with Christ and seeing His face (Revelation 22:4).'],
      v: ['Revelation 21:1-5', 'Revelation 22:1-5', 'Isaiah 65:17-25'] }
  ];

  var respond = {
    intro: 'If you sense God drawing you to Jesus, you do not need special words. The Bible says salvation comes through repentance and faith in Christ.',
    steps: [
      'Admit that you have sinned against a holy God (Romans 3:23).',
      'Turn from sin and self-rule (Acts 3:19).',
      'Believe that Jesus died in your place and rose again (1 Corinthians 15:3–4).',
      'Call on Him as Lord and Savior (Romans 10:9).'],
    verse: V('Romans 10:9', 'That if thou shalt confess with thy mouth the Lord Jesus, and shalt believe in thine heart that God hath raised him from the dead, thou shalt be saved.'),
    prayer: 'A prayer in your own words might sound like this: “God, I have sinned and I cannot save myself. I turn from my sin and trust Jesus, who died for me and rose again. Be my Lord and Savior, and make me new.”',
    after: 'Next: tell a trusted believer, find a Bible-teaching church, read the Gospel of John, and pray daily.'
  };

  // NEW v1.1.0: short jargon-free path for someone new to faith (ids must exist; checked by tools/check.js)
  var seeker = {
    intro: 'New to all this? Here are five short steps in a sensible order. Take your time, and ask questions along the way.',
    steps: [
      { id: '2.1', why: 'Who is Jesus, and what did He claim about Himself?' },
      { id: '1.2', why: 'Why do people need rescuing in the first place?' },
      { id: '4.1', why: 'What did the Cross actually accomplish?' },
      { id: '4.3', why: 'Is there good evidence that He rose from the dead?' },
      { id: '1.4', why: 'What does it mean to start fresh with God?' }
    ]
  };

  return { version: '1.3.0', seeker: seeker, modules: modules, iams: iams, beatitudes: beatitudes,
           revelation: revelation, cats: cats, qa: qa, respond: respond, gospel: gospel };
})();
