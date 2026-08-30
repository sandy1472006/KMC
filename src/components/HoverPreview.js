// Hover-to-enlarge Complaint Thumbnail Popover Component
// Provides instantaneous preview on hover without requiring clicks

export class HoverPreview {
  constructor() {
    this.element = document.createElement("div");
    this.element.id = "hover-preview-popover";
    this.element.className = "fixed z-50 pointer-events-none hidden transition-opacity duration-150 transform scale-95 opacity-0";
    document.body.appendChild(this.element);
  }

  show(complaint, mouseEvent) {
    if (!complaint) return;

    this.element.innerHTML = `
      <div class="w-80 bg-slate-900/95 backdrop-blur-md border border-slate-700 rounded-xl shadow-2xl overflow-hidden text-slate-100 p-0 ring-1 ring-white/10">
        <div class="relative h-48 bg-slate-950">
          <img src="${complaint.image_url}" alt="${complaint.title}" class="w-full h-full object-cover" />
          <div class="absolute top-2 left-2 px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${complaint.scoreData?.badgeBg || 'bg-blue-500/20 text-blue-400 border border-blue-500/30'} backdrop-blur-md">
            ${complaint.category} • Priority ${complaint.scoreData?.finalScore ?? complaint.category_severity}
          </div>
          <div class="absolute top-2 right-2 px-2 py-0.5 rounded text-[11px] font-mono bg-black/60 text-slate-300 backdrop-blur-sm">
            ${complaint.id}
          </div>
        </div>
        <div class="p-3.5 space-y-2">
          <h4 class="font-semibold text-sm text-white line-clamp-1">${complaint.title}</h4>
          <div class="grid grid-cols-3 gap-2 text-center text-xs py-1.5 px-2 bg-slate-800/60 rounded-lg border border-slate-700/50">
            <div>
              <div class="text-[10px] text-slate-400 uppercase font-medium">Location</div>
              <div class="font-mono font-semibold text-sky-400 text-[11px] truncate">${Number(complaint.lat).toFixed(4)}, ${Number(complaint.lng).toFixed(4)}</div>
            </div>
            <div>
              <div class="text-[10px] text-slate-400 uppercase font-medium">Issue</div>
              <div class="font-semibold text-amber-400 text-[11px] truncate">${complaint.category}</div>
            </div>
            <div>
              <div class="text-[10px] text-slate-400 uppercase font-medium">Days Open</div>
              <div class="font-semibold text-rose-400 text-[11px]">${complaint.days_open} days</div>
            </div>
          </div>
          <div class="text-[11px] text-slate-300 italic border-l-2 border-indigo-400 pl-2">
            "${complaint.scoreData?.explanation || 'Awaiting municipal resource allocation.'}"
          </div>
        </div>
      </div>
    `;

    this.position(mouseEvent);
    this.element.classList.remove("hidden");
    requestAnimationFrame(() => {
      this.element.classList.remove("scale-95", "opacity-0");
      this.element.classList.add("scale-100", "opacity-100");
    });
  }

  position(e) {
    const pad = 16;
    let x = e.clientX + pad;
    let y = e.clientY + pad;

    const width = 320;
    const height = 300;

    if (x + width > window.innerWidth) {
      x = e.clientX - width - pad;
    }
    if (y + height > window.innerHeight) {
      y = window.innerHeight - height - pad;
    }
    if (y < pad) y = pad;

    this.element.style.left = `${Math.max(pad, x)}px`;
    this.element.style.top = `${Math.max(pad, y)}px`;
  }

  hide() {
    this.element.classList.remove("scale-100", "opacity-100");
    this.element.classList.add("scale-95", "opacity-0");
    setTimeout(() => {
      this.element.classList.add("hidden");
    }, 150);
  }
}
