import assert from 'node:assert/strict';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';

const { default: app } = await import('../server.js');
const { default: connectDB } = await import('../config/db.js');

const requestJson = async (baseUrl, path, { method = 'GET', token, body } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
};

let server;
let passed = 0;

const test = async (name, fn) => {
  await fn();
  passed += 1;
  console.log(`  PASS [${passed}] ${name}`);
};

try {
  await connectDB();

  server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`Running HouseHunt Automated API Test Suite on ${baseUrl}...\n`);

  let renterToken;
  let ownerToken;
  let pendingOwnerToken;
  let pendingOwnerId;
  let adminToken;
  let createdPropertyId;
  let createdBookingId;
  let createdTicketId;

  await test('GET /api/health returns 200 healthy', async () => {
    const res = await requestJson(baseUrl, '/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.status, 'healthy');
  });

  await test('GET /api/properties lists seeded properties with marketFairness', async () => {
    const res = await requestJson(baseUrl, '/api/properties');
    assert.equal(res.status, 200);
    assert.ok(res.data.properties.length >= 12);
    assert.ok(res.data.properties[0].marketFairness?.label);
  });

  await test('GET /api/properties filters by city, furnishing, and maxRent', async () => {
    const res = await requestJson(baseUrl, '/api/properties?city=Bengaluru&furnishing=Furnished&maxRent=40000');
    assert.equal(res.status, 200);
    assert.ok(res.data.properties.length >= 1);
    for (const p of res.data.properties) {
      assert.equal(p.city, 'Bengaluru');
      assert.equal(p.furnishing, 'Furnished');
      assert.ok(p.rentAmount <= 40000);
    }
  });

  await test('GET /api/analytics/market returns aggregated rentByCity and byType', async () => {
    const res = await requestJson(baseUrl, '/api/analytics/market');
    assert.equal(res.status, 200);
    assert.ok(res.data.marketInsights.rentByCity.length >= 3);
    assert.ok(res.data.marketInsights.byType.length >= 3);
  });

  await test('POST /api/auth/login authenticates Renter, Owner, Pending Owner, and Admin', async () => {
    const r = await requestJson(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: 'ravi@househunt.com', password: 'Demo@123' },
    });
    assert.equal(r.status, 200);
    renterToken = r.data.token;

    const o = await requestJson(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: 'owner@househunt.com', password: 'Demo@123' },
    });
    assert.equal(o.status, 200);
    ownerToken = o.data.token;

    const po = await requestJson(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: 'pending.owner@househunt.com', password: 'Demo@123' },
    });
    assert.equal(po.status, 200);
    pendingOwnerToken = po.data.token;
    pendingOwnerId = po.data.user._id;

    const a = await requestJson(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@househunt.com', password: 'Admin@123' },
    });
    assert.equal(a.status, 200);
    adminToken = a.data.token;
  });

  await test('RBAC: Pending Owner is blocked (403) from creating a property before Admin approval', async () => {
    const res = await requestJson(baseUrl, '/api/properties', {
      method: 'POST',
      token: pendingOwnerToken,
      body: {
        title: 'Unauthorized Test Flat',
        address: 'Test Lane, Pune',
        city: 'Pune',
        locality: 'Baner',
        rentAmount: 20000,
        ownerContact: '+91 90000 00000',
      },
    });
    assert.equal(res.status, 403);
  });

  await test('RBAC: Renter is blocked (403) from Admin endpoints and Dashboard Analytics', async () => {
    const r1 = await requestJson(baseUrl, '/api/admin/users', { token: renterToken });
    assert.equal(r1.status, 403);
    const r2 = await requestJson(baseUrl, '/api/analytics/dashboard', { token: renterToken });
    assert.equal(r2.status, 403);
  });

  await test('Admin can grant and restore Pending Owner approval status', async () => {
    const grant = await requestJson(baseUrl, `/api/admin/users/${pendingOwnerId}/owner-status`, {
      method: 'PATCH',
      token: adminToken,
      body: { ownerStatus: 'granted' },
    });
    assert.equal(grant.status, 200);
    assert.equal(grant.data.user.ownerStatus, 'granted');

    const restore = await requestJson(baseUrl, `/api/admin/users/${pendingOwnerId}/owner-status`, {
      method: 'PATCH',
      token: adminToken,
      body: { ownerStatus: 'pending' },
    });
    assert.equal(restore.status, 200);
    assert.equal(restore.data.user.ownerStatus, 'pending');
  });

  await test('Approved Owner can create and update a property listing', async () => {
    const create = await requestJson(baseUrl, '/api/properties', {
      method: 'POST',
      token: ownerToken,
      body: {
        title: 'Automated Test 2BHK HSR Layout',
        description: 'Bright corner flat created by automated API test suite.',
        address: '88, 27th Main, HSR Layout Sector 1, Bengaluru',
        city: 'Bengaluru',
        locality: 'HSR Layout',
        propertyType: 'Residential',
        adType: 'Rent',
        furnishing: 'Furnished',
        bedrooms: 2,
        bathrooms: 2,
        areaSqFt: 1150,
        rentAmount: 30000,
        depositAmount: 60000,
        ownerContact: '+91 98765 43210',
        amenities: ['WiFi', 'Parking'],
      },
    });
    assert.equal(create.status, 201);
    createdPropertyId = create.data.property._id;

    const update = await requestJson(baseUrl, `/api/properties/${createdPropertyId}`, {
      method: 'PUT',
      token: ownerToken,
      body: { rentAmount: 31500 },
    });
    assert.equal(update.status, 200);
    assert.equal(update.data.property.rentAmount, 31500);
  });

  await test('Renter creates booking with authoritative server-side pricing & duplicate guard', async () => {
    const book = await requestJson(baseUrl, '/api/bookings', {
      method: 'POST',
      token: renterToken,
      body: {
        propertyId: createdPropertyId,
        tenantPhone: '+91 91394 73845',
        bookingType: 'Rental Booking',
        moveInDate: '2027-01-10',
        leaseMonths: 11,
        notes: 'Automated booking test',
      },
    });
    assert.equal(book.status, 201);
    createdBookingId = book.data.booking._id;
    assert.equal(book.data.booking.monthlyRent, 31500);
    assert.equal(book.data.booking.totalInitialPayment, 91500);

    // Duplicate booking should be rejected with 409
    const dup = await requestJson(baseUrl, '/api/bookings', {
      method: 'POST',
      token: renterToken,
      body: {
        propertyId: createdPropertyId,
        tenantPhone: '+91 91394 73845',
        bookingType: 'Rental Booking',
        moveInDate: '2027-01-10',
      },
    });
    assert.equal(dup.status, 409);
  });

  await test('Owner confirms booking (syncs property to Booked) and Renter e-signs agreement', async () => {
    const confirm = await requestJson(baseUrl, `/api/bookings/${createdBookingId}/status`, {
      method: 'PATCH',
      token: ownerToken,
      body: { status: 'booked' },
    });
    assert.equal(confirm.status, 200);
    assert.equal(confirm.data.booking.status, 'booked');

    const propCheck = await requestJson(baseUrl, `/api/properties/${createdPropertyId}`);
    assert.equal(propCheck.data.property.isAvailable, false);
    assert.equal(propCheck.data.property.status, 'Booked');

    const sign = await requestJson(baseUrl, `/api/bookings/${createdBookingId}/sign`, {
      method: 'PATCH',
      token: renterToken,
    });
    assert.equal(sign.status, 200);
    assert.equal(sign.data.booking.agreementSigned, true);
  });

  await test('Tenant-Owner direct messaging works end-to-end', async () => {
    const send = await requestJson(baseUrl, '/api/messages', {
      method: 'POST',
      token: renterToken,
      body: {
        propertyId: createdPropertyId,
        content: 'Automated message test: confirming move-in handover timing.',
      },
    });
    assert.equal(send.status, 201);

    const inbox = await requestJson(baseUrl, `/api/messages?propertyId=${createdPropertyId}`, {
      token: ownerToken,
    });
    assert.equal(inbox.status, 200);
    assert.ok(inbox.data.messages.length >= 1);
  });

  await test('Post-move support ticket creation and Owner resolution work end-to-end', async () => {
    const create = await requestJson(baseUrl, '/api/tickets', {
      method: 'POST',
      token: renterToken,
      body: {
        propertyId: createdPropertyId,
        category: 'Electrical',
        priority: 'High',
        subject: 'Automated Test Ticket',
        description: 'Check hall ceiling fan regulator.',
      },
    });
    assert.equal(create.status, 201);
    createdTicketId = create.data.ticket._id;

    const resolve = await requestJson(baseUrl, `/api/tickets/${createdTicketId}/status`, {
      method: 'PATCH',
      token: ownerToken,
      body: { status: 'Resolved', resolutionNote: 'Regulator replaced by technician.' },
    });
    assert.equal(resolve.status, 200);
    assert.equal(resolve.data.ticket.status, 'Resolved');
  });

  await test('Owner & Admin analytics + Admin audit logs return valid structured data', async () => {
    const ownerAna = await requestJson(baseUrl, '/api/analytics/dashboard', { token: ownerToken });
    assert.equal(ownerAna.status, 200);
    assert.ok(ownerAna.data.analytics.kpis.totalProperties >= 1);

    const adminLogs = await requestJson(baseUrl, '/api/admin/audit-logs', { token: adminToken });
    assert.equal(adminLogs.status, 200);
    assert.ok(adminLogs.data.logs.length >= 5);
  });

  await test('Cleanup: Owner deletes test property successfully', async () => {
    const del = await requestJson(baseUrl, `/api/properties/${createdPropertyId}`, {
      method: 'DELETE',
      token: ownerToken,
    });
    assert.equal(del.status, 200);
  });

  console.log(`\nALL ${passed} AUTOMATED API INTEGRATION TESTS PASSED!`);
} catch (err) {
  console.error('\nTEST FAILED:', err);
  process.exitCode = 1;
} finally {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.connection.close();
}
