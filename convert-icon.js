const { Jimp } = require('jimp');
const png2icons = require('png2icons');
const fs = require('fs');
const path = require('path');

async function convertIcon() {
    try {
        // Load the JPG logo
        const image = await Jimp.read(path.join(__dirname, 'assets', 'logo.jpg'));

        // Resize to 256x256 for ICO
        image.resize({ w: 256, h: 256 });

        // Save as PNG first (needed for png2icons)
        const pngPath = path.join(__dirname, 'assets', 'logo.png');
        await image.write(pngPath);
        console.log('PNG créé: ' + pngPath);

        // Convert PNG to ICO (Windows)
        const pngBuffer = fs.readFileSync(pngPath);
        const icoBuffer = png2icons.createICO(pngBuffer, png2icons.BILINEAR, 0, true);
        const icoPath = path.join(__dirname, 'assets', 'logo.ico');
        fs.writeFileSync(icoPath, icoBuffer);
        console.log('ICO créé: ' + icoPath);

        // Convert PNG to ICNS (Mac)
        const icnsBuffer = png2icons.createICNS(pngBuffer, png2icons.BILINEAR, 0);
        const icnsPath = path.join(__dirname, 'assets', 'logo.icns');
        fs.writeFileSync(icnsPath, icnsBuffer);
        console.log('ICNS créé: ' + icnsPath);

        console.log('Conversion terminée avec succès!');
    } catch (err) {
        console.error('Erreur:', err.message);
        process.exit(1);
    }
}

convertIcon();
