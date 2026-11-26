(function() {
    var daftar = document.querySelectorAll("[data-sisip]");
    for (var i = 0; i < daftar.length; i++) {
        var el = daftar[i];
        var path = el.getAttribute("data-sisip");
        try {
            var xhr = new XMLHttpRequest();
            xhr.open("GET", path, false);
            xhr.send(null);
            if (xhr.status === 200 || xhr.status === 0) {
                el.insertAdjacentHTML("afterend", xhr.responseText);
                el.parentNode.removeChild(el);
            } else {
                throw new Error("HTTP " + xhr.status);
            }
        } catch (err) {
            var pesan = document.createElement("div");
            pesan.style.background = "#fee2e2";
            pesan.style.color = "#b91c1c";
            pesan.style.padding = "12px 16px";
            pesan.style.fontWeight = "600";
            pesan.style.borderBottom = "2px solid #dc2626";
            pesan.textContent = "Gagal memuat: " + path;
            document.body.insertBefore(pesan, document.body.firstChild);
        }
    }
})();
