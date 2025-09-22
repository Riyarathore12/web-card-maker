// Existing variables
const titleInput = document.getElementById('cardTitle');
const messageInput = document.getElementById('cardMessage');
const bgColorInput = document.getElementById('bgColor');
const textColorInput = document.getElementById('textColor');
const borderStyleInput = document.getElementById('borderStyle');
const addShapeSelect = document.getElementById('addShape');
const addShapeBtn = document.getElementById('addShapeBtn');
const addFlowerSelect = document.getElementById('addFlower');
const addFlowerBtn = document.getElementById('addFlowerBtn');
const bgDesignSelect = document.getElementById('bgDesign');
const uploadImage = document.getElementById('uploadImage');
const fontSizeInput = document.getElementById('font-size');

// ---------- Download Card ----------
document.getElementById("downloadCard").addEventListener("click", () => {
    html2canvas(document.getElementById("card")).then(canvas => {
        const link = document.createElement("a");
        link.download = "my-card.png"; 
        link.href = canvas.toDataURL("image/png");
        link.click();
    });
});
const title = document.getElementById('title');
const message = document.getElementById('message');
const card = document.getElementById('card');
let activeElement = null;

// ---------- Functions (same as before) ----------
function getFlowerImageUrl(flowerType) {
    switch (flowerType) {
        case 'flower1': return '1.png';
        case 'flower2': return '2.png';
        case 'flower3': return '3.png';
        case 'flower4': return '4.png';
        default: return '';
    }
}

function rgbToHex(rgb) {
    if (rgb.includes('#')) return rgb;
    const rgbArray = rgb.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
    if (!rgbArray) return '#000000';
    function hex(x) { return ("0" + parseInt(x).toString(16)).slice(-2); }
    return "#" + hex(rgbArray[1]) + hex(rgbArray[2]) + hex(rgbArray[3]);
}

function setActiveElement(element) {
    if (activeElement) activeElement.classList.remove('active');
    activeElement = element;
    if (activeElement) {
        activeElement.classList.add('active');
        const computedStyle = window.getComputedStyle(activeElement);
        fontSizeInput.value = parseInt(computedStyle.fontSize) || 24;
        textColorInput.value = rgbToHex(computedStyle.color) || '#000000';
        if (activeElement === title) {
            titleInput.value = activeElement.textContent;
            messageInput.value = '';
        } else if (activeElement === message) {
            messageInput.value = activeElement.textContent;
            titleInput.value = '';
        } else {
            titleInput.value = '';
            messageInput.value = '';
        }
    }
}

function makeDraggable(el) {
    interact(el).draggable({
        inertia: true,
        modifiers: [ interact.modifiers.restrictRect({ restriction: 'parent', endOnly: true }) ],
        autoScroll: true,
        listeners: {
            start(event) { setActiveElement(event.target); },
            move(event) {
                const target = event.target;
                const x = (parseFloat(target.getAttribute('data-x')) || 0) + event.dx;
                const y = (parseFloat(target.getAttribute('data-y')) || 0) + event.dy;
                target.style.left = (parseFloat(target.style.left) || 0) + event.dx + "px";
                target.style.top  = (parseFloat(target.style.top) || 0) + event.dy + "px";

                target.style.transform = `translate(${x}px, ${y}px)`;
                target.setAttribute('data-x', x);
                target.setAttribute('data-y', y);
            }
        }
    });

    el.addEventListener('click', (e) => { setActiveElement(el); e.stopPropagation(); });

    if (el !== title && el !== message) {
        el.addEventListener('dblclick', () => {
            if (confirm("Are you sure you want to delete this element?")) {
                el.remove();
                if (activeElement === el) activeElement = null;
            }
        });
    }
}

// ---------- Inputs ----------
titleInput.addEventListener('input', () => { if (activeElement === title) title.textContent = titleInput.value; });
messageInput.addEventListener('input', () => { if (activeElement === message) message.textContent = messageInput.value; });
bgColorInput.addEventListener('input', () => card.style.background = bgColorInput.value);
textColorInput.addEventListener('input', () => { if (activeElement) activeElement.style.color = textColorInput.value; });
borderStyleInput.addEventListener('change', () => card.style.border = borderStyleInput.value);
bgDesignSelect.addEventListener('change', () => { card.style.background = bgDesignSelect.value || bgColorInput.value; });
fontSizeInput.addEventListener('input', () => { if (activeElement) activeElement.style.fontSize = `${fontSizeInput.value}px`; });

