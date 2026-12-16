/* ===================================================================
   NDYP сайтын тохиргоо. Зөвхөн apiUrl-ийн хашилтан "" дотор буулгана, бусад нь сайт дээрээс засагдана.
   =================================================================== */
window.NDYP_CONFIG = {

  /* Apps Script-ээс гарсан, /exec-ээр төгсдөг холбоос. Үүнийг буулгамагц
     бүртгэл, захиалга, сайт дээрээ засах горим бүгд ажиллана.          */
  apiUrl: "https://script.google.com/macros/s/AKfycby20f2As9-deQgGVDYHjNRd03GDhxOoNMW4AUwwMuSo0P6xMVVGnLr4W6UvRPs4_BCesQ/exec",

  /* «Нэгдэх» маягт одоогийн Google Form руу чинь шууд илгээгдэнэ. */
  joinForm: {
    action: "https://docs.google.com/forms/d/e/1FAIpQLSdaEVqHKWgQaLR3qP34K02uvLwJNG63N5t9_xvWicDHQfcsjw/formResponse",
    fields: { name: "entry.756145716", org: "entry.2082742594", pos: "entry.1964992639", email: "entry.347052518",
              areas: "entry.1957866114", experience: "entry.1215850978", agree: "entry.1657754131" }
  }
};
