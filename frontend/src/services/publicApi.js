import api from './api';

const freshParams = (params = {}) => ({ ...params, _t: Date.now() });

const extractList = (response) => {
  const payload = response?.data?.data;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const extractEndpointCategories = (response) => {
  const payload = response?.data?.data;
  if (Array.isArray(payload?.categories)) return payload.categories;
  if (Array.isArray(response?.data?.categories)) return response.data.categories;
  return [];
};

const deriveCategories = (items, response) => {
  const active = new Set(
    items
      .map((item) => (typeof item?.category === 'string' ? item.category.trim() : ''))
      .filter(Boolean)
  );

  const endpointCategories = extractEndpointCategories(response)
    .map((category) => (typeof category === 'string' ? category.trim() : ''))
    .filter((category) => category && active.has(category));

  return Array.from(new Set([...endpointCategories, ...active])).sort((a, b) =>
    a.localeCompare(b)
  );
};

export async function fetchPublicCompanyProfile() {
  const response = await api.get('/company-profile', { params: freshParams() });
  const raw = response?.data?.data?.profile ?? null;

  if (!raw) return null;

  const phones = Array.isArray(raw.phones)
    ? raw.phones.map(String).map((phone) => phone.trim()).filter(Boolean)
    : typeof raw.phones === 'string'
      ? raw.phones.split(',').map((phone) => phone.trim()).filter(Boolean)
      : [];

  const values = Array.isArray(raw.values)
    ? raw.values.map(String).map((value) => value.trim()).filter(Boolean)
    : typeof raw.values === 'string'
      ? raw.values.split(/\r?\n/).map((value) => value.trim()).filter(Boolean)
      : [];

  return { ...raw, phones, values };
}

export async function fetchPublicServices() {
  const response = await api.get('/services', {
    params: freshParams({ pageSize: 100 }),
  });

  return extractList(response)
    .filter((service) => service && service.isActive !== false)
    .map((service) => ({
      ...service,
      benefits: Array.isArray(service.benefits)
        ? service.benefits.filter(Boolean)
        : [],
    }));
}

export async function fetchPublicProducts() {
  const [productsResult, categoriesResult] = await Promise.allSettled([
    api.get('/products', { params: freshParams({ pageSize: 100 }) }),
    api.get('/products/categories', { params: freshParams() }),
  ]);

  if (productsResult.status === 'rejected') {
    throw productsResult.reason;
  }

  const products = extractList(productsResult.value)
    .filter((product) => product && product.isActive !== false)
    .map((product) => ({
      ...product,
      features: Array.isArray(product.features)
        ? product.features.filter(Boolean)
        : [],
      images: Array.isArray(product.images)
        ? product.images.filter((image) => image && image.url)
        : [],
    }));

  const categoriesResponse =
    categoriesResult.status === 'fulfilled' ? categoriesResult.value : null;

  return {
    products,
    categories: deriveCategories(products, categoriesResponse),
  };
}

export async function fetchPublicGallery() {
  const [itemsResult, categoriesResult] = await Promise.allSettled([
    api.get('/gallery', { params: freshParams({ pageSize: 100 }) }),
    api.get('/gallery/categories', { params: freshParams() }),
  ]);

  if (itemsResult.status === 'rejected') {
    throw itemsResult.reason;
  }

  const items = extractList(itemsResult.value)
    .filter((item) => item && item.isActive !== false)
    .map((item) => ({
      ...item,
      images: Array.isArray(item.images)
        ? item.images.filter((image) => image && image.url)
        : [],
    }));

  const categoriesResponse =
    categoriesResult.status === 'fulfilled' ? categoriesResult.value : null;

  return {
    items,
    categories: deriveCategories(items, categoriesResponse),
  };
}
