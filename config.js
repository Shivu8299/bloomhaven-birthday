// Edit the birthday name in pic/name.js. This file controls paintings, music players and the menu.
// For a Drive link, use an individual file link. Local paths work best on GitHub Pages.
window.BIRTHDAY = {
  name: "Birthday Star", // Only used if pic/name.js is missing.
  photos: [
    "", // Frame 1 uses a sample. Set this to "pic/01.jpg" after uploading a real photo.
    "pic/image (2).png",
    "pic/image (3).png",
    "pic/image (4).png",
    "pic/image (5).png",
    "pic/image (6).png",
    "pic/image (7).png",
    "pic/image (8).png",
    "pic/image (9).png",
    "pic/image (10).png"
  ],
  songs: [
    { title: "Song 2", src: "song/song2.mp3" },
    { title: "Song 3", src: "song/song3.mp3" },
    { title: "Song 3 (alternate)", src: "song/song_3.mp3" },
    { title: "Song 4", src: "song/song4.mp3" },
    { title: "Song 20", src: "song/song20.mp3" }
  ],
  // Each entry has a label, a price in rupees, and a model (cake, toast, drink, bowl or pizza).
  menu: [
    ["Rose latte", 140, "drink"], ["Iced mocha", 165, "drink"],
    ["Mango smoothie", 145, "drink"], ["Peach iced tea", 110, "drink"],
    ["Pesto penne", 230, "bowl"], ["Tomato basil soup", 140, "bowl"],
    ["Margherita pizza", 260, "pizza"], ["Garden pizza", 295, "pizza"],
    ["Avocado toast", 175, "toast"], ["Cheese melt", 185, "toast"],
    ["Strawberry cake", 190, "cake"], ["Chocolate torte", 210, "cake"]
  ]
};
