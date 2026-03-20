let accessToken = '';
let selectedMsisdn = '';
let noMvno = '';
let bannerCount = 0;
let highestBannerNumber = 0;

const REQUIRED_WIDTH = 800;
const REQUIRED_HEIGHT = 270;

function showScreen(name) {
  document.querySelectorAll('.card').forEach(c => c.classList.add('hidden'));
  document.getElementById(`screen-${name}`).classList.remove('hidden');
}

// ========== ALERT MODAL ==========

function showAlert(message, type, autoClose) {
  let overlay = document.getElementById('alert-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'alert-overlay';
    document.body.appendChild(overlay);
  }

  let modal = document.getElementById('alert-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'alert-modal';
    overlay.appendChild(modal);
  }

  const colors = {
    success: { bg: '#d4edda', border: '#28a745', text: '#155724' },
    error:   { bg: '#f8d7da', border: '#dc3545', text: '#721c24' },
    info:    { bg: '#d1ecf1', border: '#17a2b8', text: '#0c5460' },
  };
  const c = colors[type] || colors.info;

  overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;z-index:9999;';
  modal.style.cssText = `background:${c.bg};border:2px solid ${c.border};color:${c.text};padding:24px 36px;border-radius:12px;font-size:16px;font-weight:600;text-align:center;max-width:500px;box-shadow:0 4px 20px rgba(0,0,0,0.2);`;
  modal.textContent = message;

  if (autoClose) {
    setTimeout(() => hideAlert(), autoClose);
  }
}

function showAlertWithButton(message, type) {
  let overlay = document.getElementById('alert-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'alert-overlay';
    document.body.appendChild(overlay);
  }

  let modal = document.getElementById('alert-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'alert-modal';
    overlay.appendChild(modal);
  }

  const colors = {
    success: { bg: '#d4edda', border: '#28a745', text: '#155724' },
    error:   { bg: '#f8d7da', border: '#dc3545', text: '#721c24' },
    info:    { bg: '#d1ecf1', border: '#17a2b8', text: '#0c5460' },
  };
  const c = colors[type] || colors.info;

  overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;z-index:9999;';
  modal.style.cssText = `background:${c.bg};border:2px solid ${c.border};color:${c.text};padding:24px 36px;border-radius:12px;font-size:16px;font-weight:600;text-align:center;max-width:500px;box-shadow:0 4px 20px rgba(0,0,0,0.2);`;
  modal.innerHTML = `<div style="margin-bottom:16px;">${message}</div><button onclick="hideAlert()" style="padding:8px 24px;border:none;border-radius:6px;background:${c.border};color:#fff;font-size:14px;font-weight:600;cursor:pointer;">OK</button>`;
}

function hideAlert() {
  const overlay = document.getElementById('alert-overlay');
  if (overlay) overlay.style.display = 'none';
}

// ========== TELA 1: LOGIN ==========

async function doLogin() {
  const coMvno = parseInt(document.getElementById('coMvno').value);
  if (!coMvno) {
    showAlertWithButton('Informe o codigo MVNO', 'error');
    return;
  }

  showAlert('Fazendo login...', 'info');

  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ coMvno }),
    });
    const data = await res.json();

    if (data.sucesso !== 0 || !data.resultado) {
      showAlertWithButton(data.mensagem || 'Erro no login', 'error');
      return;
    }

    accessToken = data.resultado.accessToken;
    const registros = data.resultado.registros || [];

    if (registros.length === 0) {
      showAlertWithButton('Nenhum telefone encontrado', 'error');
      return;
    }

    selectPhone(registros[0].nuMsisdn);
  } catch (err) {
    showAlertWithButton('Erro ao conectar: ' + err.message, 'error');
  }
}

