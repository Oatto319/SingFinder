import { PrismaClient } from "../app/generated/prisma";

const prisma = new PrismaClient();

// Placeholder/fictional demo data for testing the search feature.
// Lyrics and melody contours (semitone-delta sequences) are synthetic —
// there is no real reference audio behind these songs. Replace with real,
// licensed song data (and melodies extracted from real audio) before launch.
const songs = [
  {
    title: "คืนที่ฝนตก",
    artist: "แสงจันทร์",
    album: "ทางกลับบ้าน",
    releaseYear: 2021,
    lyrics: [
      "คืนนี้ฝนตกลงมา เหมือนน้ำตาที่เธอเคยหลั่ง",
      "ฉันยังคงเดินอยู่ตรงนี้ คิดถึงเธอทุกวันคืน",
      "ถ้าเธอได้ยินเสียงฝน อยากให้รู้ว่าฉันยังรอ",
      "แม้ฟ้าจะมืดแค่ไหน ใจฉันยังคิดถึงเธอเสมอ",
    ],
    melody: [2, 2, 1, -2, -1, 2, -2, 1, -1],
  },
  {
    title: "ทางที่เธอเดินจาก",
    artist: "ปลายฟ้า",
    album: "เส้นทางเดิม",
    releaseYear: 2019,
    lyrics: [
      "เธอเดินจากไปตรงทางนี้ ทิ้งฉันไว้กับความเงียบ",
      "คิดถึงเธอทุกครั้งที่ฝนตก เหมือนวันนั้นที่เราจากกัน",
      "ไม่รู้ว่าเธอจะกลับมาไหม แต่ใจฉันยังรอที่เดิม",
    ],
    melody: [-2, -2, 3, 1, -1, -2, 4, -1, -3],
  },
  {
    title: "Neon Nights",
    artist: "The Wanderers",
    album: "City Lights",
    releaseYear: 2022,
    lyrics: [
      "Under the neon lights, I'm searching for your face",
      "Every star tonight reminds me of your smile",
      "We used to dance beneath the city glow",
      "Now I'm walking home alone under neon nights",
    ],
    melody: [3, -1, 3, -1, -2, 2, -2, -1, 2],
  },
  {
    title: "Paper Boats",
    artist: "June Harbor",
    album: "Small Waves",
    releaseYear: 2020,
    lyrics: [
      "We made paper boats and set them on the stream",
      "Every star tonight looks just like a dream",
      "I still keep the letters that you never sent",
      "Paper boats and promises, that's how the summer went",
    ],
    melody: [1, 1, 2, -3, 1, 1, 2, -3, 1],
  },
  {
    title: "ใจกลางเมือง",
    artist: "รถไฟสายเหนือ",
    album: "เมืองที่ไม่เคยหลับ",
    releaseYear: 2023,
    lyrics: [
      "เดินอยู่กลางเมืองที่ไม่เคยหลับใหล",
      "ไฟข้างทางยังส่องสว่างไสว เหมือนหัวใจที่ยังเต้นอยู่",
      "คิดถึงเธอทุกครั้งที่รถไฟผ่าน สถานีเดิมที่เราเคยยืนรอ",
    ],
    melody: [-1, 3, -2, -2, 4, -1, -3, 2, 1],
  },
  {
    title: "หมอกบนดอย",
    artist: "ลมหนาว",
    album: "ฤดูที่จากไป",
    releaseYear: 2018,
    lyrics: [
      "หมอกลงบนดอยยามเช้า เหมือนใจฉันที่ยังคลุมเครือ",
      "อยากรู้ว่าเธอคิดถึงฉันไหม ในวันที่อากาศเริ่มเย็นลง",
      "ฤดูหนาวที่ผ่านมาโดยไม่มีเธอ มันเหงากว่าที่เคยคิดไว้",
    ],
    melody: [-3, 1, 1, 1, -4, 2, 1, -1, 2],
  },
  {
    title: "Slow Sunrise",
    artist: "Marina Cole",
    album: "Golden Hour",
    releaseYear: 2021,
    lyrics: [
      "The sun comes up slow over the empty street",
      "I'm still holding on to the warmth of yesterday",
      "Every star tonight will fade into the light",
      "But I'll keep waiting for a slow sunrise with you",
    ],
    melody: [4, -2, -1, 3, -3, 1, 2, -2, -1],
  },
  {
    title: "Echoes in the Rain",
    artist: "The Wanderers",
    album: "City Lights",
    releaseYear: 2022,
    lyrics: [
      "I hear your echoes every time it rains",
      "Under the neon lights, the memories remain",
      "We used to dance beneath the city glow",
      "Now the echoes fade the further I go",
    ],
    melody: [2, -3, 1, 2, -1, -2, 3, -2, 1],
  },
  {
    title: "ก่อนฝนจะซา",
    artist: "แสงจันทร์",
    album: "ทางกลับบ้าน",
    releaseYear: 2021,
    lyrics: [
      "อยากบอกเธอก่อนฝนจะซา ว่าใจฉันยังคิดถึงเธอเสมอ",
      "แม้ทางที่เดินจะไกลแค่ไหน ฉันจะยังรอเธอที่เดิม",
      "คืนนี้ฝนตกลงมา เหมือนน้ำตาที่ฉันเก็บไว้",
    ],
    melody: [1, 2, -1, -3, 2, 2, -2, 1, -1],
  },
  {
    title: "Small Hours",
    artist: "June Harbor",
    album: "Small Waves",
    releaseYear: 2020,
    lyrics: [
      "In the small hours I still think of you",
      "We made paper boats and set them on the stream",
      "I still keep the letters that you never sent",
      "In the small hours the city sleeps but I don't",
    ],
    melody: [-2, 3, 1, -1, -2, 3, 2, -3, 1],
  },
  {
    title: "รอยเท้าบนทราย",
    artist: "ปลายฟ้า",
    album: "เส้นทางเดิม",
    releaseYear: 2019,
    lyrics: [
      "รอยเท้าบนทรายที่เราเคยเดินด้วยกัน",
      "คลื่นซัดมันหายไป เหมือนความทรงจำที่เลือนลาง",
      "คิดถึงเธอทุกครั้งที่ฝนตก เหมือนวันนั้นที่เราจากกัน",
    ],
    melody: [-2, -1, 3, 1, -2, -1, 4, -2, -2],
  },
  {
    title: "Golden Hour",
    artist: "Marina Cole",
    album: "Golden Hour",
    releaseYear: 2021,
    lyrics: [
      "We stayed out until the golden hour came",
      "The sun comes up slow over the empty street",
      "Every star tonight will fade into the light",
      "I want to stay in this golden hour with you",
    ],
    melody: [4, -1, -2, 3, -3, 2, 1, -2, -1],
  },
];

async function main() {
  await prisma.song.deleteMany();

  for (const song of songs) {
    const { lyrics, ...songData } = song;
    await prisma.song.create({
      data: {
        ...songData,
        lyrics: lyrics.map((text, index) => ({ lineNo: index + 1, text })),
      },
    });
  }

  console.log(`Seeded ${songs.length} songs.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
