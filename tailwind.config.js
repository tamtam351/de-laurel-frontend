module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
  safelist: [
    {
      pattern: /(from|to|bg|text|border)-(blue|green|purple|orange|red|pink)-(50|100|200|500|600|700|800|900)/,
    },
  ],
}