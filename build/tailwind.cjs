module.exports={content:['./index.html','./js/*.js','!./js/typefaces.js','!./js/colour-engine.js'],...{
      theme: {
        extend: {
          fontFamily: {
            serif: ['"Shippori Mincho"', '"Cormorant Garamond"', 'Georgia', 'serif'],
            sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'sans-serif'],
            mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
          },
          colors: {
            washi: {
              desk: '#E6DDD0',
              ground: '#EFE7D8',
              panel: '#F5EFE3',
              sheet: '#FAF6EE',
              well: '#EAE1D1',
            },
            sumi: {
              DEFAULT: '#1D1B18',
              soft: '#36322C',
              muted: '#61594D',
              faint: '#857B6C',
            },
            oxblood: {
              DEFAULT: '#8B2320',
              deep: '#6D1917',
              wash: '#F3E3E0',
            },
            brass: {
              DEFAULT: '#9E7F40',
              dark: '#7A602C',
              rule: '#C7B89C',
              hair: '#D8CCB5',
              wash: '#F0E6CF',
            },
          },
        },
      },
    }};