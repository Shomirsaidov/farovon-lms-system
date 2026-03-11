const { v2: cloudinary } = require('cloudinary');
cloudinary.config({
    cloud_name: 'dlmnievol',
    api_key: '365173165178178',
    api_secret: 'RHw8S9slXFHNEzxvKKltYiCgfnE',
    secure: true,
});
const url = cloudinary.url('farovon/materials/pdfs/Letter_1772708875785.pdf.pdf', {
  resource_type: 'image',
  type: 'upload',
  sign_url: true
});
console.log(url);