async function selectPhone(nuMsisdn) {
  selectedMsisdn = nuMsisdn;
  showAlert('Consultando dados...', 'info');

  try {
    const res = await fetch(`/api/consulta-consolidada?nuMsisdn=${nuMsisdn}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = await res.json();
    console.log('Resposta consulta-consolidada:', JSON.stringify(data, null, 2));

    if (data.resultado && data.resultado.noMvno) {
      noMvno = data.resultado.noMvno;
    } else if (data.resultado && data.resultado.mvno && data.resultado.mvno.noMvno) {
      noMvno = data.resultado.mvno.noMvno;
    } else {
      noMvno = findValueByKey(data, 'noMvno') || 'MVNO';
    }

    document.getElementById('mvno-info').innerHTML = `<strong>MVNO:</strong> ${noMvno}`;

    bannerCount = 0;
    document.getElementById('new-banners').innerHTML = '';
    hideAlert();
    showScreen('banners');
    loadExistingBanners();
  } catch (err) {
    showAlertWithButton('Erro: ' + err.message, 'error');
  }
}

function findValueByKey(obj, key) {
  if (!obj || typeof obj !== 'object') return null;
  if (obj[key] !== undefined) return obj[key];
  for (const k of Object.keys(obj)) {
    const found = findValueByKey(obj[k], key);
    if (found) return found;
  }
  return null;
}

// ========== TELA 2: BANNERS ==========

async function loadExistingBanners() {
  const container = document.getElementById('existing-banners');
  container.innerHTML = '<p style="color:#999;">Carregando banners existentes...</p>';

  try {
    const res = await fetch(`/api/listar-banners?noMvno=${encodeURIComponent(noMvno)}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = await res.json();
    console.log('Resposta listar-banners:', JSON.stringify(data, null, 2));

    container.innerHTML = '';
    let count = 0;
    highestBannerNumber = 0;

    const urls = data?.resultado?.urls;
    if (Array.isArray(urls)) {
      urls.forEach(item => {
        // Extrai o numero do banner (ex: banner_3.png -> 3)
        const match = (item.value || '').match(/banner_(\d+)/);
        const num = match ? parseInt(match[1]) : item.id;
        if (num > highestBannerNumber) highestBannerNumber = num;

        if (item.url && item.url.length > 0) {
          count++;
          addExistingBannerCard(container, item.value || `banner_${item.id}.png`, item.url, item.id);
        }
      });
    }

    if (count === 0) {
      container.innerHTML = '<p style="color:#999;">Nenhum banner existente encontrado.</p>';
    }
  } catch (err) {
    container.innerHTML = `<p style="color:#e63946;">Erro ao carregar banners: ${err.message}</p>`;
  }
}

function addExistingBannerCard(container, name, url, id) {
  const div = document.createElement('div');
  div.className = 'banner-item';
  div.dataset.bannerName = name;
  div.dataset.bannerUrl = url;
  div.innerHTML = `
    <div class="banner-preview-wrapper">
      <img src="${url}" alt="${name}" onerror="this.parentElement.innerHTML='<div class=\\'placeholder\\'>Erro ao carregar imagem</div>'">
    </div>
    <div class="banner-details">
      <div class="banner-name">${name}</div>
      <div class="banner-link-row">
        <label style="margin:0; white-space:nowrap;">Destino:</label>
        <input type="text" id="existing-link-${id}" placeholder="https://exemplo.com ou caminho interno">
      </div>
      <div class="banner-actions">
        <input type="file" accept="image/png,image/jpeg" id="existing-file-${id}" onchange="previewExistingEdit(${id})">
        <button class="btn btn-edit" onclick="document.getElementById('existing-file-${id}').click()">Editar Banner</button>
      </div>
    </div>
  `;
  container.appendChild(div);
}

function previewExistingEdit(id) {
  const fileInput = document.getElementById(`existing-file-${id}`);
  const file = fileInput.files[0];
  if (!file) return;

  validateImageResolution(file).then(valid => {
    if (!valid) {
      showAlertWithButton(`Resolucao invalida!\nA imagem deve ser exatamente ${REQUIRED_WIDTH}x${REQUIRED_HEIGHT} pixels.`, 'error');
      fileInput.value = '';
      return;
    }

    const item = fileInput.closest('.banner-item');
    const wrapper = item.querySelector('.banner-preview-wrapper');
    const reader = new FileReader();
    reader.onload = (e) => {
      wrapper.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
    };
    reader.readAsDataURL(file);
  });
}

async function uploadSingleBanner(file, bannerName) {
  try {
    const key = `mvno/${noMvno}/banners/${bannerName}`;

    const presignedRes = await fetch(`/api/presigned-upload?key=${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const presignedData = await presignedRes.json();

    if (!presignedData.resultado?.url) return false;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('presignedUrl', presignedData.resultado.url);

    const uploadRes = await fetch('/api/upload-s3', {
      method: 'POST',
      body: formData,
    });
    const uploadData = await uploadRes.json();
    console.log('Upload response:', uploadData);

    return uploadData.success === true;
  } catch (err) {
    console.error('Upload error:', err);
    return false;
  }
}

// ========== NOVOS BANNERS ==========

function addBannerEntry() {
  bannerCount++;
  const idx = highestBannerNumber + bannerCount;
  const container = document.getElementById('new-banners');
  const div = document.createElement('div');
  div.className = 'banner-item';
  div.id = `banner-entry-${bannerCount}`;
  div.dataset.index = idx;
  const entryId = bannerCount;
  div.innerHTML = `
    <div class="banner-preview-wrapper" id="preview-wrapper-${entryId}">
      <div class="placeholder">Clique em "Selecionar Imagem" para escolher (800 x 270 px)</div>
    </div>
    <div class="banner-details">
      <div class="banner-name">Banner #${idx} <span style="color:#999; font-weight:400; font-size:12px;">(banner_${idx}.png)</span></div>
      <div id="resolution-warning-${entryId}"></div>
      <div class="banner-link-row">
        <label style="margin:0; white-space:nowrap;">Destino:</label>
        <input type="text" id="link-${entryId}" placeholder="https://exemplo.com ou caminho interno">
      </div>
      <div class="banner-actions">
        <input type="file" accept="image/png,image/jpeg" id="file-${entryId}" onchange="handleNewBannerFile(${entryId})">
        <button class="btn btn-edit" onclick="document.getElementById('file-${entryId}').click()">Selecionar Imagem</button>
        <button class="btn btn-danger" onclick="removeBannerEntry(${entryId})">Remover</button>
      </div>
    </div>
  `;
  container.appendChild(div);
}

function removeBannerEntry(id) {
  const el = document.getElementById(`banner-entry-${id}`);
  if (el) el.remove();
}

function handleNewBannerFile(id) {
  const fileInput = document.getElementById(`file-${id}`);
  const file = fileInput.files[0];
  if (!file) return;

  validateImageResolution(file).then(valid => {
    const warningDiv = document.getElementById(`resolution-warning-${id}`);
    const previewWrapper = document.getElementById(`preview-wrapper-${id}`);

    if (!valid) {
      warningDiv.innerHTML = `<div class="resolution-warning">Resolucao invalida! A imagem deve ser exatamente ${REQUIRED_WIDTH}x${REQUIRED_HEIGHT} pixels.</div>`;
      previewWrapper.innerHTML = `<div class="placeholder">Imagem rejeitada - resolucao incorreta</div>`;
      fileInput.value = '';
      return;
    }

    warningDiv.innerHTML = '';

    const reader = new FileReader();
    reader.onload = (e) => {
      previewWrapper.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
    };
    reader.readAsDataURL(file);

    const btn = document.querySelector(`#banner-entry-${id} .btn-edit`);
    if (btn) btn.textContent = 'Trocar Imagem';
  });
}

function validateImageResolution(file) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      resolve(img.width === REQUIRED_WIDTH && img.height === REQUIRED_HEIGHT);
    };
    img.onerror = () => {
      URL.revokeObjectURL(img.src);
      resolve(false);
    };
    img.src = URL.createObjectURL(file);
  });
}

