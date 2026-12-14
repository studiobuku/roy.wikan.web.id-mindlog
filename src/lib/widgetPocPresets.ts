import { buildWidgetBlockMarkup } from './markdown';

export interface WidgetPocPreset {
  id: 'loan-xlsx' | 'unit-converter' | 'generator-rab-dinamis-kegiatan-sekolah';
  blockId?: string;
  labelId: string;
  labelEn: string;
  descriptionId: string;
  descriptionEn: string;
  titleId: string;
  titleEn: string;
  height: number;
  schemaType: string;
  code: string;
  seoArticleTitleId: string;
  seoArticleTitleEn: string;
  seoArticleTags: string[];
  seoIntroMdId: string;
  seoIntroMdEn: string;
  seoOutroMdId: string;
  seoOutroMdEn: string;
}

const SHARED_XLSX_BUILDER_JS = `
  var CRC_TABLE = (function(){
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) {
      c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    }
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function u16(v) { return [v & 0xFF, (v >>> 8) & 0xFF]; }
  function u32(v) { return [v & 0xFF, (v >>> 8) & 0xFF, (v >>> 16) & 0xFF, (v >>> 24) & 0xFF]; }

  function buildStoreZip(entries) {
    var enc = new TextEncoder();
    var localParts = [];
    var centralParts = [];
    var offset = 0;

    for (var i = 0; i < entries.length; i++) {
      var nameBytes = enc.encode(entries[i].name);
      var dataBytes = typeof entries[i].data === 'string' ? enc.encode(entries[i].data) : entries[i].data;
      var crc = crc32(dataBytes);
      var sz = dataBytes.length;

      var localHdr = new Uint8Array([
        0x50,0x4B,0x03,0x04, 20,0, 0,0, 0,0, 0,0, 0x21,0x54,
        ...u32(crc), ...u32(sz), ...u32(sz), ...u16(nameBytes.length), 0,0
      ]);
      localParts.push(localHdr, nameBytes, dataBytes);

      var centralHdr = new Uint8Array([
        0x50,0x4B,0x01,0x02, 20,0, 20,0, 0,0, 0,0, 0,0, 0x21,0x54,
        ...u32(crc), ...u32(sz), ...u32(sz), ...u16(nameBytes.length), 0,0, 0,0, 0,0, 0,0, 0,0,0,0,
        ...u32(offset)
      ]);
      centralParts.push(centralHdr, nameBytes);
      offset += localHdr.length + nameBytes.length + sz;
    }

    var cdSize = 0;
    for (var j = 0; j < centralParts.length; j++) cdSize += centralParts[j].length;

    var eocd = new Uint8Array([
      0x50,0x4B,0x05,0x06, 0,0, 0,0,
      ...u16(entries.length), ...u16(entries.length),
      ...u32(cdSize), ...u32(offset), 0,0
    ]);

    var totalSize = offset + cdSize + eocd.length;
    var out = new Uint8Array(totalSize);
    var pos = 0;
    for (var a = 0; a < localParts.length; a++) { out.set(localParts[a], pos); pos += localParts[a].length; }
    for (var b = 0; b < centralParts.length; b++) { out.set(centralParts[b], pos); pos += centralParts[b].length; }
    out.set(eocd, pos);
    return new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  function escXml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function strCell(ref, val, style) {
    var st = style != null ? ' s="' + style + '"' : '';
    return '<c r="' + ref + '" t="inlineStr"' + st + '><is><t>' + escXml(val) + '</t></is></c>';
  }

  function numCell(ref, val, style) {
    var st = style != null ? ' s="' + style + '"' : '';
    return '<c r="' + ref + '"' + st + '><v>' + Number(val) + '</v></c>';
  }

  function formulaCell(ref, formula, cachedVal, style) {
    var st = style != null ? ' s="' + style + '"' : '';
    return '<c r="' + ref + '"' + st + '><f>' + escXml(formula) + '</f><v>' + Number(cachedVal) + '</v></c>';
  }

  function createOoxmlWorkbookBlob(sheetName, colWidths, rowsXml) {
    var contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      '</Types>';

    var rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
      '</Relationships>';

    var workbook = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<sheets><sheet name="' + escXml(sheetName) + '" sheetId="1" r:id="rId1"/></sheets>' +
      '</workbook>';

    var wbRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      '</Relationships>';

    var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<fonts count="4">' +
        '<font><sz val="11"/><name val="Calibri"/></font>' +
        '<font><b/><sz val="13"/><color rgb="FF0F172A"/><name val="Calibri"/></font>' +
        '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>' +
        '<font><b/><sz val="11"/><color rgb="FF0F172A"/><name val="Calibri"/></font>' +
      '</fonts>' +
      '<fills count="4">' +
        '<fill><patternFill patternType="none"/></fill>' +
        '<fill><patternFill patternType="gray125"/></fill>' +
        '<fill><patternFill patternType="solid"><fgColor rgb="FF1E3A8A"/></patternFill></fill>' +
        '<fill><patternFill patternType="solid"><fgColor rgb="FFDBEAFE"/></patternFill></fill>' +
      '</fills>' +
      '<borders count="2">' +
        '<border><left/><right/><top/><bottom/><diagonal/></border>' +
        '<border><left style="thin"><color rgb="FFCBD5E1"/></left><right style="thin"><color rgb="FFCBD5E1"/></right><top style="thin"><color rgb="FFCBD5E1"/></top><bottom style="thin"><color rgb="FFCBD5E1"/></bottom><diagonal/></border>' +
      '</borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="6">' +
        '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
        '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
        '<xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>' +
        '<xf numFmtId="3" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>' +
        '<xf numFmtId="3" fontId="3" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>' +
        '<xf numFmtId="2" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>' +
      '</cellXfs>' +
      '</styleSheet>';

    var colsXml = '<cols>' + colWidths.map(function(w, idx){
      var c = idx + 1;
      return '<col min="' + c + '" max="' + c + '" width="' + w + '" customWidth="1"/>';
    }).join('') + '</cols>';

    var sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      colsXml +
      '<sheetData>' + rowsXml + '</sheetData>' +
      '</worksheet>';

    return buildStoreZip([
      { name: '[Content_Types].xml', data: contentTypes },
      { name: '_rels/.rels', data: rootRels },
      { name: 'xl/workbook.xml', data: workbook },
      { name: 'xl/_rels/workbook.xml.rels', data: wbRels },
      { name: 'xl/styles.xml', data: styles },
      { name: 'xl/worksheets/sheet1.xml', data: sheet }
    ]);
  }
`;