// ---------- Add Shape ----------
addShapeBtn.addEventListener('click', () => {
    const shapeType = addShapeSelect.value;
    if (!shapeType) return;
    const shape = document.createElement('div');
    shape.classList.add('shape', 'animate-pop');
    shape.style.width = '50px';
    shape.style.height = '50px';
    shape.style.background = '#ff69b4';
    shape.style.top = '50px';
    shape.style.left = '50px';

    if (shapeType === 'circle') shape.style.borderRadius = '50%';
    else if (shapeType === 'square') shape.style.borderRadius = '0';
    else if (shapeType === 'heart') shape.style.clipPath = 'polygon(50% 0%, 100% 30%, 80% 100%, 50% 90%, 20% 100%, 0% 30%)';
    else if (shapeType === 'star') shape.style.clipPath = 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)';

    card.appendChild(shape);
    makeDraggable(shape);
});

// ---------- Add Flower ----------
addFlowerBtn.addEventListener('click', () => {
    const imageUrl = getFlowerImageUrl(addFlowerSelect.value);
    if (!imageUrl) return;

    const wrapper = document.createElement('div');
    wrapper.classList.add('card-img', 'animate-pop');
    wrapper.style.position = 'absolute';
    wrapper.style.top = '10px';
    wrapper.style.left = '10px';
    wrapper.style.width = '100px';
    wrapper.style.height = '100px';
    wrapper.style.overflow = 'hidden';
    wrapper.style.borderRadius = '10px';

    const img = document.createElement('img');
    img.src = imageUrl;
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'contain';
    // img.style.pointerEvents = 'none';

    wrapper.appendChild(img);
    card.appendChild(wrapper);

    makeDraggable(wrapper);
});

// ---------- Upload Image ----------
uploadImage.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    addImageToCard(URL.createObjectURL(file));
});

// ---------- Drag & Drop from PC ----------
card.addEventListener('dragover', (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
card.addEventListener('drop', (e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (!files.length) return;
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/')) continue;
        addImageToCard(URL.createObjectURL(file));
    }
});


// ---------- Function to Add Image ----------
function addImageToCard(src) {
    const wrapper = document.createElement('div');
    wrapper.classList.add('card-img', 'animate-pop');
    wrapper.style.position = 'absolute';
    wrapper.style.top = '50px';
    wrapper.style.left = '50px';
    wrapper.style.width = '200px';
    wrapper.style.height = '150px';
    wrapper.style.overflow = 'hidden';
    wrapper.style.border = '2px solid #ccc';
    wrapper.style.borderRadius = '10px';

    const img = document.createElement('img');
    img.src = src;
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'cover';
    img.style.pointerEvents = 'none';

    wrapper.appendChild(img);
    card.appendChild(wrapper);

    makeDraggable(wrapper);

    interact(wrapper).resizable({
        edges: { left:true, right:true, top:true, bottom:true },
        listeners: {
            move(event) {
                let x = parseFloat(event.target.dataset.x) || 0;
                let y = parseFloat(event.target.dataset.y) || 0;

                event.target.style.width = `${event.rect.width}px`;
                event.target.style.height = `${event.rect.height}px`;

                x += event.deltaRect.left;
                y += event.deltaRect.top;

                event.target.style.transform = `translate(${x}px, ${y}px)`;
                event.target.dataset.x = x;
                event.target.dataset.y = y;
            }
        },
        modifiers: [ interact.modifiers.restrictSize({ min:{width:50,height:50}, max:{width:400,height:300} }) ]
    });

}



// ---------- Initialize ----------
document.addEventListener('DOMContentLoaded', () => {
    makeDraggable(title);
    makeDraggable(message);
    setActiveElement(title);
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('.card') && !e.target.closest('.sidebar')) {
        if (activeElement) { activeElement.classList.remove('active'); activeElement = null; }
    }
});
