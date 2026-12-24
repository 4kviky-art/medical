import { Component, inject } from '@angular/core';
import { Site } from '../site';

@Component({
  template: `<section class="wrap sec prose">
    <h1>{{ site.w('privacy') }}</h1>
    @if (site.lang() === 'hi') {
      <h2>हम क्या जानकारी लेते हैं</h2>
      <p>इस वेबसाइट पर कोई फ़ॉर्म, लॉगिन या भुगतान नहीं है। हम आपका नाम, नंबर या पर्चा इस वेबसाइट पर नहीं माँगते। आपकी चुनी हुई भाषा सिर्फ़ आपके फ़ोन या कंप्यूटर में याद रहती है।</p>
      <p>वेबसाइट चलाने वाली कंपनी Cloudflare सुरक्षा के लिए IP पता जैसी तकनीकी जानकारी देख सकती है। तस्वीरें Google से खुल सकती हैं।</p>
      <h2>फ़ोन, WhatsApp और नक्शा</h2>
      <p>इन बटनों को दबाने पर आप दूसरी सेवा पर जाते हैं, और वहाँ उस सेवा के नियम लागू होते हैं। WhatsApp पर पर्चा या बीमारी की जानकारी तभी भेजें जब आप ख़ुद भेजना चाहें।</p>
      <h2>दवा और स्टॉक</h2>
      <p>यहाँ दवा नहीं बिकती और ऑर्डर नहीं लिया जाता। शेड्यूल H, H1 और X की दवा सिर्फ़ डॉक्टर के पर्चे पर दुकान से मिलती है। स्टॉक और दाम बदल सकते हैं, इसलिए दुकान पर पक्का कर लें।</p>
      <h2>ग़लती या शिकायत</h2>
      <p>कोई जानकारी ग़लत लगे तो दुकान को बताएँ।</p>
    } @else {
      <h2>What we collect</h2>
      <p>This website has no forms, logins or payments. It does not ask for your name, number or prescription. The language you choose is remembered only on your own phone or computer.</p>
      <p>Cloudflare, which runs the website’s servers, may see technical details such as your IP address for security. Photos may load from Google.</p>
      <h2>Phone, WhatsApp and maps</h2>
      <p>These buttons open another service, and that service’s own rules apply. Send a prescription or health details on WhatsApp only if you choose to.</p>
      <h2>Medicines and stock</h2>
      <p>Medicines are not sold here and orders are not taken. Schedule H, H1 and X medicines are given at the shop, only on a doctor’s prescription. Stock and prices can change, so confirm with the shop.</p>
      <h2>Mistakes and complaints</h2>
      <p>If any detail looks wrong, please tell the shop.</p>
    }
    @if (site.store()!.complaint.phone; as p) {
      <p>{{ site.t(site.store()!.complaint.name) }} <a [href]="site.tel(p)">{{ site.nice(p) }}</a></p>
    }
  </section>`,
})
export class Privacy {
  protected readonly site = inject(Site);
}