// ========== UPLOAD ==========

async function uploadAllBanners() {
  const jobs = [];

  // Existentes editados (so os que tem novo arquivo)
  document.querySelectorAll('#existing-banners .banner-item').forEach(item => {
    const fileInput = item.querySelector('input[type="file"]');
    const editedFile = fileInput?.files?.[0] || null;
    if (editedFile) {
      jobs.push({ bannerName: item.dataset.bannerName, file: editedFile });
    }
  });

  // Novos
  document.querySelectorAll('#new-banners .banner-item').forEach(entry => {
    const id = entry.id.replace('banner-entry-', '');
    const idx = entry.dataset.index;
    const fileInput = document.getElementById(`file-${id}`);
    const file = fileInput?.files?.[0] || null;
    if (file) {
      jobs.push({ bannerName: `banner_${idx}.png`, file });
    }
  });

  if (jobs.length === 0) {
    showAlertWithButton('Nenhum banner para enviar', 'error');
    return;
  }

  const total = jobs.length;
  let success = 0;
  let errors = 0;

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    const current = i + 1;

    showAlert(`Enviando ${job.bannerName}... (${current}/${total})`, 'info');

    const ok = await uploadSingleBanner(job.file, job.bannerName);
    if (ok) {
      success++;
    } else {
      errors++;
    }

    if (current < total) await sleep(300);
  }

  if (errors === 0) {
    showAlertWithButton(`Todos os ${success} banner(s) enviados com sucesso!`, 'success');
  } else {
    showAlertWithButton(`${success} enviado(s), ${errors} erro(s)`, 'error');
  }

  loadExistingBanners();
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ========== PDF ==========

