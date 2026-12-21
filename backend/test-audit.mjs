const BASE = 'http://localhost:5000/api/v1';
const cookieJar = [];
const createdIds = [];

function extractSetCookie(headers) {
  const sc = headers.get('set-cookie') || headers.get('Set-Cookie');
  if (!sc) return null;
  return String(sc).split(';')[0];
}

function getHeaders() {
  return {
    Origin: 'http://localhost:5173',
    Referer: 'http://localhost:5173/admin',
    Cookie: cookieJar.join('; '),
  };
}

async function login() {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:5173', Referer: 'http://localhost:5173/admin/login' },
    body: JSON.stringify({ email: 'dhanashreegawai787@gmail.com', password: 'AceAdmin@1234' }),
    redirect: 'manual',
  });
  const cookie = extractSetCookie(res.headers);
  console.log(`Login: ${res.status}`, cookie ? 'OK' : 'FAILED - NO COOKIE');
  if (cookie) cookieJar.push(cookie);
  return res.status === 200;
}

async function test(name, method, endpoint, body, isJson = false) {
  try {
    const headers = getHeaders();
    if (isJson) headers['Content-Type'] = 'application/json';
    const res = await fetch(`${BASE}${endpoint}`, {
      method, headers, body: isJson ? JSON.stringify(body) : body, redirect: 'manual',
    });
    const respBody = await res.json().catch(() => ({}));
    const status = res.status >= 200 && res.status < 300 ? 'PASS' : 'FAIL';
    console.log(`${status}: ${name} → ${res.status}`);
    if (status === 'FAIL') {
      console.log(`  Response: ${JSON.stringify(respBody).substring(0, 300)}`);
    }
    if (res.status === 201 && respBody.data) {
      const data = respBody.data;
      const id = data.enquiry?._id || data.contactMessage?._id || data.application?._id ||
                 data.product?._id || data.service?._id || data.item?._id || data.client?._id ||
                 data.jobOpening?._id;
      if (id) createdIds.push({ module: name, id });
    }
    return { status: res.status, body: respBody };
  } catch (e) {
    console.log(`FAIL: ${name} → ERROR: ${e.message}`);
    return { status: 'ERROR', body: { message: e.message } };
  }
}

async function listAndVerify(name, endpoint, isPublic = false) {
  const res = await fetch(`${BASE}${endpoint}`, {
    method: 'GET', headers: getHeaders(), redirect: 'manual',
  });
  const body = await res.json().catch(() => ({}));
  const data = body.data?.data || body.data || [];
  const count = Array.isArray(data) ? data.length : 0;
  const found = createdIds.find(c => c.module === name);
  const foundInList = found ? data.some(d => d._id === found.id || d.id === found.id) : false;
  const scope = isPublic ? 'PUBLIC' : 'ADMIN';
  console.log(`${scope} ${name} listing: ${res.status} (${count} items)`, foundInList ? `✅ Test record found` : found ? '⚠️ Test record NOT in list' : '');
  return data;
}

