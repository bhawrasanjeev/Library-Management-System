// const images = [
//   "public/image/hero/Beant_library_1.jpg",
//   "public/image/hero/Beant_library_2.jpg",
//   "public/image/hero/Beant_library_3.jpg",
//   "public/image/hero/Beant_library_4.jpg"
// ];

// let index = 0;
// const hero = document.getElementById("hero");

// setInterval(() => {
//   index = (index + 1) % images.length;
//   hero.style.backgroundImage = `url("${images[index]}")`;
// }, 4000);


const images = [
  "/public/image/hero/Beant_library_1.jpg",
  "/public/image/hero/Beant_library_2.jpg",
  "/public/image/hero/Beant_library_3.jpg",
  "/public/image/hero/Beant_library_4.jpg"
];

const hero = document.getElementById("hero");

let index = 0;

if (hero) {
  hero.style.backgroundImage = `url("${images[0]}")`;

  setInterval(() => {
    index = (index + 1) % images.length;
    hero.style.backgroundImage = `url("${images[index]}")`;
  }, 4000);
}
