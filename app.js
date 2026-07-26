const produk = {
    P001:{
        nama:"DJI OSMO POCKET 3",
        harga:90000
    },
    P002:{
        nama:"DJI OSMO ACTION 5 PRO",
        harga:70000
    },
    P003:{
        nama:"DJI NEO",
        harga:150000
    },
    P004:{
        nama:"SONY A6400",
        harga:120000
    },
    P005:{
        nama:"SONY ZV-E10",
        harga:100000
    },
    P006:{
        nama:"FUJIFILM X100VI",
        harga:120000
    },
    P007:{
        nama:"INSTA360 X5",
        harga:130000
    },
    P008:{
        nama:"DJI AVATA 2",
        harga:200000
    },
    P009:{
        nama:"GOPRO HERO 13",
        harga:80000
    }
};

const HARGA_BATERAI = 20000;
const HARGA_FLASH = 20000;
const HARGA_TRIPOD = 15000;
const HARGA_MINI_TRIPOD = 10000;
const ONGKIR = 30000;
const PAJAK_BNI = 0.02;

function rupiah(angka){
    return "Rp " + angka.toLocaleString("id-ID");
}

function generateInvoice(){
    return "INV-" + Date.now();
}

function formatTanggal(){
    return new Date().toLocaleString("id-ID");
}

function detailProduk(){
    const kode = document.getElementById("kodeProduk");
    if(kode==null){
        return;
    }
    const dataProduk = produk[kode.value];
    const lama = document.getElementById("lama");
    const subtotal = document.getElementById("subtotal");
    const form = document.getElementById("formDetail");

    function hitung(){
        let hari = parseInt(lama.value);
        if(isNaN(hari) || hari<1){
            subtotal.innerHTML="Rp 0";
            return;
        }

        let total = hari * dataProduk.harga;
        const baterai = document.querySelector('input[name="baterai"]:checked').value;

        if(baterai=="Iya"){
            total += HARGA_BATERAI;
        }
        subtotal.innerHTML = rupiah(total);
    }

    lama.addEventListener("input",hitung);
    document.querySelectorAll('input[name="baterai"]')

    .forEach(function(item){
        item.addEventListener("change",hitung);
    });

    form.addEventListener("submit",function(e){
        e.preventDefault();
        let hari = parseInt(lama.value);
        if(isNaN(hari) || hari<1){
            alert("Masukkan lama sewa.");
            return;
        }
        let total = hari * dataProduk.harga;
        let biayaBattery = 0;
        const baterai = document.querySelector('input[name="baterai"]:checked').value;
        if(baterai=="Iya"){
            biayaBattery = HARGA_BATERAI;
            total += biayaBattery;
        }
        const transaksi={
            kode:kode.value,
            produk:dataProduk.nama,
            harga:dataProduk.harga,
            hari:hari,
            baterai:baterai,
            biayaBattery:biayaBattery,
            subtotal:total
        };

        localStorage.setItem(
            "transaksi",
            JSON.stringify(transaksi)
        );
        window.location="payment.html";
    });
}

function payment(){
    const form = document.getElementById("formPayment");
    if(form==null){
        return;
    }

    form.addEventListener("submit",function(e){
        e.preventDefault();
        let transaksi = JSON.parse(
            localStorage.getItem("transaksi")
        );

        transaksi.nama = document.getElementById("nama").value;
        transaksi.email = document.getElementById("email").value;
        transaksi.metode = document.querySelector('input[name="payment"]:checked').value;
        transaksi.pengambilan = document.getElementById("pengambilan").value;
        transaksi.catatan = document.getElementById("catatan").value;

        transaksi.flash = document.getElementById("flash").checked;
        transaksi.tripod = document.getElementById("tripod").checked;
        transaksi.miniTripod = document.getElementById("miniTripod").checked;
        transaksi.biayaFlash = transaksi.flash ? HARGA_FLASH : 0;
        transaksi.biayaTripod = transaksi.tripod ? HARGA_TRIPOD : 0;
        transaksi.biayaMiniTripod = transaksi.miniTripod ? HARGA_MINI_TRIPOD : 0;
        transaksi.biayaTambahan = transaksi.biayaFlash + transaksi.biayaTripod + transaksi.biayaMiniTripod;
        transaksi.ongkir = (transaksi.pengambilan=="Diantar") ? ONGKIR : 0;

        let sebelumPajak = transaksi.subtotal + transaksi.biayaTambahan + transaksi.ongkir;
        transaksi.biayaAdmin = (transaksi.metode=="BNI") ? Math.round(sebelumPajak * PAJAK_BNI) : 0;
        transaksi.totalBayar = sebelumPajak + transaksi.biayaAdmin;
        transaksi.invoice = generateInvoice();
        transaksi.tanggal = formatTanggal();

        localStorage.setItem(
            "transaksi",
            JSON.stringify(transaksi)
        );

        window.location="invoice.html";
    });
}

function invoice(){
    const data = JSON.parse(
        localStorage.getItem("transaksi")
    );
    if(data==null){
        return;
    }
    if(document.getElementById("noInvoice")==null){
        return;
    }

    document.getElementById("noInvoice").innerHTML=data.invoice;
    document.getElementById("tanggal").innerHTML=data.tanggal;
    document.getElementById("namaCustomer").innerHTML=data.nama;
    document.getElementById("emailCustomer").innerHTML=data.email;
    document.getElementById("produk").innerHTML=data.produk;
    document.getElementById("harga").innerHTML=rupiah(data.harga);
    document.getElementById("hari").innerHTML=data.hari+" Hari";
    document.getElementById("battery").innerHTML=data.baterai;
    document.getElementById("biayaBattery").innerHTML=rupiah(data.biayaBattery);
    document.getElementById("metode").innerHTML=data.metode;
    document.getElementById("pengambilan").innerHTML=data.pengambilan;
    document.getElementById("catatan").innerHTML=(data.catatan && data.catatan.trim()!=="") ? data.catatan : "-";
    document.getElementById("flash").innerHTML = data.flash ? rupiah(data.biayaFlash) : "Tidak";
    document.getElementById("tripod").innerHTML = data.tripod ? rupiah(data.biayaTripod) : "Tidak";
    document.getElementById("miniTripod").innerHTML = data.miniTripod ? rupiah(data.biayaMiniTripod) : "Tidak";
    document.getElementById("ongkir").innerHTML = rupiah(data.ongkir);
    document.getElementById("admin").innerHTML = rupiah(data.biayaAdmin);
    document.getElementById("grandTotal").innerHTML = rupiah(data.totalBayar);
}

window.onload=function(){
    detailProduk();
    payment();
    invoice();
}