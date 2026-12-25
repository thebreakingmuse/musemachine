// Everything that hangs in the Keepsakes realm. Years, months and counts are worked out from the dates.
// One line per item:
//   { src: "media/photos/one.webp", thumb: "media/photos/one-small.webp", date: "2026-03-14T18:22:05", w: 1280, h: 960 }
// thumb is the small picture shown in the grid (for videos, a still). w and h are the size in pixels.
// While a list is empty, that portal shows preview folders.
const keepsakes = {
  photos: [],
  videos: [],
  messages: [],
  gifs: [],
};
