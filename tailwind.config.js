module.exports = {
   content: [
    "./components/**/*.{js,vue,ts}",
    "./layouts/**/*.vue",
    "./pages/**/*.vue",
    "./plugins/**/*.{js,ts}",
    "./nuxt.config.{js,ts}",
  ],
   theme: {
        extend: {
          keyframes: {
                'fade-in-down': {
                    '0%': {
                        opacity: '1',
                        transform: 'translateY(0px)'
                    },
                    '100%': {
                        opacity: '0',
                        transform: 'translateY(-10px)'
                    },
                }
            },
            animation: {
                'fade-in-down': 'fade-in-down 0.5s ease-in'
            },
          colors: {
            'green-food': '#029835',
            'brand-tint': '#E7F4EB',
            'canvas': '#F3F5F4',
            'line': '#E2E7E4',
            'ink': '#17211C',
            'muted': '#66736C'
          },
          borderRadius: {
            'fd': '16px',
            'fds': '8px'
          },
          fontSize: {
            'title': ['20px', { lineHeight: '28px', fontWeight: '700', letterSpacing: '-0.01em' }],
            'summary-title': '28px',
            'summary-text': '15px',
            'text': '13px'

          },
          screens: {
            'xs' : '480px',
            'lg': '1024px',
            // => @media (min-width: 1024px) { ... }

            'xl': '1280px',
            // => @media (min-width: 1280px) { ... }
          },
        },
        fontFamily: {
          'sans': ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif']
        }

      },
  plugins: [],
}
