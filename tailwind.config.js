/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        main: "rgb(var(--main))",
        mainText: "rgb(var(--mainText))",
        mainHover: "rgb(var(--mainHover))",
        from: "rgb(var(--from))",
        to: "rgb(var(--to))",
      },
      boxShadow: {
        image:
          "0 0 3rem rgba(0, 0, 0, .5), 0 0 6rem rgba(255, 255, 255, .1), 0 1.5rem 3rem -.75rem rgba(0, 0, 0, .5)",
      },
    },
  },
  plugins: [],
};