async function main() {
  const loggedIn = await login();
  if (!loggedIn) {
    console.log('LOGIN FAILED');
    process.exit(1);
  }

  const TS = Date.now();
  const unique = `DATABASE_AUDIT_${TS}`;

  // Create test records
  console.log('\n=== CREATE TEST RECORDS ===');

  // Product
  const prodFd = new FormData();
  prodFd.append('name', `${unique} Product`);
  prodFd.append('slug', `db-audit-product-${TS}`);
  prodFd.append('category', 'Audit Category');
  prodFd.append('shortDescription', 'This is a database audit test product with sufficient length.');
  prodFd.append('fullDescription', 'Full audit test description.');
  prodFd.append('features', 'Audit Feature 1');
  prodFd.append('isActive', 'true');
  prodFd.append('isFeatured', 'false');
  await test('Product Create', 'POST', '/products', prodFd);

  // Service
  const svcFd = new FormData();
  svcFd.append('title', `${unique} Service`);
  svcFd.append('slug', `db-audit-service-${TS}`);
  svcFd.append('shortDescription', 'This is a database audit test service with sufficient length.');
  svcFd.append('fullDescription', 'Full audit test description.');
  svcFd.append('benefits', 'Audit Benefit 1');
  svcFd.append('isActive', 'true');
  svcFd.append('displayOrder', '0');
  await test('Service Create', 'POST', '/services', svcFd);

  // Gallery
  const galFd = new FormData();
  galFd.append('title', `${unique} Gallery`);
  galFd.append('slug', `db-audit-gallery-${TS}`);
  galFd.append('category', 'Audit Category');
  galFd.append('description', 'Database audit test gallery item.');
  galFd.append('isActive', 'true');
  galFd.append('isFeatured', 'false');
  galFd.append('displayOrder', '0');
  await test('Gallery Create', 'POST', '/gallery', galFd);

  // Client
  const clientFd = new FormData();
  clientFd.append('companyName', `${unique} Client`);
  clientFd.append('website', 'https://example.com');
  clientFd.append('description', 'Database audit test client.');
  clientFd.append('industry', 'Manufacturing');
  clientFd.append('isActive', 'true');
  clientFd.append('isFeatured', 'false');
  clientFd.append('displayOrder', '0');
  await test('Client Create', 'POST', '/clients', clientFd);

  // Enquiry
  const enquiryFd = new FormData();
  enquiryFd.append('fullName', `${unique} User`);
  enquiryFd.append('companyName', `${unique} Company`);
  enquiryFd.append('email', `test.audit.${TS}@example.com`);
  enquiryFd.append('phone', '+1 234 567 8900');
  enquiryFd.append('interest', 'Audit Interest');
  enquiryFd.append('subject', 'Audit Subject');
  enquiryFd.append('requirement', 'This is a database audit test enquiry with sufficient length.');
  await test('Enquiry Create (ADMIN)', 'POST', '/enquiries/admin', enquiryFd);

  // Contact Message
  const contactFd = new FormData();
  contactFd.append('name', `${unique} Contact`);
  contactFd.append('email', `test.contact.audit.${TS}@example.com`);
  contactFd.append('phone', '+1 234 567 8900');
  contactFd.append('subject', 'Audit Contact Subject');
  contactFd.append('message', 'This is a database audit test contact message with sufficient length.');
  await test('Contact Messages Create (ADMIN)', 'POST', '/contact/admin', contactFd);

  // Job Application
  const appFile = new File(['%PDF-1.4 test pdf'], 'test-audit-resume.pdf', { type: 'application/pdf' });
  const appFd = new FormData();
  appFd.append('applicantName', `${unique} Applicant`);
  appFd.append('email', `test.app.audit.${TS}@example.com`);
  appFd.append('phone', '+1 234 567 8900');
  appFd.append('position', 'Audit Position');
  appFd.append('coverLetter', 'This is a database audit test cover letter.');
  appFd.append('resume', appFile);
  await test('Job Applications Create', 'POST', '/careers/admin', appFd);

  // Verify listings
  console.log('\n=== ADMIN LISTING VERIFICATION ===');
  await listAndVerify('Product', '/products');
  await listAndVerify('Service', '/services');
  await listAndVerify('Gallery', '/gallery');
  await listAndVerify('Client', '/clients');
  await listAndVerify('Enquiry', '/enquiries');
  await listAndVerify('Contact Messages', '/contact');
  await listAndVerify('Job Applications', '/careers');

  // Verify PUBLIC listings
  console.log('\n=== PUBLIC LISTING VERIFICATION ===');
  await listAndVerify('Product', '/products', true);
  await listAndVerify('Service', '/services', true);
  await listAndVerify('Gallery', '/gallery', true);
  await listAndVerify('Client', '/clients', true);

  console.log('\n=== Created Test Record IDs ===');
  for (const { module, id } of createdIds) {
    console.log(`${module}: ${id}`);
  }
}

main().catch(e => console.error('Fatal:', e));
