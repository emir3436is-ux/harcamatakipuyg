import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';

export interface BakiyeIslemi {
  kayitNo: string;
  baslik: string;
  deger: number;
  grup: string;
  islemZamani: number;
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false 
})
export class HomePage implements OnInit {
  islemListesi: BakiyeIslemi[] = [];
  formBaslik: string = '';
  formDeger: number | null = null;
  formGrup: string = '';
  genelToplamGider: number = 0;

  constructor(
    private alertModulu: AlertController,
    private bildirimModulu: ToastController
  ) { }

  ngOnInit() {
    this.hafizadanGetir();
  }

  
  hafizadanGetir() {
    const lokalVeri = localStorage.getItem('butce_pro_data');
    if (lokalVeri) {
      this.islemListesi = JSON.parse(lokalVeri);
    }
    this.bakiyeGuncelle();
  }

  hafizayaYaz() {
    localStorage.setItem('butce_pro_data', JSON.stringify(this.islemListesi));
    this.bakiyeGuncelle();
  }

  bakiyeGuncelle() {
    let geciciToplam = 0;
    this.islemListesi.forEach(islem => {
      geciciToplam += islem.deger;
    });
    this.genelToplamGider = geciciToplam;
  }

  async yeniKayitOlustur() {
    if (this.formBaslik === '' || this.formDeger === null || this.formGrup === '' || this.formDeger <= 0) {
      this.ekranUyarisiVer('Eksik veya hatalı bilgi girdiniz!', 'warning');
      return;
    }

    const eklenecekVeri: BakiyeIslemi = {
      kayitNo: Math.random().toString(36).substr(2, 9), 
      baslik: this.formBaslik,
      deger: this.formDeger,
      grup: this.formGrup,
      islemZamani: Date.now()
    };

    this.islemListesi.push(eklenecekVeri);
    this.islemListesi.sort((a, b) => b.islemZamani - a.islemZamani);

    this.hafizayaYaz();

   
    this.formBaslik = '';
    this.formDeger = null;
    this.formGrup = '';

    this.ekranUyarisiVer('İşlem sisteme kaydedildi.', 'success');
  }

  async kaydiSilmeOnayi(secilenIslem: BakiyeIslemi) {
    const uyariPenceresi = await this.alertModulu.create({
      header: 'Kayıt Silinecek!',
      message: `"${secilenIslem.baslik}" isimli gideri silmek istiyor musunuz?`,
      buttons: [
        { text: 'Vazgeç', role: 'cancel' },
        {
          text: 'Sil',
          handler: () => this.listedenCikart(secilenIslem.kayitNo)
        }
      ]
    });
    await uyariPenceresi.present();
  }

  listedenCikart(id: string) {
    const index = this.islemListesi.findIndex(i => i.kayitNo === id);
    if (index > -1) {
      this.islemListesi.splice(index, 1);
      this.hafizayaYaz();
      this.ekranUyarisiVer('Kayıt başarıyla silindi.', 'danger');
    }
  }

  async ekranUyarisiVer(mesajMetni: string, renkKodu: string) {
    const toast = await this.bildirimModulu.create({
      message: mesajMetni,
      duration: 2500,
      color: renkKodu,
      position: 'top' 
    });
    toast.present();
  }

 
  renkBelirle(grup: string): string {
    if (grup === 'Gıda') return 'success';
    if (grup === 'Yolculuk') return 'secondary';
    if (grup === 'Abonelik/Fatura') return 'warning';
    if (grup === 'Kişisel') return 'tertiary';
    return 'light';
  }
}