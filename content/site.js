/* ==========================================================
   MBS WORLD — WEBSITE CONTENT
   Edit this file, then commit and push. GitHub builds and
   publishes the site automatically (see README.md).
   ========================================================== */

export const site = {
  name: "MBS World Sri Lanka",
  shortName: "MBS World",
  url: "https://mbsworld.lk",          // no trailing slash
  tagline: "Learn something new, every day.",
  taglineSi: "දැනුම, විනෝදය සහ ව්‍යවසායකත්වය එකම තැනක.",
  description:
    "MBS World Sri Lanka is an educational media channel for edutainment, entrepreneurship and informal learning, on TV, YouTube and TikTok. By Madurapriya Multimedia Production (Pvt) Ltd.",
  company: "Madurapriya Multimedia Production (Pvt) Ltd",
  group: "Madurapriya Group",

  /* Social links. Leave "" to hide. */
  links: {
    youtube: "https://www.youtube.com/channel/UCOVNgK2BI1106R6ffxQuN6Q",
    facebook: "https://www.facebook.com/mbsworld.lk",
    instagram: "https://www.instagram.com/mbsworldlk/",
    tiktok: "https://www.tiktok.com/@mbsworldlk",
  },

  /* Contact. Phone numbers are from the channel's own YouTube video; please confirm. */
  phones: ["0740 21 21 51", "0114 19 35 15"],
  email: "",
  whatsapp: "",          // digits with country code, e.g. "94740212151"
  address: "Sri Lanka",

  /* Live stream player
     liveSource: "youtube" plays whatever the YouTube channel is streaming live
                 (stream must be Public with "Allow embedding" on).
                 "owncast" plays the Owncast stream in liveEmbed instead.   */
  liveSource: "youtube",
  youtubeChannelId: "UCOVNgK2BI1106R6ffxQuN6Q",
  liveEmbed: "https://stream.bashademy.com/embed/video",

  /* Which video sits in the big player on the home page (use its id) */
  featured: "EU9E7JFZOnU",
};

/* Topics used to group videos */
export const categories = ["Edutainment", "Entrepreneurship", "Informal learning"];

/* ---------- YouTube videos (newest first) ----------
   id:          the part after "v=" in the YouTube link
   slug:        the web address of the video's page, e.g. /videos/<slug>/
   date:        upload date YYYY-MM-DD (needed for Google video results)
   description: 1-3 sentences; this is what Google shows            */
export const videos = [
  {
    id: "EU9E7JFZOnU",
    slug: "chamini-fashion-creating-marvels-with-crafts",
    title: "Creating Marvels with Crafts: Chamini Fashion | Global Business Route",
    category: "Entrepreneurship",
    show: "Global Business Route",
    date: "2024-02-09",
    description:
      "In this episode of Global Business Route, MBS World meets Chamini Fashion, a Sri Lankan business turning crafts into beautiful products, and learns how the business was built.",
  },
  {
    id: "yCEgtFz9J8c",
    slug: "maxibot-steam-fair-samudradewi-vidyalaya",
    title: "Maxibot STEAM Fair at Samudradewi Vidyalaya",
    category: "Edutainment",
    show: "",
    date: "2024-01-15",
    description:
      "MBS World visits the Maxibot STEAM Fair at Samudradewi Vidyalaya, a school event celebrating science, technology, engineering, arts and maths.",
  },
  {
    id: "8gcqHjaYL4I",
    slug: "english-camp-2023-dharmapala-vidyalaya",
    title: "English Camp 2023 at Dharmapala Vidyalaya",
    category: "Informal learning",
    show: "",
    date: "2024-01-09",
    description:
      "Highlights from English Camp 2023 at Dharmapala Vidyalaya, where students practised and built confidence in English together.",
  },
  {
    id: "UD5JI05UNtM",
    slug: "grow-your-business-with-mbs-world",
    title: "බිස්නස් එක ගොඩදාගන්න හොඳම Chance එකක්",
    titleLang: "si",
    category: "Entrepreneurship",
    show: "",
    date: "2024-01-08",
    description:
      "The best chance to grow your business: MBS World invites Sri Lankan entrepreneurs to feature their business on the channel. Call 0740 21 21 51 or 0114 19 35 15.",
  },
  {
    id: "zb6b0DdEuIo",
    slug: "mbs-world-feature",
    title: "MBS World Sri Lanka feature",      // TODO: replace with the real title
    category: "Edutainment",                  // TODO: check the topic
    show: "",
    date: "",                                 // TODO: add upload date
    description: "A programme from MBS World Sri Lanka.",   // TODO: describe it
  },
];