const POC_LOAN_XLSX_CODE = `<style>
  .w-wrap { display: grid; gap: 16px; }
  .w-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
  .w-card { background: var(--ml-surface); border: 1px solid var(--ml-border); border-radius: 12px; padding: 14px; }
  .w-label { display: flex; justify-content: space-between; font-size: 12px; font-weight: 600; color: var(--ml-muted); margin-bottom: 6px; }
  .w-input, .w-select {
    width: 100%; padding: 9px 11px; border-radius: 8px;
    border: 1px solid var(--ml-border); background: var(--ml-bg); color: var(--ml-text);
    font-size: 14px; font-weight: 600; outline: none;
  }
  .w-input:focus, .w-select:focus { border-color: var(--ml-accent); }
  .w-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
  .w-chip {
    padding: 4px 9px; font-size: 11px; font-weight: 600; border-radius: 6px;
    border: 1px solid var(--ml-border); background: var(--ml-bg); color: var(--ml-text); cursor: pointer;
  }
  .w-chip:hover { border-color: var(--ml-accent); color: var(--ml-accent); }
  .w-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(165px, 1fr)); gap: 10px; }
  .w-kpi { background: var(--ml-surface-alt); border: 1px solid var(--ml-border); border-radius: 10px; padding: 12px; }
  .w-kpi-title { font-size: 11px; color: var(--ml-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.03em; }
  .w-kpi-val { font-size: 18px; font-weight: 800; margin-top: 4px; color: var(--ml-text); font-variant-numeric: tabular-nums; }
  .w-kpi-sub { font-size: 11px; color: var(--ml-muted); margin-top: 2px; }
  .w-bar-track { height: 10px; border-radius: 999px; overflow: hidden; background: var(--ml-border); display: flex; margin-top: 8px; }
  .w-bar-pokok { background: var(--ml-accent); height: 100%; transition: width 0.2s ease; }
  .w-bar-bunga { background: #f59e0b; height: 100%; transition: width 0.2s ease; }
  .w-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
  .w-btn {
    display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px; border-radius: 10px;
    border: none; background: var(--ml-accent); color: #ffffff; font-size: 13px; font-weight: 700; cursor: pointer;
  }
  .w-btn:hover { opacity: 0.92; }
  .w-table-wrap { overflow-x: auto; border: 1px solid var(--ml-border); border-radius: 10px; }
  table.w-table { width: 100%; border-collapse: collapse; font-size: 12px; font-variant-numeric: tabular-nums; }
  table.w-table th { text-align: left; padding: 8px 10px; background: var(--ml-surface-alt); border-bottom: 1px solid var(--ml-border); font-weight: 700; color: var(--ml-muted); }
  table.w-table td { padding: 7px 10px; border-bottom: 1px solid var(--ml-border); }
  table.w-table tr:last-child td { border-bottom: none; }
  .w-note { font-size: 11px; color: var(--ml-muted); }
</style>

<div class="w-wrap">
  <div class="w-grid">
    <div class="w-card">
      <div class="w-label"><span>Plafon Pinjaman (Rp)</span><span id="lbl-plafon">Rp 120.000.000</span></div>
      <input id="inp-plafon" class="w-input" type="number" min="1000000" step="1000000" value="120000000" />
      <div class="w-chips">
        <button type="button" class="w-chip" data-plafon="25000000">25 Jt</button>
        <button type="button" class="w-chip" data-plafon="100000000">100 Jt</button>
        <button type="button" class="w-chip" data-plafon="250000000">250 Jt</button>
        <button type="button" class="w-chip" data-plafon="500000000">500 Jt</button>
      </div>
    </div>

    <div class="w-card">
      <div class="w-label"><span>Tenor &amp; Suku Bunga</span><span id="lbl-rate-conv">0,75%/bln</span></div>
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 8px;">
        <div>
          <input id="inp-tenor" class="w-input" type="number" min="1" max="360" value="24" />
          <div class="w-note" style="margin-top:4px;">Bulan</div>
        </div>
        <div>
          <input id="inp-rate" class="w-input" type="number" min="0" max="60" step="0.1" value="9.0" />
          <div class="w-note" style="margin-top:4px;">% / tahun</div>
        </div>
      </div>
      <div style="margin-top:8px;">
        <select id="inp-method" class="w-select">
          <option value="annuity">Metode Anuitas (Efektif)</option>
          <option value="flat">Metode Flat</option>
        </select>
      </div>
    </div>
  </div>

  <div class="w-kpis">
    <div class="w-kpi">
      <div class="w-kpi-title">Cicilan / Bulan</div>
      <div id="kpi-monthly" class="w-kpi-val">-</div>
      <div id="kpi-method-note" class="w-kpi-sub">Tetap tiap bulan</div>
    </div>
    <div class="w-kpi">
      <div class="w-kpi-title">Total Bunga</div>
      <div id="kpi-interest" class="w-kpi-val">-</div>
      <div id="kpi-eff-pct" class="w-kpi-sub">-</div>
    </div>
    <div class="w-kpi">
      <div class="w-kpi-title">Total Pembayaran</div>
      <div id="kpi-total" class="w-kpi-val">-</div>
      <div id="kpi-rate-day" class="w-kpi-sub">Konversi harian: -</div>
    </div>
  </div>

  <div class="w-card">
    <div class="w-label"><span>Komposisi Pokok vs Bunga</span><span id="lbl-ratio">-</span></div>
    <div class="w-bar-track">
      <div id="bar-pokok" class="w-bar-pokok" style="width:85%"></div>
      <div id="bar-bunga" class="w-bar-bunga" style="width:15%"></div>
    </div>
  </div>

  <div class="w-actions">
    <span id="dl-status" class="w-note">File Excel (.xlsx) dibangun langsung di browser Anda dengan rumus =SUM &amp; =C+D aktif tanpa warning.</span>
    <button id="btn-xlsx" type="button" class="w-btn">Download Template Excel (.xlsx) Berumus</button>
  </div>

  <div class="w-table-wrap">
    <table class="w-table">
      <thead>
        <tr>
          <th>Bulan</th>
          <th>Saldo Awal</th>
          <th>Pokok</th>
          <th>Bunga</th>
          <th>Total Angsuran</th>
          <th>Sisa Pokok</th>
        </tr>
      </thead>
      <tbody id="tbody-preview"></tbody>
    </table>
  </div>
</div>

<script>
(function(){
  ${SHARED_XLSX_BUILDER_JS}

  var fmtIdr = function(n) {
    return 'Rp ' + Math.round(n).toLocaleString('id-ID');
  };

  var lastSimulation = null;

  function computeSimulation() {
    var principal = Math.max(100000, Number(document.getElementById('inp-plafon').value) || 0);
    var months = Math.max(1, Math.min(360, Math.round(Number(document.getElementById('inp-tenor').value) || 12)));
    var annualRate = Math.max(0, Number(document.getElementById('inp-rate').value) || 0);
    var method = document.getElementById('inp-method').value;

    var monthlyRate = (annualRate / 100) / 12;
    var dailyRatePct = annualRate / 365;

    document.getElementById('lbl-plafon').textContent = fmtIdr(principal);
    document.getElementById('lbl-rate-conv').textContent = (annualRate / 12).toFixed(2) + '%/bln';
    document.getElementById('kpi-rate-day').textContent = 'Setara bunga harian: ' + dailyRatePct.toFixed(4) + '%/hari';

    var rows = [];
    var balance = principal;
    var totalInterest = 0;
    var totalPrincipal = 0;
    var monthlyPayment = 0;

    if (method === 'flat') {
      var flatPrincipal = Math.round(principal / months);
      var flatInterest = Math.round(principal * monthlyRate);
      monthlyPayment = flatPrincipal + flatInterest;
      for (var m = 1; m <= months; m++) {
        var pPay = m === months ? Math.max(0, Math.round(balance)) : flatPrincipal;
        var iPay = flatInterest;
        var endBal = Math.max(0, Math.round(balance - pPay));
        rows.push({ month: m, startBal: Math.round(balance), principalPay: pPay, interestPay: iPay, totalPay: pPay + iPay, endBal: endBal });
        balance = endBal;
        totalPrincipal += pPay;
        totalInterest += iPay;
      }
      document.getElementById('kpi-method-note').textContent = 'Bunga Flat (' + (annualRate / 12).toFixed(2) + '% × plafon)';
    } else {
      if (monthlyRate === 0) {
        monthlyPayment = principal / months;
      } else {
        var pow = Math.pow(1 + monthlyRate, months);
        monthlyPayment = principal * (monthlyRate * pow) / (pow - 1);
      }
      for (var m2 = 1; m2 <= months; m2++) {
        var iPay2 = Math.round(balance * monthlyRate);
        var pPay2 = m2 === months ? Math.round(balance) : Math.round(monthlyPayment - iPay2);
        var endBal2 = Math.max(0, Math.round(balance - pPay2));
        rows.push({ month: m2, startBal: Math.round(balance), principalPay: pPay2, interestPay: iPay2, totalPay: pPay2 + iPay2, endBal: endBal2 });
        balance = endBal2;
        totalPrincipal += pPay2;
        totalInterest += iPay2;
      }
      document.getElementById('kpi-method-note').textContent = 'Anuitas efektif per bulan';
    }

    var grandTotal = totalPrincipal + totalInterest;
    var pokokPct = grandTotal > 0 ? Math.round((totalPrincipal / grandTotal) * 100) : 100;
    var bungaPct = Math.max(0, 100 - pokokPct);

    document.getElementById('kpi-monthly').textContent = fmtIdr(monthlyPayment);
    document.getElementById('kpi-interest').textContent = fmtIdr(totalInterest);
    document.getElementById('kpi-total').textContent = fmtIdr(grandTotal);
    document.getElementById('kpi-eff-pct').textContent = '+' + (principal > 0 ? ((totalInterest / principal) * 100).toFixed(1) : '0.0') + '% dari pokok';
    document.getElementById('lbl-ratio').textContent = 'Pokok ' + pokokPct + '% · Bunga ' + bungaPct + '%';
    document.getElementById('bar-pokok').style.width = pokokPct + '%';
    document.getElementById('bar-bunga').style.width = bungaPct + '%';

    var previewRows = rows.length <= 7 ? rows : rows.slice(0, 5).concat([null], [rows[rows.length - 1]]);
    var tbody = document.getElementById('tbody-preview');
    tbody.innerHTML = previewRows.map(function(r){
      if (!r) {
        return '<tr><td colspan="6" style="text-align:center;color:var(--ml-muted);">... ' + (rows.length - 6) + ' bulan lainnya ikut di file Excel (.xlsx) ...</td></tr>';
      }
      return '<tr>' +
        '<td><strong>Bulan ' + r.month + '</strong></td>' +
        '<td>' + fmtIdr(r.startBal) + '</td>' +
        '<td>' + fmtIdr(r.principalPay) + '</td>' +
        '<td>' + fmtIdr(r.interestPay) + '</td>' +
        '<td><strong>' + fmtIdr(r.totalPay) + '</strong></td>' +
        '<td>' + fmtIdr(r.endBal) + '</td>' +
      '</tr>';
    }).join('');

    lastSimulation = {
      principal: principal,
      months: months,
      annualRate: annualRate,
      method: method,
      totalPrincipal: totalPrincipal,
      totalInterest: totalInterest,
      grandTotal: grandTotal,
      rows: rows
    };
  }

  function downloadSimulationXlsx() {
    if (!lastSimulation) computeSimulation();
    var sim = lastSimulation;
    var firstSchedRow = 13;
    var lastSchedRow = 12 + sim.rows.length;
    var totalRowIdx = lastSchedRow + 1;

    var xmlRows = [];
    xmlRows.push('<row r="1">' + strCell('A1', 'TEMPLATE SIMULASI ANGSURAN (' + (sim.method === 'flat' ? 'FLAT' : 'ANUITAS') + ')', 1) + '</row>');
    xmlRows.push('<row r="2">' + strCell('A2', 'Dibuat otomatis dengan rumus Excel aktif (=SUM, =C+D, =MAX)', 0) + '</row>');
    xmlRows.push('<row r="4">' + strCell('A4', 'Parameter Simulasi', 2) + strCell('B4', 'Nilai', 2) + '</row>');
    xmlRows.push('<row r="5">' + strCell('A5', 'Plafon Pinjaman (Rp)', 0) + numCell('B5', sim.principal, 3) + '</row>');
    xmlRows.push('<row r="6">' + strCell('A6', 'Tenor (Bulan)', 0) + numCell('B6', sim.months, 3) + '</row>');
    xmlRows.push('<row r="7">' + strCell('A7', 'Bunga Tahunan (%)', 0) + numCell('B7', sim.annualRate, 5) + '</row>');
    xmlRows.push('<row r="8">' + strCell('A8', 'Konversi Bunga Bulanan (%)', 0) + formulaCell('B8', 'B7/12', (sim.annualRate / 12).toFixed(4), 5) + '</row>');
    xmlRows.push('<row r="9">' + strCell('A9', 'Total Pokok (Formula)', 4) + formulaCell('B9', 'SUM(C' + firstSchedRow + ':C' + lastSchedRow + ')', sim.totalPrincipal, 4) + '</row>');
    xmlRows.push('<row r="10">' + strCell('A10', 'Total Bunga (Formula)', 4) + formulaCell('B10', 'SUM(D' + firstSchedRow + ':D' + lastSchedRow + ')', sim.totalInterest, 4) + '</row>');
    xmlRows.push('<row r="11">' + strCell('A11', 'Total Pembayaran (Formula)', 4) + formulaCell('B11', 'B9+B10', sim.grandTotal, 4) + '</row>');

    xmlRows.push('<row r="12">' +
      strCell('A12', 'Bulan', 2) +
      strCell('B12', 'Saldo Awal', 2) +
      strCell('C12', 'Angsuran Pokok', 2) +
      strCell('D12', 'Angsuran Bunga', 2) +
      strCell('E12', 'Total Angsuran', 2) +
      strCell('F12', 'Sisa Pokok', 2) +
    '</row>');

    for (var i = 0; i < sim.rows.length; i++) {
      var item = sim.rows[i];
      var r = firstSchedRow + i;
      var balFormula = i === 0 ? 'B5' : ('F' + (r - 1));
      xmlRows.push('<row r="' + r + '">' +
        strCell('A' + r, 'Bulan ' + item.month, 0) +
        formulaCell('B' + r, balFormula, item.startBal, 3) +
        numCell('C' + r, item.principalPay, 3) +
        numCell('D' + r, item.interestPay, 3) +
        formulaCell('E' + r, 'C' + r + '+D' + r, item.totalPay, 3) +
        formulaCell('F' + r, 'MAX(0,B' + r + '-C' + r + ')', item.endBal, 3) +
      '</row>');
    }

    xmlRows.push('<row r="' + totalRowIdx + '">' +
      strCell('A' + totalRowIdx, 'TOTAL', 4) +
      strCell('B' + totalRowIdx, '-', 4) +
      formulaCell('C' + totalRowIdx, 'SUM(C' + firstSchedRow + ':C' + lastSchedRow + ')', sim.totalPrincipal, 4) +
      formulaCell('D' + totalRowIdx, 'SUM(D' + firstSchedRow + ':D' + lastSchedRow + ')', sim.totalInterest, 4) +
      formulaCell('E' + totalRowIdx, 'SUM(E' + firstSchedRow + ':E' + lastSchedRow + ')', sim.grandTotal, 4) +
      numCell('F' + totalRowIdx, 0, 4) +
    '</row>');

    var blob = createOoxmlWorkbookBlob('Simulasi_Angsuran', [28, 20, 18, 18, 20, 20], xmlRows.join(''));
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'template-simulasi-cicilan-' + sim.months + 'bln.xlsx';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
    document.getElementById('dl-status').textContent = 'Berhasil mengunduh template-simulasi-cicilan-' + sim.months + 'bln.xlsx (rumus Excel aktif)!';
  }

  ['inp-plafon', 'inp-tenor', 'inp-rate', 'inp-method'].forEach(function(id){
    document.getElementById(id).addEventListener('input', computeSimulation);
    document.getElementById(id).addEventListener('change', computeSimulation);
  });

  document.querySelectorAll('.w-chip').forEach(function(btn){
    btn.addEventListener('click', function(){
      document.getElementById('inp-plafon').value = btn.getAttribute('data-plafon');
      computeSimulation();
    });
  });

  document.getElementById('btn-xlsx').addEventListener('click', downloadSimulationXlsx);
  computeSimulation();
})();
</script>`;

