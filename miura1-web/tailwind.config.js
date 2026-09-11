/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'pld-orange': '#FF6700',
                'pld-dark': '#0B0B0C',
                'tech-cyan': '#00F0FF',
                'tech-blue': '#0A84FF',
                'mct-bg': '#1a1a1a',
                'mct-bg-head': '#262626',
                'mct-border': '#3c3c3c',
                'mct-text': '#b0b0b0',
                'mct-text-head': '#e0e0e0',
                'mct-green': '#33cc33',
                'mct-blue': '#0093ff',
                'mct-orange': '#ff8c00',
                'mct-red': '#ff3c00',
                'mct-cyan': '#00bcd4',
            },
            fontFamily: {
                mono: ['"Share Tech Mono"', 'monospace'], // Suggest adding a Google Font
                sans: ['Inter', 'sans-serif'],
            }
        },
    },
    plugins: [],
}
