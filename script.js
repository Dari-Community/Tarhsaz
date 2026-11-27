const canvas = document.getElementById('canvas'), ctx = canvas.getContext('2d');
const state = {
    text: document.getElementById('text').value,
    font: 'Vazirmatn',
    size: 38,
    color: '#f8fafc',
    align: 'center',
    spacing: 1.7,
    bgMode: 'solid',
    solid: '#17172a',
    g1: '#312e81',
    g2: '#c084fc',
    direction: 'diagonal',
    image: null,
    overlay: 0,
    format: 'square'
};
const textPalette = ['#ffffff', '#f8fafc', '#c4b5fd', '#f9d5a7', '#e5e7eb', '#111827', '#fda4af', '#86efac'];
const bgPalette = ['#111827', '#ffffff', '#f3e8ff', '#172554', '#064e3b', '#7c2d12', '#17172a', '#000000'];

function drawBg() {
    let W = canvas.width, H = canvas.height;
    if (state.bgMode === 'image' && state.image) {
        ctx.drawImage(state.image, 0, 0, W, H);
        if (state.overlay) {
            ctx.fillStyle = `rgba(0,0,0,${state.overlay / 100})`;
            ctx.fillRect(0, 0, W, H)
        }
        return
    }
    if (state.bgMode === 'gradient') {
        let g = ctx.createLinearGradient(0, 0, state.direction === 'horizontal' ? W : state.direction === 'vertical' ? 0 : W, state.direction === 'vertical' ? H : state.direction === 'horizontal' ? 0 : H);
        g.addColorStop(0, state.g1);
        g.addColorStop(1, state.g2);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H)
    } else {
        ctx.fillStyle = state.solid;
        ctx.fillRect(0, 0, W, H)
    }
}

function wrapLines(px, maxWidth) {
    ctx.font = `${px}px "${state.font}"`;
    let lines = [], line = '';
    for (const word of state.text.trim().split(/\s+/)) {
        let test = line ? line + ' ' + word : word;
        if (ctx.measureText(test).width > maxWidth && line) {
            lines.push(line);
            line = word
        } else line = test
    }
    if (line) lines.push(line);
    return lines;
}

function render() {
    let W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    drawBg();
    const maxWidth = W * .78, maxHeight = H * .72;
    let fontPx = state.size * (state.format === 'story' ? 1.5 : 2.0), lines = wrapLines(fontPx, maxWidth),
        lineH = fontPx * state.spacing, total = lines.length * lineH;
    while ((total > maxHeight || lines.some(l => ctx.measureText(l).width > maxWidth)) && fontPx > 24) {
        fontPx *= .93;
        lines = wrapLines(fontPx, maxWidth);
        lineH = fontPx * state.spacing;
        total = lines.length * lineH
    }
    ctx.font = `${fontPx}px "${state.font}"`;
    ctx.fillStyle = state.color;
    ctx.textAlign = state.align;
    ctx.textBaseline = 'middle';
    let x = state.align === 'right' ? W * .88 : state.align === 'left' ? W * .12 : W / 2,
        y = (H - total) / 2 + lineH / 2;
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineH, maxWidth));
}

function update() {
    render()
}

document.getElementById('text').addEventListener('input', e => {
    state.text = e.target.value;
    update()
});
const fontSelect = document.getElementById('font'), spinner = document.getElementById('fontSpinner'),
    status = document.getElementById('fontStatus');
