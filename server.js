
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');
const axios = require('axios');
const fetch = require('node-fetch');
const FileType = require('file-type');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.static('public'));

const upload = multer({ dest: 'tmp/' });

async function uploadToYupra(buffer, filename) {
    const form = new FormData();
    form.append('files', buffer, filename);
    const res = await axios.post('https://cdn.yupra.my.id/upload', form, { headers: form.getHeaders() });
    return res.data?.files?.[0]?.url ? `https://cdn.yupra.my.id${res.data.files[0].url}` : null;
}
async function uploadToCatbox(buffer, filename) {
    const form = new FormData();
    form.append('reqtype', 'fileupload');
    form.append('fileToUpload', buffer, filename);
    const res = await axios.post('https://catbox.moe/user/api.php', form, { headers: form.getHeaders() });
    return res.data?.startsWith('https') ? res.data.trim() : null;
}
async function uploadToCloudGood(buffer, filename) {
    const form = new FormData();
    form.append('file', buffer, filename);
    const res = await axios.post('https://cloudgood.xyz/upload.php', form, { headers: form.getHeaders() });
    return res.data?.file || res.data?.url || null;
}
async function uploadToUguu(buffer, filename) {
    const form = new FormData();
    form.append('files[]', buffer, filename);
    const res = await axios.post('https://uguu.se/upload.php', form, { headers: form.getHeaders(), responseType: 'json' });
    return res.data?.files?.[0]?.url || null;
}
async function uploadToQuax(filePath) {
    if (!fs.existsSync(filePath)) return null;
    const form = new FormData();
    form.append('files[]', fs.createReadStream(filePath), { filename: path.basename(filePath) });
    const res = await axios.post('https://qu.ax/upload.php', form, { headers: form.getHeaders() });
    return res.data?.files?.[0]?.url || null;
}
async function uploadToZen(buffer, filename) {
    try {
        const form = new FormData();
        form.append('file', buffer, filename);
        const res = await fetch('https://uploader.zenzxz.dpdns.org/upload', {
            method: 'POST',
            body: form,
            headers: { ...form.getHeaders(), 'User-Agent':'Mozilla/5.0' }
        });
        const html = await res.text();
        const match = html.match(/href="(https?:\/\/uploader\.zenzxz\.dpdns\.org\/uploads\/[^"]+)"/);
        return match ? match[1] : null;
    } catch {
        return null;
    }
}
async function uploadToTop4Top(buffer) {
    try {
        const f = await FileType.fromBuffer(buffer);
        if (!f) throw new Error('Gagal mendapatkan extensi file');
        const data = new FormData();
        data.append('file_1_', buffer, { filename: `zenn?-${Date.now()}.${f.ext}` });
        data.append('submitr', '[ رفع الملفات ]');
        const r = await fetch('https://top4top.io/index.php', { method:'POST', body:data });
        const html = await r.text();
        const matches = html.matchAll(/<input readonly="readonly" class="all_boxes" onclick="this.select\(\);" type="text" value="(.+?)" \/>/g);
        const arr = Array.from(matches);
        return arr.map(v => v[1]).find(v => v.endsWith(f.ext)) || null;
    } catch {
        return null;
    }
}

app.post('/upload', upload.array('files'), async (req,res) => {
    const results = [];
    for (const file of req.files) {
        const filePath = file.path;
        const fileName = file.originalname;
        const buffer = fs.readFileSync(filePath);
        const catbox = await uploadToCatbox(buffer,fileName).catch(()=>null);
        const yupra = await uploadToYupra(buffer,fileName).catch(()=>null);
        const cloudGood = await uploadToCloudGood(buffer,fileName).catch(()=>null);
        const uguu = await uploadToUguu(buffer,fileName).catch(()=>null);
        const quax = await uploadToQuax(filePath).catch(()=>null);
        const zen = await uploadToZen(buffer,fileName).catch(()=>null);
        const top4top = await uploadToTop4Top(buffer).catch(()=>null);
        results.push({
            name:fileName,
            catbox:catbox||'❌ Gagal',
            yupra:yupra||'❌ Gagal',
            cloudGood:cloudGood||'❌ Gagal',
            uguu:uguu||'❌ Gagal',
            quax:quax||'❌ Gagal',
            zen:zen||'❌ Gagal',
            top4top:top4top||'❌ Gagal'
        });
        fs.unlinkSync(filePath);
    }
    res.json(results);
});

app.listen(3000,()=>console.log('Server running on http://localhost:3000'));