async function generatePDF() {
  const allBanners = [];

  document.querySelectorAll('#existing-banners .banner-item').forEach(item => {
    const name = item.querySelector('.banner-name')?.textContent || '';
    const img = item.querySelector('.banner-preview-wrapper img');
    const linkInput = item.querySelector('input[type="text"]');
    const imgUrl = img?.getAttribute('src') || null;
    allBanners.push({
      name,
      imgSrc: null,
      externalUrl: imgUrl,
      link: linkInput?.value || 'Sem destino definido',
      file: null,
    });
  });

  document.querySelectorAll('#new-banners .banner-item').forEach(entry => {
    const id = entry.id.replace('banner-entry-', '');
    const idx = entry.dataset.index;
    const fileInput = document.getElementById(`file-${id}`);
    const linkInput = document.getElementById(`link-${id}`);
    allBanners.push({
      name: `Banner #${idx}`,
      imgSrc: null,
      externalUrl: null,
      link: linkInput?.value || 'Sem destino definido',
      file: fileInput?.files?.[0] || null,
    });
  });

  if (allBanners.length === 0) {
    showAlertWithButton('Nenhum banner para gerar PDF', 'error');
    return;
  }

  showAlert('Gerando PDF...', 'info');

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('landscape', 'mm', 'a4');

  doc.setFontSize(20);
  doc.text('Relatorio de Banners', 20, 20);
  doc.setFontSize(12);
  doc.text(`MVNO: ${noMvno}`, 20, 30);
  doc.text(`Data: ${new Date().toLocaleDateString('pt-BR')}`, 20, 38);

  let yPos = 50;

  for (const banner of allBanners) {
    if (yPos > 160) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFontSize(13);
    doc.text(banner.name, 20, yPos);
    yPos += 7;

    doc.setFontSize(10);
    doc.text(`Destino: ${banner.link}`, 20, yPos);
    yPos += 7;

    let dataUrl = banner.imgSrc;
    if (!dataUrl && banner.file) {
      dataUrl = await readFileAsDataURL(banner.file);
    }
    if (!dataUrl && banner.externalUrl) {
      dataUrl = await fetchImageAsDataURL(banner.externalUrl);
    }

    if (dataUrl) {
      try {
        const imgW = 120;
        const imgH = 40.5;

        if (yPos + imgH > 195) {
          doc.addPage();
          yPos = 20;
        }

        doc.addImage(dataUrl, 'PNG', 20, yPos, imgW, imgH);
        yPos += imgH + 12;
      } catch (err) {
        doc.text('[Erro ao carregar imagem]', 20, yPos);
        yPos += 12;
      }
    } else {
      doc.text('[Sem imagem]', 20, yPos);
      yPos += 12;
    }
  }

  doc.save(`banners_${noMvno}_${Date.now()}.pdf`);
  showAlertWithButton('PDF gerado com sucesso!', 'success');
}

async function fetchImageAsDataURL(url) {
  try {
    const res = await fetch(`/api/proxy-image?url=${encodeURIComponent(url)}`);
    const blob = await res.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (err) {
    console.error('Erro ao buscar imagem para PDF:', err);
    return null;
  }
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
