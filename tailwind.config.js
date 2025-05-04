/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}", // si usas expo-router
    "./components/**/*.{js,jsx,ts,tsx}", // si tienes componentes
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};


