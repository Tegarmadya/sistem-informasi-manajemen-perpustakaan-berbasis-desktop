let grafikBulan = null;
let grafikPopuler = null;
let grafikKategori = null;
let coverBukuBaru = null;
let fotAnggotaBaru = null;
let filterStatusPeminjaman = "semua";
let roleSaatIni = null;
let cacheCoverBuku = {};
let debounceKatalogTimer = null;
let filterMhsPinjaman = "";
let sudahRenderPertama = {};

const ANIMASI_AKTIF = typeof anime !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const animasi = {
    masukLogin: function() {
        try {
            const box = document.querySelector("#halaman-login .login-box");
            const ikon = document.querySelector("#halaman-login .login-ikon");
            if (!ANIMASI_AKTIF) {
                if (box) { box.style.opacity = "1"; box.style.transform = "none"; }
                if (ikon) ikon.style.transform = "none";
                return;
            }
            if (box) {
                anime.remove(box);
                anime({ targets: box, translateY: [16, 0], opacity: [0, 1], duration: 500, easing: "easeOutExpo" });
            }
            if (ikon) {
                anime.remove(ikon);
                anime({ targets: ikon, translateY: [-6, 6], duration: 2400, direction: "alternate", loop: true, easing: "easeInOutSine" });
            }
        } catch (e) {}
    },
    hentikanLoginLoop: function() {
        try {
            const ikon = document.querySelector("#halaman-login .login-ikon");
            if (typeof anime !== "undefined" && ikon) anime.remove(ikon);
            if (ikon) ikon.style.transform = "none";
        } catch (e) {}
    },
    gagalLogin: function() {
        try {
            const box = document.querySelector("#halaman-login .login-box");
            if (!ANIMASI_AKTIF || !box) return;
            anime.remove(box);
            anime({ targets: box, translateX: [-8, 8, -6, 6, -3, 3, 0], duration: 420, easing: "easeInOutSine" });
        } catch (e) {}
    },
    masukHalaman: function(elemen) {
        try {
            if (!elemen) return;
            if (!ANIMASI_AKTIF) {
                elemen.style.opacity = "1";
                elemen.style.transform = "none";
                return;
            }
            anime.remove(elemen);
            anime({ targets: elemen, translateY: [12, 0], opacity: [0, 1], duration: 300, easing: "easeOutCubic" });
        } catch (e) {}
    },
    hitungNaik: function(elemen, nilaiAkhir, opsi) {
        try {
            if (!elemen) return;
            const target = Number(nilaiAkhir) || 0;
            const awalan = (opsi && opsi.awalan) || "";
            const pemisah = !!(opsi && opsi.pemisahRibuan);
            const fmt = function(v) {
                const n = Math.round(v);
                return awalan + (pemisah ? n.toLocaleString("id-ID") : String(n));
            };
            const teksAkhir = fmt(target);
            if (elemen.dataset.animNilai === String(target)) {
                elemen.textContent = teksAkhir;
                return;
            }
            if (!ANIMASI_AKTIF) {
                elemen.textContent = teksAkhir;
                elemen.dataset.animNilai = String(target);
                return;
            }
            anime.remove(elemen);
            const obj = { val: 0 };
            anime({
                targets: obj,
                val: target,
                duration: 550,
                easing: "easeOutCubic",
                update: function() {
                    elemen.textContent = fmt(obj.val);
                },
                complete: function() {
                    elemen.textContent = teksAkhir;
                    elemen.dataset.animNilai = String(target);
                }
            });
        } catch (e) {}
    },
    progresBar: function(elemen, persen) {
        try {
            if (!elemen) return;
            const p = Math.min(100, Math.max(0, Number(persen) || 0)) + "%";
            if (!ANIMASI_AKTIF) {
                elemen.style.width = p;
                return;
            }
            anime.remove(elemen);
            anime({
                targets: elemen,
                width: ["0%", p],
                duration: 500,
                easing: "easeOutCubic",
                complete: function() {
                    elemen.style.width = p;
                }
            });
        } catch (e) {}
    },
    masukDaftar: function(elemenList) {
        try {
            if (!elemenList || elemenList.length === 0) return;
            const arr = Array.prototype.slice.call(elemenList);
            const awal = arr.slice(0, 12);
            const sisa = arr.slice(12);
            sisa.forEach(function(el) { el.style.opacity = "1"; el.style.transform = "none"; });
            if (!ANIMASI_AKTIF) {
                awal.forEach(function(el) { el.style.opacity = "1"; el.style.transform = "none"; });
                return;
            }
            anime.remove(awal);
            anime({
                targets: awal,
                opacity: [0, 1],
                translateY: [10, 0],
                delay: anime.stagger(40),
                duration: 320,
                easing: "easeOutCubic"
            });
        } catch (e) {}
    },
    bukaModal: function(idModal) {
        try {
            const box = document.querySelector("#" + idModal + " .modal-box");
            if (!box) return;
            if (!ANIMASI_AKTIF) {
                box.style.opacity = "1";
                box.style.transform = "none";
                return;
            }
            anime.remove(box);
            anime({ targets: box, scale: [0.96, 1], opacity: [0, 1], duration: 240, easing: "easeOutCubic" });
        } catch (e) {}
    }
};

const SVG_NS = "http://www.w3.org/2000/svg";

function buatSvgMataTerbuka() {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", "20");
    svg.setAttribute("height", "20");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");

    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z");

    const circle = document.createElementNS(SVG_NS, "circle");
    circle.setAttribute("cx", "12");
    circle.setAttribute("cy", "12");
    circle.setAttribute("r", "3");

    svg.appendChild(path);
    svg.appendChild(circle);
    return svg;
}

function buatSvgMataDicoret() {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", "20");
    svg.setAttribute("height", "20");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");

    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24");

    const line = document.createElementNS(SVG_NS, "line");
    line.setAttribute("x1", "1");
    line.setAttribute("y1", "1");
    line.setAttribute("x2", "23");
    line.setAttribute("y2", "23");

    svg.appendChild(path);
    svg.appendChild(line);
    return svg;
}

const templateMataTerbuka = buatSvgMataTerbuka();
const templateMataDicoret = buatSvgMataDicoret();

function resetTombolMata() {
    document.querySelectorAll(".tombol-mata").forEach(function(btn) {
        const targetId = btn.getAttribute("data-target");
        const input = document.getElementById(targetId);
        if (input) {
            input.type = "password";
        }
        btn.setAttribute("aria-label", "Tampilkan password");
        btn.replaceChildren(templateMataTerbuka.cloneNode(true));
    });
}

function pasangTombolMata() {
    document.querySelectorAll(".tombol-mata").forEach(function(btn) {
        btn.addEventListener("click", function(e) {
            e.preventDefault();
            const targetId = btn.getAttribute("data-target");
            const input = document.getElementById(targetId);
            if (!input) return;

            const start = input.selectionStart;
            const end = input.selectionEnd;

            if (input.type === "password") {
                input.type = "text";
                btn.setAttribute("aria-label", "Sembunyikan password");
                btn.replaceChildren(templateMataDicoret.cloneNode(true));
            } else {
                input.type = "password";
                btn.setAttribute("aria-label", "Tampilkan password");
                btn.replaceChildren(templateMataTerbuka.cloneNode(true));
            }

            input.focus();
            if (start !== null && end !== null) {
                input.setSelectionRange(start, end);
            }
        });
    });
}

