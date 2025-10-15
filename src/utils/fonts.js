import localFont from "next/font/local";

export const vazir = localFont({
  src: [
    {
      path: "../../public/fonts/vazir.ttf",
      weight: "100",
      style: "normal",
    },
    {
      path: "../../public/fonts/vazir-bold.ttf",
      weight: "400",
      style: "normal",
    },
  ],
});