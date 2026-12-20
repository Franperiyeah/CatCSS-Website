const spanish = document.documentElement.lang === 'es';
const groups = {
  mint: 'Menta',
  teal: 'Verde azulado',
  blue: 'Azul',
  green: 'Verde',
  amber: 'Ámbar',
  red: 'Rojo',
  violet: 'Violeta',
  slate: 'Pizarra',
};
const styles = getComputedStyle(document.documentElement);
const output = document.querySelector('#palette-output');
function describe(key) {
  const hex = styles.getPropertyValue(key).trim();
  const rgb = hex
    .slice(1)
    .match(/../g)
    .map((pair) => parseInt(pair, 16) / 255);
  const luminance = rgb
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const black = (luminance + 0.05) / 0.05;
  const white = 1.05 / (luminance + 0.05);
  return {
    hex,
    ink: black >= white ? '#000000' : '#ffffff',
    ratio: Math.max(black, white).toFixed(2),
  };
}
function display(key, info, message = '') {
  const sample = document.createElement('b');
  sample.textContent = 'Aa';
  sample.style.backgroundColor = info.hex;
  sample.style.color = info.ink;
  const code = document.createElement('code');
  code.textContent = 'var(' + key + ')';
  output.replaceChildren(
    sample,
    code,
    info.hex.toUpperCase() + ' · ' + info.ratio + ':1 ' + message,
  );
}
for (const [name, label] of Object.entries(groups)) {
  const title = document.createElement('h3');
  title.textContent = spanish ? label : name[0].toUpperCase() + name.slice(1);
  const row = document.createElement('div');
  for (const level of [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]) {
    const key = '--cat-' + name + '-' + level;
    const info = describe(key);
    const button = document.createElement('button');
    button.type = 'button';
    button.style.backgroundColor = info.hex;
    button.style.color = info.ink;
    button.textContent = level;
    button.title = key + ' · ' + info.hex;
    button.setAttribute('aria-label', title.textContent + ' ' + level + ' · ' + info.hex);
    if (key === '--cat-mint-400') display(key, info);
    button.onfocus = () => display(key, info);
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText('var(' + key + ')');
        display(key, info, spanish ? 'Copiado' : 'Copied');
      } catch {
        display(key, info, 'Ctrl + C');
        const selection = window.getSelection();
        selection.selectAllChildren(output.querySelector('code'));
      }
    };
    row.append(button);
  }
  document.querySelector('#scales').append(title, row);
}