const POC_UNIT_CONVERTER_CODE = `<style>
  .uc-wrap { display: grid; gap: 14px; }
  .uc-top { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; }
  .uc-box { background: var(--ml-surface); border: 1px solid var(--ml-border); border-radius: 12px; padding: 12px; }
  .uc-lbl { font-size: 11px; font-weight: 700; color: var(--ml-muted); text-transform: uppercase; margin-bottom: 6px; display: block; }
  .uc-input, .uc-select {
    width: 100%; padding: 9px 11px; border-radius: 8px;
    border: 1px solid var(--ml-border); background: var(--ml-bg); color: var(--ml-text);
    font-size: 14px; font-weight: 600; outline: none;
  }
  .uc-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 10px; }
  .uc-card {
    background: var(--ml-surface-alt); border: 1px solid var(--ml-border); border-radius: 10px;
    padding: 11px 12px; display: flex; flex-direction: column; gap: 4px;
  }
  .uc-unit { font-size: 11px; color: var(--ml-muted); font-weight: 600; }
  .uc-val { font-size: 17px; font-weight: 800; color: var(--ml-text); font-variant-numeric: tabular-nums; word-break: break-all; }
  .uc-copy {
    align-self: flex-start; margin-top: 4px; padding: 3px 8px; font-size: 11px; font-weight: 600;
    border-radius: 6px; border: 1px solid var(--ml-border); background: var(--ml-bg); color: var(--ml-text); cursor: pointer;
  }
  .uc-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
  .uc-btn {
    padding: 9px 14px; border-radius: 10px; border: none; background: var(--ml-accent);
    color: #fff; font-size: 13px; font-weight: 700; cursor: pointer;
  }
  .uc-note { font-size: 11px; color: var(--ml-muted); }
</style>

<div class="uc-wrap">
  <div class="uc-top">
    <div class="uc-box">
      <label class="uc-lbl" for="uc-cat">Kategori Konversi</label>
      <select id="uc-cat" class="uc-select">
        <option value="area">Luas Tanah (m², Hektar, Ubin/Tumbak)</option>
        <option value="length">Panjang (mm, cm, m, km, inci, kaki)</option>
        <option value="weight">Berat (gram, ons, kg, ton, lb)</option>
        <option value="temp">Suhu (°C, °F, Kelvin)</option>
      </select>
    </div>
    <div class="uc-box">
      <label class="uc-lbl" for="uc-val">Nilai Input</label>
      <input id="uc-val" class="uc-input" type="number" step="any" value="100" />
    </div>
    <div class="uc-box">
      <label class="uc-lbl" for="uc-from">Dari Satuan</label>
      <select id="uc-from" class="uc-select"></select>
    </div>
  </div>

  <div id="uc-results" class="uc-grid"></div>

  <div class="uc-actions">
    <span id="uc-status" class="uc-note">Semua satuan dihitung serentak secara real-time &amp; siap diekspor ke Excel (.xlsx).</span>
    <button id="uc-xlsx" type="button" class="uc-btn">Download Tabel Konversi (.xlsx)</button>
  </div>
</div>

<script>
(function(){
  ${SHARED_XLSX_BUILDER_JS}

  var UNITS = {
    area: [
      { id: 'm2', label: 'Meter Persegi (m²)', factor: 1 },
      { id: 'are', label: 'Are (100 m²)', factor: 100 },
      { id: 'ha', label: 'Hektar (ha)', factor: 10000 },
      { id: 'tumbak', label: 'Ubin / Tumbak / Bata (14 m²)', factor: 14 },
      { id: 'ft2', label: 'Kaki Persegi (ft²)', factor: 0.09290304 },
      { id: 'acre', label: 'Acre', factor: 4046.8564224 }
    ],
    length: [
      { id: 'mm', label: 'Milimeter (mm)', factor: 0.001 },
      { id: 'cm', label: 'Sentimeter (cm)', factor: 0.01 },
      { id: 'm', label: 'Meter (m)', factor: 1 },
      { id: 'km', label: 'Kilometer (km)', factor: 1000 },
      { id: 'inch', label: 'Inci (inch)', factor: 0.0254 },
      { id: 'ft', label: 'Kaki (feet)', factor: 0.3048 },
      { id: 'mile', label: 'Mil (mile)', factor: 1609.344 }
    ],
    weight: [
      { id: 'g', label: 'Gram (g)', factor: 0.001 },
      { id: 'ons', label: 'Ons (100 g)', factor: 0.1 },
      { id: 'kg', label: 'Kilogram (kg)', factor: 1 },
      { id: 'kuintal', label: 'Kuintal (100 kg)', factor: 100 },
      { id: 'ton', label: 'Ton (1.000 kg)', factor: 1000 },
      { id: 'lb', label: 'Pound (lb)', factor: 0.45359237 }
    ],
    temp: [
      { id: 'c', label: 'Celcius (°C)' },
      { id: 'f', label: 'Fahrenheit (°F)' },
      { id: 'k', label: 'Kelvin (K)' },
      { id: 'r', label: 'Reamur (°R)' }
    ]
  };

  var currentRows = [];

  function populateFromOptions() {
    var cat = document.getElementById('uc-cat').value;
    var sel = document.getElementById('uc-from');
    var list = UNITS[cat];
    sel.innerHTML = list.map(function(u){ return '<option value="' + u.id + '">' + u.label + '</option>'; }).join('');
    renderConversions();
  }

  function formatNum(v) {
    if (!isFinite(v)) return '0';
    var abs = Math.abs(v);
    if (abs !== 0 && (abs < 0.0001 || abs >= 1e9)) return v.toExponential(4);
    return Number(v.toFixed(6)).toLocaleString('id-ID', { maximumFractionDigits: 6 });
  }

  function convertTemp(val, fromId, toId) {
    var c = val;
    if (fromId === 'f') c = (val - 32) * 5 / 9;
    else if (fromId === 'k') c = val - 273.15;
    else if (fromId === 'r') c = val * 5 / 4;

    if (toId === 'c') return c;
    if (toId === 'f') return c * 9 / 5 + 32;
    if (toId === 'k') return c + 273.15;
    return c * 4 / 5;
  }

  function renderConversions() {
    var cat = document.getElementById('uc-cat').value;
    var val = Number(document.getElementById('uc-val').value);
    if (!isFinite(val)) val = 0;
    var fromId = document.getElementById('uc-from').value;
    var list = UNITS[cat];

    if (cat === 'temp') {
      currentRows = list.map(function(u){
        var out = convertTemp(val, fromId, u.id);
        return { label: u.label, value: out, formatted: formatNum(out) };
      });
    } else {
      var fromUnit = list.find(function(u){ return u.id === fromId; }) || list[0];
      var baseVal = val * fromUnit.factor;
      currentRows = list.map(function(u){
        var out = baseVal / u.factor;
        return { label: u.label, value: out, formatted: formatNum(out) };
      });
    }

    var box = document.getElementById('uc-results');
    box.innerHTML = currentRows.map(function(item, idx){
      return '<div class="uc-card">' +
        '<div class="uc-unit">' + item.label + '</div>' +
        '<div class="uc-val">' + item.formatted + '</div>' +
        '<button type="button" class="uc-copy" data-idx="' + idx + '">Salin Nilai</button>' +
      '</div>';
    }).join('');

    box.querySelectorAll('.uc-copy').forEach(function(btn){
      btn.addEventListener('click', function(){
        var item = currentRows[Number(btn.getAttribute('data-idx'))];
        if (!item) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(String(item.value)).catch(function(){});
        }
        btn.textContent = 'Tersalin!';
        setTimeout(function(){ btn.textContent = 'Salin Nilai'; }, 1200);
      });
    });
  }

  function exportXlsx() {
    var cat = document.getElementById('uc-cat').value;
    var val = Number(document.getElementById('uc-val').value) || 0;
    var fromSel = document.getElementById('uc-from');
    var fromLabel = fromSel.options[fromSel.selectedIndex] ? fromSel.options[fromSel.selectedIndex].text : '';

    var rows = [];
    rows.push('<row r="1">' + strCell('A1', 'TABEL KONVERSI SATUAN (' + cat.toUpperCase() + ')', 1) + '</row>');
    rows.push('<row r="2">' + strCell('A2', 'Nilai Dasar: ' + val + ' ' + fromLabel, 0) + '</row>');
    rows.push('<row r="4">' + strCell('A4', 'Satuan Tujuan', 2) + strCell('B4', 'Hasil Numerik', 2) + '</row>');
    for (var i = 0; i < currentRows.length; i++) {
      var r = 5 + i;
      rows.push('<row r="' + r + '">' + strCell('A' + r, currentRows[i].label, 0) + numCell('B' + r, currentRows[i].value, 5) + '</row>');
    }
    var blob = createOoxmlWorkbookBlob('Konversi_Satuan', [34, 24], rows.join(''));
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'tabel-konversi-' + cat + '.xlsx';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
    document.getElementById('uc-status').textContent = 'Berhasil mengunduh tabel-konversi-' + cat + '.xlsx!';
  }

  document.getElementById('uc-cat').addEventListener('change', populateFromOptions);
  document.getElementById('uc-from').addEventListener('change', renderConversions);
  document.getElementById('uc-val').addEventListener('input', renderConversions);
  document.getElementById('uc-xlsx').addEventListener('click', exportXlsx);
  populateFromOptions();
})();
</script>`;

