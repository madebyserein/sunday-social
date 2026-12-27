// Tailwind CSS v3 build config for The Sunday Social.
// Rebuild compiled tailwind.css with:
//   npx tailwindcss -c tailwind.config.js -i ./tailwind.input.css -o ./tailwind.css --minify
module.exports = {
  content: ['./*.html', './*.js'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'warm-cream': '#FFF7E8',
        'butter-yellow': '#F2D66D',
        'tomato-red': '#D94330',
        'espresso-brown': '#572F24',
        'espresso-deep': '#321209',
        'butter-tint': '#FFF0C3',
        'tomato-tint': '#FFEDEA',
        'surface': '#FFF7E8',
        'on-surface': '#572F24',
        'surface-container-low': '#FFFDF7',
        'surface-container': '#FFF0C3',
        'surface-container-high': '#F2D66D',
        'primary': '#B42819',
        'on-primary': '#FFF7E8',
        'secondary': '#F2D66D',
        'on-secondary': '#321209',
        'outline': '#815346',
        'outline-variant': '#E2BEB8',
        'error': '#BA1A1A',
        'on-error': '#FFFFFF',
      },
      borderRadius: { 'none': '0px', 'sm': '4px', 'DEFAULT': '8px', 'md': '12px', 'lg': '20px', 'xl': '32px', 'full': '9999px' },
      spacing: { 'gutter-xs': '4px', 'gutter-sm': '8px', 'gutter-md': '16px', 'gutter-lg': '24px', 'gutter-xl': '40px', 'section': '80px', 'page-margin': '24px' },
      fontFamily: { 'display': ['"Fraunces"', 'sans-serif'], 'headline': ['"Fraunces"', 'sans-serif'], 'body': ['"DM Sans"', 'sans-serif'], 'label': ['"DM Sans"', 'sans-serif'] },
      fontSize: {
        'display-2xl': ['96px', { lineHeight: '88px', letterSpacing: '-2.5px', fontWeight: '800' }],
        'display-2xl-mobile': ['32px', { lineHeight: '34px', letterSpacing: '-0.75px', fontWeight: '800' }],
        'display-xl': ['72px', { lineHeight: '68px', letterSpacing: '-1.75px', fontWeight: '800' }],
        'display-xl-mobile': ['28px', { lineHeight: '30px', letterSpacing: '-0.65px', fontWeight: '800' }],
        'display-lg': ['48px', { lineHeight: '46px', letterSpacing: '-1px', fontWeight: '700' }],
        'display-lg-mobile': ['24px', { lineHeight: '26px', letterSpacing: '-0.5px', fontWeight: '700' }],
        'headline-lg': ['32px', { lineHeight: '36px', letterSpacing: '-0.4px', fontWeight: '700' }],
        'headline-md': ['26px', { lineHeight: '30px', letterSpacing: '-0.2px', fontWeight: '600' }],
        'body-lg': ['18px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '400' }],
        'body-sm': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '16px', letterSpacing: '0.4px', fontWeight: '700' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.2px', fontWeight: '500' }],
      },
      transitionDuration: { 'state-change': '120ms', 'section-reveal': '300ms' },
      transitionTimingFunction: { 'state-change': 'ease', 'section-reveal': 'ease-out' },
    }
  },
  plugins: [require('@tailwindcss/forms')],
};