fontSelect.addEventListener('change', async e => {
    const chosen = e.target.value;
    state.font = chosen;
    spinner.classList.add('on');
    status.textContent = 'در حال آماده‌سازی فونت…';
    render();
    try {
        if (document.fonts && chosen !== 'system-ui' && chosen !== 'serif' && chosen !== 'sans-serif' && chosen !== 'monospace') {
            await document.fonts.load(`24px "${chosen}"`);
            await document.fonts.ready
        }
        status.textContent = 'فونت آماده است.'
    } catch {
        status.textContent = 'فونت بارگذاری نشد؛ از جایگزین سیستم استفاده می‌شود.'
    }
    spinner.classList.remove('on');
    render();
});
document.getElementById('size').addEventListener('input', e => {
    state.size = +e.target.value;
    document.getElementById('sizeLabel').textContent = state.size;
    update()
});
document.getElementById('spacing').addEventListener('input', e => {
    state.spacing = +e.target.value;
    document.getElementById('spacingLabel').textContent = state.spacing;
    update()
});
document.querySelectorAll('[data-align]').forEach(b => b.onclick = () => {
    state.align = b.dataset.align;
    document.querySelectorAll('[data-align]').forEach(x => x.classList.toggle('active', x === b));
    update()
});
textPalette.forEach(c => {
    let el = document.createElement('button');
    el.className = 'chip';
    el.style.background = c;
    el.title = c;
    el.onclick = () => {
        state.color = c;
        document.querySelectorAll('#textColors .chip').forEach(x => x.style.outline = x === el ? '2px solid #a78bfa' : 'none');
        update()
    };
    document.getElementById('textColors').append(el)
});
bgPalette.forEach(c => {
    let el = document.createElement('button');
    el.className = 'chip';
    el.style.background = c;
    el.title = c;
    el.onclick = () => {
        state.solid = c;
        document.getElementById('solidColor').value = c;
        update()
    };
    document.getElementById('bgSwatches').append(el)
});
document.querySelectorAll('[data-bgmode]').forEach(btn => btn.onclick = () => {
    state.bgMode = btn.dataset.bgmode;
    document.querySelectorAll('[data-bgmode]').forEach(x => x.classList.toggle('active', x === btn));
    ['solid', 'gradient', 'image'].forEach(mode => document.getElementById(mode + 'Panel').hidden = mode !== state.bgMode);
    update()
});
document.getElementById('solidColor').addEventListener('input', e => {
    state.solid = e.target.value;
    update()
});
document.getElementById('grad1').addEventListener('input', e => {
    state.g1 = e.target.value;
    update()
});
document.getElementById('grad2').addEventListener('input', e => {
    state.g2 = e.target.value;
    update()
});
document.getElementById('gradDirection').addEventListener('change', e => {
    state.direction = e.target.value;
    update()
});
document.getElementById('imageFile').addEventListener('change', e => {
    let file = e.target.files[0];
    if (!file) return;
    let img = new Image();
    img.onload = () => {
        state.image = img;
        state.bgMode = 'image';
        document.querySelectorAll('[data-bgmode]').forEach(x => x.classList.toggle('active', x.dataset.bgmode === 'image'));
        ['solid', 'gradient', 'image'].forEach(mode => document.getElementById(mode + 'Panel').hidden = mode !== 'image');
        update()
    };
    img.src = URL.createObjectURL(file)
});
document.getElementById('removeImage').onclick = () => {
    state.image = null;
    state.bgMode = 'solid';
    document.querySelectorAll('[data-bgmode]').forEach(x => x.classList.toggle('active', x.dataset.bgmode === 'solid'));
    ['solid', 'gradient', 'image'].forEach(mode => document.getElementById(mode + 'Panel').hidden = mode !== 'solid');
    update()
};
document.getElementById('overlay').addEventListener('input', e => {
    state.overlay = +e.target.value;
    document.getElementById('overlayLabel').textContent = state.overlay;
    update()
});
document.querySelectorAll('[data-size]').forEach(btn => btn.onclick = () => {
    state.format = btn.dataset.size;
    canvas.width = 1080;
    canvas.height = state.format === 'square' ? 1080 : 1920;
    document.getElementById('dimension').textContent = state.format === 'square' ? '1080 × 1080' : '1080 × 1920';
    document.querySelectorAll('[data-size]').forEach(x => x.classList.toggle('active', x === btn));
    update()
});
document.getElementById('download').onclick = () => {
    render();
    canvas.toBlob(blob => {
        if (!blob) return;
        let url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url;
        a.download = 'tarhsaz.png';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000)
    }, 'image/png')
};
document.getElementById('reset').onclick = () => location.reload();
document.querySelectorAll('[data-panel]').forEach(btn => btn.onclick = () => {
    let panel = document.getElementById(btn.dataset.panel);
    panel.classList.toggle('mobile-open');
    if (panel.classList.contains('mobile-open')) panel.scrollIntoView({behavior: 'smooth', block: 'start'})
});
render();