const POC_RAB_DINAMIS_CODE = `<style>
  .rab-wrap { display: grid; gap: 14px; }
  .rab-card {
    background: var(--ml-surface);
    border: 1px solid var(--ml-border);
    border-radius: 12px;
    padding: 14px;
  }
  .rab-head-grid {
    display: grid;
    grid-template-columns: minmax(220px, 2fr) minmax(150px, 1fr);
    gap: 12px;
    align-items: end;
  }
  @media (max-width: 600px) {
    .rab-head-grid { grid-template-columns: 1fr; }
  }
  .rab-lbl {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 11px;
    font-weight: 700;
    color: var(--ml-muted);
    text-transform: uppercase;
    letter-spacing: 0.03em;
    margin-bottom: 6px;
  }
  .rab-input, .rab-select {
    width: 100%;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid var(--ml-border);
    background: var(--ml-bg);
    color: var(--ml-text);
    font-size: 13px;
    font-weight: 600;
    outline: none;
  }
  .rab-input:focus, .rab-select:focus { border-color: var(--ml-accent); }
  .rab-num { font-variant-numeric: tabular-nums; text-align: right; }

  .rab-kpis {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(155px, 1fr));
    gap: 10px;
  }
  .rab-kpi {
    background: var(--ml-surface-alt);
    border: 1px solid var(--ml-border);
    border-radius: 10px;
    padding: 11px 12px;
  }
  .rab-kpi-title {
    font-size: 10px;
    font-weight: 700;
    color: var(--ml-muted);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .rab-kpi-val {
    font-size: 17px;
    font-weight: 800;
    margin-top: 4px;
    color: var(--ml-text);
    font-variant-numeric: tabular-nums;
  }
  .rab-kpi-sub {
    font-size: 11px;
    color: var(--ml-muted);
    margin-top: 3px;
    font-variant-numeric: tabular-nums;
  }

  .rab-whatif-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 12px;
  }
  .rab-whatif-title {
    font-size: 12px;
    font-weight: 800;
    color: var(--ml-text);
    letter-spacing: 0.01em;
  }
  .rab-scenarios {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .rab-scen-btn {
    padding: 5px 10px;
    font-size: 11px;
    font-weight: 700;
    border-radius: 8px;
    border: 1px solid var(--ml-border);
    background: var(--ml-bg);
    color: var(--ml-text);
    cursor: pointer;
    transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease;
  }
  .rab-scen-btn:hover { border-color: var(--ml-accent); color: var(--ml-accent); }
  .rab-scen-btn.is-active {
    background: var(--ml-accent);
    border-color: var(--ml-accent);
    color: #ffffff;
  }

  .rab-sliders {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 12px;
  }
  .rab-slider-box {
    background: var(--ml-bg);
    border: 1px solid var(--ml-border);
    border-radius: 10px;
    padding: 10px 12px;
    display: grid;
    gap: 7px;
  }
  .rab-slider-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .rab-slider-name {
    font-size: 11px;
    font-weight: 700;
    color: var(--ml-text);
  }
  .rab-slider-num-wrap {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .rab-slider-num {
    width: 66px;
    padding: 4px 6px;
    font-size: 12px;
    font-weight: 700;
    border-radius: 6px;
    border: 1px solid var(--ml-border);
    background: var(--ml-surface);
    color: var(--ml-text);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .rab-slider-unit {
    font-size: 11px;
    font-weight: 700;
    color: var(--ml-muted);
  }
  .rab-range {
    width: 100%;
    accent-color: var(--ml-accent);
    cursor: pointer;
    margin: 0;
  }
  .rab-range-bounds {
    display: flex;
    justify-content: space-between;
    font-size: 10px;
    color: var(--ml-muted);
    font-variant-numeric: tabular-nums;
  }

  .rab-insight {
    margin-top: 12px;
    padding: 11px 13px;
    border-radius: 10px;
    border: 1px solid var(--ml-border);
    background: var(--ml-surface-alt);
    font-size: 12px;
    line-height: 1.55;
    color: var(--ml-text);
  }
  .rab-insight-tag {
    display: inline-block;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--ml-accent);
    margin-bottom: 4px;
  }

  .rab-bar-track {
    height: 12px;
    border-radius: 999px;
    overflow: hidden;
    background: var(--ml-border);
    display: flex;
    margin-top: 8px;
  }
  .rab-bar-seg { height: 100%; transition: width 0.18s ease; }
  .rab-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 9px;
    font-size: 11px;
    color: var(--ml-muted);
    font-variant-numeric: tabular-nums;
  }
  .rab-legend-item { display: inline-flex; align-items: center; gap: 5px; }
  .rab-dot { width: 9px; height: 9px; border-radius: 999px; display: inline-block; flex-shrink: 0; }

  .rab-table-wrap {
    overflow-x: auto;
    border: 1px solid var(--ml-border);
    border-radius: 10px;
    background: var(--ml-bg);
  }
  table.rab-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    min-width: 640px;
  }
  table.rab-table th {
    text-align: left;
    padding: 8px 9px;
    background: var(--ml-surface-alt);
    border-bottom: 1px solid var(--ml-border);
    font-size: 11px;
    font-weight: 700;
    color: var(--ml-muted);
    white-space: nowrap;
  }
  table.rab-table td {
    padding: 7px 8px;
    border-bottom: 1px solid var(--ml-border);
    vertical-align: middle;
  }
  table.rab-table tr:last-child td { border-bottom: none; }
  .rab-cell-inp {
    width: 100%;
    padding: 6px 8px;
    border-radius: 6px;
    border: 1px solid var(--ml-border);
    background: var(--ml-surface);
    color: var(--ml-text);
    font-size: 12px;
    font-weight: 600;
    outline: none;
  }
  .rab-cell-inp:focus { border-color: var(--ml-accent); }
  .rab-del-btn {
    padding: 5px 9px;
    font-size: 11px;
    font-weight: 700;
    border-radius: 6px;
    border: 1px solid var(--ml-border);
    background: var(--ml-surface);
    color: #ef4444;
    cursor: pointer;
  }
  .rab-del-btn:disabled { opacity: 0.4; cursor: not-allowed; }

  .rab-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 4px 2px;
  }
  .rab-btn-group {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .rab-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 9px 14px;
    border-radius: 10px;
    border: none;
    background: var(--ml-accent);
    color: #ffffff;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .rab-btn:hover { opacity: 0.92; }
  .rab-btn-sec {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 9px 13px;
    border-radius: 10px;
    border: 1px solid var(--ml-border);
    background: var(--ml-bg);
    color: var(--ml-text);
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .rab-btn-sec:hover { border-color: var(--ml-accent); color: var(--ml-accent); }
  .rab-note { font-size: 11px; color: var(--ml-muted); }
  .rab-row-current td { background: var(--ml-surface-alt); font-weight: 700; }
</style>

<div class="rab-wrap">
  <div class="rab-card">
    <div class="rab-head-grid">
      <div>
        <label class="rab-lbl" for="rab-event"><span>Nama Kegiatan / Proyek</span><span id="rab-item-count">5 pos</span></label>
        <input id="rab-event" class="rab-input" type="text" value="Pentas Seni & Bazar Kewirausahaan Sekolah 2026" />
      </div>
      <div>
        <label class="rab-lbl" for="rab-reserve-direct"><span>Dana Cadangan / Pajak (%)</span><span id="rab-reserve-lbl">10%</span></label>
        <input id="rab-reserve-direct" class="rab-input rab-num" type="number" min="0" max="30" step="0.5" value="10" />
      </div>
    </div>
  </div>

  <div class="rab-kpis">
    <div class="rab-kpi">
      <div class="rab-kpi-title">Total Anggaran Dasar</div>
      <div id="kpi-base" class="rab-kpi-val">-</div>
      <div id="kpi-base-sub" class="rab-kpi-sub">SUM(Subtotal)</div>
    </div>
    <div class="rab-kpi">
      <div class="rab-kpi-title">Dana Cadangan / Pajak</div>
      <div id="kpi-reserve" class="rab-kpi-val">-</div>
      <div id="kpi-reserve-sub" class="rab-kpi-sub">10% dari dasar</div>
    </div>
    <div class="rab-kpi">
      <div class="rab-kpi-title">Grand Total RAB</div>
      <div id="kpi-grand" class="rab-kpi-val">-</div>
      <div id="kpi-grand-sub" class="rab-kpi-sub">Sama dengan baseline</div>
    </div>
    <div class="rab-kpi">
      <div class="rab-kpi-title">Rata-rata per Pos</div>
      <div id="kpi-avg" class="rab-kpi-val">-</div>
      <div id="kpi-avg-sub" class="rab-kpi-sub">Distribusi beban item</div>
    </div>
  </div>

  <div class="rab-card">
    <div class="rab-whatif-head">
      <div class="rab-whatif-title">Simulasi Slider Variabel &amp; Sudut Pandang (What-If)</div>
      <div class="rab-scenarios">
        <button type="button" class="rab-scen-btn" data-scen="conservative">Konservatif / Hemat</button>
        <button type="button" class="rab-scen-btn is-active" data-scen="moderate">Moderat / Dasar</button>
        <button type="button" class="rab-scen-btn" data-scen="optimistic">Optimistis / Ekspansi</button>
      </div>
    </div>

    <div class="rab-sliders">
      <div class="rab-slider-box">
        <div class="rab-slider-top">
          <span class="rab-slider-name">Skala Volume / Peserta</span>
          <span class="rab-slider-num-wrap">
            <input id="sl-vol-num" class="rab-slider-num" type="number" min="50" max="200" step="5" value="100" />
            <span class="rab-slider-unit">%</span>
          </span>
        </div>
        <input id="sl-vol-range" class="rab-range" type="range" min="50" max="200" step="5" value="100" />
        <div class="rab-range-bounds"><span>50% (Mini)</span><span>100%</span><span>200% (2x)</span></div>
      </div>

      <div class="rab-slider-box">
        <div class="rab-slider-top">
          <span class="rab-slider-name">Indeks Harga Satuan</span>
          <span class="rab-slider-num-wrap">
            <input id="sl-price-num" class="rab-slider-num" type="number" min="75" max="150" step="5" value="100" />
            <span class="rab-slider-unit">%</span>
          </span>
        </div>
        <input id="sl-price-range" class="rab-range" type="range" min="75" max="150" step="5" value="100" />
        <div class="rab-range-bounds"><span>75% (-25%)</span><span>100%</span><span>150% (+50%)</span></div>
      </div>

      <div class="rab-slider-box">
        <div class="rab-slider-top">
          <span class="rab-slider-name">Dana Cadangan / Pajak</span>
          <span class="rab-slider-num-wrap">
            <input id="sl-res-num" class="rab-slider-num" type="number" min="0" max="30" step="0.5" value="10" />
            <span class="rab-slider-unit">%</span>
          </span>
        </div>
        <input id="sl-res-range" class="rab-range" type="range" min="0" max="30" step="0.5" value="10" />
        <div class="rab-range-bounds"><span>0%</span><span>10%</span><span>30%</span></div>
      </div>
    </div>

    <div id="rab-insight" class="rab-insight"></div>
  </div>

  <div class="rab-card">
    <div class="rab-lbl"><span>Komposisi Biaya per Kategori &amp; Cadangan</span><span id="rab-top-cat">-</span></div>
    <div id="rab-bar-track" class="rab-bar-track"></div>
    <div id="rab-legend" class="rab-legend"></div>
  </div>

  <div class="rab-card">
    <div class="rab-whatif-head" style="margin-bottom:10px;">
      <div class="rab-whatif-title">Daftar Pos Anggaran Dinamis (Volume × Harga Satuan)</div>
      <div class="rab-btn-group">
        <button id="rab-add-row" type="button" class="rab-btn-sec">+ Tambah Pos</button>
        <button id="rab-reset-rows" type="button" class="rab-btn-sec">Reset Contoh</button>
      </div>
    </div>
    <div class="rab-table-wrap">
      <table class="rab-table">
        <thead>
          <tr>
            <th>Nama Item / Pos</th>
            <th>Kategori</th>
            <th style="width:82px;">Volume</th>
            <th style="width:92px;">Satuan</th>
            <th style="width:128px;">Harga Satuan (Rp)</th>
            <th>Subtotal Aktif</th>
            <th style="width:68px;">Aksi</th>
          </tr>
        </thead>
        <tbody id="rab-tbody"></tbody>
      </table>
    </div>
  </div>

  <div class="rab-card">
    <div class="rab-lbl"><span>Matriks Sensitivitas Mini (Jika Biaya Dasar Berubah ±10% s.d. ±20%)</span><span>Cadangan Aktif</span></div>
    <div class="rab-table-wrap">
      <table class="rab-table" style="min-width:520px;">
        <thead>
          <tr>
            <th>Pergeseran Biaya Dasar</th>
            <th>Total Dasar</th>
            <th>Dana Cadangan</th>
            <th>Grand Total RAB</th>
            <th>Selisih vs Saat Ini</th>
          </tr>
        </thead>
        <tbody id="rab-matrix"></tbody>
      </table>
    </div>
  </div>

  <div class="rab-card">
    <div class="rab-actions">
      <span id="rab-status" class="rab-note">Siap diekspor ke Excel (.xlsx) asli dengan rumus =C*D dan =SUM aktif.</span>
      <div class="rab-btn-group">
        <button id="rab-copy-btn" type="button" class="rab-btn-sec">Salin Ringkasan RAB</button>
        <button id="rab-xlsx-btn" type="button" class="rab-btn">Download Template Excel (.xlsx) Berumus</button>
      </div>
    </div>
  </div>
</div>

<script>
(function(){
  ${SHARED_XLSX_BUILDER_JS}

  var CATEGORIES = [
    'Perlengkapan',
    'Konsumsi',
    'Acara & Dekorasi',
    'Publikasi & Dokumentasi',
    'Transport & Operasional',
    'Lainnya'
  ];

  var CAT_COLORS = {
    'Perlengkapan': '#2563eb',
    'Konsumsi': '#10b981',
    'Acara & Dekorasi': '#8b5cf6',
    'Publikasi & Dokumentasi': '#f59e0b',
    'Transport & Operasional': '#ec4899',
    'Lainnya': '#64748b',
    'Dana Cadangan': '#0ea5e9'
  };

  var DEFAULT_ITEMS = [
    { name: 'Sewa Tenda, Panggung & Sound System', cat: 'Perlengkapan', vol: 1, unit: 'paket', price: 3500000 },
    { name: 'Konsumsi Peserta, Panitia & Tamu', cat: 'Konsumsi', vol: 150, unit: 'kotak', price: 25000 },
    { name: 'Spanduk, Backdrop & ID Card Panitia', cat: 'Publikasi & Dokumentasi', vol: 1, unit: 'paket', price: 850000 },
    { name: 'Honor Narasumber / Juri Lomba', cat: 'Acara & Dekorasi', vol: 3, unit: 'orang', price: 600000 },
    { name: 'ATK, Sertifikat & Transport Operasional', cat: 'Transport & Operasional', vol: 1, unit: 'paket', price: 750000 }
  ];

  var items = DEFAULT_ITEMS.map(function(x){ return Object.assign({}, x); });
  var state = { volScale: 100, priceScale: 100, reservePct: 10 };
  var lastReport = null;

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtIdr(n) {
    return 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
  }

  function clamp(v, lo, hi) {
    var num = Number(v);
    if (!isFinite(num)) return lo;
    return Math.min(hi, Math.max(lo, num));
  }

  function syncSliderInputs() {
    document.getElementById('sl-vol-range').value = String(state.volScale);
    document.getElementById('sl-vol-num').value = String(state.volScale);
    document.getElementById('sl-price-range').value = String(state.priceScale);
    document.getElementById('sl-price-num').value = String(state.priceScale);
    document.getElementById('sl-res-range').value = String(state.reservePct);
    document.getElementById('sl-res-num').value = String(state.reservePct);
    document.getElementById('rab-reserve-direct').value = String(state.reservePct);
    document.getElementById('rab-reserve-lbl').textContent = state.reservePct + '%';

    document.querySelectorAll('.rab-scen-btn').forEach(function(btn){
      var s = btn.getAttribute('data-scen');
      var active =
        (s === 'conservative' && state.volScale === 85 && state.priceScale === 90 && state.reservePct === 15) ||
        (s === 'moderate' && state.volScale === 100 && state.priceScale === 100 && state.reservePct === 10) ||
        (s === 'optimistic' && state.volScale === 125 && state.priceScale === 110 && state.reservePct === 12);
      btn.classList.toggle('is-active', active);
    });
  }

  function renderTableRows() {
    var tbody = document.getElementById('rab-tbody');
    tbody.innerHTML = items.map(function(item, idx){
      var effVol = Math.round(Math.max(0, Number(item.vol) || 0) * (state.volScale / 100) * 100) / 100;
      var effPrice = Math.round(Math.max(0, Number(item.price) || 0) * (state.priceScale / 100));
      var sub = Math.round(effVol * effPrice);
      var catOptions = CATEGORIES.map(function(c){
        return '<option value="' + escHtml(c) + '"' + (item.cat === c ? ' selected' : '') + '>' + escHtml(c) + '</option>';
      }).join('');

      return '<tr data-row="' + idx + '">' +
        '<td><input class="rab-cell-inp rab-f-name" data-idx="' + idx + '" type="text" value="' + escHtml(item.name) + '" /></td>' +
        '<td><select class="rab-cell-inp rab-f-cat" data-idx="' + idx + '">' + catOptions + '</select></td>' +
        '<td><input class="rab-cell-inp rab-num rab-f-vol" data-idx="' + idx + '" type="number" min="0" step="any" value="' + Number(item.vol) + '" /></td>' +
        '<td><input class="rab-cell-inp rab-f-unit" data-idx="' + idx + '" type="text" value="' + escHtml(item.unit) + '" /></td>' +
        '<td><input class="rab-cell-inp rab-num rab-f-price" data-idx="' + idx + '" type="number" min="0" step="1000" value="' + Number(item.price) + '" /></td>' +
        '<td style="font-weight:700; white-space:nowrap;" class="rab-row-sub" data-idx="' + idx + '">' + fmtIdr(sub) + '</td>' +
        '<td><button type="button" class="rab-del-btn" data-del="' + idx + '"' + (items.length <= 1 ? ' disabled' : '') + '>Hapus</button></td>' +
      '</tr>';
    }).join('');
  }

  function recompute(rebuildRows) {
    if (rebuildRows) renderTableRows();

    var eventName = (document.getElementById('rab-event').value || 'Kegiatan').trim();
    var volMult = state.volScale / 100;
    var priceMult = state.priceScale / 100;

    var baseSumNominal = 0;
    var activeRows = [];
    var catTotals = {};

    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var rawVol = Math.max(0, Number(it.vol) || 0);
      var rawPrice = Math.max(0, Number(it.price) || 0);
      baseSumNominal += Math.round(rawVol * rawPrice);

      var effVol = Math.round(rawVol * volMult * 100) / 100;
      var effPrice = Math.round(rawPrice * priceMult);
      var effSub = Math.round(effVol * effPrice);

      activeRows.push({
        name: it.name || ('Item ' + (i + 1)),
        cat: it.cat || 'Lainnya',
        unit: it.unit || 'unit',
        vol: effVol,
        price: effPrice,
        subtotal: effSub
      });

      catTotals[it.cat] = (catTotals[it.cat] || 0) + effSub;

      var subEl = document.querySelector('.rab-row-sub[data-idx="' + i + '"]');
      if (subEl) subEl.textContent = fmtIdr(effSub);
    }

    var totalBase = activeRows.reduce(function(acc, r){ return acc + r.subtotal; }, 0);
    var reserveAmt = Math.round(totalBase * (state.reservePct / 100));
    var grandTotal = totalBase + reserveAmt;
    var avgPerItem = activeRows.length > 0 ? Math.round(totalBase / activeRows.length) : 0;

    var baselineReserve = Math.round(baseSumNominal * 0.10);
    var baselineGrand = baseSumNominal + baselineReserve;
    var deltaGrand = grandTotal - baselineGrand;
    var deltaPct = baselineGrand > 0 ? ((deltaGrand / baselineGrand) * 100) : 0;

    document.getElementById('rab-item-count').textContent = items.length + ' pos aktif';
    document.getElementById('kpi-base').textContent = fmtIdr(totalBase);
    document.getElementById('kpi-base-sub').textContent = 'Volume ' + state.volScale + '% · Harga ' + state.priceScale + '%';
    document.getElementById('kpi-reserve').textContent = fmtIdr(reserveAmt);
    document.getElementById('kpi-reserve-sub').textContent = state.reservePct + '% × Total Dasar';
    document.getElementById('kpi-grand').textContent = fmtIdr(grandTotal);
    document.getElementById('kpi-grand-sub').textContent = deltaGrand === 0
      ? 'Sama persis dengan kondisi dasar'
      : (deltaGrand > 0 ? '+' : '-') + fmtIdr(Math.abs(deltaGrand)) + ' (' + (deltaGrand > 0 ? '+' : '') + deltaPct.toFixed(1) + '% vs dasar)';
    document.getElementById('kpi-avg').textContent = fmtIdr(avgPerItem);
    document.getElementById('kpi-avg-sub').textContent = 'Dari ' + activeRows.length + ' pos pengeluaran';

    // Category ratio bar
    var segments = Object.keys(catTotals)
      .filter(function(k){ return catTotals[k] > 0; })
      .map(function(k){ return { label: k, val: catTotals[k], color: CAT_COLORS[k] || '#64748b' }; })
      .sort(function(a, b){ return b.val - a.val; });

    var topCatName = segments.length > 0 ? segments[0].label : '-';
    var topCatPct = (segments.length > 0 && totalBase > 0) ? Math.round((segments[0].val / totalBase) * 100) : 0;
    document.getElementById('rab-top-cat').textContent = segments.length > 0
      ? ('Terbesar: ' + topCatName + ' (' + topCatPct + '% dasar)')
      : '-';

    if (reserveAmt > 0) {
      segments.push({ label: 'Dana Cadangan', val: reserveAmt, color: CAT_COLORS['Dana Cadangan'] });
    }

    var barTrack = document.getElementById('rab-bar-track');
    var legend = document.getElementById('rab-legend');
    if (grandTotal > 0 && segments.length > 0) {
      barTrack.innerHTML = segments.map(function(seg){
        var pct = (seg.val / grandTotal) * 100;
        return '<div class="rab-bar-seg" style="width:' + pct.toFixed(2) + '%; background:' + seg.color + ';" title="' + escHtml(seg.label) + '"></div>';
      }).join('');
      legend.innerHTML = segments.map(function(seg){
        var pct = ((seg.val / grandTotal) * 100).toFixed(1);
        return '<span class="rab-legend-item"><span class="rab-dot" style="background:' + seg.color + ';"></span><span>' + escHtml(seg.label) + ' ' + pct + '%</span></span>';
      }).join('');
    } else {
      barTrack.innerHTML = '';
      legend.innerHTML = '<span>Masukkan volume dan harga satuan untuk melihat rasio komponen.</span>';
    }

    // Live Impact Insight
    var safetyMsg = state.reservePct < 5
      ? 'Cadangan di bawah 5% tergolong ketat (rawan defisit jika ada biaya tak terduga).'
      : state.reservePct <= 12
        ? 'Cadangan ' + state.reservePct + '% berada pada zona aman standar kepanitiaan.'
        : 'Cadangan ' + state.reservePct + '% memberi penyangga ekstra atau sudah menutup komponen pajak.';

    var deltaNarrative = deltaGrand === 0
      ? 'Posisi saat ini berada tepat pada skenario dasar (' + fmtIdr(grandTotal) + ').'
      : deltaGrand > 0
        ? 'Perubahan slider menaikkan kebutuhan dana sebesar <strong>' + fmtIdr(deltaGrand) + ' (+' + deltaPct.toFixed(1) + '%)</strong> dibanding dasar.'
        : 'Efisiensi slider menghemat kebutuhan dana sebesar <strong>' + fmtIdr(Math.abs(deltaGrand)) + ' (' + deltaPct.toFixed(1) + '%)</strong> dibanding dasar.';

    var driverNarrative = segments.length > 0 && totalBase > 0
      ? ' Pos paling sensitif adalah kategori <strong>' + escHtml(topCatName) + '</strong> (' + topCatPct + '% dari anggaran dasar), sehingga negosiasi atau efisiensi pada pos ini paling cepat menekan Grand Total.'
      : '';

    document.getElementById('rab-insight').innerHTML =
      '<div class="rab-insight-tag">Arti Perubahan Variabel Saat Ini</div>' +
      '<div>' + deltaNarrative + ' ' + safetyMsg + driverNarrative + '</div>';

    // Mini Sensitivity Matrix
    var shifts = [-20, -10, 0, 10, 20];
    document.getElementById('rab-matrix').innerHTML = shifts.map(function(s){
      var mult = 1 + (s / 100);
      var mBase = Math.round(totalBase * mult);
      var mRes = Math.round(mBase * (state.reservePct / 100));
      var mGrand = mBase + mRes;
      var diff = mGrand - grandTotal;
      var label = s === 0 ? 'Posisi Saat Ini (0%)' : (s > 0 ? '+' + s + '% Lebih Tinggi' : s + '% Lebih Hemat');
      return '<tr class="' + (s === 0 ? 'rab-row-current' : '') + '">' +
        '<td>' + label + '</td>' +
        '<td>' + fmtIdr(mBase) + '</td>' +
        '<td>' + fmtIdr(mRes) + '</td>' +
        '<td><strong>' + fmtIdr(mGrand) + '</strong></td>' +
        '<td>' + (diff === 0 ? '-' : (diff > 0 ? '+' : '-') + fmtIdr(Math.abs(diff))) + '</td>' +
      '</tr>';
    }).join('');

    lastReport = {
      eventName: eventName,
      volScale: state.volScale,
      priceScale: state.priceScale,
      reservePct: state.reservePct,
      totalBase: totalBase,
      reserveAmt: reserveAmt,
      grandTotal: grandTotal,
      rows: activeRows
    };
  }

  function bindEvents() {
    document.getElementById('rab-event').addEventListener('input', function(){ recompute(false); });

    document.getElementById('rab-reserve-direct').addEventListener('input', function(e){
      state.reservePct = clamp(e.target.value, 0, 30);
      syncSliderInputs();
      recompute(false);
    });

    function wirePair(rangeId, numId, key, minV, maxV) {
      document.getElementById(rangeId).addEventListener('input', function(e){
        state[key] = clamp(e.target.value, minV, maxV);
        syncSliderInputs();
        recompute(key !== 'reservePct');
      });
      document.getElementById(numId).addEventListener('input', function(e){
        state[key] = clamp(e.target.value, minV, maxV);
        syncSliderInputs();
        recompute(key !== 'reservePct');
      });
    }

    wirePair('sl-vol-range', 'sl-vol-num', 'volScale', 50, 200);
    wirePair('sl-price-range', 'sl-price-num', 'priceScale', 75, 150);
    wirePair('sl-res-range', 'sl-res-num', 'reservePct', 0, 30);

    document.querySelectorAll('.rab-scen-btn').forEach(function(btn){
      btn.addEventListener('click', function(){
        var scen = btn.getAttribute('data-scen');
        if (scen === 'conservative') {
          state.volScale = 85; state.priceScale = 90; state.reservePct = 15;
        } else if (scen === 'optimistic') {
          state.volScale = 125; state.priceScale = 110; state.reservePct = 12;
        } else {
          state.volScale = 100; state.priceScale = 100; state.reservePct = 10;
        }
        syncSliderInputs();
        recompute(true);
      });
    });

    var tbody = document.getElementById('rab-tbody');
    tbody.addEventListener('input', function(e){
      var t = e.target;
      var idx = Number(t.getAttribute('data-idx'));
      if (!isFinite(idx) || !items[idx]) return;
      if (t.classList.contains('rab-f-name')) items[idx].name = t.value;
      else if (t.classList.contains('rab-f-unit')) items[idx].unit = t.value;
      else if (t.classList.contains('rab-f-vol')) items[idx].vol = Math.max(0, Number(t.value) || 0);
      else if (t.classList.contains('rab-f-price')) items[idx].price = Math.max(0, Number(t.value) || 0);
      recompute(false);
    });
    tbody.addEventListener('change', function(e){
      var t = e.target;
      var idx = Number(t.getAttribute('data-idx'));
      if (!isFinite(idx) || !items[idx]) return;
      if (t.classList.contains('rab-f-cat')) {
        items[idx].cat = t.value;
        recompute(false);
      }
    });
    tbody.addEventListener('click', function(e){
      var btn = e.target.closest ? e.target.closest('.rab-del-btn') : null;
      if (!btn || items.length <= 1) return;
      var idx = Number(btn.getAttribute('data-del'));
      if (isFinite(idx) && items[idx]) {
        items.splice(idx, 1);
        recompute(true);
      }
    });

    document.getElementById('rab-add-row').addEventListener('click', function(){
      items.push({ name: 'Pos Anggaran Baru', cat: 'Lainnya', vol: 1, unit: 'paket', price: 250000 });
      recompute(true);
    });

    document.getElementById('rab-reset-rows').addEventListener('click', function(){
      items = DEFAULT_ITEMS.map(function(x){ return Object.assign({}, x); });
      state = { volScale: 100, priceScale: 100, reservePct: 10 };
      syncSliderInputs();
      recompute(true);
    });

    document.getElementById('rab-copy-btn').addEventListener('click', function(){
      if (!lastReport) recompute(false);
      var r = lastReport;
      var lines = [
        'RINGKASAN RAB: ' + r.eventName,
        'Simulasi: Skala Volume ' + r.volScale + '% | Indeks Harga ' + r.priceScale + '% | Cadangan ' + r.reservePct + '%',
        '---'
      ];
      r.rows.forEach(function(row, idx){
        lines.push((idx + 1) + '. ' + row.name + ' [' + row.cat + '] — ' + row.vol + ' ' + row.unit + ' x ' + fmtIdr(row.price) + ' = ' + fmtIdr(row.subtotal));
      });
      lines.push('---');
      lines.push('Total Anggaran Dasar: ' + fmtIdr(r.totalBase));
      lines.push('Dana Cadangan (' + r.reservePct + '%): ' + fmtIdr(r.reserveAmt));
      lines.push('GRAND TOTAL RAB: ' + fmtIdr(r.grandTotal));

      var btn = document.getElementById('rab-copy-btn');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lines.join('\\n')).catch(function(){});
      }
      btn.textContent = 'Ringkasan Tersalin!';
      document.getElementById('rab-status').textContent = 'Ringkasan RAB berhasil disalin ke clipboard.';
      setTimeout(function(){ btn.textContent = 'Salin Ringkasan RAB'; }, 1600);
    });

    document.getElementById('rab-xlsx-btn').addEventListener('click', function(){
      if (!lastReport) recompute(false);
      var r = lastReport;
      var firstItemRow = 12;
      var lastItemRow = firstItemRow + r.rows.length - 1;
      var baseTotalRow = lastItemRow + 1;
      var reserveRow = lastItemRow + 2;
      var grandRow = lastItemRow + 3;

      var xmlRows = [];
      xmlRows.push('<row r="1">' + strCell('A1', 'RENCANA ANGGARAN BIAYA (RAB) — ' + r.eventName.toUpperCase(), 1) + '</row>');
      xmlRows.push('<row r="2">' + strCell('A2', 'Dibuat otomatis dengan rumus Excel aktif (=C*D dan =SUM)', 0) + '</row>');

      xmlRows.push('<row r="4">' + strCell('A4', 'Parameter Simulasi RAB', 2) + strCell('B4', 'Nilai', 2) + '</row>');
      xmlRows.push('<row r="5">' + strCell('A5', 'Nama Kegiatan', 0) + strCell('B5', r.eventName, 0) + '</row>');
      xmlRows.push('<row r="6">' + strCell('A6', 'Skala Volume Aktif (%)', 0) + numCell('B6', r.volScale, 5) + '</row>');
      xmlRows.push('<row r="7">' + strCell('A7', 'Indeks Harga Satuan (%)', 0) + numCell('B7', r.priceScale, 5) + '</row>');
      xmlRows.push('<row r="8">' + strCell('A8', 'Dana Cadangan / Pajak (%)', 0) + numCell('B8', r.reservePct, 5) + '</row>');
      xmlRows.push('<row r="9">' + strCell('A9', 'Grand Total RAB (Formula)', 4) + formulaCell('B9', 'E' + grandRow, r.grandTotal, 4) + '</row>');

      xmlRows.push('<row r="11">' +
        strCell('A11', 'Nama Item / Pos Anggaran', 2) +
        strCell('B11', 'Satuan', 2) +
        strCell('C11', 'Volume', 2) +
        strCell('D11', 'Harga Satuan (Rp)', 2) +
        strCell('E11', 'Subtotal (Rp)', 2) +
        strCell('F11', 'Kategori', 2) +
      '</row>');

      for (var i = 0; i < r.rows.length; i++) {
        var rowNum = firstItemRow + i;
        var it = r.rows[i];
        xmlRows.push('<row r="' + rowNum + '">' +
          strCell('A' + rowNum, it.name, 0) +
          strCell('B' + rowNum, it.unit, 0) +
          numCell('C' + rowNum, it.vol, 5) +
          numCell('D' + rowNum, it.price, 3) +
          formulaCell('E' + rowNum, 'C' + rowNum + '*D' + rowNum, it.subtotal, 3) +
          strCell('F' + rowNum, it.cat, 0) +
        '</row>');
      }

      xmlRows.push('<row r="' + baseTotalRow + '">' +
        strCell('A' + baseTotalRow, 'TOTAL ANGGARAN DASAR', 4) +
        strCell('B' + baseTotalRow, '-', 4) +
        strCell('C' + baseTotalRow, '-', 4) +
        strCell('D' + baseTotalRow, 'SUM(Subtotal)', 4) +
        formulaCell('E' + baseTotalRow, 'SUM(E' + firstItemRow + ':E' + lastItemRow + ')', r.totalBase, 4) +
        strCell('F' + baseTotalRow, '', 4) +
      '</row>');

      xmlRows.push('<row r="' + reserveRow + '">' +
        strCell('A' + reserveRow, 'DANA CADANGAN / PAJAK', 4) +
        strCell('B' + reserveRow, r.reservePct + '%', 4) +
        strCell('C' + reserveRow, '-', 4) +
        strCell('D' + reserveRow, 'Dasar x %', 4) +
        formulaCell('E' + reserveRow, 'E' + baseTotalRow + '*B8/100', r.reserveAmt, 4) +
        strCell('F' + reserveRow, '', 4) +
      '</row>');

      xmlRows.push('<row r="' + grandRow + '">' +
        strCell('A' + grandRow, 'GRAND TOTAL RAB', 4) +
        strCell('B' + grandRow, '-', 4) +
        strCell('C' + grandRow, '-', 4) +
        strCell('D' + grandRow, 'Dasar + Cadangan', 4) +
        formulaCell('E' + grandRow, 'E' + baseTotalRow + '+E' + reserveRow, r.grandTotal, 4) +
        strCell('F' + grandRow, '', 4) +
      '</row>');

      var slug = r.eventName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || 'kegiatan';
      var fileName = 'rab-' + slug + '.xlsx';
      var blob = createOoxmlWorkbookBlob('RAB_Kegiatan', [36, 14, 12, 20, 22, 24], xmlRows.join(''));
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
      document.getElementById('rab-status').textContent = 'Berhasil mengunduh ' + fileName + ' (rumus =C*D dan =SUM aktif)!';
    });
  }

  syncSliderInputs();
  renderTableRows();
  bindEvents();
  recompute(false);
})();
</script>`;

