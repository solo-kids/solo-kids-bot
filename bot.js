const TelegramBot = require('node-telegram-bot-api');
const Tesseract = require('tesseract.js');
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

const token = '7975478748:AAFCP4K28Vxx6OigoMl82pj2zHF8JHhwPaE';
const supabaseUrl = 'https://ckuihjxwlwlucizrwwpu.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNrdWloanh3bHdsdWNpenJ3d3B1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA2MjE5ODEsImV4cCI6MjA3NjE5Nzk4MX0.vpT0F2fYF5SdhrrJkQDkLwzRVMX9UnC1zeeQqwt95NU';

const bot = new TelegramBot(token, { polling: true });

if (!fs.existsSync('./images')) fs.mkdirSync('./images');

bot.on('photo', async (msg) => {
  const chatId = msg.chat.id;
  const fileId = msg.photo[msg.photo.length - 1].file_id;

  const fileLink = await bot.getFileLink(fileId);
  const filePath = path.join(__dirname, 'images', `${fileId}.jpg`);

  const res = await fetch(fileLink);
  const buffer = await res.arrayBuffer();
  fs.writeFileSync(filePath, Buffer.from(buffer));

  bot.sendMessage(chatId, '✅ عکس دریافت شد. در حال OCR...');

  Tesseract.recognize(filePath, 'eng').then(async ({ data: { text } }) => {
    bot.sendMessage(chatId, `📦 متن شناسایی‌شده:\n${text}`);

    // فرض: مدل و رنگ و سایز از متن استخراج شده
    const model = "P3209";
    const type = "بلوز";
    const category = "بلوز_بافت";
    const color = "آبی";
    const size = "120";
    const qty = 12;
    const price_yuan = 18.5;
    const price_toman = 450000;
    const description = "بلوز نخی زمستانه";
    const image_url = filePath;

    const response = await fetch(`${supabaseUrl}/rest/v1/products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": supabaseKey,
        "Authorization": `Bearer ${supabaseKey}`
      },
      body: JSON.stringify({
        model,
        type,
        category,
        color,
        size,
        qty,
        price_yuan,
        price_toman,
        description,
        image_url
      })
    });

    if (response.ok) {
      bot.sendMessage(chatId, '✅ اطلاعات کالا ثبت شد.');
    } else {
      const error = await response.json();
      bot.sendMessage(chatId, '❌ خطا در ثبت اطلاعات:\n' + JSON.stringify(error));
    }
  });
});