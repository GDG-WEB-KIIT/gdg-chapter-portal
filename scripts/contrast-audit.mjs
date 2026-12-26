const themes = {
  light: {
    primaryAction: '#232323',
    primaryOnAction: '#ffffff',
    primaryFocus: '#285ac7',
    canvas: '#f7f7f7',
    surface: '#ffffff',
    subtle: '#f3f3f3',
    divider: '#cfcfcf',
    control: '#767676',
    text: '#232323',
    muted: '#585858',
    disabledBg: '#eeeeee',
    disabledText: '#676767',
    successSurface: '#eaf5ed',
    successText: '#205c37',
    warningSurface: '#fcf2d9',
    warningText: '#684800',
    dangerSurface: '#fbedee',
    dangerText: '#94252b',
    dangerAction: '#a12732',
    dangerOnAction: '#ffffff',
  },
  dark: {
    primaryAction: '#eaeaea',
    primaryOnAction: '#232323',
    primaryFocus: '#9fbbff',
    canvas: '#181818',
    surface: '#232323',
    subtle: '#2d2d2d',
    divider: '#494949',
    control: '#929292',
    text: '#f5f5f5',
    muted: '#c9c9c9',
    disabledBg: '#363636',
    disabledText: '#b7b7b7',
    successSurface: '#193529',
    successText: '#a5e3b8',
    warningSurface: '#3a2b14',
    warningText: '#f6d58c',
    dangerSurface: '#3c2225',
    dangerText: '#ffb0b4',
    dangerAction: '#ffaaa9',
    dangerOnAction: '#371014',
  },
}

const pairs = [
  ['body text / canvas', 'text', 'canvas', 4.5],
  ['body text / surface', 'text', 'surface', 4.5],
  ['muted text / canvas', 'muted', 'canvas', 4.5],
  ['muted text / surface', 'muted', 'surface', 4.5],
  ['disabled text / disabled background', 'disabledText', 'disabledBg', 4.5],
  ['primary button label / action', 'primaryOnAction', 'primaryAction', 4.5],
  ['success label / surface', 'successText', 'successSurface', 4.5],
  ['warning label / surface', 'warningText', 'warningSurface', 4.5],
  ['danger label / surface', 'dangerText', 'dangerSurface', 4.5],
  ['danger button label / action', 'dangerOnAction', 'dangerAction', 4.5],
  ['body text / subtle surface', 'text', 'subtle', 4.5],
  ['muted text / subtle surface', 'muted', 'subtle', 4.5],
  ['control outline / canvas', 'control', 'canvas', 3],
  ['control outline / surface', 'control', 'surface', 3],
  ['focus / subtle surface', 'primaryFocus', 'subtle', 3],
  ['focus / canvas', 'primaryFocus', 'canvas', 3],
  ['focus / surface', 'primaryFocus', 'surface', 3],
]

function luminance(hex) {
  const channels = hex
    .slice(1)
    .match(/../g)
    .map((channel) => parseInt(channel, 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))

  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

function contrastRatio(first, second) {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a)
  return (values[0] + 0.05) / (values[1] + 0.05)
}

let failed = 0
let checked = 0

for (const [theme, tokens] of Object.entries(themes)) {
  console.log('\n' + theme.toUpperCase() + ' THEME')

  for (const [label, foreground, background, minimum] of pairs) {
    const ratio = contrastRatio(tokens[foreground], tokens[background])
    const passed = ratio >= minimum

    checked += 1
    if (!passed) failed += 1

    console.log(
      (passed ? 'PASS ' : 'FAIL ') + label + ': ' + ratio.toFixed(2) + ':1 (min ' + minimum + ':1)',
    )
  }
}

console.log('\n' + (checked - failed) + '/' + checked + ' contrast checks passed.')

if (failed) process.exitCode = 1