export const WIDGET_POC_PRESETS: WidgetPocPreset[] = [
  {
    id: 'loan-xlsx',
    labelId: 'PoC Jenius: Kalkulator Cicilan + Konverter Bunga + Export Excel (.xlsx) Berumus',
    labelEn: 'Genius PoC: Loan Calculator + Rate Converter + Formula-Active Excel (.xlsx)',
    descriptionId:
      'Menggabungkan kalkulator anuitas/flat, konverter bunga tahunan-bulanan-harian, dan generator file .xlsx murni (OOXML tanpa CDN eksternal) dengan rumus =SUM & =C+D aktif.',
    descriptionEn:
      'Combines an annuity/flat calculator, interest rate converter, and pure-JS OOXML .xlsx generator (zero external CDN) with live =SUM and =C+D Excel formulas.',
    titleId: 'Kalkulator Simulasi Angsuran & Generator Template Excel (.xlsx)',
    titleEn: 'Installment Simulator & Formula-Active Excel (.xlsx) Generator',
    height: 620,
    schemaType: 'FinancialProduct',
    code: POC_LOAN_XLSX_CODE,
    seoArticleTitleId: 'Kalkulator Simulasi Cicilan Anuitas vs Flat & Download Template Excel (.xlsx) Berumus',
    seoArticleTitleEn: 'Annuity vs Flat Loan Calculator & Formula-Active Excel (.xlsx) Template',
    seoArticleTags: ['kalkulator', 'keuangan', 'template-excel'],
    seoIntroMdId: `Menghitung cicilan pinjaman atau pembiayaan usaha sering kali membingungkan karena perbedaan metode **bunga anuitas (efektif)** dan **bunga flat**. Melalui alat interaktif di bawah ini, Anda dapat langsung menyimulasikan besar angsuran bulanan, mengonversi suku bunga tahunan ke bulanan maupun harian, sekaligus mengunduh jadwal lengkapnya ke format **Excel (.xlsx)** dengan rumus otomatis.`,
    seoIntroMdEn: `Comparing **annuity (effective)** and **flat interest** loans can be tricky without seeing the full amortization schedule. Use the interactive calculator below to simulate monthly payments, convert annual rates, and export a ready-to-edit **Excel (.xlsx)** workbook with live formulas.`,
    seoOutroMdId: `## Cara Menggunakan Kalkulator & Template Excel

1. Masukkan **Plafon Pinjaman**, pilih **Tenor (bulan)**, dan isi **Suku Bunga Tahunan (%)**.
2. Pilih metode perhitungan (**Anuitas/Efektif** atau **Flat**). Hasil cicilan per bulan, total bunga, dan komposisi pokok dibanding bunga akan langsung diperbarui secara otomatis.
3. Klik tombol **Download Template Excel (.xlsx) Berumus** untuk menyimpan lembar kerja ke perangkat Anda. Di dalam file tersebut, kolom total angsuran dan sisa pokok sudah memakai rumus Excel asli (\`=SUM(...)\`, \`=C+D\`, \`=MAX(...)\`) sehingga langsung berubah saat Anda mengedit nilai input di Excel maupun Google Sheets.

## Perbedaan Rumus Bunga Anuitas vs Bunga Flat

| Aspek Perbandingan | Metode Anuitas (Efektif) | Metode Flat |
| :--- | :--- | :--- |
| **Dasar Hitung Bunga** | Dihitung dari **sisa pokok** pinjaman tiap bulan | Dihitung tetap dari **plafon awal** |
| **Porsi Pokok vs Bunga** | Awal tenor bunga besar, makin lama pokok membesar | Porsi pokok dan bunga sama persis setiap bulan |
| **Umum Dipakai Pada** | KPR, kredit investasi, pembiayaan jangka panjang | Kredit multiguna jangka pendek, cicilan barang |
| **Rumus Sederhana** | \`P × i × (1+i)^n / ((1+i)^n - 1)\` | \`(P / n) + (P × i)\` |

## Pertanyaan Umum (FAQ)

### Apakah file Excel (.xlsx) hasil unduhan aman dan bebas peringatan error?
Ya. File dibangun langsung di browser dalam format standar OOXML (\`.xlsx\`) beserta rumus Excel native, bukan trik tabel HTML yang diganti ekstensinya, sehingga dapat dibuka bersih di Microsoft Excel, LibreOffice, maupun Google Sheets.

### Mengapa total bunga metode flat jauh lebih besar dari anuitas untuk angka persen yang sama?
Karena pada metode flat, bunga terus dikalikan terhadap total pinjaman awal meskipun saldo utang Anda sudah berkurang setiap bulan.`,
    seoOutroMdEn: `## How to Use This Calculator & Excel Export

1. Enter your **Loan Principal**, **Term (Months)**, and **Annual Interest Rate (%)**.
2. Switch between **Annuity (Effective)** and **Flat** calculation methods to compare monthly payments and total interest.
3. Click **Download Template Excel (.xlsx)** to export a clean workbook containing native \`=SUM\` and balance formulas.

## Annuity vs Flat Rate Comparison

| Comparison Point | Annuity (Effective) | Flat Rate |
| :--- | :--- | :--- |
| **Interest Basis** | Calculated on remaining principal balance | Calculated on initial principal |
| **Amortization Curve** | Interest decreases each month as principal drops | Identical principal and interest split every month |

## Frequently Asked Questions (FAQ)

### Does the downloaded Excel file contain live formulas?
Yes. Totals and remaining balance columns use native Excel formulas (\`=SUM(...)\` and \`=C+D\`), recalculating automatically if you edit parameters inside Excel or Google Sheets.`,
  },
  {
    id: 'unit-converter',
    labelId: 'PoC Konverter Satuan: Luas Tanah, Panjang, Berat, Suhu + Export .xlsx',
    labelEn: 'Unit Converter PoC: Land Area, Length, Weight, Temp + .xlsx Export',
    descriptionId:
      'Mengonversi banyak satuan sekaligus secara real-time (termasuk Ubin/Tumbak & Hektar) lengkap dengan salin cepat dan unduh tabel konversi .xlsx.',
    descriptionEn:
      'Converts multiple units simultaneously in real time with 1-click copy and .xlsx conversion table export.',
    titleId: 'Konverter Satuan Lengkap & Ekspor Tabel Excel (.xlsx)',
    titleEn: 'All-in-One Unit Converter & Excel (.xlsx) Table Export',
    height: 490,
    schemaType: 'UtilitiesApplication',
    code: POC_UNIT_CONVERTER_CODE,
    seoArticleTitleId: 'Konverter Satuan Luas Tanah, Panjang, Berat & Suhu Lengkap (Ekspor Excel)',
    seoArticleTitleEn: 'All-in-One Unit Converter (Area, Length, Weight, Temperature) + Excel Export',
    seoArticleTags: ['konverter', 'satuan', 'alat-hitung'],
    seoIntroMdId: `Saat menghitung ukuran lahan, kebutuhan material bangunan, atau membaca spesifikasi teknis internasional, kita sering perlu mengubah satuan secara cepat dari meter persegi ke hektar atau ubin/tumbak, maupun dari inci ke sentimeter. Gunakan konverter interaktif di bawah ini untuk melihat seluruh hasil konversi secara bersamaan.`,
    seoIntroMdEn: `Whether converting land measurements, construction dimensions, or international technical specs, use the real-time unit converter below to calculate all equivalent units at once and export the table to Excel.`,
    seoOutroMdId: `## Daftar Acuan Konversi Populer

| Satuan Asal | Nilai Setara | Keterangan Penggunaan |
| :--- | :--- | :--- |
| **1 Hektar (ha)** | \`10.000 m²\` / \`100 Are\` | Pengukuran lahan pertanian dan kawasan properti |
| **1 Ubin / Tumbak / Bata** | \`14 m²\` | Satuan luas tanah adat di sebagian wilayah Jawa |
| **1 Inci (inch)** | \`2,54 cm\` / \`25,4 mm\` | Ukuran layar, pipa, dan komponen teknik |
| **1 Kaki (ft)** | \`30,48 cm\` / \`0,3048 m\` | Dimensi ruang dan standar konstruksi |

## Pertanyaan Umum (FAQ)

### Berapa meter persegi untuk 1 tumbak atau 1 ubin?
Di sebagian besar wilayah Jawa Barat dan Jawa Tengah, **1 tumbak / 1 ubin / 1 bata** setara dengan **14 meter persegi (m²)** (sekitar 3,74 m × 3,74 m).

### Bisakah hasil tabel konversi disimpan ke Excel?
Ya, klik tombol **Download Tabel Konversi (.xlsx)** untuk mengunduh seluruh daftar hasil konversi dari nilai yang Anda masukkan.`,
    seoOutroMdEn: `## Quick Reference Conversion Table

| Base Unit | Equivalent | Common Context |
| :--- | :--- | :--- |
| **1 Hectare** | \`10,000 m²\` | Land and agricultural sizing |
| **1 Inch** | \`2.54 cm\` | Displays, piping, hardware specs |
| **1 Foot** | \`30.48 cm\` | Room and architectural sizing |`,
  },
  {
    id: 'generator-rab-dinamis-kegiatan-sekolah',
    blockId: 'generator-rab-dinamis-kegiatan-sekolah',
    labelId: 'Generator RAB Dinamis + Slider What-If + Excel (.xlsx) Berumus',
    labelEn: 'Dynamic Budget (RAB) Generator + What-If Sliders + Formula Excel (.xlsx)',
    descriptionId:
      'Alat penyusun RAB kegiatan interaktif (tambah/hapus pos, slider skala volume/harga/cadangan, analisis dampak langsung, matriks sensitivitas, dan ekspor .xlsx berumus =C*D & =SUM).',
    descriptionEn:
      'Interactive activity budget builder with dynamic line items, what-if sliders, live impact insight, sensitivity matrix, and native =C*D / =SUM Excel (.xlsx) export.',
    titleId: 'Generator Rencana Anggaran Biaya (RAB) Dinamis + Export Excel (.xlsx) Berumus',
    titleEn: 'Dynamic Activity Budget (RAB) Generator & Formula Excel (.xlsx) Export',
    height: 620,
    schemaType: 'EducationalApplication',
    code: POC_RAB_DINAMIS_CODE,
    seoArticleTitleId: 'Contoh Format RAB Kegiatan dan Template Excel Otomatis (.xlsx) Berumus',
    seoArticleTitleEn: 'Activity Budget (RAB) Format Example & Automated Excel (.xlsx) Template',
    seoArticleTags: ['rab-kegiatan', 'template-excel', 'anggaran-sekolah'],
    seoIntroMdId: `Menyusun Rencana Anggaran Biaya (RAB) sering menjadi tahap paling krusial bagi panitia acara sekolah, guru atau bendahara, pengurus komunitas, hingga pelaku UKM. Kesalahan kecil pada perkalian volume dan harga satuan, lupa memasukkan pos biaya tak terduga, atau berubahnya jumlah peserta di menit terakhir bisa membuat proposal dana meleset jauh dari realisasi lapangan. Karena itu, memahami **contoh format RAB kegiatan dan template Excel otomatis** yang rapi sekaligus fleksibel menjadi kunci transparansi laporan keuangan.

Melalui generator RAB interaktif di bawah ini, Anda dapat menambahkan atau menghapus pos anggaran secara langsung, menyesuaikan nama kegiatan dan persentase dana cadangan atau pajak, serta menguji berbagai skenario lewat **slider simulasi what-if**. Begitu komposisi angka terasa pas, cukup satu klik untuk mengunduh file Excel (\`.xlsx\`) asli lengkap dengan rumus \`=C*D\` dan \`=SUM\` yang langsung aktif saat dibuka.`,
    seoIntroMdEn: `Preparing a clear **Activity Budget Plan (RAB)** is essential for school committees, treasurers, community organizers, and small businesses. Use the interactive dynamic budget builder below to customize line items, test conservative-to-optimistic scenarios with real-time sliders, and download a native formula-active Excel (\`.xlsx\`) workbook.`,
    seoOutroMdId: `## Cara Menggunakan & Penjelasan Rumus Manual

Agar rancangan anggaran Anda mudah diaudit oleh kepala sekolah, sponsor, maupun anggota komunitas, setiap baris di dalam alat ini mengikuti standar pembukuan sederhana yang konsisten:

1. **Isi Identitas & Cadangan**: Masukkan nama kegiatan di bagian atas dan tentukan persentase **Dana Cadangan / Pajak** (umumnya antara **5% hingga 15%** tergantung tingkat kepastian harga vendor).
2. **Kelola Daftar Pos Anggaran**: Ubah nama item, pilih kategori, masukkan **Volume**, **Satuan** (misalnya paket, kotak, orang, unit), dan **Harga Satuan**. Gunakan tombol **+ Tambah Pos** untuk menambah kebutuhan baru atau **Hapus** untuk memangkas pos yang tidak relevan.
3. **Uji Sudut Pandang lewat Slider What-If**: Geser **Skala Volume / Peserta**, **Indeks Harga Satuan**, dan **Dana Cadangan**—atau klik tombol cepat **Konservatif / Hemat**, **Moderat / Dasar**, dan **Optimistis / Ekspansi**. Kotak analisis dampak akan langsung menerjemahkan arti pergeseran angka terhadap risiko defisit maupun peluang penghematan.
4. **Salin atau Ekspor ke Excel (.xlsx)**: Klik **Salin Ringkasan RAB** untuk menempel rekap cepat ke WhatsApp rapat panitia, atau klik **Download Template Excel (.xlsx) Berumus** untuk mendapatkan file siap cetak dan edit lanjutan.

Secara matematis, struktur formula manual dan rumus Excel yang digunakan adalah sebagai berikut:

- **Subtotal per Item**: \`Subtotal = Volume × Harga Satuan\` *(di file Excel tertulis otomatis sebagai rumus \`=C12*D12\` pada setiap baris pos)*
- **Total Anggaran Dasar**: \`Total Dasar = SUM(Subtotal seluruh item)\` *(di file Excel menggunakan rumus \`=SUM(E12:E...)\`)*
- **Dana Cadangan / Pajak**: \`Dana Cadangan = Total Dasar × (Persen Cadangan / 100)\` *(di Excel terhubung langsung ke sel parameter persen)*
- **Grand Total RAB**: \`Grand Total = Total Dasar + Dana Cadangan\`

## Referensi Komponen & Standar Alokasi RAB Kegiatan

Tabel berikut dapat menjadi acuan awal saat Anda menyusun proporsi anggaran kegiatan sekolah, seminar komunitas, maupun peluncuran produk UKM agar tidak ada pos penting yang terlewat:

| Kategori Pos Anggaran | Contoh Item Umum | Kisaran Porsi Ideal | Tips Pengendalian Biaya |
| :--- | :--- | :--- | :--- |
| **Perlengkapan & Venue** | Sewa tenda, panggung, sound system, proyektor | 25% – 35% | Paketkan sewa vendor dalam satu kontrak agar mendapat diskon bundling |
| **Konsumsi** | Snack peserta, makan siang panitia & tamu | 25% – 35% | Kunci jumlah porsi H-2 dan gunakan slider skala volume untuk simulasi tambahan tamu |
| **Acara & Dekorasi** | Honor narasumber/juri, piala, properti panggung | 15% – 25% | Pastikan tarif honor net atau gross terhadap pajak sudah disepakati di awal |
| **Publikasi & Dokumentasi** | Spanduk, backdrop, ID card, cetak sertifikat | 5% – 10% | Utamakan desain siap cetak kolektif agar ongkos percetakan per unit lebih murah |
| **Transport & Operasional** | ATK, pulsa koordinasi, bensin kurir | 5% – 10% | Gabungkan pengiriman logistik dalam satu rute kendaraan |
| **Dana Cadangan / Pajak** | Biaya tak terduga, PPh/PPN vendor | 5% – 15% | Hindari menetapkan di bawah 5% untuk kegiatan luar ruang atau multi-vendor |

## Pertanyaan Umum (FAQ)

### Apakah file Excel (.xlsx) dari generator RAB ini memakai rumus otomatis sungguhan?
Ya. Setiap baris subtotal memakai rumus perkalian sel volume dan harga satuan (\`=C*D\`), sedangkan total anggaran dasar, dana cadangan, dan grand total memakai rumus \`=SUM(...)\` serta penjumlahan sel aktif. Jika Anda mengubah angka volume atau harga satuan di Microsoft Excel, LibreOffice, maupun Google Sheets, seluruh total otomatis ikut berubah.

### Kapan sebaiknya menggunakan skenario Konservatif dibanding Optimistis?
Gunakan mode **Konservatif / Hemat** saat menyusun proposal awal dengan batas pagu dana ketat agar terlihat ruang efisiensi maksimal. Gunakan mode **Optimistis / Ekspansi** saat menyusun rencana antisipasi apabila jumlah peserta melonjak di atas target atau harga vendor naik mendekati hari pelaksanaan.

### Berapa persen dana cadangan yang aman untuk kegiatan sekolah atau UKM?
Untuk kegiatan dalam ruang dengan harga vendor yang sudah pasti, **5% sampai 10%** umumnya sudah memadai. Namun untuk acara luar ruang (outdoor), bazar multi-tenant, atau kegiatan dengan banyak pemasok harian, sebaiknya siapkan **10% hingga 15%** agar bendahara tidak mengalami kekurangan kas di hari pelaksanaan.`,
    seoOutroMdEn: `## How to Use & Formula Breakdown

1. Enter your **Activity Name** and **Reserve / Tax Percentage (%)**.
2. Edit, add, or remove line items (**Item Name, Category, Volume, Unit, Unit Price**).
3. Move the **What-If Sliders** (Volume Scale, Unit Price Index, Reserve %) or pick **Conservative / Moderate / Optimistic** to inspect live cost shifts and sensitivity thresholds.
4. Click **Download Formula Excel (.xlsx)** to export a genuine workbook with native \`=C*D\` and \`=SUM(...)\` formulas.

## Standard Activity Budget Allocation Guide

| Budget Category | Typical Line Items | Recommended Share | Cost Control Tip |
| :--- | :--- | :--- | :--- |
| **Equipment & Venue** | Stage, sound system, tents, AV gear | 25% – 35% | Bundle rentals with a single vendor for package discounts |
| **Catering & Meals** | Participant snacks, crew meals | 25% – 35% | Lock headcount 48 hours ahead and test buffer via volume slider |
| **Program & Speakers** | Speaker honoraria, awards, decor | 15% – 25% | Clarify net vs tax-inclusive rates upfront |
| **Contingency / Tax** | Unforeseen expenses & vendor tax | 5% – 15% | Avoid going below 5% for multi-vendor or outdoor events |

## Frequently Asked Questions (FAQ)

### Do the exported Excel cells contain live formulas?
Yes. Every row subtotal uses \`=C*D\` and summary totals use \`=SUM(...)\`, recalculating instantly inside Microsoft Excel and Google Sheets.`,
  },
];

export function buildPocSeoArticleDraft(
  preset: WidgetPocPreset,
  en = false
): {
  title: string;
  tags: string[];
  contentMd: string;
} {
  const widgetMarkup = buildWidgetBlockMarkup({
    id: preset.blockId || `${preset.id}-poc`,
    title: en ? preset.titleEn : preset.titleId,
    height: preset.height,
    schemaType: preset.schemaType,
    htmlCode: preset.code,
    en,
  });

  const intro = en ? preset.seoIntroMdEn : preset.seoIntroMdId;
  const outro = en ? preset.seoOutroMdEn : preset.seoOutroMdId;

  return {
    title: en ? preset.seoArticleTitleEn : preset.seoArticleTitleId,
    tags: preset.seoArticleTags,
    contentMd: `${intro}\n\n${widgetMarkup}\n\n${outro}`,
  };
}