/* ---------- Home page collage photos ----------
   Free-licence photos from Unsplash (https://unsplash.com/license), shown
   alongside your own video thumbnails. Add your own photos here too:
   { src: "/assets/photos/my-event.jpg", alt: "..." }                  */
export const heroPhotos = [
  { src: "https://images.unsplash.com/photo-1537558085311-55fc25d5167b", alt: "Girls in school uniforms walking under trees" },
  { src: "https://images.unsplash.com/photo-1740922255273-dc1cdf176c50", alt: "Students walking in front of a school building" },
  { src: "https://images.unsplash.com/photo-1548285788-6b5c92110fee", alt: "Shoppers at a Sri Lankan market" },
  { src: "https://images.unsplash.com/photo-1720945489937-e38465704695", alt: "Wall of traditional Sri Lankan masks" },
  { src: "https://images.unsplash.com/photo-1794064594981-f3a8304261f1", alt: "Wooden elephant and traditional mask in a craft shop" },
  { src: "https://images.unsplash.com/photo-1786468539104-e03f3ae580ea", alt: "Traditional wooden masks and carved figurines" },
  { src: "https://images.unsplash.com/photo-1771013100796-25875bebb0bd", alt: "Vendor at a fresh vegetable stall" },
  { src: "https://images.unsplash.com/photo-1793764352699-4a27a0430fde", alt: "Roadside fruit stand with mangoes and pineapples" },
  { src: "https://images.unsplash.com/photo-1791530431217-99d5f853413c", alt: "Colombo skyline at golden hour" },
  { src: "https://images.unsplash.com/photo-1566296314736-6eaac1ca0cb9", alt: "Blue train crossing the Nine Arches Bridge, Ella" },
  { src: "https://images.unsplash.com/photo-1499848144902-af767f6d0c7f", alt: "Tea picker in a green tea field" },
  { src: "https://images.unsplash.com/photo-1663471984093-5925e87e72d5", alt: "Traditional dancers performing" },
  { src: "https://images.unsplash.com/photo-1770732876780-67d772febf86", alt: "Red tuk-tuk outside a local shop" },
  { src: "https://images.unsplash.com/photo-1665849050430-5e8c16bacf7e", alt: "Temple of the Tooth, Kandy" },
  { src: "https://images.unsplash.com/photo-1783124759321-50d58af1629c", alt: "People flying kites on a beach at sunset" },
  { src: "https://images.unsplash.com/photo-1744298974992-82071d82ef76", alt: "Colourful patterned shirts on a rack" },
  { src: "https://images.unsplash.com/photo-1641149750086-b11cd21d1f60", alt: "Sun over a tea plantation" },
  { src: "https://images.unsplash.com/photo-1585841673998-11dfdd1e7bea", alt: "Busy market street" },
];

/* ---------- Shows (series) ----------
   A video belongs to a show when its "show" matches the show's title. */
export const shows = [
  {
    slug: "global-business-route",
    title: "Global Business Route",
    category: "Entrepreneurship",
    description:
      "MBS World's business series. Each episode meets a Sri Lankan entrepreneur and explores the product, the craft and the story of how the business was built.",
  },
];

/* ---------- Daily TV schedule (Sri Lanka time, 24-hour) ----------
   SAMPLE: replace with your real programme times. Set sample: false when it is real. */
export const schedule = {
  sample: true,
  items: [
    { time: "06:00", title: "Morning Learning", category: "Informal learning" },
    { time: "08:00", title: "Edutainment Hour", category: "Edutainment" },
    { time: "10:00", title: "Global Business Route", category: "Entrepreneurship" },
    { time: "12:00", title: "Skills and Languages", category: "Informal learning" },
    { time: "14:00", title: "School Spotlight", category: "Edutainment" },
    { time: "16:00", title: "Founder Stories", category: "Entrepreneurship" },
    { time: "18:00", title: "Global Business Route", category: "Entrepreneurship" },
    { time: "20:00", title: "Evening Edutainment", category: "Edutainment" },
    { time: "22:00", title: "Replay: Best of the Week", category: "Edutainment" },
  ],
};

/* ---------- TikTok videos ----------
   Paste full TikTok video links. The Shorts page appears once you add some.
   e.g. { url: "https://www.tiktok.com/@mbsworld/video/7312345678901234567", title: "..." } */
export const shorts = [];
